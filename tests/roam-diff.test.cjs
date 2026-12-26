// THE WHISTLE HEARS THE FARM GIRL'S CHANGES (Dec 25). YunFag: "i use roam to go out 30 min, but the farm keep pull me
// back after 30 seconds". After the first whole panel the farm girl sends only what changed (Oct 26), and the
// Companion's whistle (homeward.js) only read whole panels: a pass bought and started on the farm never reached it, so
// it thought they'd walked out with none and whistled them home. Here the real Companion gets a whole panel, then the
// pass as changes, and keeps it; and a computer whose clock is hours off still keeps the right half hour.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { out(m + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const src = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");
const BOT = 260239;
const ROAM = { left: 0, of: 0, until: 0, price: 30, safe: false, mins: 30, perm: true, ends: 0, room: "B&B Farm", space: "X", by: [BOT], props: [] };
const STATE = { name: "Oink", onBooks: true, roles: ["LIVESTOCK"], tier: "new", species: "pig", gender: "female", staff: false, keys: [], switches: {}, ribbons: 200, roam: ROAM };

function page() {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.__FARMHAND_TEST__ = true;
  w.console.warn = () => {}; w.console.log = () => {};
  w.CurrentScreen = "ChatRoom"; w.ChatRoomData = { Name: "B&B Farm" };
  w.Player = { MemberNumber: 500, Name: "Oink", Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: BOT }];
  w.ServerSend = (ev, d) => sent.push([ev, d]);
  w.ChatRoomMessage = () => {}; w.CommandCombine = () => {}; w.ChatRoomSendLocal = () => {};
  w.fetch = async () => ({ ok: false, status: 404 });
  w.eval(src);
  const bot = (d) => w.ChatRoomMessage({ Sender: BOT, Type: "Hidden", Content: "FarmhandMsg", Dictionary: Object.assign({ v: 2 }, d) });
  const home = () => { try { return JSON.parse(w.localStorage.getItem("fhc-home@500")); } catch (e) { return null; } };
  return { w, sent, bot, home };
}

(async () => {
  // the farm girl's clock and this one agree
  {
    const P = page(); await wait(2500);
    P.bot({ type: "welcome", ver: "0.140.0", name: "Oink", proto: 2 });
    P.bot({ type: "state", state: Object.assign({ at: Date.now() }, STATE), seq: 1 });
    await wait(100);
    ok(P.home() && P.home().left === 0 && !P.home().until, "a whole panel: the whistle keeps their roam rules (no pass yet)");
    P.bot({ type: "stateDiff", set: { ribbons: 170, roam: Object.assign({}, ROAM, { left: 1, of: 1 }) }, del: [], base: 1, seq: 2, at: Date.now() });
    await wait(100);
    ok(P.home().left === 1, "a pass bought (sent as a change): the whistle knows they hold one");
    const until = Date.now() + 30 * 60000;
    P.bot({ type: "stateDiff", set: { roam: Object.assign({}, ROAM, { left: 0, of: 0, until }) }, del: [], base: 2, seq: 3, at: Date.now() });
    await wait(100);
    ok(P.home().until === until && P.home().left === 0, "...and started (a change too): the whistle has its half hour");
    P.bot({ type: "stateDiff", set: { ribbons: 169 }, del: [], base: 3, seq: 4, at: Date.now() });
    await wait(100);
    ok(P.home().until === until, "a change that isn't the roam leaves it be");
    P.bot({ type: "stateDiff", set: {}, del: ["roam"], base: 4, seq: 5, at: Date.now() });
    await wait(100);
    ok(!P.home(), "the summonin' contract gone (a change that takes the roam away): nothin' kept");
  }
  // this computer's clock eight hours ahead of hers
  {
    const AHEAD = 8 * 3600000, real = Date.now, P = page();
    P.w.Date.now = () => real() + AHEAD;
    await wait(2500);
    P.bot({ type: "welcome", ver: "0.140.0", name: "Oink", proto: 2 });
    P.bot({ type: "state", state: Object.assign({ at: real() }, STATE, { roam: Object.assign({}, ROAM, { left: 1, of: 1 }) }), seq: 1 });
    await wait(100);
    const until = real() + 30 * 60000;
    P.bot({ type: "stateDiff", set: { roam: Object.assign({}, ROAM, { left: 0, of: 0, until }) }, del: [], base: 1, seq: 2, at: real() });
    await wait(100);
    const h = P.home();
    ok(h && Math.abs(h.until - (until + AHEAD)) < 61000 && h.off === AHEAD, "eight hours ahead: her half hour is moved onto this clock, not over before it starts");
  }
  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
