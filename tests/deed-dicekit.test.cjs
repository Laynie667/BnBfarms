// THE FARMHAND'S DEED, Dec 26: the dice kit. Laynie: "players can bank their ribbons to buy a "Dice up" that adds a 1d4,
// 1d6, 1d8, or 1d10 to their roll ... and the winner also recieves 10 percent of the losers ribbons"; "ribbons and dice ups
// on the farm, BC's money outside the farm"; "a "max roll" to make the dice roll only 1 down. Super pricey. maybe a
// sabotage or two for the roll to "cut it in half, to a third."" Here: how a roll's worked out; buyin' with money off the
// farm; usin' the kit in a game (both Deeds count it the same); a roll that counts somethin' never used; money on it;
// on the farm, the farm's books and its word; the duel's kit buttons; the kit against the house.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const HANA = 600, LANA = 700, BOT = 260239;

function page(meMn, meName, otherMn, otherName, money) {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: meMn, Name: meName, Money: money, ExtensionSettings: {}, Ownership: null, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: otherMn, Name: otherName, Appearance: [], IsPlayer: () => false }];
  w.ChatRoomData = { Name: "Dice Den", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.synced = 0; w.ServerPlayerSync = () => { w.synced++; };
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.ChatRoomGenerateChatRoomChatMessage = function (type, msg) { return { Content: msg, Type: type, Dictionary: [] }; };
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const room = () => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Type === "Action" && d.Content === "Beep").map(([, d]) => d.Dictionary[0].Text);
  const toBot = (type, from) => sent.slice(from || 0).filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === BOT && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  return { w, sent, local, hid, room, toBot, D: () => w.__deed };
}
let at = { a: 0, b: 0 };
function relay(x, xMn, y, yMn, key, edit) {
  const msgs = x.sent.slice(at[key]).filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === yMn).map(([, d]) => d.Dictionary);
  at[key] = x.sent.length;
  for (const m0 of msgs) { const m = edit ? edit(m0) : m0; if (!m) continue; const { type, v, ...rest } = m; y.hid(xMn, type, rest); }
  return msgs.map((m) => m.type);
}

(async () => {
  const A = page(HANA, "Hana", LANA, "Lana", 1000), B = page(LANA, "Lana", HANA, "Hana", 500);
  await wait(1300);
  const DA = A.D(), DB = B.D();
  DA._gap(20); DB._gap(20); DA.setAuto(false); DB.setAuto(false);
  A.hid(LANA, "deedHi", { ver: "0.30.0" }); B.hid(HANA, "deedHi", { ver: "0.30.0" });
  at = { a: A.sent.length, b: B.sent.length };
  const swap = async (n, ea, eb) => { for (let i = 0; i < n; i++) { relay(A, HANA, B, LANA, "a", ea); relay(B, LANA, A, HANA, "b", eb); await wait(40); } };
  const start = async (rounds, rib) => {
    DA.challenge(LANA, rounds || 1, [], false, false, !!rib); await swap(1);
    const gb = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(gb.g, [], false, false); await swap(1);
    const ga = DA.allGames().find((g) => g.g === gb.g); DA.diceGo(ga.g); await swap(3); return [ga, gb];
  };

  // ── how a roll's worked out ──
  const W = DA.kitWork, up = () => 3;
  ok(W(40, 68, [{ k: "half" }], up).v === 20 && W(40, 68, [{ k: "third" }], up).v === 13 && W(1, 68, [{ k: "half" }], up).v === 1 && W(2, 68, [{ k: "half" }], up).v === 1, "a sabotage: half or a third, rounded down; a 2 halved is a 1; a 1 stays a 1");
  ok(W(10, 68, [{ k: "up6" }], up).v === 13 && W(66, 68, [{ k: "up6" }], up).v === 68 && W(1, 5, [{ k: "up4" }], up).v === 4, "a dice-up adds its die, never past the die rolled, and can save a 1");
  ok(W(5, 68, [{ k: "max" }], up).v === 67 && W(1, 2, [{ k: "max" }], up).v === 2 && W(40, 68, [{ k: "half" }, { k: "max" }], up).v === 67, "a max roll: one under the die (a 1d2 stays a 2), and nothin' cuts it");
  ok(W(40, 68, [{ k: "half" }, { k: "up6" }], up).v === 23, "order: their sabotage cuts first, then your dice-up adds");

  // ── buyin' off the farm, with the game's own money ──
  ok(DA.buyKit("up6") === "" && A.w.Player.Money === 970 && DA.ownKit().up6 === 1 && A.w.synced >= 1, "off the farm: a d6 dice-up for $30, money moved and saved");
  DA.buyKit("half"); DA.buyKit("max");
  ok(DA.ownKit().half === 1 && DA.ownKit().max === 1 && A.w.Player.Money === 970 - 40 - 150, "a sabotage ($40) and a max roll ($150)");
  A.w.Player.Money = 10;
  ok(/That's \$20, and you've \$10/.test(DA.buyKit("up4")) && DA.ownKit().up4 === 0 && A.w.Player.Money === 10, "not enough money: nothin' bought, nothin' taken");
  A.w.Player.Money = 1000;

  // ── usin' it in a game off the farm ──
  let [ga, gb] = await start(1);
  ok(ga.kitOk && gb.kitOk && !ga.farm && !gb.farm, "both Deeds know the kit; off the farm");
  ok(DA.kitFor(ga.g).list.filter((t) => t.n > 0).map((t) => t.k).join() === "up6,max,half" && DB.kitFor(gb.g).list.every((t) => t.n === 0) && DA.kitFor(ga.g).list.length === 7, "Hana's kit buttons show what she holds; Lana holds none (every piece is listed, to buy)");
  ok(/Only on your turn/.test(DB.useKit(gb.g, "half")), "not on your turn");
  ok(DA.useKit(ga.g, "half") === "" && DA.ownKit().half === 0 && /One sabotage/.test(DA.useKit(ga.g, "third")), "Hana sabotages Lana's next roll (one's plenty)");
  await swap(1);
  ok(gb.pend.b.length === 1 && gb.pend.b[0].k === "half" && ga.pend.b.length === 1, "...both Deeds have it waitin' on Lana's next roll");
  ok(A.room().some((t) => /sabotages Lana|rigs Lana's next roll/.test(t)), "...and the room hears it");
  const duelA = A.w.document.getElementById("deed-duel");
  ok(duelA && duelA.querySelector(".kit") && /\+1d6/.test(duelA.querySelector(".kit").textContent) && /Max roll/.test(duelA.querySelector(".kit").textContent), "the duel shows Hana's kit buttons on her turn");
  DA.rollTurn(ga.g); await swap(2);
  const r1 = ga.rolls[0];
  if (r1.v !== 1) {
    const base = DA.rollAt(ga.seed, 1, 1, r1.v), cutv = Math.max(1, Math.floor(base / 2));
    DB.rollTurn(gb.g); await swap(2);
    ok(ga.st !== "off" && gb.rolls[1] && gb.rolls[1].v === cutv && ga.rolls[1].v === cutv, "Lana's roll comes up cut in half (" + base + " to " + cutv + "), the same in both Deeds");
    ok(B.room().some((t) => /the die said \d+, \u2702 Hana's sabotage cut it to half/.test(t)), "...the room's told what the die said and what cut it");
    if (ga.st === "playing" && DA.myTurn() && DA.myTurn().id === ga.g) {
      const sides = ga.sides;
      DA.useKit(ga.g, "max"); await swap(1);
      ok(/One dice-up or max roll/.test(DA.useKit(ga.g, "up6")), "one dice-up or max roll a roll");
      DA.rollTurn(ga.g); await swap(2);
      ok(ga.st !== "off" && ga.rolls[2].v === (sides > 2 ? sides - 1 : 2) && gb.rolls[2].v === ga.rolls[2].v, "Hana's max roll: one under the die (1d" + sides + " to " + ga.rolls[2].v + "), and Lana's Deed agrees");
    } else ok(true, "(the round ended early: max roll checked below)");
  } else ok(true, "(Hana rolled a 1 first: sabotage checked below)");
  for (let i = 0; i < 300 && ga.st === "playing"; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); }
  await swap(2);
  if (!(ga.st === "done" && gb.st === "done")) out("DBG", ga.st, ga.why, gb.st, gb.why, JSON.stringify(ga.rolls), JSON.stringify(gb.rolls), JSON.stringify(ga.pend), JSON.stringify(gb.pend));
  ok(ga.st === "done" && gb.st === "done", "the game plays out");

  // ── a roll countin' somethin' never used: held a moment, then it's off ──
  DB.buyKit("up10");
  [ga, gb] = await start(1);
  DA.rollTurn(ga.g); await swap(1);
  if (ga.st === "playing" && DB.myTurn()) {
    DB.rollTurn(gb.g);
    await swap(1, null, (m) => (m.type === "deedDiceRoll" ? Object.assign({}, m, { n: m.n === 2 ? 3 : 2, mods: ["fake1234"] }) : m));
    ok(ga.held && ga.st === "playing", "a roll countin' a use Hana's Deed hasn't heard of: held, waitin' for it");
    ga.held.at = Date.now() - 9000; DA.diceTick(); await swap(2);
    ok(ga.st === "off" && /didn't match/.test(ga.why) && gb.st === "off", "...it never comes: the roll doesn't match, and the game's off on both sides");
  } else { DA.diceBackOut(ga.g); await swap(1); ok(true, "(skipped: the first roll was a 1)"); ok(true, "(skipped)"); }

  // ── money on it (off the farm): the winner takes a tenth of the loser's ──
  A.w.Player.Money = 1000; B.w.Player.Money = 500;
  [ga, gb] = await start(1, true);
  ok(ga.rib && gb.rib && B.local.some((h) => /the winner takes a tenth of the loser's money/.test(h)), "money on it: Lana's told before she says yes");
  for (let i = 0; i < 300 && ga.st !== "done"; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); }
  await swap(3);
  const hanaWon = ga.won > ga.lost, total = A.w.Player.Money + B.w.Player.Money;
  ok(total === 1500 && (hanaWon ? A.w.Player.Money === 1050 && B.w.Player.Money === 450 : A.w.Player.Money === 900 && B.w.Player.Money === 600), "the loser's tenth goes to the winner, money handed over, none made or lost (Hana " + A.w.Player.Money + ", Lana " + B.w.Player.Money + ")");
  ok((hanaWon ? A : B).room().some((t) => /pockets \$\d+ of \w+'s money, the winner's tenth/.test(t)), "...and the room hears it");

  // ── on the farm: the farm's books, and its word ──
  for (const P of [A, B]) P.w.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", Appearance: [], IsPlayer: () => false });
  A.hid(BOT, "deedDiceKit", { books: true, kit: { up4: 2, half: 1 }, ribbons: 90, prices: { up4: 10, up6: 15, up8: 20, up10: 25, max: 60, half: 20, third: 35 } });
  ok(DA.farmKit() && DA.farmKit().kit.up4 === 2 && DA.farmKit().ribbons === 90, "the farm tells Hana's Deed what's in her farm kit");
  const nb = A.sent.length;
  ok(DA.buyKit("up8") === "" && A.toBot("deedDiceBuy", nb).length === 1 && A.toBot("deedDiceBuy", nb)[0].k === "up8" && A.w.Player.Money === (hanaWon ? 1050 : 900), "on the farm, buyin' asks the farm (ribbons, not money)");
  [ga, gb] = await start(1, true);
  ok(ga.farm && gb.farm && ga.rib && B.local.some((h) => /a tenth of the loser's ribbons/.test(h)), "a game on the farm, with ribbons on it");
  ok(DA.kitFor(ga.g).list.filter((t) => t.n > 0).map((t) => t.k).join() === "up4,half" && DA.kitFor(ga.g).list.find((t) => t.k === "up8").price === "20 \u{1F380}", "kit buttons from the farm's books (not her own: those are for off the farm), priced in ribbons");
  const n1 = A.sent.length;
  ok(DA.useKit(ga.g, "up4") === "" && A.toBot("deedDiceUse", n1).length === 1 && ga.using > 0 && DA.kitFor(ga.g).busy, "usin' one asks the farm, and the roll waits for its word");
  const use = A.toBot("deedDiceUse", n1)[0];
  ok(use.them === LANA && use.k === "up4" && use.g === ga.g, "...sayin' which game and who against");
  ok(DA.rollTurn(ga.g) === false && ga.rolls.length === 0, "no rollin' till the farm answers");
  // the farm takes it off her, and tells both Deeds at once
  A.hid(BOT, "deedDiceUsed", { g: ga.g, mn: HANA, them: LANA, k: "up4", u: use.u }); B.hid(BOT, "deedDiceUsed", { g: ga.g, mn: HANA, them: LANA, k: "up4", u: use.u });
  ok(!ga.using && ga.pend.a.length === 1 && gb.pend.a.length === 1, "the farm's word: both Deeds have Hana's dice-up waitin'");
  B.hid(LANA, "deedDiceUsed", { g: ga.g, mn: LANA, them: HANA, k: "max", u: "forged12" }); A.hid(LANA, "deedDiceUsed", { g: ga.g, mn: LANA, them: HANA, k: "max", u: "forged12" });
  ok(ga.pend.b.length === 0, "on the farm, a player can't say they used one: only the farm's word counts");
  const base1 = DA.rollAt(ga.seed, 1, 0, 100), add1 = DA.rollAt(ga.seed + ":up", 1, 0, 4);
  DA.rollTurn(ga.g); await swap(2);
  ok(ga.rolls[0].v === Math.min(100, base1 + add1) && gb.rolls[0] && gb.rolls[0].v === ga.rolls[0].v && gb.st !== "off", "Hana's roll with the d4 dice-up: " + base1 + " + " + add1 + ", the same in both Deeds");
  // the farm says no
  if (ga.st === "playing" && DB.myTurn()) {
    B.hid(BOT, "deedDiceKit", { books: true, kit: { third: 1 }, ribbons: 40, prices: {} });
    const n2 = B.sent.length; DB.useKit(gb.g, "third");
    ok(gb.using > 0 && B.toBot("deedDiceUse", n2).length === 1, "Lana asks the farm for a sabotage");
    B.hid(BOT, "deedDiceKit", { books: true, kit: {}, ribbons: 40, prices: {}, no: "You've no a sabotage that cuts to a third in your dice kit.", g: gb.g });
    ok(!gb.using && gb.pend.a.length === 0 && B.local.some((h) => /You've no a sabotage/.test(h)), "the farm says no: nothin' waits, and she's told why");
  } else ok(true, "(skipped)");
  for (let i = 0; i < 300 && ga.st !== "done"; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); }
  await swap(3);
  const ra = A.toBot("deedDiceResult"), rb = B.toBot("deedDiceResult"), w0 = ga.won > ga.lost ? HANA : LANA;
  ok(ra.length === 1 && rb.length === 1 && ra[0].w === w0 && rb[0].w === w0 && ra[0].a === HANA && ra[0].b === LANA && rb[0].a === HANA, "ribbons on it: both Deeds tell the farm the same winner");

  // ── the kit against the house (off the farm: her own) ──
  for (const P of [A, B]) P.w.ChatRoomCharacter = P.w.ChatRoomCharacter.filter((c) => c.MemberNumber !== BOT);
  DA.buyKit("max");
  const made = DA.makePun(HANA, { kind: "dice", name: "House dice", dice: { rounds: 1 } });
  DA.setAuto(false); DA.givePun(HANA, made.id); await wait(30);
  const hx = DA.allHouses().find((x) => x.pid === made.id);
  ok(hx && DA.kitFor(hx.id).list.some((t) => t.k === "max" && t.n > 0), "against the house, her own kit shows");
  ok(DA.useKit(hx.id, "max") === "" && hx.pend.me.length === 1, "she uses a max roll against the house");
  DA.rollTurn(hx.id);
  ok(hx.rolls[0].v === 99 && A.room().some((t) => /a max roll set it to 99/.test(t)), "her roll lands 99 on the 1d100");
  DA.safeword("deed"); await wait(30);

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
