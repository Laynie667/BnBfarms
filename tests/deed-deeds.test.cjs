const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const dispSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-dispensary.user.js"), "utf8");
const BOT = 260239, LAYNIE = 221397, PROP2 = 232922, ME = 600, OWNER = 700, LOVER = 701, WHITE = 702, FRIEND = 703, BLACK = 704, STRANGER = 705, PEER = 706;
const DAY = 86400000;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], cmds = [], synced = [], pages = [], beeps = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: o.me || ME, Name: o.me ? "Laynie" : "Hana", ExtensionSettings: o.ext || {}, Ownership: o.noOwner ? null : { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [WHITE], FriendList: [FRIEND], BlackList: [BLACK], ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(WHITE, "Whit"), C(FRIEND, "Fren"), C(BLACK, "Blackie"), C(STRANGER, "Stranger"), C(PEER, "Peer"), C(PROP2, "Pip")].concat(o.me ? [] : [C(LAYNIE, "Laynie")]);
  if (o.bot) w.ChatRoomCharacter.push(C(BOT, "Farm Girl"));
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = (list) => cmds.push(...list);
  w.ServerPlayerExtensionSettingsSync = (k) => synced.push(k);
  w.PreferenceRegisterExtensionSetting = (p) => pages.push(p);
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function (d) { beeps.push(d && d.Message); };
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.ActivityOrgasmPrepare = function () {}; w.ActivityOrgasmStart = function () {}; w.ActivitySetArousalTimer = function () {}; w.ActivitySetArousal = function () {};
  w.CharacterSetFacialExpression = function () {}; w.ChatRoomMapViewCanEnterTile = function () { return 100; };
  w.InformationSheetMenuButtons = function () { return []; };
  w.InformationSheetMenuButton = (id, onClick, image, tooltip) => { const b = w.document.createElement("button"); b.id = id; b.title = tooltip; b.dataset.image = image; b.addEventListener("click", onClick); return b; };
  w.InformationSheetExit = () => {};
  w.confirm = () => true;
  if (o.disp) w.eval(dispSrc);
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const server = (t) => w.ServerInfo({ Time: t, OnlinePlayers: 1 });
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, cmds, synced, pages, beeps, hid, to, server, root, text, click, D: () => w.__deed };
}

// DEEDS (Stage 4a, Dec 25): contracts in the Deed. Written, offered, read and signed; its rules and punishments locked
// while it holds; a clause in the writer's words marked broken; both sides keep a copy, and a wiped Deed gets it back
// (only if the account's seal says it was signed); asked out; ended by the writer, by time, by the safeword (not in
// hardcore), or by takin' your freedom after 30 days without the writer.
const SEAL = "FarmhandDeedSeal";
function relay(a, aMn, b, bMn) {
  const msgs = a.sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === bMn).map(([, d]) => d.Dictionary);
  a.sent.length = 0;
  for (const m of msgs) { const { type, v, ...rest } = m; b.hid(aMn, type, rest); }
  return msgs.map((m) => m.type);
}
const mate = (p, mn, name) => p.w.ChatRoomCharacter.push({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
(async () => {
  const W1 = page({ me: OWNER }); mate(W1, ME, "Hana");
  let S = page({});
  await wait(1300);
  const WD = W1.D();
  let SD = S.D();
  W1.hid(ME, "deedHi", { ver: "0.13.0" }); S.hid(OWNER, "deedHi", { ver: "0.13.0" });
  // the writer's desk
  const c = WD.newDraft();
  ok(c && c.st === "draft" && c.writer === OWNER, "a new draft, the writer's");
  ok(WD.putDraft(c.id, { title: "Good cow", note: "Be good for me.", mins: 120, end: "keys",
    clauses: [{ k: "rule", rule: "speech.banned", set: { words: ["no"] }, pi: [0], n: 1, win: 60 }, { k: "text", text: "Kneel when I come in", pi: [1], n: 2, win: 60 }],
    puns: [{ kind: "lines", name: "Lines", text: "I obey", count: 3 }, { kind: "rule", name: "Doll talk", rule: "speech.doll", mins: 30 }] }) === "", "the writer sets it out: a rule, a clause in her words, a punishment each");
  ok(WD.putDraft(c.id, { clauses: [{ k: "rule", rule: "speech.banned" }, { k: "rule", rule: "speech.banned" }] }) !== "", "(one clause a rule)");
  ok(WD.offer(c.id, 999999) !== "", "offered to somebody not here: no");
  ok(WD.offer(c.id, ME) === "" && WD.dealOf(c.id).st === "offered", "offered to Hana, in the room with the Deed");
  S.local.length = 0; relay(W1, OWNER, S, ME);
  let m = SD.dealOf(c.id);
  ok(m && m.st === "offered" && m.clauses.length === 2 && S.local.some((h) => /offers you a Deed: \u201cGood cow\u201d/.test(h)), "it reaches her: offered, read in full");
  SD.setLimit("speech.banned", "never");
  ok(SD.signCheck(m) && SD.signCheck(m).why === "never", "a rule she's marked never: it can't be signed");
  SD.setLimit("speech.banned", "open");
  ok(SD.signCheck(m) === null, "her limit lifted: it can be");
  const defsBefore = SD.punDefs().length;
  ok(SD.sign(c.id) === "", "she signs");
  m = SD.dealOf(c.id);
  ok(m.st === "signed" && SD.live(m) && Math.abs(m.until - Date.now() - 120 * 60000) < 60000, "signed: two hours on the clock");
  ok(SD.holds("speech.banned") && SD.ruleState("speech.banned").ct === c.id && SD.ruleState("speech.banned").by === OWNER, "its rule's on her, held by the Deed, set by the writer");
  ok(SD.punDefs().length === defsBefore + 2 && m.pmap.length === 2, "its punishments are made on her Deed");
  ok(JSON.parse(S.w.LZString.decompressFromBase64(S.w.Player.ExtensionSettings[SEAL])).some((x) => x.i === c.id && x.w === OWNER), "the seal on her account knows she signed it");
  relay(S, ME, W1, OWNER);
  ok(WD.dealOf(c.id).st === "signed" && WD.dealOf(c.id).until > Date.now(), "the writer's copy: signed");
  // (Dec 29) an offer taken back: gone from her list, and a yes that comes anyway is ended straight back
  { const t1 = WD.newDraft(); WD.putDraft(t1.id, { title: "Take me back", clauses: [{ k: "text", text: "Wave hello" }] }); W1.sent.length = 0;
    WD.offer(t1.id, ME); relay(W1, OWNER, S, ME); ok(SD.dealOf(t1.id) && SD.dealOf(t1.id).st === "offered", "another offer reaches her");
    S.local.length = 0; ok(WD.withdraw(t1.id) && WD.dealOf(t1.id).st === "draft", "the writer takes it back: a draft again");
    ok(relay(W1, OWNER, S, ME).includes("deedWithdraw") && !SD.dealOf(t1.id) && S.local.some((h) => /took back their offer: \u201cTake me back\u201d/.test(h)), "...and it's gone from her list, and she's told");
    WD.offer(t1.id, ME); relay(W1, OWNER, S, ME); WD.withdraw(t1.id); W1.sent.length = 0;   // (her Deed never hears this time)
    ok(SD.sign(t1.id) === "" && SD.dealOf(t1.id).st === "signed", "she signs it anyway, not knowin'");
    relay(S, ME, W1, OWNER); ok(relay(W1, OWNER, S, ME).includes("deedEnd") && SD.dealOf(t1.id).st === "ended", "the writer's Deed ends it straight back: nothin' binds her");
    WD.dropDraft(t1.id); }
  // (Dec 29, seen live) a yes for a Deed this Deed never wrote (the farm bot writes its own, and its account runs the Deed
  // too): left alone, not ended straight back
  { W1.sent.length = 0; W1.hid(ME, "deedAnswer", { id: "dfarm1234", ok: true, signedAt: Date.now() });
    ok(!W1.to(ME, "deedEnd").length, "a yes for a Deed somebody else wrote: this Deed leaves it be"); }
  // ...and one it took back and then threw away is still ended straight back
  { const t2 = WD.newDraft(); WD.putDraft(t2.id, { title: "Thrown away", clauses: [{ k: "text", text: "Wave goodbye" }] });
    WD.offer(t2.id, ME); WD.withdraw(t2.id); WD.dropDraft(t2.id); W1.sent.length = 0;
    W1.hid(ME, "deedAnswer", { id: t2.id, ok: true, signedAt: Date.now() });
    ok(W1.to(ME, "deedEnd").some((x) => x.id === t2.id), "taken back, thrown away, signed anyway: ended straight back"); }
  // locked
  ok(SD.setRule(ME, "speech.banned", { on: false }) === "contract" && SD.setRule(OWNER, "speech.banned", { on: false }) === "contract", "nobody changes its rule while it holds");
  ok(SD.setLimit("speech.banned", "never") === "contract", "nor puts a limit on it");
  ok(SD.dropPun(ME, m.pmap[0]) === "contract", "nor drops its punishments");
  // broken
  SD.breach("speech.banned", "", false);
  ok(SD.punRunning().some((r) => r.name === "Lines"), "she breaks its rule: its punishment comes");
  WD.markBroken(c.id, 1); relay(W1, OWNER, S, ME);
  ok(!SD.punRunning().some((r) => r.name === "Doll talk") && SD.st().breaks["deal." + c.id + ".1"].length === 1, "the writer marks her words broken: one (it takes two)");
  WD.markBroken(c.id, 1); relay(W1, OWNER, S, ME);
  ok(SD.punRunning().some((r) => r.name === "Doll talk") && SD.holds("speech.doll"), "twice: Doll talk's on her");
  S.hid(STRANGER, "deedBroke", { id: c.id, n: 1 });
  ok(SD.st().breaks["deal." + c.id + ".1"].length === 2, "somebody else can't mark it");
  S.hid(STRANGER, "deedEnd", { id: c.id });
  ok(SD.live(SD.dealOf(c.id)), "nor end it");
  // asked out
  W1.local.length = 0;
  ok(SD.askLetOut(c.id) >= 1, "she asks to be let out");
  relay(S, ME, W1, OWNER);
  ok(W1.local.some((h) => /asks to be let out of your Deed/.test(h)), "the writer hears it");
  // a wiped Deed: back from the writer's copy, the seal says so
  const sealKept = S.w.Player.ExtensionSettings[SEAL];
  const S2 = page({ ext: { [SEAL]: sealKept } }); await wait(1300);
  const SD2 = S2.D();
  ok(!SD2.dealOf(c.id) && !SD2.holds("speech.banned"), "her Deed wiped (the seal left): nothin' of it there");
  W1.hid(ME, "deedHi", { ver: "0.13.0" }); S2.hid(OWNER, "deedHi", { ver: "0.13.0" });
  WD._deeds.reset(); W1.sent.length = 0; WD.dealTick();
  S2.local.length = 0; relay(W1, OWNER, S2, ME);
  const m2 = SD2.dealOf(c.id);
  ok(m2 && SD2.live(m2) && SD2.holds("speech.banned") && Math.abs(m2.until - WD.dealOf(c.id).until) < 1000 && S2.local.some((h) => /is back/.test(h)), "the writer's in the room: it's back, with the time already served");
  // wiped, seal and all: the writer's told it's gone
  const S3 = page({}); await wait(1300);
  S3.hid(OWNER, "deedHi", { ver: "0.13.0" });
  WD._deeds.reset(); W1.sent.length = 0; WD.dealTick();
  relay(W1, OWNER, S3, ME);
  ok(!S3.D().dealOf(c.id), "no seal: it isn't put back on her");
  relay(S3, ME, W1, OWNER);
  ok(WD.dealOf(c.id).st === "ended" && WD.dealOf(c.id).how === "gone", "and the writer's told it was wiped: walkin' away shows");
  // the writer lets her go (on the copy that came back)
  WD.dealOf(c.id).st = "signed";
  W1.sent.length = 0; ok(WD.endIt(c.id) === "", "the writer lets her go");
  relay(W1, OWNER, S2, ME);
  ok(SD2.dealOf(c.id).st === "ended" && SD2.dealOf(c.id).how === "writer" && !SD2.ruleState("speech.banned").on && !SD2.punDefs().some((d) => d.ct === c.id), "over: its rule and punishments go with it");
  ok(!JSON.parse(S2.w.LZString.decompressFromBase64(S2.w.Player.ExtensionSettings[SEAL])).some((x) => x.i === c.id), "and the seal lets it go");
  // the safeword, and hardcore
  SD = SD2; S = S2;
  const mk = (o) => { const d = WD.newDraft(); WD.putDraft(d.id, Object.assign({ title: "T", clauses: [{ k: "text", text: "Be good" }] }, o)); W1.sent.length = 0; WD.offer(d.id, ME); relay(W1, OWNER, S, ME); SD.sign(d.id); relay(S, ME, W1, OWNER); return d.id; };
  // a shift clause (Dec 25): hers while the Deed binds, not hers to take off; gone when it ends
  const shd = mk({ title: "Shifts", end: "writer", clauses: [{ k: "shift", sp: { kind: "hand", mode: "len", mins: 30 }, pi: [], n: 1, win: 60 }] });
  const bsp = SD.shiftPlans().find((x) => x.ct === shd);
  ok(SD.live(SD.dealOf(shd)) && bsp && bsp.cn === 0 && SD.boundWords(bsp) === "a Deed holds it" && /shift/.test(SD.clauseWords(SD.dealOf(shd), SD.dealOf(shd).clauses[0])), "a shift clause: on her Shifts page while it binds");
  ok(SD.dropPlan(ME, bsp.id) !== "" && SD.shiftPlans().some((x) => x.ct === shd), "...not hers to take off");
  W1.sent.length = 0; WD.endIt(shd); relay(W1, OWNER, S, ME);
  ok(SD.dealOf(shd).st === "ended" && !SD.shiftPlans().some((x) => x.ct === shd), "the Deed ended: the shift's gone with it");
  const a = mk({ title: "Soft", end: "writer" });
  ok(SD.live(SD.dealOf(a)) && SD.endIt(a) !== "", "the writer only: she can't end it herself");
  SD.safeword("deed");
  ok(SD.dealOf(a).st === "ended" && SD.dealOf(a).how === "safeword", "her safeword (not in hardcore): it's over");
  relay(S, ME, W1, OWNER);
  ok(WD.dealOf(a).st === "ended", "and the writer's told");
  const h = mk({ title: "Hard", hard: true, mins: 2 * 1440 });
  ok(SD.live(SD.dealOf(h)) && SD.hardOn() && SD.keyholders().includes(OWNER), "one that needs hardcore: she's in it, the writer holds a key");
  SD.safeword("deed");
  ok(SD.live(SD.dealOf(h)), "in hardcore her safeword asks her keyholders: the Deed holds");
  // till released, and 30 days without the writer
  const f = mk({ title: "Forever", mins: 0 });
  ok(SD.live(SD.dealOf(f)) && SD.dealOf(f).until === 0, "till it's released");
  ok(SD.takeFreedom(f) === false, "the writer's been about: no freedom to take");
  SD.dealOf(f).seen = Date.now() - 31 * 86400000;
  ok(SD.takeFreedom(f) === true && SD.dealOf(f).how === "freedom", "30 days without the writer in her room: she takes her freedom");
  // time
  const t = mk({ title: "Quick", mins: 5 });
  SD.dealOf(t).until = Date.now() - 1; SD.dealTick();
  ok(SD.dealOf(t).st === "ended" && SD.dealOf(t).how === "time", "its time runs out: over");
  // a ladder (Dec 25): broken again inside a week, the next one up; the top holds; a clean week starts it over
  const lad = mk({ title: "Ladder", clauses: [{ k: "text", text: "Kneel", pi: [0, 1], n: 1, win: 60, climb: true }],
    puns: [{ kind: "lines", name: "Step one", text: "I kneel", count: 2 }, { kind: "rule", name: "Step two", rule: "speech.doll", mins: 30 }] });
  const ck = "climb.deal." + lad + ".0", stepNow = () => String(SD.st().memo[ck] || "").split("|")[0];
  ok(SD.dealOf(lad).clauses[0].climb === true && /^a ladder, one step at a time: first Step one, then Step two \(broken again inside a week/.test(SD.brings(SD.dealOf(lad), SD.dealOf(lad).clauses[0])), "a ladder reads plainly before it's signed: first this, broken again inside a week, that");
  await wait(5); WD.markBroken(lad, 0); relay(W1, OWNER, S, ME);
  ok(stepNow() === "0" && SD.punRunning().some((r) => r.name === "Step one") && !SD.punRunning().some((r) => r.name === "Step two"), "broken once: the bottom step only");
  await wait(5); WD.markBroken(lad, 0); relay(W1, OWNER, S, ME);
  ok(stepNow() === "1" && SD.punRunning().some((r) => r.name === "Step two"), "again inside a week: the next one up");
  await wait(5); WD.markBroken(lad, 0); relay(W1, OWNER, S, ME);
  ok(stepNow() === "1", "again: the top holds");
  SD.st().memo[ck] = "1|" + (Date.now() - 8 * 86400000);
  await wait(5); WD.markBroken(lad, 0); relay(W1, OWNER, S, ME);
  ok(stepNow() === "0", "after a clean week: back to the bottom");
  // who may see them
  S.sent.length = 0; S.hid(OWNER, "deedDealsAsk", {});
  const ans = S.to(OWNER, "deedDeals").pop();
  ok(ans && Array.isArray(ans.list) && ans.list.some((x) => x.title === "Hard"), "the writer sees the Deeds she holds of theirs");
  // on the screens
  S.w.FarmhandDeed.open("deeds"); await wait(200);
  ok(/Bindin' you/.test(S.text()) && /Hard/.test(S.text()) && /How a Deed holds/.test(S.text()), "her Deeds page: what binds her, and how a Deed holds");
  [...S.root().querySelectorAll("li")].find((x) => /Hard/.test(x.textContent)).click(); await wait(200);
  ok(/The clauses/.test(S.text()) && /Be good/.test(S.text()) && /Ask to be let out/.test(S.text()), "one read in full, with askin' out");
  const o = WD.newDraft(); WD.putDraft(o.id, { title: "Offer me", clauses: [{ k: "rule", rule: "speech.banned", set: { words: ["no"] } }] }); W1.sent.length = 0; WD.offer(o.id, ME); relay(W1, OWNER, S, ME);
  S.click("Main menu") || 0; S.w.FarmhandDeed.open("deeds"); await wait(200);
  ok(/Offered to you/.test(S.text()) && /Offer me/.test(S.text()), "an offer waitin' on her");
  [...S.root().querySelectorAll("li")].find((x) => /Offer me/.test(x.textContent)).click(); await wait(200);
  ok(/Sign it…/.test(S.text()) && /Turn it down/.test(S.text()) && /Forbidden words/.test(S.text()), "the offer read in full: sign it or turn it down");
  S.click("Sign it…"); await wait(100);
  ok(S.click("Yes, sign"), "signin' takes a second click");
  await wait(100);
  ok(SD.live(SD.dealOf(o.id)), "signed from the screen");
  W1.w.FarmhandDeed.open("deeds"); await wait(200);
  ok(W1.click("Write a new Deed"), "the writer starts a new one"); await wait(200);
  ok(/The clauses/.test(W1.text()) && /Make a punishment for it/.test(W1.text()) && /Offer it/.test(W1.text()) && /Who may end it early/.test(W1.text()), "the writer's desk: clauses, punishments, length, who may end it, offer");
  // here without the Deed (Laynie, Dec 24: "tell the writer and keyholders only")
  const meChar = W1.w.ChatRoomCharacter.find((x) => x.MemberNumber === ME);
  W1.w.ChatRoomCharacter.splice(W1.w.ChatRoomCharacter.indexOf(meChar), 1); WD.dealTick();
  W1.w.ChatRoomCharacter.push(meChar); WD.dealTick();
  W1.local.length = 0; WD.dealTick();
  ok(!W1.local.some((h) => /without the Deed/.test(h)), "she's back in the room: a moment's grace for her Deed to answer");
  const realNow = W1.w.Date.now.bind(W1.w.Date); W1.w.Date.now = () => realNow() + 4 * 60000;
  W1.sent.length = 0; WD.dealTick();
  ok(W1.sent.some(([e, d]) => d && d.Target === ME && d.Dictionary && d.Dictionary.type === "deedHi") && !W1.local.some((h) => /without the Deed/.test(h)), "three minutes in: her Deed's asked straight out first (Dec 25), nothin' noted yet");
  W1.w.Date.now = () => realNow() + 5.5 * 60000; WD.dealTick();
  ok(W1.local.some((h) => /^(?!.*📜 📜).*Hana \(600\) is here without the Deed runnin'/.test(h) && /binds them/.test(h)), "three minutes and no Deed answers: the writer's told");
  W1.local.length = 0; WD.dealTick();
  ok(!W1.local.some((h) => /without the Deed/.test(h)), "once in six hours");
  W1.w.Date.now = realNow;
  // THE FARM'S DEEDS (0.14): written by the farm girl, ended early only by the farm, freedom counted from the proprietors
  const F = page({ bot: true }); await wait(1300);
  const FD = F.D();
  F.hid(BOT, "deedWelcome", { stock: true, staff: [PEER] });
  const K = (rule, set) => ({ k: "rule", rule, set, pi: [], n: 1, win: 60, again: "stack" });
  const fc = { id: "dfarm0001", title: "B&B Farm · Deep", note: "You're properly kept by B&B Farm. ".repeat(20), writer: BOT, signer: ME, mins: 10080, end: "farm", hard: false, puns: [],
    clauses: [K("speech.animal", { animal: "cow", share: 75 }), K("senses.animal", { how: "2", words: [] }), K("body.orgasm", { mode: "edge" }), K("social.leash", { rank: "white", members: [] }),
      K("rooms.summon", { rank: "", members: [BOT, LAYNIE], words: "summon", secs: 15 }), K("social.nickname", { name: "BnB Cow Hana", back: true }), K("social.greet", { words: "Moo! Mornin', y'all." }),
      K("settings.relog", { to: "on", back: true }), K("settings.rejoin", { to: "on", back: true }), K("items.free", { self: true, others: false, easy: false, swap: false }),
      K("settings.picking", { to: "on", back: true }), K("rooms.stay", { while: "always" }), K("body.secret", {}), K("social.profile", { how: "keep", text: "", back: true })] };
  F.hid(BOT, "deedOffer", { c: fc });
  const fo = FD.dealOf(fc.id);
  ok(fo && fo.st === "offered" && fo.clauses.length === 14 && fo.note.length > 600, "the farm's contract as a Deed: all fourteen clauses and its long terms");
  ok(FD.sign(fc.id) === "" && F.to(BOT, "deedAnswer").pop().ok === true && FD.holds("settings.relog") && FD.ruleState("settings.relog").ct === fc.id, "she signs: the farm's told, and its game settings are held too");
  // (Jan 2, 2027) the farm's Deeds don't hold her orgasms: that clause is a line sayin' so, with nothin' to break
  const oc = FD.dealOf(fc.id).clauses[2];
  ok(!FD.holds("body.orgasm") && oc.k === "text" && /let this clause go/.test(oc.text) && !oc.pi.length && !FD.dealOf(fc.id).clauses.some((k) => k.rule === "body.orgasm"), "its orgasm clause: let go (a line sayin' so), and her orgasms aren't held");
  F.hid(PEER, "deedEnd", { id: fc.id }); F.hid(STRANGER, "deedEnd", { id: fc.id });
  ok(FD.live(FD.dealOf(fc.id)), "farm staff can't end it, nor anybody else");
  FD.dealOf(fc.id).seen = Date.now() - 40 * 86400000; FD.dealTick();
  ok(Date.now() - FD.dealOf(fc.id).seen < 5000, "a proprietor in her room: that counts as the farm seein' her");
  const props = F.w.ChatRoomCharacter.filter((x) => x.MemberNumber === LAYNIE || x.MemberNumber === PROP2);
  props.forEach((x) => F.w.ChatRoomCharacter.splice(F.w.ChatRoomCharacter.indexOf(x), 1));
  FD.dealOf(fc.id).seen = Date.now() - 40 * 86400000; FD.dealOf(fc.id).until = 0; FD.dealTick();
  ok(Date.now() - FD.dealOf(fc.id).seen > 30 * 86400000 && FD.freedomDue(FD.dealOf(fc.id)), "only the farm girl about, no proprietor in 30 days: her freedom's offered");
  props.forEach((x) => F.w.ChatRoomCharacter.push(x));
  // pleas
  ok(/why/.test(FD.plea(fc.id, "x")), "a plea needs a reason");
  F.sent.length = 0;
  ok(FD.plea(fc.id, "my keeper vanished") === "", "she pleads to the farm");
  const pm = F.to(BOT, "deedPlea").pop();
  ok(pm && pm.id === fc.id && pm.why === "my keeper vanished" && pm.title === fc.title, "it goes to the farm girl, with why");
  ok(/a little while ago/.test(FD.plea(fc.id, "please")), "not twice in ten minutes");
  F.hid(STRANGER, "deedFree", { id: fc.id });
  ok(FD.live(FD.dealOf(fc.id)), "only the farm girl frees on a plea");
  F.hid(BOT, "deedFree", { id: fc.id });
  ok(FD.dealOf(fc.id).st === "ended" && FD.dealOf(fc.id).how === "plea" && !FD.holds("settings.relog"), "the farm agreed: she's free, its rules gone");
  F.hid(BOT, "deedOffer", { c: Object.assign({}, fc, { id: "dfarm0002" }) }); FD.sign("dfarm0002");
  F.hid(BOT, "deedFree", { id: "dfarm0002" });
  ok(FD.live(FD.dealOf("dfarm0002")), "no plea made for it: the farm can't just free her");
  F.hid(PROP2, "deedEnd", { id: "dfarm0002" });
  ok(FD.dealOf("dfarm0002").st === "ended" && FD.dealOf("dfarm0002").how === "farm", "a proprietor ends it: the farm ended it");
  // a plea from hardcore, the farm girl not in the room: by beep
  FD.lock(1);
  const fb = F.w.ChatRoomCharacter.find((x) => x.MemberNumber === BOT); F.w.ChatRoomCharacter.splice(F.w.ChatRoomCharacter.indexOf(fb), 1);
  F.sent.length = 0;
  ok(FD.hardOn() && FD.plea("hard", "my keyholders are all gone") === "" && F.sent.some(([e, d]) => e === "AccountBeep" && d.MemberNumber === BOT && /^\?plea hardcore my keyholders are all gone/.test(d.Message)), "from hardcore, the farm girl elsewhere: the plea goes by beep");
  F.w.ChatRoomCharacter.push(fb);
  F.hid(BOT, "deedFree", { hard: true });
  ok(!FD.hardOn(), "the farm agreed: hardcore's off");
  // on the screen
  F.hid(BOT, "deedOffer", { c: Object.assign({}, fc, { id: "dfarm0003" }) }); FD.sign("dfarm0003");
  FD.dealOf("dfarm0003").seen = Date.now() - 40 * 86400000; FD.dealOf("dfarm0003").until = 0;
  props.forEach((x) => F.w.ChatRoomCharacter.splice(F.w.ChatRoomCharacter.indexOf(x), 1));
  F.w.FarmhandDeed.open("deeds"); await wait(200);
  [...F.root().querySelectorAll("li")].find((x) => /Deep/.test(x.textContent) && /signed|binds|left|released/i.test(x.textContent)).click(); await wait(200);
  ok(/no word from a proprietor in 30 days/.test(F.text()) && F.click("Ask the farm to free you"), "on the farm's Deed: freedom after 30 days without a proprietor, and askin' the farm");
  await wait(100);
  ok(/only the farm's proprietors read this/.test(F.text()), "the plea box says who reads it");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
