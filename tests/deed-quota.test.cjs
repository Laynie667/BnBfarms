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

// QUOTAS (Dec 25): a group of the Rule book. The farm's two (milk, sex drone) go to the farm girl from your own
// account and come back judged; the Deed's own (orgasms, bein' used, sayin' a line, kneelin', gear, the farm, loads)
// are counted here and judged at your day's end. Short is a break, and brings what the rule says.
(async () => {
  const p = page({ bot: true, disp: true }); await wait(1300);
  const D = p.D(), w = p.w;
  const defs = ["quota.milk", "quota.drone", "quota.orgasm", "quota.used", "quota.say", "quota.kneel", "quota.gear", "quota.farm", "quota.loads"];
  ok(defs.every((id) => D.ruleState(id) && D.ruleState(id).on === false), "nine quotas in the Rule book, all off to start");
  // the farm's two
  p.hid(BOT, "deedWelcome", { stock: true, staff: [], quota: { milk: { q: 1000, got: 250 }, drone: { n: 3, got: -1 } } });
  ok(/250 mL of 1000 mL/.test(D.ruleStatus("quota.milk")) && /3 a shift/.test(D.ruleStatus("quota.drone")), "the farm girl's welcome: her count shows on each (" + D.ruleStatus("quota.milk") + ")");
  p.sent.length = 0; D.quotaTick();
  ok(p.to(BOT, "deedQuota").length === 0, "nothin' set in the Deed: she isn't bothered");
  ok(D.setRule(ME, "quota.milk", { on: true, set: { amount: 1.5, unit: "l" } }) === null && D.ruleState("quota.milk").set.amount === 1.5, "you set your milk quota: one and a half litres (decimals kept)");
  D.quotaTick();
  let q = p.to(BOT, "deedQuota").pop();
  ok(q && q.milk === 1500 && q.drone === "default" && q.byMilk === ME, "your Deed tells her: 1500 mL, set by you");
  p.hid(BOT, "deedQuotaOk", { milk: { ok: true }, quota: { milk: { q: 1500, got: 250 }, drone: { n: 3, got: -1 } } });
  p.sent.length = 0; D.quotaTick();
  ok(p.to(BOT, "deedQuota").length === 0 && /1\.5 litres/.test(D.ruleStatus("quota.milk")), "she took it: not sent again, and it shows in your unit (" + D.ruleStatus("quota.milk") + ")");
  D.st().keys.push(OWNER); D.setSay(ME, "rules", "key"); D.setSay(ME, "punish", "key");
  D.setRule(OWNER, "quota.milk", { set: { amount: 500, unit: "ml" } }); D.setRule(OWNER, "quota.drone", { on: true, set: { uses: 6 } });
  p.sent.length = 0; D.sendFarm(true); q = p.to(BOT, "deedQuota").pop();
  ok(q && q.milk === 500 && q.drone === 6 && q.byMilk === OWNER && q.byDrone === OWNER, "your keyholder changes them: sent as theirs");
  p.local.length = 0;
  p.hid(BOT, "deedQuotaOk", { milk: { ok: false, why: "staff" }, drone: { ok: true }, quota: { milk: { q: 2000, got: 0 }, drone: { n: 6, got: -1 } } });
  ok(p.local.some((h) => /kept your milk quota at 2000 mL: the farm's staff set it/.test(h)), "she won't take one: you're told why");
  // short on one: a break, and its punishment
  const pun = D.makePun(OWNER, { kind: "lines", name: "Pail lines", text: "I fill my pail", count: 3 });
  D.setRule(OWNER, "quota.milk", { pun: { ids: [pun.id], n: 1, win: 60 } });
  p.local.length = 0; const at = Date.now();
  p.hid(BOT, "deedQuotaMiss", { k: "milk", got: 300, q: 500, at });
  ok(p.local.some((h) => /short on your milk quota: 300 mL of 500 mL/.test(h)) && D.st().breaks["quota.milk"].length === 1, "short on milk (her word): a break");
  ok(D.punRunning().some((r) => r.name === "Pail lines"), "...and it brings its punishment");
  p.hid(BOT, "deedQuotaMiss", { k: "milk", got: 300, q: 500, at });
  ok(D.st().breaks["quota.milk"].length === 1, "the same word twice: counted once");
  p.hid(BOT, "deedWelcome", { stock: true, staff: [], miss: [{ k: "drone", got: 2, q: 6, at: at + 5 }] });
  ok((D.st().breaks["quota.drone"] || []).length === 1, "one she kept for you, in her welcome: a break too");
  p.hid(STRANGER, "deedQuotaMiss", { k: "drone", got: 0, q: 6, at: at + 9 });
  ok(D.st().breaks["quota.drone"].length === 1, "from anybody but the farm girl: nothin'");
  // the Deed's own
  D.setRule(ME, "quota.orgasm", { on: true, set: { how: "most", n: 1 } });
  p.local.length = 0;
  w.ActivityOrgasmStart(w.Player); w.ActivityOrgasmStart(w.Player);
  ok(D._quota.counts().orgasm === 2 && p.local.some((h) => /over your quota of 1/.test(h)) && D.st().breaks["quota.orgasm"].length === 1, "no more than one a day: the second's a break");
  w.ActivityOrgasmRuined = true; w.ActivityOrgasmStart(w.Player); w.ActivityOrgasmRuined = false;
  w.ActivityOrgasmStart({ IsPlayer: () => false });
  ok(D._quota.counts().orgasm === 2, "a ruined one, or somebody else's: not counted");
  const act = (from, tgt) => w.ChatRoomMessage({ Type: "Activity", Sender: from, Content: "ChatOther-ItemMouth-Kiss", Dictionary: [{ SourceCharacter: from }, { TargetCharacter: tgt }, { ActivityName: "Kiss" }] });
  act(OWNER, ME); act(LOVER, ME); act(ME, ME); act(OWNER, LOVER);
  ok(D._quota.counts().used === 2, "bein' used: what others do to you counts, not your own or theirs to each other");
  D.setRule(ME, "quota.say", { on: true, set: { line: "I am a good cow", n: 2 } });
  const chat = (t, type) => w.ChatRoomMessage({ Type: type || "Chat", Sender: ME, Content: t });
  chat("Yes Mistress. I am a GOOD cow!"); chat("(I am a good cow)"); chat("I am a good cow", "Whisper"); chat("I'm good");
  ok(D._quota.counts().say === 2, "sayin' it: out loud or whispered, not OOC, spelled right");
  // time
  w.Player.IsKneeling = () => true; w.Player.CanInteract = () => false;
  D.quotaTick(); await wait(1300); D.quotaTick();
  const c = D._quota.counts();
  ok(c.kneel > 0 && c.gear.arms > 0 && !c.gear.gag && c.farm > 0 && c.on > 0, "time on your knees, arms bound, on the farm: counted (and not gagged)");
  // loads, through the Dispensary
  D.setRule(ME, "quota.loads", { on: true, set: { n: 2, minOn: 0 } });
  ok(/Today: 0 of 2/.test(D.ruleStatus("quota.loads")), "loads: the Dispensary counts them (" + D.ruleStatus("quota.loads") + ")");
  w.__disp.seedGive({ p: "vulva=50", by: OWNER, sire: OWNER, quiet: true });
  ok(/Today: 1 of 2/.test(D.ruleStatus("quota.loads")), "one goes in: 1 of 2");
  // the day's end
  D.setRule(ME, "quota.used", { on: true, set: { n: 5, minOn: 0 } });
  D.setRule(ME, "quota.kneel", { on: true, set: { mins: 30, minOn: 600 } });
  const before = (D.st().breaks["quota.loads"] || []).length;
  D._quota.setDay("2000-1-1"); p.local.length = 0; D.quotaTick();
  ok(p.local.some((h) => /Short on your quota \u201cBein' used\u201d on 2000-1-1: 2 of 5/.test(h)) && D.st().breaks["quota.used"].length === 1, "the day's out: used 2 of 5, a break");
  ok((D.st().breaks["quota.loads"] || []).length === before + 1, "loads 1 of 2: a break");
  ok(!D.st().breaks["quota.kneel"], "kneelin' short, but you weren't on long enough that day to judge it");
  ok(!D.st().breaks["quota.say"] && (D.st().breaks["quota.orgasm"] || []).length === 1, "sayin' it 2 of 2 made, and \u201cno more than\u201d isn't judged at the day's end");
  ok(D._quota.counts().used === 0 && D._quota.counts().orgasm === 0 && D._quota.day() !== "2000-1-1", "a fresh day's count");
  D._quota.setDay("2000-1-1"); D.quotaTick();
  ok(D.st().breaks["quota.used"].length === 1, "a day's judged once");
  // on its page
  w.FarmhandDeed.open("rules"); await wait(200);
  ok(/📊 Quotas/.test(p.text()), "the Rule book has a Quotas group");
  const h2 = [...p.root().querySelectorAll("h2")].find((x) => /Quotas/.test(x.textContent)); h2.click(); await wait(100);
  const li = [...p.root().querySelectorAll("li")].find((x) => /Milk quota/.test(x.textContent)); li.click(); await wait(200);
  const inp = [...p.root().querySelectorAll("input[type=number]")][0];
  ok(/How much a day/.test(p.text()) && /Measured in/.test(p.text()) && /At the farm:/.test(p.text()) && inp && inp.getAttribute("step") === "0.01", "the milk quota's page: amount (decimals), unit, and the farm's count");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
