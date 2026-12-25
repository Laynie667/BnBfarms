const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, "..");
const deedSrc = fs.readFileSync(path.join(ROOT, "dist/farmhand-deed.user.js"), "utf8");
const BOT = 260239, PROP2 = 232922, ME = 600, OWNER = 700, LOVER = 701, FRIEND = 703, STRANGER = 705, KEY = 707, KEY2 = 708;

function page(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.warn = () => {}; w.console.log = () => {};
  w.__FARMHAND_TEST__ = true;
  w.CurrentScreen = "ChatRoom";
  w.LZString = { compressToBase64: (t) => Buffer.from(t).toString("base64"), decompressFromBase64: (t) => Buffer.from(t, "base64").toString() };
  w.Player = { ID: 0, MemberNumber: ME, Name: "Hana", ExtensionSettings: {}, Ownership: { MemberNumber: OWNER }, Lovership: [{ MemberNumber: LOVER }], WhiteList: [], FriendList: [FRIEND], BlackList: [],
    ArousalSettings: { Active: "Hybrid", Progress: 0 }, IsPlayer: () => true, Appearance: [] };
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], IsPlayer: () => false });
  w.ChatRoomCharacter = [w.Player, C(OWNER, "Mistress"), C(LOVER, "Lov"), C(FRIEND, "Fren"), C(STRANGER, "Stranger"), C(KEY, "Keya"), C(KEY2, "Keyb"), C(BOT, "Farm Girl")];
  w.ChatRoomData = { Name: "Hana Barn", Description: "Moo", Background: "BarnInterior", Limit: 12, Admin: [ME], Whitelist: [OWNER], Ban: [STRANGER], BlockCategory: ["Leashing"],
    Game: "", Visibility: ["All"], Access: ["All"], Language: "EN", Space: "X", MapData: { Type: "Always", Fog: true, Tiles: "abc", Objects: "def" }, Custom: { ImageURL: "https://x/y.png" } };
  w.ChatRoomGetSettings = (r) => Object.fromEntries(["Name", "Description", "Admin", "Whitelist", "Ban", "Background", "Limit", "Game", "Visibility", "Access", "BlockCategory", "Language", "Space", "MapData", "Custom"].map((k) => [k, r[k]]));
  w.ChatRoomPlayerIsAdmin = () => w.ChatRoomData.Admin.includes(ME);
  w.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  w.ChatRoomSendLocal = (h) => local.push(String(h));
  w.CommandCombine = () => {}; w.ServerPlayerExtensionSettingsSync = () => {}; w.PreferenceRegisterExtensionSetting = () => {};
  w.ChatRoomMessage = function () {}; w.ServerAccountBeep = function () {};
  w.ChatRoomSync = function () {}; w.ServerInfo = function () {};
  w.ChatRoomSafewordRevert = function () {}; w.ChatRoomSafewordRelease = function () {};
  w.CharacterSetFacialExpression = function () {};
  const poses = [], whispers = [];
  w.PoseCanChangeUnaided = () => !o.tied; w.PoseSetActive = (c, p) => { poses.push(p); }; w.ChatRoomCharacterUpdate = () => {};
  w.ChatRoomSendWhisper = (t, m) => { whispers.push([t, m]); };
  const drone = [];
  w.FarmhandCompanion = { droneShift: (k, h) => { drone.push(["on", k, h]); return { ok: true }; }, droneShiftEnd: () => { drone.push(["off"]); return { ok: true }; } };
  w.InformationSheetMenuButtons = function () { return []; };
  w.confirm = () => true;
  w.eval(deedSrc);
  const hid = (from, type, data) => w.ChatRoomMessage({ Type: "Hidden", Sender: from, Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2, type }, data || {}) });
  const to = (mn, type) => sent.filter(([e, d]) => e === "ChatRoomChat" && d.Content === "FarmhandMsg" && d.Target === mn && d.Dictionary.type === type).map(([, d]) => d.Dictionary);
  const root = () => { const h = w.document.getElementById("farmhand-deed"); return h ? h.shadowRoot : null; };
  const text = () => { const r = root(); return r ? r.textContent : ""; };
  const click = (label) => { const r = root(); const b = r && [...r.querySelectorAll("button")].find((x) => x.textContent.includes(label)); if (b) b.click(); return !!b; };
  return { w, sent, local, hid, to, root, text, click, poses, whispers, drone, D: () => w.__deed };
}

// SHIFTS (Dec 25): time she belongs to the farm as somethin' (livestock, a farmhand, a drone). Days and hours (clocks
// in by itself while she's on), a set length, or hours a week. Time counts only while she's on; pauses; leavin' early
// while on breaks "Keep your shifts"; a keyholder lets her off; the safeword ends it and breaks nothin'.
(async () => {
  const P = page(); await wait(1300);
  const D = P.D();
  D.st().keys.push(KEY);
  const BOTC = P.w.ChatRoomCharacter.find((c) => c.MemberNumber === BOT);
  const d0 = new Date(), m = d0.getHours() * 60 + d0.getMinutes(), day = d0.getDay();
  const fm = Math.max(0, m - 1), tm = Math.min(1440, m + 30);
  ok(/isn't yours/.test(D.setPlan(STRANGER, "", { kind: "stock" })), "a stranger can't set her shifts");
  ok(D.setPlan(ME, "", { kind: "stock", name: "Morning milk", mode: "days", days: [day], from: fm, to: tm, pauses: 2 }) === "", "she sets a livestock shift for now, today");
  ok(D.setPlan(ME, "", { kind: "hand", mode: "len", mins: 30 }) === "" && D.setPlan(ME, "", { kind: "drone", dkind: "milking", mode: "week", hours: 3 }) === "", "and a half-hour farmhand shift, and three drone hours a week");
  const [sd, sl, sw] = D.shiftPlans();
  P.sent.length = 0;
  D.shiftTick();
  const n1 = D.onShift();
  ok(n1 && n1.id === sd.id && n1.kind === "stock" && P.to(BOT, "deedShift").pop().on === true && P.to(BOT, "deedShift").pop().kind === "stock", "inside its time, on the farm: it clocks in by itself, and the farm girl's told");
  ok(P.to(BOT, "deedShift").pop().dress === true, "and to dress her for it (on unless the shift says not)");
  ok(/already/.test(D.clockIn(sl.id, "button")), "one shift at a time");
  n1.last = Date.now() - 30000; D.shiftTick();
  ok(D.onShift().worked >= 29000, "time counts while she's on");
  ok(D.shiftPause() === "" && D.onShift().paused > 0 && D.onShift().pausesLeft === 1, "she pauses (one pause left)");
  const w1 = D.onShift().worked; D.onShift().last = Date.now() - 30000; D.shiftTick();
  ok(D.onShift().worked === w1, "paused: no time counts");
  D.shiftPause(); ok(!D.onShift().paused, "she's back");
  // the farm girl answers
  P.local.length = 0;
  P.hid(BOT, "deedShiftOk", { on: true, kind: "stock", said: "On shift as livestock, Hana." }); P.hid(STRANGER, "deedShiftOk", { on: true, said: "fake" }); await wait(50);
  ok(D.farmSaid().said === "On shift as livestock, Hana." && P.local.some((h) => /On shift as livestock, Hana/.test(h)) && !P.local.some((h) => /fake/.test(h)), "the farm girl says so (nobody else can)");
  // leavin' the farm early, with "Keep your shifts" on
  D.setRule(OWNER, "farm.shifts", { on: true });
  D.onShift().start = Date.now() - 120000;
  P.w.ChatRoomCharacter.splice(P.w.ChatRoomCharacter.indexOf(BOTC), 1);
  const br = D.tallyCount("broke");
  D.shiftTick();
  ok(!D.onShift() && D.tallyCount("shiftEarly") === 1 && D.tallyCount("broke") === br + 1 && D.tallyCount("shiftMs") > 0, "she leaves the farm mid-shift: left early, it breaks \"Keep your shifts\", the time worked still counts");
  P.w.ChatRoomCharacter.push(BOTC);
  D.shiftTick();
  ok(D.onShift() && D.onShift().id === sd.id, "back on the farm, still its time: it clocks in again");
  // her keyholder lets her off
  P.hid(STRANGER, "deedShiftOff", {});
  ok(!!D.onShift(), "a stranger can't let her off");
  P.hid(KEY, "deedShiftOff", {}); await wait(20);
  ok(!D.onShift() && D.tallyCount("shiftEarly") === 1 && D.tallyCount("broke") === br + 1, "her keyholder lets her off: over, nothin' broken");
  D.shiftTick();
  ok(!D.onShift(), "and it doesn't clock in again today");
  ok(/done today/.test(D.clockIn(sd.id, "button")), "not even by the button");
  // a set length, done
  ok(D.clockIn(sl.id, "button") === "" && D.onShift().need === 30 * 60000, "the half-hour farmhand shift, by the button");
  D.onShift().worked = 30 * 60000; D.shiftTick();
  ok(!D.onShift() && D.tallyCount("shifts") === 1 && D.st().ledger.some((e) => e.k === "shift" && /worked a farmhand shift/.test(e.what)), "its half hour worked: done, counted, written");
  // a drone's hours a week: the drone card runs it; clockin' out any time is fine
  ok(D.clockIn(sw.id, "button") === "" && P.drone.some((x) => x[0] === "on" && x[1] === "milking"), "three drone hours a week: the drone card's started, as a milking drone");
  D.onShift().last = Date.now() - 60000; D.shiftTick();
  ok(D.clockOut() === "" && !D.onShift() && D.tallyCount("shiftEarly") === 1 && D.tallyCount("shifts") === 2 && P.drone.some((x) => x[0] === "off"), "she clocks out when she likes: no harm, and the drone card's ended");
  ok(D.st().shifts.week.ms >= 59000, "its hours this week are kept");
  // the safeword
  D.clockIn(sl.id, "button");
  D.st().hard.on = false; D.safeword("deed");
  ok(!D.onShift() && D.tallyCount("shiftEarly") === 1 && D.tallyCount("broke") === br + 1, "her safeword ends a shift, and breaks nothin'");
  // not its time
  D.setPlan(ME, "", { kind: "stock", mode: "days", days: [(day + 3) % 7], from: 60, to: 120 });
  ok(/isn't time/.test(D.clockIn(D.shiftPlans()[3].id, "button")), "a days shift, not its day: it isn't time");
  // PART TWO: who sees and sets her shifts from their own Deed
  P.sent.length = 0;
  P.hid(STRANGER, "deedShiftsAsk", {}); P.hid(KEY, "deedShiftsAsk", {}); await wait(30);
  ok(P.to(STRANGER, "deedShifts").pop().no === true, "a stranger asks to see her shifts: no");
  const ks = P.to(KEY, "deedShifts").pop();
  ok(ks.plans.length === 4 && ks.set === false, "her keyholder sees them (but can't set them: her owner's say, by default)");
  P.hid(KEY, "deedShiftSet", { id: "", p: { kind: "stock" } }); await wait(30);
  ok(P.to(KEY, "deedShiftSaid").pop().ok === false && D.shiftPlans().length === 4, "her keyholder can't set one");
  P.local.length = 0;
  P.hid(OWNER, "deedShiftSet", { id: "", p: { kind: "hand", mode: "len", mins: 45, name: "Evening chores", dress: false } }); await wait(30);
  const ev = D.shiftPlans().find((x) => x.name === "Evening chores");
  ok(P.to(OWNER, "deedShiftSaid").pop().ok === true && ev && ev.mins === 45 && ev.dress === false && ev.by === OWNER, "her owner sets her a shift from their own Deed");
  ok(P.local.some((h) => /set a shift of yours: 45 min from clockin' in, as a farmhand/.test(h)) && D.st().ledger.some((e) => e.k === "shift" && /set a shift/.test(e.what)), "and she's told, and it's in her Ledger");
  P.hid(OWNER, "deedShiftDrop", { id: ev.id }); await wait(30);
  ok(!D.shiftPlans().some((x) => x.name === "Evening chores") && P.to(OWNER, "deedShifts").pop().plans.length === 4, "her owner takes it off again, and sees the list as it is");
  // and the other way: her Deed readin' somebody else's
  ok(D.askShifts(KEY), "she asks to see her keyholder's shifts");
  P.hid(KEY, "deedShifts", { set: true, plans: [{ id: "sabcdefg", kind: "drone", dkind: "milking", mode: "week", hours: 4 }, { id: "bad id", kind: "stock" }], now: { kind: "hand", name: "Lock-up", worked: 600000, left: 1200000 } }); await wait(30);
  const T = D.theirShifts(KEY);
  ok(T && T.set && T.plans.length === 1 && T.plans[0].dkind === "milking" && T.now.name === "Lock-up", "their answer's read (a bad shift left out)");
  P.hid(KEY, "deedHi", { ver: "0.20.0", re: 1 }); await wait(30);
  P.w.__deed.openFrom(KEY); await wait(250);
  ok(/Their shifts/.test(P.text()) && /On shift now: a farmhand, Lock-up/.test(P.text()) && /Set them a shift/.test(P.text()), "her page for them: their shifts, the one they're on, and settin' them one");
  P.w.FarmhandDeed.close && P.w.FarmhandDeed.close();
  // her say over them
  D.setSay(ME, "shifts", "key", false);
  ok(/isn't yours/.test(D.setPlan(ME, "", { kind: "stock" })), "her say given away: she can't change them");
  P.hid(KEY, "deedShiftSet", { id: "", p: { kind: "stock", mode: "len", mins: 30 } }); await wait(30);
  ok(P.to(KEY, "deedShiftSaid").pop().ok === true, "and her keyholder can, now");
  // the screen
  P.w.FarmhandDeed.open("shifts"); await wait(200);
  ok(/Your shifts/.test(P.text()) && /Morning milk/.test(P.text()) && /hours a week, any time, as a drone \(milking\)/.test(P.text()), "/deed shifts");
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
