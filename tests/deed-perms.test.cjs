// THE FARMHAND'S DEED, STAGE 2 (Dec 24): who may do what. The ladder with keyholders, farm staff and mistresses; each
// say-so held by a place and everybody above it; nobody givin' one a place above their own; your owner and the farm
// always seein' your Deed and readin' your Ledger; your blacklist never; the presets; givin' your own say away and the
// safeword givin' it back (outside hardcore); hardcore handin' the say to your keyholders; a Deed in the room lookin'
// at yours and changin' what it may, every change shown to you and kept; the Ties screen and somebody else's.
// A pretend game page runs dist/farmhand-deed.user.js as player 600 (Hana).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, LAYNIE = 221397, ME = 600, OWNER = 700, LOVER = 701, WHITE = 702, FRIEND = 703, BLACK = 704, STRANGER = 705, PEER = 706, MISS = 707, HAND = 708, KEYH = 709;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64");

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: o.ext || {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }],
    WhiteList: [WHITE, MISS], FriendList: [FRIEND], BlackList: [BLACK], IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(WHITE, "Whit"), C(FRIEND, "Fren"), C(BLACK, "Blackie"), C(STRANGER, "Stranger"),
    C(PEER, "Peer"), C(MISS, "Miss"), C(HAND, "Hand"), C(KEYH, "Keys"), C(LAYNIE, "Laynie"), C(BOT, "Farm Girl")];
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.InformationSheetMenuButton = (id, onClick) => { const b = w.document.createElement("button"); b.id = id; b.addEventListener("click", onClick); return b; };
  w.confirm = () => true;
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const last = (mn, type) => { const l = to(mn, type); return l[l.length - 1]; };
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, hid, to, last, root, text, click, D: () => w.__deed };
}

(async () => {
  const p = page(); await wait(1300);
  const D = p.D(), F = p.w.FarmhandDeed;
  p.w.ServerInfo({ Time: Date.now() });

  // ---- where every Deed starts
  ok(D.say("view").min === "white" && D.say("ledger").min === "key" && D.say("perms").min === "owner" && D.say("roles").min === "owner" && D.st().preset === "switch",
    "every Deed starts on Switch: your whitelist sees it, your keyholders read your Ledger, you and your owner change it");
  ok(D.may(OWNER, "view") && D.may(WHITE, "view") && !D.may(FRIEND, "view") && D.may(OWNER, "perms") && !D.may(LOVER, "perms"), "who may, by place on the ladder");
  ok(typeof F.may === "function" && F.may(OWNER, "ledger") && !F.may(BLACK, "ledger"), "other add-ons can ask it too (read-only)");

  // ---- the ladder's new places
  ok(D.setRole(ME, "mistress", MISS, true) === null && D.rankOf(MISS) === "mistress", "a mistress, added by member number, sits above your whitelist");
  ok(D.rankOf(HAND) === "public", "the farm's staff are nobody special while you aren't farm stock");
  p.hid(STRANGER, "deedWelcome", { stock: true, staff: [HAND] });
  ok(D.rankOf(HAND) === "public", "somebody else sayin' who the farm's staff are isn't listened to");
  p.hid(BOT, "deedWelcome", { stock: true, staff: [HAND, BOT, "x", -4] });
  ok(D.rankOf(HAND) === "staff" && D.st().staff.length === 1, "the farm girl says you're farm stock and who her staff are: farm staff on your ladder");
  ok(D.rankOf(LAYNIE) === "farm" && D.rankOf(OWNER) === "owner", "the farm above your owner, staff below");
  ok(D.addKey(KEYH).ok && D.rankOf(KEYH) === "key", "a keyholder sits between your owner and farm staff");

  // ---- your own say
  ok(D.setSay(ME, "view", "friend") === null && D.may(FRIEND, "view") && D.st().preset === "", "you give a say-so to your friends and up");
  ok(D.setSay(ME, "ledger", "self") === "floor" && D.setSay(ME, "view", "farm") === "floor", "your owner and the farm always see your Deed and read your Ledger");
  D.setSay(ME, "view", "public");
  ok(D.may(STRANGER, "view") && !D.may(BLACK, "view"), "anyone, but never your blacklist");
  ok(D.setSay(ME, "view", "blocked") === "bad" && D.setSay(ME, "nope", "public") === "nosuch", "not a place, not a say-so: refused");
  D.setSay(ME, "view", "white");

  // ---- somebody else, by message
  p.sent.length = 0; p.local.length = 0;
  p.hid(LOVER, "deedPermSet", { id: "view", min: "lover" });
  ok(p.last(LOVER, "deedPermNo") && p.last(LOVER, "deedPermNo").why === "nosay" && D.say("view").min === "white", "your lover hasn't the say: refused");
  p.hid(OWNER, "deedPermSet", { id: "perms", min: "lover" });
  ok(D.say("perms").min === "lover", "your owner gives your lovers the say");
  ok(p.local.some((l) => /Mistress \(700\) changed your Deed: “Change who may do what”: lovers and up/.test(l)), "and you're told, in so many words");
  ok(D.st().ledger.some((e) => e.k === "perm" && e.by === OWNER), "and it's in your Ledger");
  p.hid(LOVER, "deedPermSet", { id: "view", min: "owner" });
  ok(p.last(LOVER, "deedPermNo").why === "above" && D.say("view").min === "white", "your lover can't make somethin' owner-only: nobody gives a say-so a place above their own");
  p.hid(LOVER, "deedPermSet", { id: "perms", min: "owner" });
  ok(p.last(LOVER, "deedPermNo").why === "above" && D.say("perms").min === "lover", "nor take the say back off your owner's place");
  p.hid(LOVER, "deedPermSet", { id: "view", min: "friend" });
  ok(D.say("view").min === "friend", "but can widen what they hold");
  p.hid(LOVER, "deedPermSet", { id: "ledger", min: "public" });
  ok(p.last(LOVER, "deedPermNo").why === "nosay" && D.say("ledger").min === "key", "and can't touch a say-so they don't hold themselves (your Ledger: keyholders and up)");
  D.setSay(ME, "perms", "owner"); D.setSay(ME, "view", "white");
  p.hid(BLACK, "deedPermSet", { id: "view", min: "public" });
  ok(D.say("view").min === "white", "your blacklist: never");
  p.hid(OWNER, "deedPermSet", { id: "view", min: "god" });
  ok(p.last(OWNER, "deedPermNo").why === "bad", "a made-up place: refused");

  // ---- lookin' at your Deed
  p.sent.length = 0;
  const ledgerN = () => D.st().ledger.filter((e) => e.k === "read" && /looked at your Deed/.test(e.what)).length;
  p.hid(FRIEND, "deedPermAsk", {});
  ok(p.last(FRIEND, "deedPermNo") && !p.last(FRIEND, "deedPerms"), "a friend can't see it (your whitelist and up)");
  p.hid(WHITE, "deedPermAsk", {}); p.hid(WHITE, "deedPermAsk", {});
  const v = p.last(WHITE, "deedPerms");
  ok(v && v.you === "white" && v.perms.length === 14 && v.perms.every((x) => x.may === false), "your whitelist sees who you belong to and who may do what, and may change none of it");
  ok(ledgerN() === 1, "that they looked is in your Ledger, once an hour");
  ok(!("lovers" in v) && !JSON.stringify(v).includes(String(FRIEND)), "they see your owner, keyholders and mistresses, not your friends or lovers lists");
  p.hid(OWNER, "deedPermAsk", {});
  const vo = p.last(OWNER, "deedPerms");
  ok(vo.you === "owner" && vo.perms.find((x) => x.id === "view").may && vo.perms.find((x) => x.id === "view").places[0] === "owner" && vo.roles.key && vo.roles.mistress,
    "your owner sees what they may change, and to which places");
  p.hid(OWNER, "deedRoleSet", { role: "mistress", mn: 712, on: true });
  ok(D.st().mistresses.includes(712) && p.local.some((l) => /added .*712.* as a mistress/.test(l)), "your owner adds a mistress, and you're told");
  p.hid(MISS, "deedRoleSet", { role: "key", mn: 713, on: true });
  ok(!D.st().keys.includes(713), "a mistress can't add a keyholder (a place above her own)");
  for (let i = 0; i < 24; i++) p.hid(OWNER, "deedPermSet", { id: "view", min: i % 2 ? "white" : "friend" });
  ok(p.to(OWNER, "deedPermNo").some((x) => x.why === "slow"), "a flood of changes: twenty a minute, no more");
  D._resetPerms(); D.setSay(ME, "view", "white");

  // ---- presets, and givin' your own say away
  ok(D.putPreset("property") && D.st().preset === "property" && !D.say("perms").self && !D.say("roles").self, "the Property preset: you give your own say away");
  ok(D.setSay(ME, "view", "public") === "yours" && D.addKey(714).why === "yours" && D.setRole(ME, "mistress", 715, true) === "yours", "then you can't change your Deed, your keyholders or your mistresses");
  ok(!D.putPreset("switch"), "nor put another preset on");
  p.hid(KEYH, "deedPermSet", { id: "view", min: "friend" });
  ok(D.say("view").min === "friend", "your keyholders can (Property gives them the say)");
  p.hid(OWNER, "deedPermSet", { id: "perms", min: "key", self: true });
  ok(D.say("perms").self, "somebody with the say gives yours back");
  ok(D.setSay(ME, "roles", "key", true) === "safeword", "but you can't give it yourself back");
  D.putPreset("property"); p.local.length = 0;
  p.w.ChatRoomSafewordRevert();
  ok(D.say("perms").self && D.say("roles").self && D.st().ledger.some((e) => e.k === "safe" && /came back/.test(e.what)) && p.local.some((l) => /say over your own Deed is back/.test(l)),
    "outside hardcore your safeword gives you back your say, and it's in your Ledger");
  D.putPreset("switch");
  ok(D.st().preset === "switch" && D.say("perms").min === "owner", "and you can put another preset on");

  // ---- hardcore: the say is your keyholders'
  D.setSay(ME, "roles", "self");
  D.setSay(ME, "perms", "owner", false);   // (your own say given away before lockin' in)
  ok(D.lock(3).ok, "locked in");
  ok(!D.may(ME, "perms") && D.setSay(ME, "view", "public") === "locked" && !D.putPreset("stock"), "in hardcore you can't change your own Deed");
  ok(D.may(KEYH, "perms") && D.may(KEYH, "roles"), "your keyholders hold the say, whatever it said before");
  p.hid(KEYH, "deedPermSet", { id: "view", min: "key" });
  ok(D.say("view").min === "key", "a keyholder changes it");
  p.hid(KEYH, "deedPermSet", { id: "view", min: "owner" });
  ok(D.say("view").min === "key", "but still not to a place above their own");
  p.hid(KEYH, "deedRoleSet", { role: "key", mn: 716, on: true });
  ok(!D.st().keys.includes(716), "who holds your key stays locked in with you");
  p.hid(KEYH, "deedRoleSet", { role: "mistress", mn: 717, on: true });
  ok(D.st().mistresses.includes(717), "your mistresses are theirs to change");
  D._resetAsk(); p.w.ChatRoomSafewordRevert();
  ok(D.hardOn() && !D.say("perms").self && p.to(OWNER, "dispAsk").length + p.to(OWNER, "deedAsk").length >= 1, "the safeword in hardcore asks your keyholders: it doesn't hand you your say back");
  D.unlock(OWNER, "test");
  ok(D.setSay(ME, "view", "white") === "yours", "hardcore over: what you'd given away is still given away");
  p.w.ChatRoomSafewordRevert();
  ok(D.setSay(ME, "view", "white") === null, "till your safeword, outside hardcore, gives it back");

  // ---- somebody else's Deed, seen from yours
  p.hid(STRANGER, "deedPerms", { name: "Faker", you: "owner", perms: [] });
  ok(!D.theirDeed(STRANGER), "a view nobody asked for isn't kept");
  D.askDeed(PEER);
  p.hid(PEER, "deedPerms", { name: "<b class=z>Pip</b>", you: "lover", hard: false, preset: "stock", owner: 900, keys: [901], mistresses: [ME], stock: true,
    perms: [{ id: "view", min: "white", self: true, may: true, places: ["lover", "mistress", "white", "friend", "public", "god"] }, { id: "evil", min: "self" }, { id: "perms", min: "key", self: true, may: false, places: [] }],
    roles: { key: false, mistress: true } });
  const T = D.theirDeed(PEER);
  ok(T && T.you === "lover" && T.perms.length === 2 && !T.perms[0].places.includes("god"), "their Deed's answer, checked: only real say-sos and places");
  D.open("menu"); D.closeWindow();
  p.w.InformationSheetMenuButtons({ MemberNumber: PEER, IsPlayer: () => false });
  p.hid(PEER, "deedHi", { ver: "0.2.0" });
  const btn = p.w.InformationSheetMenuButtons({ MemberNumber: PEER, IsPlayer: () => false })[0];
  btn.click();
  ok(/You're their lover/.test(p.text()) && !p.root().querySelector("b.z"), "on their profile: what you are to them, and their name as words");
  const sel = [...p.root().querySelectorAll("select")].find((s) => /See your Deed/.test(s.getAttribute("aria-label")));
  ok(sel && !sel.disabled && [...sel.options].some((x) => /Their whitelist and up/.test(x.textContent)), "a say-so you may change, with the places you may give it");
  p.sent.length = 0;
  sel.value = "friend"; sel.dispatchEvent(new p.w.Event("change", { bubbles: true }));
  ok(p.last(PEER, "deedPermSet") && p.last(PEER, "deedPermSet").min === "friend", "changin' it asks their Deed");
  D.closeWindow();

  // ---- the Ties screen
  p.local.length = 0;
  D.open("ties");
  const R = p.root();
  ok(/Who you belong to/.test(p.text()) && /Mistresses/.test(p.text()) && /Farm staff/.test(p.text()) && /Presets/.test(p.text()), "/deed ties: who you belong to, and the presets");
  ok(R.querySelectorAll("select").length === 14 && /Property/.test(p.text()), "who may do what: one row a say-so");
  const prop = [...R.querySelectorAll("li")].find((li) => /Property/.test(li.textContent));
  prop.querySelector("button").click();
  await wait(60);
  ok(D.st().preset !== "property" && /I understand/.test(p.text()), "Property asks you to tick that you understand first");
  const tick = [...R.querySelectorAll("li")].find((li) => /Property/.test(li.textContent)).querySelector("input[type=checkbox]");
  tick.checked = true; tick.dispatchEvent(new p.w.Event("change", { bubbles: true }));
  await wait(60);
  ok(D.st().preset === "property", "then it's on");
  ok([...R.querySelectorAll("select")].every((s) => s.disabled), "and you can't change any of it yourself");
  p.w.ChatRoomSafewordRevert();
  D.closeWindow();

  // ---- comin' over from Deed 0.1, and a bad save
  const q = page({ ext: { FarmhandDeed: b64({ v: 1, keys: [], readers: "friends" }) } }); await wait(1300);
  ok(q.D().say("ledger").min === "friend" && q.D().st().preset === "", "Deed 0.1's \"who reads your Ledger\" comes over");
  const r = page({ ext: { FarmhandDeed: b64({ v: 1, readers: "keys", perms: { view: { min: "blocked" }, "x<y": { min: "public" }, roles: { min: "god" }, ledger: { min: "owner", self: false } }, mistresses: [ME, 5, "x"], preset: "<p>" }) } }); await wait(1300);
  const RD = r.D();
  ok(RD.say("view").min === "white" && RD.say("roles").min === "owner" && RD.say("ledger").min === "owner" && !Object.keys(RD.st().perms).includes("x<y"), "a save with nonsense in it: only what's real is kept");
  ok(RD.st().mistresses.length === 1 && RD.st().mistresses[0] === 5 && RD.st().preset === "switch", "and the rest put right");

  ok(p.local.length > 0 && p.local.every((h) => { const d = p.w.document.createElement("div"); d.innerHTML = h; return d.children.length === 1 && d.children[0].children.length === 0; }), "every note in your chat is a line of text");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
