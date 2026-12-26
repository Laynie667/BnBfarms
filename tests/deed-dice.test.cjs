// THE FARMHAND'S DEED, Dec 25: dice. Laynie: "We could support a dnd dice module, and some dice based games or betting?
// like super dice"; "if i want higher stakes, i can choose to start with 5 dice, or maybe rounds, that cumulatively
// stack"; "they set the stake for their competitor". Here: any dice rolled out loud; super dice between two Deeds,
// fair (each checks the other's rolls from secrets shown only once both are in), rounds stacking, each loser payin'
// what the other set; a roll that doesn't match ends it; backin' out before the roll; a Deed lost at dice is signed
// when it comes; the safeword stops a game; the screens.
// Dec 26 (Laynie: "each player is given the choice to roll when they are ready ... Autorolling can be kept as a option";
// "super dice as a variable punishment"; "expand its equip list with custom pieces, allow custom crafts, dosing"; "let the
// dice rolls show openly, with all the fan fare"): rollin' by hand, the duel on screen (for watchers too), forfeits made
// in the punishment maker, and super dice against the house as a punishment.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const HANA = 600, LANA = 700;

function page(meMn, meName, otherMn, otherName, owner) {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: meMn, Name: meName, ExtensionSettings: {}, Ownership: owner ? { MemberNumber: owner } : null, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: otherMn, Name: otherName, Appearance: [], IsPlayer: () => false }];
  w.ChatRoomData = { Name: "Dice Den", Space: "X", MapData: { Type: "Never" } };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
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
  return { w, sent, local, hid, room, D: () => w.__deed };
}
// what one sent the other, handed over (and taken out of the way); `edit` may change a message on its way
let at = { a: 0, b: 0 };
function relay(x, xMn, y, yMn, key, edit) {
  const msgs = x.sent.slice(at[key]).filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === yMn).map(([, d]) => d.Dictionary);
  at[key] = x.sent.length;
  for (const m0 of msgs) { const m = edit ? edit(m0) : m0; if (!m) continue; const { type, v, ...rest } = m; y.hid(xMn, type, rest); }
  return msgs.map((m) => m.type);
}

(async () => {
  const A = page(HANA, "Hana", LANA, "Lana", LANA), B = page(LANA, "Lana", HANA, "Hana", 0);
  await wait(1300);
  const DA = A.D(), DB = B.D();
  DA._gap(20); DB._gap(20);
  DA.setAuto(true); DB.setAuto(true);   // (the first games roll themselves; rollin' by hand further down)
  A.hid(LANA, "deedHi", { ver: "0.28.0" }); B.hid(HANA, "deedHi", { ver: "0.28.0" });
  at = { a: A.sent.length, b: B.sent.length };
  const swap = async (n, ea, eb) => { for (let i = 0; i < n; i++) { relay(A, HANA, B, LANA, "a", ea); relay(B, LANA, A, HANA, "b", eb); await wait(40); } };

  // the dice themselves
  ok(DA.sha256("abc") === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" && DA.sha256("") === "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "SHA-256: right (the fingerprints the fair dice use)");
  const r = DA.rollDice("2d6+3");
  ok(r && r.dice.length === 2 && r.total === r.dice[0] + r.dice[1] + 3 && r.total >= 5 && r.total <= 15 && A.room().some((t) => /Hana rolls 2d6\+3: \d \+ \d \+ 3 = \d+/.test(t)), "/deed roll 2d6+3: rolled, and said to the room");
  ok(DA.readDice("d100").s === 100 && !DA.readDice("50d6") && !DA.readDice("1d1") && !DA.readDice("roll"), "d100 reads; 50 dice, a one-sided die, or words: no");
  const rolls = Array.from({ length: 2000 }, (_, i) => DA.rollAt("seed", 1, i, 6));
  ok(rolls.every((v) => v >= 1 && v <= 6) && [1, 2, 3, 4, 5, 6].every((f) => rolls.filter((v) => v === f).length > 250), "rolls from the shared secret: 1 to 6, each about as often");

  // super dice: Hana asks Lana, three rounds; Hana's stakes for Lana: a rule for half an hour
  const forLana = [{ k: "rule", rule: "speech.talk", mins: 30 }, { k: "rule", rule: "speech.talk", mins: 30 }, { k: "rule", rule: "speech.talk", mins: 30 }];
  ok(DA.challenge(LANA, 3, forLana, false) === "", "Hana challenges Lana to three rounds");
  await swap(1);
  const gB = DB.allGames()[0];
  ok(gB && gB.st === "offered" && gB.rounds === 3 && gB.pay.every((s) => s.k === "rule" && s.rule === "speech.talk") && B.local.some((h) => /Hana \(600\) challenges you to super dice, 3 rounds\. Lose one and you pay: round 1, \u201c/.test(h)),
    "Lana's told, with what she'd pay round by round, before she says anythin'");
  ok(DA.allGames()[0].com && !DA.allGames()[0].sec.includes(gB.tcom) && gB.tcom === DA.sha256(DA.allGames()[0].sec), "Hana's Deed sent only its secret's fingerprint");
  // Lana says yes: her stakes for Hana, lines
  ok(DB.diceAccept(gB.g, [{ k: "lines", text: "I lost to Lana", n: 3 }, { k: "lines", text: "I lost to Lana", n: 3 }, { k: "lines", text: "I lost to Lana", n: 3 }], false) === "", "Lana says yes, and sets what Hana pays: lines");
  await swap(1);
  const gA = DA.allGames()[0];
  ok(gA.st === "ready" && gA.pay[0].k === "lines" && A.local.some((h) => /Lana \(700\) will play\. Lose a round and you pay: round 1, write \u201cI lost to Lana\u201d \u00d73/.test(h)), "Hana sees what she'd pay, and may still back out");
  // roll
  ok(DA.diceGo(gA.g) === "", "Hana rolls");
  for (let i = 0; i < 400 && !(gA.st === "done" && gB.st === "done"); i++) await swap(1);
  ok(gA.st === "done" && gB.st === "done" && gA.won + gA.lost === 3 && gA.won === gB.lost && gA.lost === gB.won, "three rounds played out: the same winner every round on both sides");
  ok(gA.rolls.length === gB.rolls.length && gA.rolls.every((x, i) => x.v === gB.rolls[i].v && x.sides === gB.rolls[i].sides), "every roll the same on both sides, each checked");
  ok(gA.rolls.filter((x) => x.v === 1).length === 3 && gA.rolls.every((x, i) => x.i === 0 ? x.sides === 100 : x.sides === gA.rolls[i - 1].v), "each round from 1d100 down, each die the last roll's size, a 1 endin' it");
  const roomAll = A.room().concat(B.room());
  ok(roomAll.some((t) => /SUPER DICE!|ring's open|versus Lana|Stakes are set/.test(t)) && roomAll.some((t) => /rolls 1d100: \d+/.test(t)) && roomAll.some((t) => /\u{1F4A5}.*round \d/u.test(t))
    && A.room().some((t) => /Match!|takes the match|It's over: \w+ wins/.test(t)), "the room sees it, with fanfare: the start, every roll, each fall and its forfeit, and how it ended");
  const linesA = DA.st().running.filter((x) => x.kind === "lines").length, ruleB = DB.st().running.filter((x) => x.kind === "rule").length;
  ok((gA.lost === 0 ? linesA === 0 : linesA >= 1) && (gB.lost === 0 ? ruleB === 0 : ruleB >= 1), "each pays for the rounds they lost, what the other set (Hana " + gA.lost + " lost, Lana " + gB.lost + ")");
  ok(DA.st().ledger.filter((e) => e.k === "dice" && /^lost round/.test(e.what)).length === gA.lost && DB.st().ledger.filter((e) => e.k === "dice" && /^lost round/.test(e.what)).length === gB.lost, "...and it's in their Ledgers");
  if (gB.lost) ok(DB.ruleState("speech.talk").on || DB.st().running.some((x) => x.kind === "rule" && x.rule === "speech.talk"), "Lana lost a round: \u201c" + "Talkin' out loud" + "\u201d rule forced on her");

  // ── rollin' by hand (Dec 26) ──
  DA.setAuto(false); DB.setAuto(false); A.local.length = 0; B.local.length = 0;
  const mona = page(800, "Mona", HANA, "Hana", 0); await wait(1300);
  const DM = mona.D(); mona.hid(HANA, "deedHi", { ver: "0.29.0" });
  let monaAt = A.sent.length;
  const toMona = () => { const ms = A.sent.slice(monaAt).filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && !d.Target && d.Dictionary.type === "deedDiceShow").map(([, d]) => d.Dictionary); monaAt = A.sent.length; for (const m of ms) mona.hid(HANA, m.type, { ev: m.ev }); return ms.length; };
  DA.challenge(LANA, 1, [{ k: "lines", text: "Lana rolls low", n: 2 }], false); await swap(1);
  const h1B = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(h1B.g, [], false); await swap(1);
  const h1A = DA.allGames().find((g) => g.g === h1B.g); DA.diceGo(h1A.g); await swap(3); await wait(150); await swap(2);
  ok(h1A.st === "playing" && h1B.st === "playing" && !h1A.auto && !h1B.auto && h1A.rolls.length === 0, "by hand: the dice are cast, and nothin' rolls by itself");
  ok(DA.myTurn() && DA.myTurn().id === h1A.g && DA.myTurn().sides === 100 && !DB.myTurn() && A.local.some((h) => /Your roll\. Roll when you're ready/.test(h)), "...it's Hana's roll (1d100), and she's told how; not Lana's");
  const duelA = A.w.document.getElementById("deed-duel"), duelB = B.w.document.getElementById("deed-duel");
  ok(duelA && /Hana/.test(duelA.textContent) && /Lana/.test(duelA.textContent) && /VS/.test(duelA.textContent) && /ROUND 1/.test(duelA.textContent) && duelA.querySelector("button.go") && /Roll 1d100/.test(duelA.querySelector("button.go").textContent),
    "the duel on Hana's screen: the two of them, VS, round 1, and her Roll button");
  ok(duelB && !duelB.querySelector("button.go") && /nerve 100\/100/.test(duelB.textContent), "...on Lana's too, without a button (not her turn), nerves full");
  // somebody watchin': only a player's own Deed can tell of a duel
  mona.hid(999, "deedDiceShow", { ev: { g: "gabcdef1234", kind: "start", a: { mn: HANA, name: "Hana", nerve: 100, won: 0 }, b: { mn: LANA, name: "Lana", nerve: 100, won: 0 }, r: 1, rounds: 1, by: 0, sides: 0, n: 0, next: HANA, nextSides: 100, banner: "fake", sub: "" } });
  ok(!mona.w.document.getElementById("deed-duel"), "a duel told by somebody who isn't in it: not shown");
  ok(toMona() >= 1 && mona.w.document.getElementById("deed-duel") && /Hana/.test(mona.w.document.getElementById("deed-duel").textContent) && !mona.w.document.getElementById("deed-duel").querySelector("button.go"),
    "Mona, watchin' with the Deed, sees Hana and Lana's duel (no Roll button for her)");
  duelA.querySelector("button.go").click(); await wait(30);
  ok(h1A.rolls.length === 1 && h1A.rolls[0].sides === 100 && A.room().some((t) => /Hana rolls 1d100: \d+/.test(t)), "Hana presses Roll: her 1d100 goes out, to the room");
  for (let i = 0; i < 300 && h1A.st !== "done"; i++) { await swap(1); if (DA.myTurn()) DA.rollTurn(); else if (DB.myTurn()) DB.rollTurn(); }
  await swap(2); await wait(3700);
  ok(h1A.st === "done" && h1B.st === "done" && h1A.won + h1A.lost === 1 && h1A.rolls.every((x, i) => h1B.rolls[i] && x.v === h1B.rolls[i].v), "rolled by hand, turn about, to the end: the same dice on both sides");
  ok(h1A.rolls.filter((x) => x.by === "a").length >= 1 && h1A.rolls.filter((x) => x.by === "b").length >= (h1A.rolls.length > 1 ? 1 : 0), "...each rolled their own");
  ok(/WINS!|DRAW/.test(A.w.document.getElementById("deed-duel").textContent), "the duel ends on a winner's banner");
  toMona();
  ok(/WINS!/.test(mona.w.document.getElementById("deed-duel").textContent), "...Mona sees the end too");
  DM.setWatch(false);
  ok(!DM.watchDuels(), "Mona can switch other people's duels off");
  // left too long: the dice roll for them
  DA._autoAfter(150); DB._autoAfter(150);
  DA.challenge(LANA, 1, [], false); await swap(1);
  const h2B = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(h2B.g, [], false); await swap(1);
  const h2A = DA.allGames().find((g) => g.g === h2B.g); DA.diceGo(h2A.g);
  for (let i = 0; i < 300 && h2A.st !== "done"; i++) await swap(1);
  ok(h2A.st === "done" && A.room().concat(B.room()).some((t) => /took their sweet time, so the dice rolled themselves/.test(t)), "nobody rolled: after the wait, the dice rolled for them, and the room's told");
  DA._autoAfter(600000); DB._autoAfter(600000); DA.setAuto(true); DB.setAuto(true);

  // ── a forfeit made in the punishment maker (Dec 26) ──
  const mk = DA.cleanMake({ kind: "lines", name: "Dice lines", text: "I roll low for Lana", count: 2, mins: 0, junk: "x" });
  ok(mk && mk.kind === "lines" && !("junk" in mk) && !DA.cleanMake({ kind: "dice" }) && !DA.cleanMake({ kind: "krypto" }) && !DA.cleanMake({ kind: "outfit", code: "x".repeat(50000) }), "a made forfeit: only what the maker makes, never dice or a kryptonite, nor too big to send");
  ok(DA.stakeWords({ k: "make", m: DA.cleanMake({ kind: "item", group: "ItemArms", from: "named", asset: "LeatherCuffs", mins: 30, lock: "ExclusivePadlock", name: "Cuffed" }) }) === "\u{1F528} \u201cCuffed\u201d: LeatherCuffs (arms), locked, 30 min"
    && /a dose: Milk/.test(DA.stakeWords({ k: "make", m: DA.cleanMake({ kind: "dose", doses: [{ id: "milk", name: "Milk" }] }) })), "...said plainly: the piece, its slot, its lock, how long; a dose by name");
  DA.challenge(LANA, 1, [{ k: "make", m: mk, label: "Dice lines" }], false); await swap(1);
  const m3B = DB.allGames().find((g) => g.st === "offered");
  ok(m3B.pay[0].k === "make" && m3B.pay[0].m.text === "I roll low for Lana" && B.local.some((h) => /Dice lines/.test(h)), "...it goes over the wire, and Lana sees just what it'd be");
  DB.diceBackOut(m3B.g, "no thanks"); await swap(1);
  const got = DB.applyStake({ k: "make", m: mk }, HANA, "lost at dice");
  ok(/write \u201cI roll low for Lana\u201d/.test(got) && DB.st().running.some((x) => x.kind === "lines" && x.text === "I roll low for Lana"), "...and lost, it's made and put on: " + got);

  // ── super dice against the house, as a punishment (Dec 26) ──
  A.room().length; const roomBefore = A.room().length;
  const made = DA.makePun(HANA, { kind: "dice", name: "Roll for it", dice: { rounds: 2, stakes: [{ k: "lines", text: "The house wins", n: 1 }, { k: "lines", text: "The house wins", n: 1 }] } });
  ok(made && made.id && DA.punDefs().some((d) => d.id === made.id && d.kind === "dice" && d.dice.rounds === 2), "a punishment of super dice against the house: 2 rounds, a lost one costs lines");
  DA.setAuto(false);
  DA.givePun(HANA, made.id); await wait(50);
  const hx = DA.allHouses().find((x) => x.pid === made.id);
  ok(hx && hx.st === "playing" && A.room().slice(roomBefore).some((t) => /against the house for their punishment, \u201cRoll for it\u201d|The house deals Hana in/.test(t)) && DA.myTurn() && DA.myTurn().id === hx.id,
    "given: the house deals Hana in, out loud, and it's her roll");
  ok(/The House/.test(A.w.document.getElementById("deed-duel").textContent), "...the house sits across from her on the duel");
  DA.setAuto(true, hx.id);
  for (let i = 0; i < 400 && hx.st === "playing"; i++) await wait(25);
  await wait(100);
  const linesNow = DA.st().running.filter((x) => x.kind === "lines" && x.text === "The house wins").length;
  ok(hx.st === "done" && hx.won + hx.lost === 2 && !DA.st().running.some((x) => x.id === made.id) && (hx.lost ? linesNow >= 1 : linesNow === 0), "played out: each round lost cost lines, and then the punishment's over (lost " + hx.lost + ")");
  ok(A.room().some((t) => /is done with the house: \d round/.test(t)), "...the room hears how it went");
  // picked up again (a reload): where it stood
  const made2 = DA.makePun(HANA, { kind: "dice", name: "Again", dice: { rounds: 3 } });
  DA.setAuto(false); DA.givePun(HANA, made2.id); await wait(30);
  delete DA._houses["h" + made2.id]; A.local.length = 0;
  DA.diceTick();
  ok(DA._houses["h" + made2.id] && DA._houses["h" + made2.id].st === "playing" && A.local.some((h) => /carry on: round 1 of 3/.test(h)), "a reload: the house picks the game up again where it stood");
  DA.safeword("deed"); await wait(30);
  ok(DA._houses["h" + made2.id].st === "off" && !DA.st().running.some((x) => x.id === made2.id), "the safeword (outside hardcore): the punishment's over, and the dice stop");
  DA.setAuto(true);

  // a roll that doesn't match the dice
  DA.challenge(LANA, 1, [], false); await swap(1);
  const g2B = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(g2B.g, [], false); await swap(1);
  const g2A = DA.allGames().find((g) => g.g === g2B.g); DA.diceGo(g2A.g);
  for (let i = 0; i < 20 && g2B.st !== "off"; i++) await swap(1, (m) => (m.type === "deedDiceRoll" ? Object.assign({}, m, { n: m.n === 2 ? 3 : 2 }) : m));
  await swap(2);
  ok(g2B.st === "off" && /didn't match/.test(g2B.why) && g2A.st === "off" && B.local.some((h) => /roll didn't match the dice/.test(h)), "a roll that isn't what the dice say: the game's off, on both sides");
  // backin' out before the roll
  DA.challenge(LANA, 2, [], false); await swap(1);
  const g3B = DB.allGames().find((g) => g.st === "offered"), defaultPay = g3B.pay.map((s) => s.k + s.n).join();
  ok(defaultPay === "slots1,slots1", "nothin' set: one restraint a round");
  DB.diceAccept(g3B.g, [], true); await swap(1);
  const g3A = DA.allGames().find((g) => g.g === g3B.g);
  ok(g3A.pay.map((s) => s.n).join() === "1,2", "climbin': one more restraint each round");
  const walked = () => DA.st().ledger.filter((e) => /walked away/.test(e.what)).length + DB.st().ledger.filter((e) => /walked away/.test(e.what)).length, w0 = walked();
  DA.diceBackOut(g3A.g, "changed their mind"); await swap(1);
  ok(g3A.st === "off" && g3B.st === "off" && walked() === w0 && B.local.some((h) => /said no to the dice/.test(h)), "Hana backs out before the roll: it's off, nothin' against her");
  // the safeword stops a game
  DA.challenge(LANA, 2, [], false); await swap(1);
  const g4B = DB.allGames().find((g) => g.st === "offered"); DB.diceAccept(g4B.g, [], false); await swap(1);
  const g4A = DA.allGames().find((g) => g.g === g4B.g); DA.diceGo(g4A.g); await swap(2);
  A.local.length = 0;
  DA.safeword("deed"); await swap(2);
  ok(g4A.st === "off" && g4B.st === "off" && A.local.some((h) => /the dice stop/.test(h)), "Hana's safeword: the game stops, on both sides");
  // a Deed lost at dice: signed when it comes
  const dr = DB.newDraft(); DB.putDraft(dr.id, { title: "Lana's dice pet", clauses: [{ k: "text", text: "Fetch Lana's drinks" }], mins: 60 });
  DA.applyStake({ k: "deed", did: dr.id, label: "Lana's dice pet" }, LANA, "lost at dice");
  ok(DB.offer(dr.id, HANA) === "", "Lana won a Deed off Hana: she offers it");
  await swap(1);
  ok(DA.dealOf(dr.id) && DA.dealOf(dr.id).st === "signed", "Hana's Deed signs it when it comes (sayin' yes to the dice was the say-so)");
  // the screens
  const R = (P) => P.w.document.getElementById("farmhand-deed").shadowRoot;
  DA.openFrom(LANA); await wait(150);
  ok(/Super dice/.test(R(A).textContent) && [...R(A).querySelectorAll("button")].some((b) => b.textContent.trim() === "Challenge them") && R(A).querySelector("select[aria-label='Rounds']"), "on Lana's page: super dice, rounds and stakes to set, and a challenge button");
  const sel = R(A).querySelector("select[aria-label='Rounds']"); sel.value = "2"; sel.dispatchEvent(new A.w.Event("change", { bubbles: true })); await wait(30);
  const kinds = R(A).querySelectorAll("select[aria-label=\"What's at stake\"]");
  ok(kinds.length === 2, "two rounds: a stake for each");
  [...R(A).querySelectorAll("button")].find((b) => b.textContent.trim() === "Challenge them").click(); await wait(30);
  await swap(1);
  DA.closeWindow();
  DB.openScreen("dice"); await wait(150);
  ok(/Super dice with Hana/.test(R(B).textContent) && /If you lose: round 1: a restraint for 15 min; round 2: a restraint for 15 min/.test(R(B).textContent) && [...R(B).querySelectorAll("button")].some((b) => b.textContent.trim() === "Say yes"), "Lana's Dice page: the challenge, what she'd pay, and yes or no");
  DB.closeWindow();

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
