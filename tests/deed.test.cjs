// THE FARMHAND'S DEED, STAGE 1 (Dec 24): the bones. Its TypeScript is sound, no file but text.ts builds page code from a
// string, it saves on your account, every time is the server's, the key ring and hardcore hold to Laynie's rules (only
// keyholders act, the end date and the 30 days, askin' out), the Ledger and who may read it, the farm girl's word on the
// books, what comes over from the Dispensary, the Dispensary steppin' aside for it, and the window (BC+'s shape).
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const dispSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-dispensary.user.js"), "utf8");
const BOT = 260239, LAYNIE = 221397, ALEXIA = 232922, ME = 600, OWNER = 700, LOVER = 701, WHITE = 702, FRIEND = 703, BLACK = 704, STRANGER = 705, PEER = 706;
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
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: o.ext || {}, Ownership: o.noOwner ? null : { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [WHITE], FriendList: [FRIEND], BlackList: [BLACK], ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(WHITE, "Whit"), C(FRIEND, "Fren"), C(BLACK, "Blackie"), C(STRANGER, "Stranger"), C(PEER, "Peer"), C(LAYNIE, "Laynie")];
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

(async () => {
  // ---- the code itself
  let tscOk = true, tscOut = "";
  try { execFileSync(process.execPath, [path.join(ROOT, "node_modules/typescript/bin/tsc"), "-p", path.join(ROOT, "deed")], { stdio: "pipe" }); }
  catch (e) { tscOk = false; tscOut = String(e.stdout || e.message).slice(0, 600); }
  ok(tscOk, "the Deed's TypeScript is sound" + (tscOk ? "" : ": " + tscOut));
  const files = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(f.name)) files.push(p); } })(path.join(ROOT, "deed/src"));
  const HTML = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|dangerouslySetInnerHTML|createContextualFragment|DOMParser|srcdoc|setAttribute\(\s*["']on/;
  const bad = files.filter((f) => !/[\\/]text\.ts$/.test(f) && HTML.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
  ok(files.length >= 20 && !bad.length, "no file but text.ts builds page code from a string (" + files.length + " files" + (bad.length ? "; " + bad.join(", ") : "") + ")");
  ok((fs.readFileSync(path.join(ROOT, "deed/src/text.ts"), "utf8").match(/outerHTML/g) || []).length === 1 && /textContent = /.test(fs.readFileSync(path.join(ROOT, "deed/src/text.ts"), "utf8")),
    "text.ts: one note in chat, built as a text node");

  // ---- startin', savin'
  const p = page(); await wait(1300);
  const D = p.D(), F = p.w.FarmhandDeed;
  ok(F && F.ready() && /^\d+\.\d+\.\d+$/.test(F.version), "it starts once you're logged in");
  ok(Object.isFrozen(F) && typeof F.hard === "function" && F.hard() === null, "other add-ons read it, and can't change it");
  ok(p.cmds.some((c) => c.Tag === "deed") && p.pages.some((x) => x.Identifier === "FarmhandDeed" && x.ButtonText === "The Farmhand's Deed"), "/deed, and its page in the game's Extensions");
  ok(D.keyholders().length === 1 && D.keyholders()[0] === OWNER, "your owner holds a key to you, from the start");
  ok(D.rankOf(OWNER) === "owner" && D.rankOf(LAYNIE) === "public" && D.rankOf(BLACK) === "blocked" && D.rankOf(LOVER) === "lover", "the ladder: owner, lover; a proprietor is nobody special till you're farm stock");

  // ---- the server's clock
  ok(!D.serverKnown(), "the server's clock isn't known till the server says");
  const T0 = Date.now() + 3 * DAY;   // the server's time, three days ahead of this computer's
  p.server(T0);
  ok(D.serverKnown() && Math.abs(D.now() - T0) < 2000, "then every time is the server's, not this computer's");
  const realNow = p.w.Date.now; p.w.Date.now = () => realNow() + 40 * DAY;
  ok(Math.abs(D.now() - T0) < 2000, "turnin' this computer's clock forward doesn't move the Deed's");
  p.w.Date.now = realNow;

  // ---- your keyholders
  ok(D.addKey("abc").why === "number" && D.addKey(ME).why === "self" && D.addKey(OWNER).why === "already", "not a number, not yourself, not twice");
  ok(D.addKey(WHITE).ok && D.keyholders().includes(WHITE) && D.rankOf(WHITE) === "key", "a keyholder added by member number");
  for (let i = 0; i < 9; i++) D.addKey(1000 + i);
  ok(D.addKey(2000).why === "full", "ten added keyholders at most");
  for (let i = 0; i < 9; i++) D.removeKey(1000 + i);
  ok(D.st().ledger.some((e) => e.k === "key" && /added .*702/.test(e.what)), "it's in your Ledger");
  await wait(1700);
  ok(p.synced.includes("FarmhandDeed") && typeof p.w.Player.ExtensionSettings.FarmhandDeed === "string", "saved on your account");
  const saved = JSON.parse(Buffer.from(p.w.Player.ExtensionSettings.FarmhandDeed, "base64").toString());
  ok(saved.keys.includes(WHITE) && JSON.parse(p.w.localStorage.getItem("fdeed-" + ME)).keys.includes(WHITE), "and in this browser as a backup");

  // ---- the farm girl's word: only hers
  p.hid(STRANGER, "deedWelcome", { stock: true });
  ok(!D.st().stock, "somebody else sayin' you're farm stock isn't listened to");
  p.hid(BOT, "deedWelcome", { stock: true });
  ok(D.st().stock && D.keyholders().includes(LAYNIE) && D.keyholders().includes(ALEXIA), "the farm girl says you're farm stock: the proprietors hold a key to you");
  ok(D.rankOf(LAYNIE) === "farm" && D.rankOf(BOT) === "farm" && D.rankOf(OWNER) === "owner", "and the farm sits above your owner");

  // ---- hardcore
  const q = page({ noOwner: true }); await wait(1300);
  ok(q.D().lock(7).why === "nokey" && !q.D().hardOn(), "no keyholder, no hardcore");
  p.sent.length = 0;
  ok(D.lock(7).ok && D.hardOn() && Math.abs(D.st().hard.until - (D.now() + 7 * DAY)) < 5000, "locked in for 7 days, by the server's clock");
  ok(F.hard() && F.hard().on && F.hard().until === D.st().hard.until, "other add-ons see it");
  ok(D.addKey(FRIEND).why === "locked" && D.removeKey(WHITE).why === "locked", "who holds your key is locked in with you");
  ok(p.to(OWNER, "dispHard").length === 1 && p.to(OWNER, "dispHard")[0].keys.includes(OWNER), "your keyholders in the room hear about it (in the Dispensary's words: they don't run the Deed)");
  ok(D.lock(3).why === "on", "not twice");

  // a keyholder's word, and nobody else's
  p.hid(STRANGER, "dispKey", { do: "end" });
  ok(D.hardOn(), "a stranger can't end it");
  p.hid(OWNER, "dispKey", { do: "extend", days: 2 });
  ok(Math.abs(D.st().hard.until - (D.now() + 2 * DAY)) < 5000, "your owner sets the end to 2 days");
  ok(p.local.some((l) => /set your hardcore to end in 2 days/.test(l)), "and you're told");
  p.hid(OWNER, "dispKey", { do: "extend", days: 400 });
  ok(D.st().hard.until - D.now() <= 30 * DAY + 5000, "never further off than 30 days");
  p.hid(OWNER, "dispKey", { do: "letout" });
  ok(D.hardOn() && D.st().ledger.some((e) => e.k === "key" && /let you out/.test(e.what) && e.by === OWNER), "let out: written down, and hardcore itself stays");

  // the safeword asks, once
  p.sent.length = 0; D._resetAsk();
  p.w.ChatRoomSafewordRevert();
  ok(p.to(OWNER, "dispAsk").length === 1 && p.to(LAYNIE, "dispAsk").length === 1, "the game's safeword in hardcore asks your keyholders to let you out");
  ok(D.hardOn() && D.st().ledger.some((e) => e.k === "safe"), "it doesn't end hardcore, and it's in your Ledger");
  p.w.ChatRoomSafewordRelease();
  ok(p.to(OWNER, "dispAsk").length === 1, "asked once, not twice in five minutes");

  // a keyholder's beep with the tag
  const beep = { MemberNumber: OWNER, Message: "🗝️ Mistress checked in on your hardcore. [fd:check]" };
  const before = D.st().hard.checkAt;
  p.server(D.now() + 2 * 3600000);
  p.w.ServerAccountBeep(beep);
  ok(D.st().hard.checkAt > before && p.beeps[p.beeps.length - 1] === "🗝️ Mistress checked in on your hardcore.", "a keyholder's beep checks in, and the tag's tidied away");

  // the end of it
  p.hid(OWNER, "dispKey", { do: "end" });
  ok(!D.hardOn() && D.st().hard.ended > 0 && F.hard() === null, "your owner ends it");
  ok(p.local.some((l) => /Hardcore's off \(ended by Mistress\)/.test(l)), "and you're told who");

  // no end date: 30 days without a keyholder checkin' in
  D.lock(0);
  p.server(D.now() + 29 * DAY); D.tick();
  ok(D.hardOn(), "29 days without a check-in: still on");
  p.server(D.now() + 2 * DAY); D.tick();
  ok(!D.hardOn() && D.st().ledger.some((e) => /30 days without a keyholder/.test(e.what)), "31: it lets go by itself");

  // an end date that's passed waits for the server's clock
  const past = Date.now() - DAY;
  const r = page({ ext: { FarmhandDeed: b64({ v: 1, keys: [], hard: { on: true, since: past - 3 * DAY, until: past, checkAt: past - 3 * DAY, ended: 0 } }) } }); await wait(1300);
  r.D().tick();
  ok(r.D().hardOn(), "an end date that's passed: nothin' lets go till the server's clock is here");
  r.server(Date.now()); r.D().tick();
  ok(!r.D().hardOn(), "then it does");

  // ---- keys you hold
  p.sent.length = 0;
  p.hid(STRANGER, "dispHard", { on: true, until: 0, due: Date.now() + 20 * DAY, keys: [ME], name: "Ward" });
  ok(D.wards()[STRANGER] && D.wards()[STRANGER].name === "Ward" && !D.wards()[STRANGER].deed, "somebody in hardcore names you their keyholder: they're on your Key ring");
  ok(p.to(STRANGER, "dispKey").some((m) => m.do === "check"), "your Deed checks in for you, in their Dispensary's words");
  p.hid(STRANGER, "dispAsk", { name: "Ward" });
  ok(D.wards()[STRANGER].asked > 0 && p.local.some((l) => /askin' to be let out/.test(l)), "they ask to be let out: you're told");
  p.hid(STRANGER, "dispHard", { on: false, keys: [ME] });
  ok(!D.wards()[STRANGER], "their hardcore ends: they're off your Key ring");

  // ---- who else runs the Deed
  p.sent.length = 0;
  p.hid(PEER, "deedHi", { ver: "0.1.0" });
  ok(D.runsDeed(PEER) && p.to(PEER, "deedHi").length === 1 && p.to(PEER, "deedHi")[0].re === 1, "somebody else's Deed says hi: yours answers, once");
  p.hid(PEER, "deedHi", { ver: "0.1.0", re: 1 });
  ok(p.to(PEER, "deedHi").length === 1, "an answer isn't answered");
  p.hid(PEER, "deedHard", { on: true, until: Date.now() + 5 * DAY, due: Date.now() + 5 * DAY, keys: [ME], name: "Pip" });
  ok(D.wards()[PEER] && D.wards()[PEER].deed && p.to(PEER, "deedKey").some((m) => m.do === "check"), "a ward who runs the Deed gets the Deed's words");

  // ---- the Ledger, and who may read it
  p.sent.length = 0;
  p.hid(OWNER, "deedLedgerAsk", {});
  ok(p.to(OWNER, "deedLedger").length === 1 && p.to(OWNER, "deedLedger")[0].list.length > 3, "your owner can always read your Ledger");
  ok(D.st().ledger.some((e) => e.k === "read" && e.by === OWNER), "and that they did is written in it");
  p.hid(FRIEND, "deedLedgerAsk", {});
  ok(p.to(FRIEND, "deedLedgerNo").length === 1 && !p.to(FRIEND, "deedLedger").length, "a friend can't, out of the box (keyholders only)");
  p.hid(LAYNIE, "deedLedgerAsk", {});
  ok(p.to(LAYNIE, "deedLedger").length === 1, "the farm's proprietors can, for farm stock");
  D.setSay(ME, "ledger", "public");
  p.hid(STRANGER, "deedLedgerAsk", {}); p.hid(BLACK, "deedLedgerAsk", {});
  ok(p.to(STRANGER, "deedLedger").length === 1 && p.to(BLACK, "deedLedgerNo").length === 1, "anyone, if you say so; your blacklist never");
  D.setSay(ME, "ledger", "key");

  // ---- the window
  p.sent.length = 0;
  p.cmds.find((c) => c.Tag === "deed").Action("");
  const R = p.root();
  ok(R && R.querySelectorAll(".tile").length === 12 && /The Farmhand's Deed/.test(p.text()), "/deed opens the window: twelve tiles, BC+'s shape");
  ok(R.querySelector("style") && /--a:#c9a35b/.test(R.querySelector("style").textContent), "in the farm's own colours, in its own shadow DOM");
  let docKeys = 0; p.w.document.addEventListener("keydown", () => docKeys++);
  p.click("Key ring");
  ok(/Your keyholders/.test(p.text()) && /Keys you hold/.test(p.text()) && /Peer/.test(p.text()), "the Key ring: your keyholders, hardcore, and the keys you hold");
  R.querySelector("main").dispatchEvent(new p.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
  ok(R.querySelectorAll(".tile").length === 12 && docKeys === 0, "Esc goes back, and the game doesn't get the key");
  p.click("Shifts");
  ok(/Comin' later/.test(p.text()), "a tile not built yet says what it'll be");
  R.querySelector("main").dispatchEvent(new p.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
  p.click("Ledger");
  ok(/read your Ledger/.test(p.text()) && /Who can read it/.test(p.text()), "the Ledger, and who can read it");
  // somebody's words in the window are words
  p.w.ChatRoomCharacter.find((c) => c.MemberNumber === STRANGER).Nickname = "<i class=x>moo</i>";
  p.hid(STRANGER, "dispHard", { on: true, until: 0, due: Date.now() + 9 * DAY, keys: [ME], name: "<i class=x>moo</i>" });
  p.hid(PEER, "deedLedger", { name: "Faker", list: [{ t: Date.now(), by: PEER, k: "set", what: "unasked" }] });
  ok(!D.theirLedger(PEER), "somebody's Ledger nobody asked for isn't kept");
  D.askLedger(PEER);
  p.hid(PEER, "deedLedger", { name: "<i class=y>Pip</i>", list: [{ t: Date.now(), by: PEER, k: "set", what: "<i class=y>sneaky</i>" }] });
  D.open("keys");
  ok(!R.querySelector("i.x") && /<i class=x>moo<\/i>/.test(p.text()), "a name with page code in it shows as words, not code");
  p.w.InformationSheetMenuButtons({ MemberNumber: PEER, IsPlayer: () => false })[0].click();
  const R2 = p.root();
  ok(R2 && !R2.querySelector("i.y") && /<i class=y>sneaky<\/i>/.test(p.text()), "so does what somebody's Ledger says");
  ok(p.local.length > 5 && p.local.every((h) => { const d = p.w.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text, nothin' else");
  D.closeWindow();
  ok(!p.root(), "✕ closes it");

  // ---- the profile button
  const mine = p.w.InformationSheetMenuButtons(p.w.Player);
  ok(mine.length === 1 && mine[0].id === "farmhand-deed-button" && /^data:image\/svg/.test(mine[0].dataset.image), "your profile has the Deed's button");
  ok(p.w.InformationSheetMenuButtons({ MemberNumber: FRIEND, IsPlayer: () => false }).length === 0, "somebody who doesn't run it: no button");
  const theirs = p.w.InformationSheetMenuButtons({ MemberNumber: PEER, IsPlayer: () => false });
  ok(theirs.length === 1 && /v0\.1\.0/.test(theirs[0].title), "somebody who does: their Deed's button, with their version");

  // ---- comin' over from the Dispensary
  const now = Date.now();
  const dsave = { keys: [800, 801], stock: true, wards: { 900: { name: "Old ward", until: 0, due: now + 20 * DAY, seen: now - DAY, checked: 0, asked: 0 } },
    hard: { on: true, since: now - DAY, until: now + 3 * DAY, checkAt: now - DAY, log: [{ t: now - DAY, by: ME, what: "locked in for 4 days" }] } };
  const m = page({ ext: { FarmhandDispensary: b64(dsave) } }); await wait(1300);
  const MD = m.D();
  ok(MD.st().keys.includes(800) && MD.st().keys.includes(801) && MD.st().stock && MD.st().wards[900], "your keyholders, the keys you hold and your place on the books come over from the Dispensary");
  ok(MD.hardOn() && MD.st().hard.until === now + 3 * DAY && MD.st().ledger.some((e) => e.k === "move" && /locked in for 4 days/.test(e.what)), "and your hardcore, with its end date and its log");
  ok(MD.st().moved > 0 && MD.takeOver().length === 0, "only once");
  const g = page({ ext: { FarmhandDispensary: b64(dsave), FarmhandDeed: b64({ v: 1, keys: [800], moved: now - 10 * DAY, hard: { on: false, since: now - 5 * DAY, until: 0, checkAt: 0, ended: now - 3600000 } }) } }); await wait(1300);
  ok(!g.D().hardOn(), "hardcore the Deed has already ended isn't picked up again from the Dispensary's old copy");

  // ---- with the Dispensary loaded too
  const d = page({ disp: true }); await wait(1600);
  const DD = d.D(), X = d.w.FarmhandDispensary, XD = d.w.__disp;
  ok(X && typeof X.deedPart === "function" && X.hard() === null, "the Dispensary's here, and knows about the Deed");
  ok(XD.lock(3) && XD.lock(3).ok === false && !DD.hardOn(), "its own lock steps aside: hardcore's the Deed's");
  d.server(Date.now());
  DD.lock(5);
  ok(X.hard() && X.hard().on && X.hard().until === DD.st().hard.until, "the Dispensary says what the Deed says");
  ok(XD.st().hard.on && XD.st().hard.until === DD.st().hard.until, "and keeps a copy, in case the Deed's ever taken out");
  d.sent.length = 0; DD._resetAsk();
  d.w.ChatRoomSafewordRevert();
  ok(d.to(OWNER, "dispAsk").length === 1, "the game's safeword: one ask, from the Deed, though both hear it");
  d.hid(OWNER, "dispKey", { do: "letout" });
  ok(DD.st().ledger.filter((e) => /let you out/.test(e.what)).length === 1, "a keyholder's word is acted on once");
  d.hid(OWNER, "dispKey", { do: "end" });
  ok(!DD.hardOn() && X.hard() === null && XD.st().hard.on === false, "ended in the Deed: off in the Dispensary too");

  // ---- a dose as a punishment, through the Dispensary's own "who can dose you" (Dec 25)
  XD.st().who = "owner";
  ok(DD.makePun(OWNER, { kind: "dose", name: "Denied", dose: "nope" }).why === "nodose", "a dose the Dispensary hasn't got: refused");
  XD.st().who = "me";
  ok(DD.makePun(OWNER, { kind: "dose", name: "Denied", dose: "denial" }).why === "who", "your owner isn't on your Dispensary's list: they can't make one");
  XD.st().who = "owner";
  const dz = DD.makePun(OWNER, { kind: "dose", name: "Denied", dose: "Denial Serum", strength: "double" });
  const dzd = DD.punDefs().find((x) => x.id === dz.id);
  ok(!dz.why && dzd && dzd.dose === "denial" && dzd.doseName === "Denial Serum" && dzd.strength === "double", "on it, they make one: a double dose of Denial Serum");
  ok(DD.givePun(OWNER, dz.id) === null && X.active("denial") && X.dose("denial").x === 2, "given: the Dispensary doses you");
  ok(!DD.punRunning().some((r) => r.id === dz.id), "on the Dispensary's own clock (nothin' runs in the Deed)");
  ok(DD.st().ledger.some((e) => e.k === "pun" && /dose of Denial Serum/.test(e.what)), "it's in your Ledger");
  XD.st().who = "me";
  ok(DD.givePun(OWNER, dz.id) === "who", "off your list since: not given");
  ok(DD.startPun(dz.id, "speech.banned", "stack", 0) === "", "nor when a broken rule brings it (the one who made it isn't on your list)");
  XD.st().who = "owner";
  XD.st().off.denial = true;
  ok(DD.givePun(OWNER, dz.id) === "dosefail", "a dose you've switched off in the Dispensary isn't given");
  XD.st().off.denial = false;
  ok(DD.startPun(dz.id, "speech.banned", "ignore", 0) === "", "broken again while it's in you, and it says nothin' more: nothin' more");
  const own = DD.makePun(ME, { kind: "dose", name: "Sleepy", dose: "sedative" });
  ok(!own.why, "you may make one for yourself");
  d.local.length = 0;
  DD.safeword("deed");
  ok(!X.active("denial") && d.local.some((h) => /the doses it gave/.test(h)), "your safeword: the doses the Deed gave are lifted");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
