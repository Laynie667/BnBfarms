// THE FARMHAND'S DEED, Dec 25: their add-on settings, for their keyholders. Laynie: "it would be helpful if keyholders
// could open the farmhand companion settings, dispensary settings, and deed settings to alter them ... of the ones they
// hold keys for". Her owner and keyholders (the "Change your add-on settings" say-so) read and change her Companion's
// switches and her Dispensary's; nobody else does; she's told and it's in her Ledger; she can narrow the say-so; her
// safeword (outside hardcore) puts back what they changed, unless she's changed it herself since; in hardcore any
// keyholder may, and it holds. What comes back to a keyholder is cleaned.
// A pretend game page runs dist/farmhand-dispensary.user.js and dist/farmhand-deed.user.js as player 600 (Hana), with a
// pretend Companion.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const dispSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-dispensary.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 705, KEY = 707, PEER = 720;

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(PEER, "Peer")];
  w.ChatRoomData = { Name: "Barn", Admin: [] };
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.ActivityOrgasmPrepare = function () {}; w.ActivityOrgasmStart = function () {}; w.ActivitySetArousalTimer = function () {}; w.ActivitySetArousal = function () {};
  w.CharacterSetFacialExpression = function () {};
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  // a pretend Companion: what the farm may do to her, and two farm switches
  const prefs = { gear: false, ink: false }, sw = { traps: false, breedable: true }, asked = [];
  const label = { gear: "Farm can put real gear on me", ink: "Farm can ink me" };
  w.FarmhandCompanion = {
    hardPrefs: () => ({ gear: { label: label.gear, on: prefs.gear }, ink: { label: label.ink, on: prefs.ink }, off: { label: "Farmhand Companion on", on: true } }),
    setHardPrefs: () => [],
    remotePrefs: () => [{ id: "farm", name: "What the farm may do to them", items: Object.keys(prefs).map((k) => ({ id: k, label: label[k], on: prefs[k] })) },
      { id: "switches", name: "The farm's switches", items: Object.keys(sw).map((k) => ({ id: "sw:" + k, label: k, on: sw[k], hint: "<b>" + k + "</b>" })) }],
    setRemotePrefs: (want) => {
      const said = [];
      for (const [k, v] of Object.entries(want)) {
        if (k in prefs && prefs[k] !== v) { prefs[k] = v; said.push("Companion \"" + label[k] + "\" " + (v ? "on" : "off")); }
        const s = /^sw:(\w+)$/.exec(k); if (s && s[1] in sw && sw[s[1]] !== v) { sw[s[1]] = v; asked.push(s[1] + (v ? " on" : " off")); said.push("farm switch \"" + s[1] + "\" " + (v ? "on" : "off")); }
      }
      return said;
    },
  };
  w.eval(dispSrc);
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const last = (mn, type) => { const l = to(mn, type); return l[l.length - 1]; };
  return { w, sent, local, hid, last, prefs, sw, asked, D: () => w.__deed, X: () => w.__disp };
}

(async () => {
  const P = page(); await wait(1600);
  const D = P.D(), X = P.X();
  P.w.ServerInfo({ Time: Date.now() });
  ok(D.addKey(KEY).ok, "she names a keyholder");
  const whoWas = X.st().who;

  // who may
  P.hid(STRANGER, "deedSetsAsk");
  let v = P.last(STRANGER, "deedSets");
  ok(v && v.may === false && !v.comp && !v.disp, "a stranger asks: not theirs to see");
  P.hid(LOVER, "deedSetsSet", { comp: { ink: true } });
  ok(!P.prefs.ink && P.last(LOVER, "deedSets").may === false, "her lover can't change them (by default)");
  P.hid(OWNER, "deedSetsAsk");
  v = P.last(OWNER, "deedSets");
  const items = (v.comp || []).flatMap((g) => g.items);
  ok(v.may && items.some((x) => x.id === "ink") && items.some((x) => x.id === "sw:traps"), "her owner sees her Companion's switches");
  ok(v.disp && v.disp.who === whoWas && v.disp.whoOpts.length >= 6 && v.disp.whoOpts.every((o) => o.label) && v.disp.doses.length > 5 && v.disp.doses.every((d) => d.label && d.on === true), "...and her Dispensary's: who can dose her (in words), its clock, its doses");

  // changin' them
  P.local.length = 0;
  P.hid(OWNER, "deedSetsSet", { comp: { ink: true, "sw:traps": true, off: false } });
  ok(P.prefs.ink && P.sw.traps && P.asked.includes("traps on"), "her owner switches ink on, and asks the farm for traps");
  ok(P.local.some((h) => /changed your settings/.test(h) && /Farm can ink me/.test(h)) && D.st().ledger.some((e) => e.k === "set" && e.by === OWNER && /ink/.test(e.what)), "she's told, and it's in her Ledger");
  ok((P.last(OWNER, "deedSets").said || []).length === 2, "...and the owner's told what changed");
  const dose = v.disp.doses[0].id;
  P.hid(KEY, "deedSetsSet", { disp: { who: "any", clock: "real", off: { [dose]: true } } });
  ok(X.st().who === "any" && X.st().clock === "real" && X.st().off[dose] === true, "her keyholder sets her Dispensary: everyone may dose her, real time, one dose off");
  P.hid(KEY, "deedSetsSet", { disp: { who: "<script>" } });
  ok(X.st().who === "any", "rubbish is left out");

  // she narrows it
  ok(D.setSay(ME, "settings", "owner") === null, "she keeps it to her owner");
  P.hid(KEY, "deedSetsSet", { comp: { gear: true } });
  ok(!P.prefs.gear && P.last(KEY, "deedSets").may === false, "her keyholder can't now");

  // her safeword puts it back
  P.prefs.ink = true;
  P.hid(OWNER, "deedSetsSet", { comp: { gear: true } });
  P.sw.traps = false;   // (she changed that one herself)
  P.local.length = 0;
  D.safeword("deed");
  ok(!P.prefs.ink && !P.prefs.gear && X.st().who === whoWas && X.st().clock !== "real" && !X.st().off[dose], "her safeword: ink and gear back off, the Dispensary back as it was");
  ok(P.sw.traps === false && !P.asked.includes("traps off"), "...but not the farm switch she'd changed herself since");
  ok(P.local.some((h) => /back as they were/.test(h)), "...and she's told");
  D.safeword("deed");
  ok(!P.prefs.ink, "(said again: nothin' more to put back)");

  // hardcore: any keyholder, and it holds
  D.lock(3);
  ok(D.hardOn(), "she locks herself in");
  P.hid(KEY, "deedSetsSet", { comp: { gear: true } });
  ok(P.prefs.gear === true, "in hardcore her keyholder may, whatever she'd said");
  P.hid(LOVER, "deedSetsSet", { comp: { ink: true } });
  ok(!P.prefs.ink, "...not her lover");
  D.safeword("deed");
  ok(P.prefs.gear === true, "in hardcore the safeword leaves it as her keyholder set it");

  // a keyholder's own side: what comes back is cleaned
  D.askSets(PEER);
  P.hid(PEER, "deedSets", { may: true, hard: false, comp: [{ id: "farm", name: "<img src=x>", items: [{ id: "ink", label: "Farm can ink me", on: true, hint: "x".repeat(500) }, { id: "", label: "nope" }] }], disp: { who: "owner", clock: "online", whoOpts: [{ id: "owner", label: "My owner" }], doses: [{ id: "fillout", label: "Fill-Out", on: false }] } });
  const T = D.theirSets(PEER);
  ok(T && T.may && T.comp[0].items.length === 1 && T.comp[0].items[0].hint.length <= 160 && T.disp.doses[0].on === false, "her keyholder's Deed keeps their answer, cleaned");
  P.hid(STRANGER, "deedSets", { may: true, comp: [] });
  ok(!D.theirSets(STRANGER), "an answer nobody asked for is dropped");

  // the keyholder's screen: their page → their settings
  P.hid(PEER, "deedHi", { ver: "0.22.0" });
  D.openFrom(PEER); await wait(100);
  const R = P.w.document.getElementById("farmhand-deed").shadowRoot;
  ok(/Their settings/.test(R.textContent), "their Deed page has a settings card");
  const btn = [...R.querySelectorAll("button")].find((b) => /Open their settings/.test(b.textContent));
  ok(btn && !btn.disabled, "...open to them while they're in the room with the Deed");
  P.sent.length = 0; btn.click(); await wait(100);
  ok(P.last(PEER, "deedSetsAsk"), "openin' it asks their Deed");
  P.hid(PEER, "deedSets", { may: true, hard: false, comp: [{ id: "farm", name: "What the farm may do to them", items: [{ id: "ink", label: "Farm can ink me", on: false }] }, { id: "switches", name: "The farm's switches", items: [{ id: "sw:traps", label: "Traps", on: true, hint: "Traps can catch you" }] }],
    disp: { who: "owner", clock: "online", whoOpts: [{ id: "owner", label: "My owner" }, { id: "any", label: "Everyone, blacklist too" }], doses: [{ id: "fillout", label: "Fill-Out", on: true }] } });
  await wait(100);
  ok(/Farm can ink me/.test(R.textContent) && /The farm's switches/.test(R.textContent) && /Who can dose them/.test(R.textContent) && /Fill-Out/.test(R.textContent) && /Their Rule book/.test(R.textContent), "...their Companion's switches, their Dispensary's, and the way to their Rule book");
  const ink = [...R.querySelectorAll("label")].find((l) => /Farm can ink me/.test(l.textContent)).querySelector("input");
  ink.click(); await wait(50);
  const s1 = P.last(PEER, "deedSetsSet");
  ok(s1 && s1.comp && s1.comp.ink === true, "tickin' one sends their Deed the change");
  const sel = R.querySelector("select[aria-label='Who can dose them']");
  sel.value = "any"; sel.dispatchEvent(new P.w.Event("change", { bubbles: true })); await wait(50);
  const s2 = P.last(PEER, "deedSetsSet");
  ok(s2 && s2.disp && s2.disp.who === "any", "...and so does pickin' who can dose them");
  P.hid(PEER, "deedSets", { may: false });
  await wait(100);
  ok(/doesn't let you change/.test(R.textContent), "their Deed says no: the page says so");
  D.closeWindow();

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
