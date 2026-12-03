// ROOM IN THE BELLY, THE DISPENSARY'S SIDE (Dec 2; Laynie: "add some more cum capacity boosting items in the dispensary,
// following the ml, l, or gallons and dosing multipliers"). A Capacity Serum makes as much room as it says for good, a
// Stretch Tonic for an hour, worn capacity gear while it's on, a belly trainer for good every 12 hours worn; room made
// for good waits for the farm girl and goes to her with the loads, and her word for it comes back.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const src = fs.readFileSync(path.join(__dirname, "../dist/farmhand-dispensary.user.js"), "utf8");
const ME = 600, OWNER = 700, LOVER = 701, STRANGER = 900, BOT = 260239, MIN = 60000;

async function boot(settings) {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [], events = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true; w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { MemberNumber: ME, Name: "Hana", ExtensionSettings: settings || {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 20 }, IsPlayer: () => true, HasPenis: () => false, HasVagina: () => true, Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: OWNER, Name: "Mistress", Appearance: [], IsPlayer: () => false, HasPenis: () => true }, { MemberNumber: LOVER, Name: "Rex", Appearance: [], IsPlayer: () => false, HasPenis: () => true }];
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h).replace(/<[^>]+>/g, ""));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.CharacterSetFacialExpression = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ActivityOrgasmPrepare = function () {}; w.ActivityOrgasmStart = function () {}; w.ActivityOrgasmStop = function () {};
  w.ActivitySetArousalTimer = function () {}; w.ActivitySetArousal = function (C, n) { C.ArousalSettings.Progress = n; };
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {}; w.ChatRoomSync = function () {};
  w.ActivityFemale3DCG = []; w.ActivityFemale3DCGOrdering = []; w.ActivityCheckPrerequisite = () => true; w.ActivityDictionaryText = (k) => "MISSING TEXT " + k; w.PreferenceGetActivityFactor = () => 2;
  w.InventoryPrerequisiteMessage = () => "";
  w.addEventListener("farmhand-dispensary", (e) => events.push(e.detail));
  w.eval(src); await wait(1300);
  return { w, sent, local, events, D: w.__disp };
}
const crafted = (group, asset, name, desc, by, byName) => ({ Asset: { Name: asset, Group: { Name: group }, Description: asset }, Craft: { Name: name, Description: desc || "", MemberNumber: by, MemberName: byName || "" }, Property: {} });
const room = (sent, from) => sent.slice(from || 0).filter(([e, d]) => e === "ChatRoomChat" && d && d.Type === "Action").map(([, d]) => (d.Dictionary.find((x) => x.Tag === "msg") || {}).Text).join(" | ");
const inject = (w, from, item) => { const C = w.ChatRoomCharacter.find((c) => c.MemberNumber === from); C.Appearance = [item]; w.ChatRoomMessage({ Type: "Activity", Sender: from, Content: "ChatOther-ItemArms-Inject", Dictionary: [{ ActivityName: "Inject" }, { TargetCharacter: ME }] }); };
const sip = (w, from, item) => { const C = w.ChatRoomCharacter.find((c) => c.MemberNumber === from); C.Appearance = [item]; w.ChatRoomMessage({ Type: "Activity", Sender: from, Content: "ChatOther-ItemMouth-SipItem", Dictionary: [{ ActivityName: "SipItem" }, { TargetCharacter: ME }] }); };
const toFarm = (sent, from) => sent.slice(from || 0).map(([, d]) => d).filter((d) => d && d.Content === "FarmhandMsg" && d.Dictionary && d.Dictionary.type === "dispSeed").pop();
const farmSays = (w, dict) => w.ChatRoomMessage({ Type: "Hidden", Sender: BOT, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2 }, dict) });

(async () => {
  let { w, sent, local, D } = await boot();
  let I = D.seed();
  ok(I.cap === 200 && I.room && I.room.own === 200, "a belly holds 200 mL to start (" + I.cap + ")");

  // ── a Capacity Serum: as much as it says, times its x, for good ──
  let n = sent.length;
  inject(w, OWNER, crafted("ItemHandheld", "MedicalInjector", "Capacity Serum", "2 L x3", OWNER, "Mistress"));
  await wait(1700);
  I = D.seed();
  ok(I.cap === 6200 && I.room.wait === 6000, "Capacity Serum 2 L x3 from her Mistress: six litres more, waitin' for the farm girl (" + I.cap + ")");
  ok(/1\.6 gallons/.test(room(sent, n)), "...and the room hears it, in its own words (" + room(sent, n).slice(0, 120) + ")");

  // ── a Stretch Tonic: room for an hour ──
  n = sent.length;
  sip(w, LOVER, crafted("ItemHandheld", "GlassFilled", "Stretch Tonic", "half a gallon", LOVER, "Rex"));
  await wait(1700);
  I = D.seed();
  ok(I.room.tonic === 1893 && I.cap === 6200 + 1893 && I.room.until > Date.now() + 55 * MIN && I.room.wait === 6000, "a Stretch Tonic, half a gallon: that much more for the hour, none of it for good (" + I.cap + ")");
  ok(/for the hour|for an hour|for now|won't stay|this hour/.test(room(sent, n)), "...and the room hears that it won't last (" + room(sent, n).slice(0, 120) + ")");
  D.give("stretch", { by: LOVER, x: 2, p: "1000" });
  ok(D.seed().room.tonic === 3893, "...another tonic x2 adds on (" + D.seed().room.tonic + ")");

  // ── worn: gear that says capacity, as much as it says while it's on; a belly trainer, for good every 12 hours ──
  w.Player.Appearance = [crafted("ItemPelvis", "LeatherBelt", "Capacity Belt", "a litre, x2", ME, "Hana")];
  await wait(3200);
  I = D.seed();
  ok(I.room.worn === 2000 && I.cap === 6200 + 3893 + 2000, "her own Capacity Belt, a litre x2: two litres while it's on (" + I.room.worn + ")");
  w.Player.Appearance = [crafted("ItemPelvis", "LeatherBelt", "Capacity Belt", "a litre, x2", STRANGER, "Nobody")];
  await wait(3200);
  ok(D.seed().room.worn === 0, "...the same from somebody not on her list: nothin'");
  w.Player.Appearance = [crafted("ItemTorso", "LatexCorset", "Belly Trainer", "500 ml", OWNER, "Mistress")];
  await wait(3200);
  n = sent.length; D.seedTick(Date.now());
  ok(D.seed().room.trainers === 1 && D.seed().room.worn === 0 && /Belly Trainer/.test(room(sent, n)), "a Belly Trainer goes on: no room just for wearin' it, and the room hears it start (" + room(sent, n).slice(0, 100) + ")");
  D.st().seed.trainMs = 12 * 60 * MIN - 1000;
  n = sent.length; D.seedTick(Date.now() + MIN);
  I = D.seed();
  ok(I.room.wait === 6500 && I.room.own === 6700 && I.room.trainH === 0, "...twelve hours in it: 500 mL more for good, waitin' for the farm girl with the rest (" + I.room.own + ")");
  ok(/500 mL/.test(room(sent, n)), "...and the room hears it (" + room(sent, n).slice(0, 110) + ")");
  w.Player.Appearance = [];
  await wait(3200);

  // ── the tonic wears off: what doesn't fit any more spills ──
  const S0 = D.st().seed; S0.h.vulva.ml = 9000; S0.h.vulva.by = { [OWNER]: 9000 }; S0.capT.until = Date.now() - 1000;
  n = sent.length; D.seedTick(Date.now() + 1000);
  I = D.seed();
  ok(I.room.tonic === 0 && I.belly <= I.cap + 1 && I.cap === 6700, "the tonic wears off: her belly holds what it did, and the rest spills (" + I.belly + " of " + I.cap + ")");
  ok(/tonic|room goes|spill|gush|runs out/.test(room(sent, n)), "...and the room sees it (" + room(sent, n).slice(0, 110) + ")");

  // ── the farm girl: the room made for good goes with the loads, and her word comes back ──
  D.give("stretch", { by: ME, x: 1, p: "3000" });
  w.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", Appearance: [], IsPlayer: () => false });
  n = sent.length; D.seedSend();
  const m1 = toFarm(sent, n);
  ok(m1 && m1.Dictionary.cap === 6500 && m1.Dictionary.capT && m1.Dictionary.capT.ml === 3000, "with her here, the 6.5 L made for good goes to her, and the tonic that's in Hana");
  ok(D.seed().room.own === 6700 && D.seed().room.wait === 6500, "...still counted while it's on its way");
  farmSays(w, { type: "dispSeedOk", id: m1.Dictionary.id, seed: { held: { vulva: 6000, butt: 0, mouth: 0 }, cap: 9900, capB: 6900, capT: { ml: 3000, until: Date.now() + 59 * MIN }, by: OWNER, nm: "Mistress" } });
  await wait(30);
  I = D.seed();
  ok(I.room.wait === 0 && I.room.own === 6900 && I.cap === 6900 + 3000, "...she has it: her word for Hana's own room, and the tonic on top (" + I.cap + ")");
  n = sent.length; D.seedTick(Date.now()); await wait(30);
  ok(!toFarm(sent, n), "...and nothin' more goes till there's somethin' new");

  // not on her books: the room stays Hana's, waitin', and isn't sent again and again
  D.give("capacity", { by: ME, x: 1, p: "1000" });
  await wait(1700);
  const m2 = toFarm(sent, n);
  ok(m2 && m2.Dictionary.cap === 1000, "a Capacity Serum with her here goes to her at once");
  farmSays(w, { type: "dispSeedOk", id: m2.Dictionary.id, none: "books" });
  await wait(30);
  ok(D.seed().room.wait === 1000 && D.seed().room.own === 7900, "...she can't book it: it stays Hana's, waitin'");
  n = sent.length; D.seedTick(Date.now() + 5000); D.seedTick(Date.now() + 10000); await wait(30);
  ok(!toFarm(sent, n), "...and isn't sent again every few seconds");
  w.ChatRoomCharacter.pop();

  // a Capacity Serum on the farm, with her here, is hers to read
  w.ChatRoomCharacter.push({ MemberNumber: BOT, Name: "Farm Girl", Appearance: [], IsPlayer: () => false });
  const own0 = D.seed().room.own;
  inject(w, OWNER, crafted("ItemHandheld", "MedicalInjector", "Capacity Serum", "5 L", OWNER, "Mistress"));
  await wait(1700);
  ok(D.seed().room.own === own0, "on the farm with her there, a Capacity Serum is the farm girl's (she reads it herself)");
  w.ChatRoomCharacter.pop();

  out(fails ? "\n❌ " + fails + " failed" : "\n✅ all good"); process.exit(fails ? 1 : 0);
})();
