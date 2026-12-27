// THE FARMHAND'S DEED, Dec 26: super dice's modes, the duel's buy buttons, and lines said out loud. Laynie: "could we
// include a free-play mode with no consequences, and add buttons to buy the items on the duel screen? in free-play, the
// items wouldn't cost. but in normal modes, it would. Also Id like to add a hard mode, so the overall game loser recieves
// all the round punishments, instead of just the rounds they lost."; "when you have to write lines as punishment, it
// should detect when they are written outloud in chat." Here: an older Deed can't be asked for a mode, and one whose yes
// doesn't know it calls the game off; free play (nothin' paid, no money on it, the kit free); buyin' from the duel (on
// your turn bought and used, off it a shop) with money, or ribbons on the farm (used once the farm says); hard mode
// (nothin' paid as it goes, the match's loser pays every round); hard mode against the house; lines said in chat.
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
  at = { a: A.sent.length, b: B.sent.length };
  // (each Deed's own hi is kept out: the versions here are the ones the test says)
  const noHi = (f) => (m) => (m.type === "deedHi" ? null : f ? f(m) : m);
  const swap = async (n, ea, eb) => { for (let i = 0; i < n; i++) { relay(A, HANA, B, LANA, "a", noHi(ea)); relay(B, LANA, A, HANA, "b", noHi(eb)); await wait(40); } };
  const playOut = async (ga) => { for (let i = 0; i < 400 && ga.st !== "done" && ga.st !== "off"; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); } await swap(3); };
  const lines = (D, t) => D.st().running.filter((x) => x.kind === "lines" && x.text === t).length;
  const led = (D, re) => D.st().ledger.filter((e) => e.k === "dice" && re.test(e.what)).length;

  // ── an older Deed ──
  A.hid(LANA, "deedHi", { ver: "0.30.0" }); B.hid(HANA, "deedHi", { ver: "0.30.0" });
  ok(DA.verAtLeast("0.31.0", "0.31.0") && DA.verAtLeast("0.40.2", "0.31.0") && DA.verAtLeast("1.0.0", "0.31.0") && !DA.verAtLeast("0.30.9", "0.31.0") && !DA.verAtLeast("", "0.31.0"), "versions compared part by part");
  ok(/too old for free play/.test(DA.challenge(LANA, 1, [], false, false, false, true)) && /too old for hard mode/.test(DA.challenge(LANA, 1, [], false, false, false, false, true)) && !DA.gameWith(LANA), "their Deed's older: no free play or hard mode, and nothin' sent");
  A.hid(LANA, "deedHi", { ver: "0.31.0" }); B.hid(HANA, "deedHi", { ver: "0.31.0" });
  // a yes that doesn't know the mode (an older Deed): the game's off before a die's rolled
  ok(DA.challenge(LANA, 1, [{ k: "lines", text: "Hard luck", n: 1 }], false, false, false, false, true) === "", "Hana asks for hard mode");
  await swap(1);
  let gb = DB.allGames().find((g) => g.st === "offered");
  ok(gb && gb.hard && !gb.free && B.local.some((h) => /HARD MODE\. Lose the match and you pay every round's forfeit/.test(h)), "Lana's Deed knows it's hard mode, and tells her");
  DB.diceAccept(gb.g, [], false, false);
  await swap(1, null, (m) => (m.type === "deedDiceYes" ? Object.assign({}, m, { modes: undefined, hard: undefined, free: undefined }) : m));
  let ga = DA.allGames().find((g) => g.g === gb.g);
  ok(ga.st === "off" && /doesn't know hard mode/.test(ga.why) && A.local.some((h) => /doesn't know hard mode .*nothin' was rolled/.test(h)) && ga.rolls.length === 0, "a yes without the mode: the game's off, and nothin' rolled");
  await swap(2);
  ok(gb.st === "off", "...on both sides");

  // ── free play ──
  const fpw = DA.challenge(LANA, 2, [{ k: "lines", text: "Free lines", n: 2 }, { k: "lines", text: "Free lines", n: 2 }], false, false, true, true); ok(fpw === "", "(" + fpw + ") " + "Hana asks for free play (stakes and money on it set, but free play drops them)");
  ga = DA.allGames().find((g) => g.st === "asked");
  ok(ga.free && !ga.hard && ga.take.length === 0 && !ga.rib, "...nothin' at stake, no money on it");
  await swap(1);
  gb = DB.allGames().find((g) => g.st === "offered");
  ok(gb.free && gb.pay.length === 0 && !gb.rib && B.local.some((h) => /free play: nothin' on it but pride/.test(h)), "Lana's told it's free play");
  DB.diceAccept(gb.g, [{ k: "lines", text: "Free lines", n: 2 }], false, false); await swap(1);
  ok(gb.take.length === 0 && ga.pay.length === 0 && ga.st === "ready", "her yes sets nothin' either");
  DA.diceGo(ga.g); await swap(3);
  ok(ga.st === "playing" && gb.st === "playing" && A.room().some((t) => /Free play: nothin' on it but pride/.test(t)), "the dice are cast, and the room hears it's free play");
  const duel = () => A.w.document.getElementById("deed-duel");
  ok(duel() && duel().querySelector(".mode.free") && duel().querySelectorAll(".kit button.free").length === 7 && /\u00b7 free/.test(duel().querySelector(".kit").textContent), "Hana's duel: a free play badge, and every piece of the kit free");
  const m0 = A.w.Player.Money, own0 = JSON.stringify(DA.ownKit());
  [...duel().querySelectorAll(".kit button")].find((b) => /Max roll/.test(b.textContent)).click();
  ok(ga.pend.a.length === 1 && ga.pend.a[0].k === "max" && A.w.Player.Money === m0 && JSON.stringify(DA.ownKit()) === own0, "a max roll from the duel: used, and nothin' paid or taken from her kit");
  await swap(1);
  ok(gb.pend.a.length === 1 && gb.pend.a[0].k === "max", "...Lana's Deed takes it straight from Hana's (free play: the farm's not asked)");
  DA.rollTurn(ga.g); await swap(2);
  ok(ga.rolls[0].v === 99 && gb.rolls[0] && gb.rolls[0].v === 99 && ga.st !== "off", "Hana's free max roll lands 99, and Lana's Deed agrees");
  await playOut(ga);
  ok(ga.st === "done" && gb.st === "done" && lines(DA, "Free lines") === 0 && lines(DB, "Free lines") === 0 && led(DA, /lost round|forfeit/) === 0 && led(DB, /lost round|forfeit/) === 0, "played out: nobody pays a thing (" + ga.won + " to " + ga.lost + ")");
  ok(A.w.Player.Money === m0 && B.w.Player.Money === 500 && A.room().some((t) => /Free play: braggin' rights|just for the fun of it|nothin' on it\. Again\?/.test(t)), "no money moved, and the room hears how it ended");

  // ── buyin' from the duel, off the farm: money ──
  A.w.Player.Money = 1000;
  DA.challenge(LANA, 1, [], false, false); await swap(1);
  gb = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(gb.g, [], false, false); await swap(1);
  ga = DA.allGames().find((g) => g.g === gb.g); DA.diceGo(ga.g); await swap(3);
  const k4 = DA.kitFor(ga.g).list.find((t) => t.k === "up4");
  ok(k4.n === 0 && k4.price === "$20" && k4.canBuy && !DA.kitFor(ga.g).free, "a normal game: a d4 dice-up she doesn't hold, $20, and she can pay");
  const b4 = [...duel().querySelectorAll(".kit button")].find((b) => /\+1d4/.test(b.textContent));
  ok(b4 && b4.classList.contains("buy") && /\$20/.test(b4.textContent), "the duel's button says what it costs");
  b4.click();
  ok(A.w.Player.Money === 980 && DA.ownKit().up4 === 0 && ga.pend.a.length === 1 && ga.pend.a[0].k === "up4", "clicked on her turn: bought for $20 and used straight away");
  await swap(1);
  ok(gb.pend.a.length === 1, "...Lana's Deed has it waitin' on Hana's roll");
  DA.rollTurn(ga.g); await swap(2);
  if (ga.st === "playing" && !DA.myTurn()) {
    const sb = duel().querySelector(".shop");
    ok(sb && /Stock up/.test(sb.textContent) && !duel().querySelector(".go"), "off her turn: a shop to stock up, and no Roll button");
    sb.click();
    const b6 = [...duel().querySelectorAll(".kit button")].find((b) => /Buy \+1d6/.test(b.textContent));
    ok(b6 && /\$30/.test(b6.textContent), "...it opens: Buy +1d6 for $30");
    b6.click();
    ok(A.w.Player.Money === 950 && DA.ownKit().up6 === 1 && /\(1\)/.test([...duel().querySelectorAll(".kit button")].find((b) => /Buy \+1d6/.test(b.textContent)).textContent), "bought for her next turn: $30, and the duel shows she holds one");
    ok(/Only on your turn/.test(DA.kitTap(ga.g, "up8", "use")) && A.w.Player.Money === 950, "not her turn: nothin' bought to use");
    A.w.Player.Money = 5;
    ok(/That's \$20, and you've \$5/.test(DA.kitTap(ga.g, "up4", "buy")) && DA.kitFor(ga.g).list.find((t) => t.k === "up4").canBuy === false, "too little money: not bought, and the button's greyed");
    A.w.Player.Money = 1000;
  } else { ok(true, "(the round ended on her roll: the shop's checked another day)"); ok(true, "(skipped)"); ok(true, "(skipped)"); ok(true, "(skipped)"); ok(true, "(skipped)"); }
  await playOut(ga);

  // ── on the farm: bought with ribbons, used when the farm says ──
  for (const P of [A, B]) P.w.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", Appearance: [], IsPlayer: () => false });
  A.hid(BOT, "deedDiceKit", { books: true, kit: {}, ribbons: 50, prices: { up4: 10, up6: 15, up8: 20, up10: 25, max: 60, half: 20, third: 35 } });
  DA.challenge(LANA, 1, [], false, false); await swap(1);
  gb = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(gb.g, [], false, false); await swap(1);
  ga = DA.allGames().find((g) => g.g === gb.g); DA.diceGo(ga.g); await swap(3);
  ok(ga.farm && DA.kitFor(ga.g).list.find((t) => t.k === "max").canBuy === false && DA.kitFor(ga.g).list.find((t) => t.k === "up8").canBuy === true, "a farm game: 50 ribbons buys a d8 dice-up (20) but not a max roll (60)");
  const n0 = A.sent.length;
  ok(/Buyin' it from the farm/.test(DA.kitTap(ga.g, "up8", "use")) && A.toBot("deedDiceBuy", n0).length === 1 && A.toBot("deedDiceBuy", n0)[0].k === "up8" && A.w.Player.Money === 1000, "on her turn: the farm's asked to sell it (ribbons, not money)");
  A.hid(BOT, "deedDiceKit", { books: true, kit: { up8: 1 }, ribbons: 30, prices: {} });
  const use = A.toBot("deedDiceUse", n0);
  ok(use.length === 1 && use[0].k === "up8" && use[0].g === ga.g && ga.using > 0, "the farm says it's hers: it's used straight away (the farm asked to take it)");
  A.hid(BOT, "deedDiceUsed", { g: ga.g, mn: HANA, them: LANA, k: "up8", u: use[0].u }); B.hid(BOT, "deedDiceUsed", { g: ga.g, mn: HANA, them: LANA, k: "up8", u: use[0].u });
  ok(ga.pend.a.length === 1 && gb.pend.a.length === 1 && !ga.using, "...the farm's word: both Deeds have it waitin'");
  DA.diceBackOut(ga.g); await swap(2);
  for (const P of [A, B]) P.w.ChatRoomCharacter = P.w.ChatRoomCharacter.filter((c) => c.MemberNumber !== BOT);

  // ── hard mode ──
  const HL = "Hard lines", lr0A = led(DA, /lost round/), lr0B = led(DB, /lost round/);
  DA.challenge(LANA, 3, [{ k: "lines", text: HL, n: 1 }, { k: "lines", text: HL, n: 1 }, { k: "lines", text: HL, n: 1 }], false, false, false, false, true); await swap(1);
  gb = DB.allGames().find((g) => g.st === "offered");
  DB.diceAccept(gb.g, [{ k: "lines", text: HL, n: 1 }, { k: "lines", text: HL, n: 1 }, { k: "lines", text: HL, n: 1 }], false, false); await swap(1);
  ga = DA.allGames().find((g) => g.g === gb.g);
  ok(ga.hard && gb.hard && ga.st === "ready" && A.local.some((h) => /Hard mode: lose the match and you pay every round/.test(h)), "hard mode, agreed by both Deeds");
  DA.diceGo(ga.g); await swap(3);
  ok(A.room().some((t) => /HARD MODE: whoever loses the match pays for every round/.test(t)) && duel().querySelector(".mode.hard"), "the room hears it's hard mode, and the duel says so");
  for (let i = 0; i < 400 && ga.st === "playing" && ga.won + ga.lost === 0; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); }
  await swap(2);
  ok(ga.won + ga.lost >= 1 && lines(DA, HL) === 0 && lines(DB, HL) === 0 && led(DA, /lost round/) === lr0A && led(DB, /lost round/) === lr0B, "a round lost: nothin' paid yet");
  ok(A.room().concat(B.room()).some((t) => /, if they lose the match/.test(t)), "...the room hears the forfeit waits for the match");
  await playOut(ga);
  const hanaLost = ga.lost > ga.won, LD = hanaLost ? DA : DB, WD = hanaLost ? DB : DA;
  ok(ga.st === "done" && led(LD, /hard-mode match/) === 3 && led(WD, /hard-mode match/) === 0, "the match's loser pays all three rounds' forfeits, the winner none (" + ga.won + " to " + ga.lost + ")");
  ok(lines(LD, HL) >= 1 && lines(WD, HL) === 0, "...the lines are put on the loser");
  ok(A.room().some((t) => /HARD MODE! \w+ beats|it's hard mode: \w+ wins/.test(t)), "and the room hears it");
  DA.safeword("deed"); DB.safeword("deed"); await wait(30);

  // ── hard mode against the house ──
  const made = DA.makePun(HANA, { kind: "dice", name: "Hard house", dice: { rounds: 3, hard: true, stakes: [{ k: "lines", text: "House rules", n: 1 }, { k: "lines", text: "House rules", n: 1 }, { k: "lines", text: "House rules", n: 1 }] } });
  ok(made && made.id && DA.punDefs().find((d) => d.id === made.id).dice.hard === true && /hard mode; lose the match and every round costs/.test(DA.punSummary(DA.punDefs().find((d) => d.id === made.id))), "a dice punishment with hard mode set, and its words say so");
  DA.setAuto(false); DA.givePun(HANA, made.id); await wait(30);
  const hx = DA.allHouses().find((x) => x.pid === made.id);
  ok(hx && hx.hard && A.room().some((t) => /HARD MODE: lose the match and every round's forfeit is paid/.test(t)), "against the house, hard mode, and the room's told");
  for (let i = 0; i < 400 && hx.st === "playing"; i++) { await wait(30); if (DA.myTurn()) DA.rollTurn(hx.id); }
  await wait(60);
  const hLost = hx.lost >= hx.won;
  ok(hx.st === "done" && led(DA, /hard-mode match of super dice against the house/) === (hLost ? 3 : 0) && led(DA, /^lost round \d of super dice against the house/) === 0, "played out: " + (hLost ? "the house wins, and all three are paid" : "she beats the house, and pays nothin'") + " (" + hx.won + " to " + hx.lost + ")");
  DA.safeword("deed"); await wait(30);

  // ── lines said out loud in chat ──
  const lp = DA.makePun(HANA, { kind: "lines", name: "Say it", text: "I will roll higher", count: 2, quiet: true });
  DA.givePun(HANA, lp.id); await wait(30);
  ok(DA.owedLines() && DA.owedLines().done === 0, "lines owed: \u201cI will roll higher\u201d \u00d72, quiet till written");
  const say = (t) => { const n = A.sent.length, o = A.w.ChatRoomGenerateChatRoomChatMessage("Chat", t); A.w.ServerSend("ChatRoomChat", o); return A.sent.slice(n).some(([e, d]) => e === "ChatRoomChat" && d.Type === "Chat" && d.Content === t); };
  ok(!say("hello everyone") && DA.owedLines().done === 0 && A.local.some((h) => /say the line itself, word for word/.test(h)), "somethin' else said out loud: stopped (quiet), and she's told she can say the line");
  ok(say("I will roll higher.") && DA.owedLines().done === 1 && A.local.some((h) => /That's one, said out loud\. 1 to go/.test(h)), "the line said in chat goes through, and counts");
  ok(DA.isTheLine("i will ROLL higher!!") && !DA.isTheLine("I will roll high") && !DA.isTheLine(""), "word for word, never mind capitals and stops");
  const n3 = A.sent.length; A.w.ServerSend("ChatRoomChat", { Type: "Whisper", Content: "I will roll higher", Target: LANA, Dictionary: [] });
  ok(DA.owedLines().done === 1, "a whisper isn't out loud: it doesn't count");
  ok(say("I will roll higher") && !DA.owedLines() && !DA.st().running.some((x) => x.id === lp.id), "the last one said: the lines are written, and the punishment's over");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
