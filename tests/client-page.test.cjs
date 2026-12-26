// THE BC CLIENT'S FARM PAGE (Dec 20). Laynie, Dec 19: "build in some of the logic and such for the dispensary and the
// farmhand companion into the launcher". In her desktop client the Companion and the Dispensary hand the client a short
// look at you, their switches, and alerts (extension/src/clientpage.js, dispensary/src/clientpage.js). Here: they do,
// every change goes through the same doors their own pages use, hardcore keeps what it locks, and nothin' private
// (the record, the staff log, the herd, keys) ever goes.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const fakeClient = (w) => { const C = { prov: {}, notes: [], changed: 0 };
  w.__bccAgent = { provide: (id, p) => { C.prov[id] = p; return true; }, changed: () => { C.changed++; }, notify: (id, n) => { C.notes.push([id, n]); return true; } };
  return C; };

(async () => {
  // ── the Companion ──
  {
    const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
    const w = dom.window, sent = [];
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.__FARMHAND_TEST__ = true;
    w.console.warn = () => {}; w.console.log = () => {};
    w.CurrentScreen = "ChatRoom";
    w.Player = { MemberNumber: 500, Name: "Moo", Appearance: [], AudioSettings: { Volume: 0 } };
    w.ChatRoomCharacter = [w.Player, { MemberNumber: 260239 }];
    w.ServerSend = (ev, d) => sent.push([ev, d]);
    w.ChatRoomMessage = () => {}; w.ChatRoomSendLocal = () => {}; w.CommandCombine = () => {};
    w.fetch = async () => ({ ok: false, status: 404 });
    const C = fakeClient(w);
    w.eval(fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8"));
    await wait(2500);
    const bot = (d) => w.ChatRoomMessage({ Sender: 260239, Type: "Hidden", Content: "FarmhandMsg", Dictionary: { v: 2, ...d } });
    const cmds = () => sent.filter((s) => s[1] && s[1].Content === "FarmhandMsg" && s[1].Dictionary.type === "cmd").map((s) => s[1].Dictionary.text);
    bot({ type: "welcome", ver: "0.124.0", name: "Moo", proto: 2 });
    bot({ type: "state", state: { name: "Moo", onBooks: true, roles: ["LIVESTOCK"], tier: "prime", species: "cow", ribbons: 9, switches: { breedable: true, traps: false, forced: false },
      milk: { ml: 800, cap: 1000, grade: "A" }, quota: { ml: 400, goal: 500, streak: 3 }, heatUntil: Date.now() + 3600000, now: [{ icon: "🔥", text: "in heat", until: Date.now() + 3600000 }],
      logReader: true, logWho: "SECRETLOGWHO", log: [{ text: "SECRETLOG" }], herd: [{ name: "SECRETHERD" }], mail: [{ text: "SECRETMAIL" }], keys: ["SECRETKEY"] } });
    await wait(300);
    const P = C.prov.FarmhandCompanion;
    ok(!!P && P.name === "Farmhand Companion", "in the client, the Companion hands over its page");
    const S = P.state(), set = P.settings(), all = JSON.stringify([S, set]);
    ok(S.cards.some((c) => /Moo/.test(c.title)) && /800 ml of 1 L/.test(all) && /in heat/.test(all), "...a short look at you: milk, heat, what's on you right now");
    ok(!/SECRET/.test(all), "...and nothin' private: no record, no staff log, no herd, no mail, no keys");
    ok(set.some((x) => x.key === "sw:breedable" && x.value === true) && set.some((x) => x.key === "sw:traps" && x.value === false) && !set.some((x) => x.key === "sw:forced"), "...your farm switches, as the farm has them (not staff's on-call)");
    ok(set.some((x) => x.key === "pref:gear") && set.some((x) => x.key === "pref:noFace" && x.label === "Farm can set my face") && !set.some((x) => x.key === "pref:off"), "...your own switches (and never the one that turns the Companion off)");
    let r = P.set("sw:breedable", false);
    ok(r.ok && cmds().includes("breedable off"), "flippin' a farm switch sends the very command you'd type");
    ok(!P.set("sw:nope", true).ok && !P.set("sw:../x", true).ok, "...and nothin' it doesn't know");
    P.set("pref:gear", true);
    ok(P.settings().find((x) => x.key === "pref:gear").value === true, "your own switch changes like it does in ⚙ Settings");
    P.set("pref:noFace", false);
    ok(P.settings().find((x) => x.key === "pref:noFace").value === false, "...a 'no…' one the right way round");
    // hardcore (the Dispensary's): frozen
    w.FarmhandDispensary = { hard: () => ({ on: true, until: 0, due: 0 }) };
    r = P.set("pref:gear", false);
    ok(!r.ok && /Hardcore/.test(r.why) && P.settings().find((x) => x.key === "pref:gear").value === true, "in hardcore your own switches stay put, and it says why");
    ok(P.settings().filter((x) => /^sw:/.test(x.key)).every((x) => x.locked), "...and the farm switches show locked");
    delete w.FarmhandDispensary;
    // for her keyholders, through The Farmhand's Deed (Dec 25): what the farm may do to her, and the farm's switches
    const FC = w.FarmhandCompanion, rp = FC.remotePrefs();
    const items = rp.flatMap((g) => g.items);
    ok(rp.length === 3 && rp.some((g) => g.id === "needs") && items.some((x) => x.id === "gear" && x.on === true) && items.some((x) => x.id === "sw:traps" && x.on === false) && !items.some((x) => x.id === "off"), "her keyholders' view: the farm's 'may' switches, her needs and clicker (Dec 25), and the farm switches (never whether the Companion runs)");
    const said = FC.setRemotePrefs({ ink: true, "sw:traps": true, off: true, "sw:nope": true });
    ok(said.length === 2 && cmds().includes("traps on") && FC.remotePrefs().flatMap((g) => g.items).find((x) => x.id === "ink").on === true, "their word: ink on, and traps asked of the farm girl; the Companion's own on-switch and unknown ones left be");
    ok(FC.hardPrefs().off.on === true, "...and the Companion stays on");
    bot({ type: "notice", text: "Your udders are achin' full." });
    bot({ type: "ask", kind: "milk", text: "Can the farm milk you now?" });
    await wait(100);
    const notes = C.notes.filter((n) => n[0] === "FarmhandCompanion");
    ok(notes.some((n) => /udders are achin'/.test(n[1].body) && !n[1].important), "a farm notice becomes an alert");
    ok(notes.some((n) => /milk you now/.test(n[1].body) && n[1].important), "...and the farm askin' you somethin' is one that matters");
    bot({ type: "reply", text: "Here's your answer." });
    await wait(50);
    ok(!C.notes.some((n) => /your answer/.test(n[1].body)), "an answer to your own command isn't an alert");
  }

  // ── the Dispensary ──
  {
    const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
    const w = dom.window, sent = [];
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.console.log = () => {};
    w.__FARMHAND_TEST__ = true; w.CurrentScreen = "ChatRoom";
    w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
    w.Player = { MemberNumber: 600, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: 700 }, Lovership: [], WhiteList: [], FriendList: [], BlackList: [],
      ArousalSettings: { Active: "Hybrid", Progress: 50 }, IsPlayer: () => true, HasPenis: () => false, Appearance: [] };
    w.ChatRoomCharacter = [w.Player];
    w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
    w.ChatRoomSendLocal = () => {}; w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.CharacterSetFacialExpression = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
    w.ChatRoomMessage = function () {}; w.ActivityOrgasmPrepare = function () {}; w.ActivityOrgasmStart = function () {}; w.ActivityOrgasmStop = function () {};
    w.ActivitySetArousalTimer = function () {}; w.ActivitySetArousal = function () {}; w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {}; w.ChatRoomSync = function () {};
    w.ActivityFemale3DCG = []; w.ActivityFemale3DCGOrdering = []; w.ActivityCheckPrerequisite = () => true; w.ActivityDictionaryText = (k) => "MISSING TEXT " + k; w.PreferenceGetActivityFactor = () => 2;
    const C = fakeClient(w);
    w.eval(fs.readFileSync(path.join(__dirname, "../dist/farmhand-dispensary.user.js"), "utf8"));
    await wait(1400);
    const P = C.prov.FarmhandDispensary, D = w.__disp;
    ok(!!P && /Dispensary/.test(P.name), "in the client, the Dispensary hands over its page");
    const set = P.settings();
    ok(set.some((x) => x.key === "who" && x.choices.length === 8) && set.some((x) => x.key === "clock") && set.filter((x) => /^dose:/.test(x.key)).length > 5 && set.some((x) => x.key === "screen"), "...who can dose you, the clock, every dose, what's on your screen");
    ok(!set.some((x) => /keys|keyholder/i.test(x.key)) && !/hardLog|wards/.test(JSON.stringify(P.state())), "...never your keys or the hardcore log");
    ok(P.set("who", "me").ok && D.st().who === "me", "a change on the Farm page is the same change its own page makes");
    ok(!P.set("who", "bogus").ok && D.st().who === "me", "...and only one of its own choices");
    const dose = set.find((x) => /^dose:/.test(x.key) && !x.locked);
    ok(P.set(dose.key, false).ok && D.st().off[dose.key.slice(5)] === true && P.set(dose.key, true).ok && !D.st().off[dose.key.slice(5)], "a dose switched off, and back on");
    ok(P.set("cravings", true).ok && D.st().cravings > 0 && P.set("cravings", false).ok && D.st().cravings === 0, "cravings go on as the page puts them on (from now)");
    // hardcore
    D.st().hard = { on: true, since: Date.now(), until: Date.now() + 86400000 };
    const r = P.set("who", "any");
    ok(!r.ok && /Hardcore/.test(r.why) && D.st().who === "me", "in hardcore what it locks stays locked, and it says why");
    ok(P.set("screen", false).ok && D.st().screen === false, "...but what only changes your own screen is still yours");
    ok(P.settings().filter((x) => x.key === "who" || /^dose:/.test(x.key)).every((x) => x.locked), "...and the locked ones show locked");
    // alerts
    w.dispatchEvent(new w.CustomEvent("farmhand-dispensary", { detail: { type: "dose", id: dose.key.slice(5), on: true, x: 1, p: 1 } }));
    await wait(50);
    ok(C.notes.some((n) => n[0] === "FarmhandDispensary" && /took hold/.test(n[1].title)), "a dose takin' hold is an alert");
  }

  // ── in a plain browser: nothin' at all ──
  const src = fs.readFileSync(path.join(__dirname, "../extension/src/clientpage.js"), "utf8") + fs.readFileSync(path.join(__dirname, "../dispensary/src/clientpage.js"), "utf8");
  ok(/if \(!A\) return null;/.test(src) && /if \(!A\) return;/.test(src), "without the client, neither does a thing");
  out(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
})();
