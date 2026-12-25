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

// A PRIVATE DEED (Dec 25): on a Deed in PRIVATE_SELF, whatever binds its player is read only by them and whoever made
// it. The proprietors aren't the farm on it, nor keyholders by right; anybody readin' it sees only what they made.
// And a proprietor's Deed can give them their kryptonite as a punishment (the farm girl keeps the word).
(async () => {
  const p = page({ me: LAYNIE }); await wait(1300);
  const D = p.D();
  p.hid(BOT, "deedWelcome", { stock: true, staff: [] });
  ok(D.st().stock && D.rankOf(PROP2) !== "farm" && D.rankOf(BOT) === "farm" && !D.keyholders().includes(PROP2), "on her Deed, on the books: the other proprietor isn't the farm, nor a keyholder by right; the farm girl still is");
  const q = page({}); await wait(1300);
  q.hid(BOT, "deedWelcome", { stock: true, staff: [] });
  ok(q.D().rankOf(PROP2) === "farm" && q.D().keyholders().includes(PROP2), "on anybody else's: as before");
  // two keyholders she gave a key to, each makin' things
  D.st().keys.push(PROP2, OWNER);
  for (const id of ["view", "ledger", "rules", "punish"]) D.setSay(LAYNIE, id, "key");
  ok(D.setRule(PROP2, "speech.banned", { on: true }) === null, "the other proprietor (her keyholder now) sets a rule");
  ok(D.setRule(OWNER, "speech.doll", { on: true }) === null && D.st().rules["speech.banned"].by === PROP2 && D.st().rules["speech.doll"].by === OWNER, "the other keyholder sets another (each knows who set it)");
  const pa = D.makePun(PROP2, { kind: "lines", name: "Pip's lines", text: "I am good", count: 3 }), po = D.makePun(OWNER, { kind: "lines", name: "Mistress's lines", text: "I obey", count: 3 });
  ok(!pa.why && !po.why, "each makes a punishment");
  D.givePun(OWNER, po.id);
  p.sent.length = 0;
  p.hid(PROP2, "deedRulesAsk", {}); p.hid(PROP2, "deedPunAsk", {}); p.hid(PROP2, "deedLedgerAsk", {}); p.hid(PROP2, "deedPermAsk", {}); await wait(200);
  const r1 = p.to(PROP2, "deedRules").pop(), u1 = p.to(PROP2, "deedPun").pop(), l1 = p.to(PROP2, "deedLedger").pop(), k1 = p.to(PROP2, "deedPerms").pop();
  ok(r1 && Object.keys(r1.rules).join() === "speech.banned", "she reads her rules: only the one she set (" + (r1 && Object.keys(r1.rules).join()) + ")");
  ok(u1 && u1.defs.length === 1 && u1.defs[0].name === "Pip's lines" && u1.running.length === 0, "her punishments: only the one she made, and nothin' of the other's runnin'");
  ok(l1 && l1.list.length > 0 && l1.list.every((e) => e.by === PROP2), "her Ledger: only what she did there (" + (l1 && l1.list.length) + " lines)");
  ok(k1 && k1.keys.length === 1 && k1.keys[0] === PROP2, "who holds keys: only herself");
  p.sent.length = 0;
  p.hid(OWNER, "deedRulesAsk", {}); p.hid(OWNER, "deedPunAsk", {}); await wait(200);
  const r2 = p.to(OWNER, "deedRules").pop(), u2 = p.to(OWNER, "deedPun").pop();
  ok(r2 && Object.keys(r2.rules).join() === "speech.doll" && u2.defs.length === 1 && u2.running.length === 1, "the other keyholder: only theirs, runnin' one and all");
  ok(D.punDefs().length === 2 && Object.keys(D.st().rules).length >= 2, "she sees all of it herself");
  // on anybody else's Deed, a keyholder reads it all
  const QD = q.D();
  QD.st().keys.push(OWNER); QD.setSay(ME, "view", "key"); QD.setRule(ME, "speech.banned", { on: true });
  q.sent.length = 0; q.hid(OWNER, "deedRulesAsk", {}); await wait(200);
  const r3 = q.to(OWNER, "deedRules").pop();
  ok(r3 && Object.keys(r3.rules).includes("speech.banned"), "anybody else's Deed: read whole, as before");
  // her kryptonite
  const kz = D.makePun(OWNER, { kind: "krypto", name: "Weak at the knees", mins: 90 });
  ok(!kz.why && D.punDefs().find((x) => x.id === kz.id).mins === 90, "her keyholder makes her kryptonite a punishment, for an hour and a half");
  ok(QD.makePun(OWNER, { kind: "krypto", name: "No", mins: 60 }).why === "nokrypto", "on a Deed that isn't a proprietor's: there's no kryptonite to give");
  p.sent.length = 0; p.local.length = 0;
  ok(D.givePun(OWNER, kz.id) === null && p.to(BOT, "deedKrypto").length === 0 && p.local.some((h) => /next time you're with the farm girl/.test(h)), "given with the farm girl away: it waits for her");
  p.w.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", Appearance: [], IsPlayer: () => false });
  D.punTick();
  const kk = p.to(BOT, "deedKrypto").pop();
  ok(kk && kk.mins === 90 && kk.by === OWNER && !("word" in kk), "she comes in: her Deed asks her, for 90 minutes (and knows no word to send)");
  p.local.length = 0;
  p.hid(BOT, "deedKryptoOk", { id: kk.id, ok: true }); await wait(100);
  ok(p.local.some((h) => /kryptonite's in you/.test(h)), "the farm girl says it went in, and she's told");
  p.sent.length = 0; D.punTick();
  ok(p.to(BOT, "deedKrypto").length === 0, "and it's not asked for twice");
  p.local.length = 0; p.hid(STRANGER, "deedKryptoOk", { ok: true }); await wait(100);
  ok(!p.local.some((h) => /kryptonite/.test(h)), "an answer from anybody but the farm girl is ignored");
  D.st().hard.on = false; p.sent.length = 0;
  D.safeword("deed");
  ok(p.to(BOT, "deedKrypto").some((m) => m.end === true), "her safeword: the farm girl's told to end it");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
