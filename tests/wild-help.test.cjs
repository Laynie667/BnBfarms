// Wild traps, Dec 29: ?holler when a wild trap's kit has you (the room, the staff on duty and your own folk hear where you
// are), and the farm girl comes herself when nobody does: 45 minutes after a holler, or 2 hours on the farm in it.
const fs = require('fs'), path = require('path');
const store = {}; const sent = []; const handlers = {};
const S = (mn, name, extra) => Object.assign({ mn, name, roles: ["LIVESTOCK"], species: "cow", gender: "female", onDuty: true, herds: [], tempKeys: [], cover: [], limits: "", wildIn: true }, extra || {});
const ZONES = { barn1: { a: { X: 14, Y: 4 }, b: { X: 24, Y: 12 }, group: "barn" }, pasture: { a: { X: 26, Y: 14 }, b: { X: 38, Y: 2 }, group: "pasture" } };
store.bnb_ledger_v1 = JSON.stringify({ v: 4, people: {
  "221397": S(221397, "Laynie", { roles: ["PROPRIETOR"] }),
  "500": S(500, "Moo"), "600": S(600, "Hana"), "700": S(700, "Bess", { roles: ["FARMHAND"] }), "800": S(800, "Pip", { roles: ["FARMHAND"], onDuty: false })
}, applications: [], archive: {}, log: [], stuckLog: [], chores: [], wheel: [], spots: {}, zones: ZONES });
global.GM_getValue = (k, d) => k in store ? store[k] : d; global.GM_setValue = (k, v) => store[k] = v; global.GM_registerMenuCommand = () => {};
const doc = { body: { appendChild() {} }, createElement() { return { style: {}, addEventListener() {} }; }, addEventListener() {}, getElementById() { return null; }, visibilityState: 'visible' };
const at = (m, X, Y) => ({ MemberNumber: m, Name: 'N' + m, Appearance: [], MapData: { Pos: { X, Y }, PrivateState: {} } });
const chars = [at(260239, 1, 1), at(221397, 2, 30), at(500, 20, 8), at(600, 5, 30), at(700, 6, 30), at(800, 7, 30)];
const evts = {};
const W = { document: doc, addEventListener(e, f) { (evts[e] = evts[e] || []).push(f); }, dispatchEvent(ev) { (evts[ev.type] || []).forEach(f => f(ev)); },
  CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } }, location: { reload() {} }, alert() {}, prompt() {},
  ServerSend: (ev, d) => { sent.push([ev, d]); }, ServerSocket: { connected: true, on: (e, f) => handlers[e] = f },
  Player: { MemberNumber: 260239, FriendList: [] }, ChatRoomData: { Name: 'B&B Farm', Admin: [260239], MapData: { Type: 'Always' } }, ChatRoomCharacter: chars,
  ChatRoomPlayerIsAdmin: () => true, Commands: [] };
global.unsafeWindow = W; global.window = W; global.Blob = class {}; global.URL = { createObjectURL() {} };
const warns = []; global.console = { ...console, log: () => {}, warn: (...a) => warns.push(a.join(' ')) };
W.__FARMHAND_TEST__ = true; eval(fs.readFileSync(path.join(__dirname, '../dist/farmhand-bot.user.js'), 'utf8'));
const L = () => W.FarmhandLedger(), P = mn => L().people[mn];
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const words = (d) => String((d && d.Content) || '') + ' ' + String((d && d.Message) || '');
const to = (mn, n) => sent.slice(n).filter(([e, d]) => d && ((d.Target === mn) || (e === 'AccountBeep' && d.MemberNumber === mn))).map(([e, d]) => words(d)).join(' | ');
const room = (n) => sent.slice(n).filter(([e, d]) => d && (d.Type === 'Emote' || (d.Type === 'Whisper' && /^\(\*/.test(d.Content || '')))).map(([e, d]) => d.Content).join(' | ');
const say = async (mn, msg, ms) => { handlers.ChatRoomMessage({ Sender: mn, Type: 'Whisper', Content: msg, Target: 260239 }); await wait(ms || 1600); };
const kit = () => ({ arms: { label: 'Wild Trap Cuffs', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true } });
(async () => { await wait(3500); const cfg = W.__cfg; cfg.USER_COOLDOWN_S = 0; cfg.SEND_INTERVAL_MS = 1;
  ['Laynie', 'Moo', 'Hana', 'Bess', 'Pip'].forEach((nm, i) => chars[i + 1].Name = nm);
  let n;
  n = sent.length; await say(500, '?holler');
  ok(/Nothin' a wild trap left/.test(to(500, n)), 'nothin\' holdin\' them: ?holler says so');

  P(500).gear = kit(); L().people['500'].wildAlone = 0;
  n = sent.length; await say(500, '?holler');
  const r1 = room(n);
  ok(/Moo/.test(r1) && /the barn/.test(r1), 'stuck in the barn: the room hears Moo holler, and where');
  ok(/hollerin' for help from the barn/.test(to(700, n)) && /hollerin' for help/.test(to(221397, n)), 'the staff on duty hear it in their own chat (Bess, Laynie)');
  ok(!/hollerin' for help/.test(to(800, n)), 'staff off duty don\'t get the extra note (Pip)');
  ok(!/hollerin' for help/.test(to(600, n)), 'Hana (stock) only hears the room');
  ok(/farm girl will/.test(to(500, n)), 'Moo\'s told the farm girl comes if nobody does');
  n = sent.length; await say(500, '?holler');
  ok(/hollered already/.test(to(500, n)), 'once every ten minutes');

  // gagged: it comes out muffled
  P(500).wildHoller = 0;
  chars[2].Appearance = [{ Asset: { Name: 'BallGag', Group: { Name: 'ItemMouth' }, Effect: ['BlockMouth'], Block: [] }, Property: {} }];
  n = sent.length; await say(500, '?holler');
  ok(/[Mm]uffled|Mmmph|whimper and a shout/.test(room(n)), 'gagged: a muffled holler');
  chars[2].Appearance = [];

  // nobody comes: 45 minutes after the holler, the farm girl does
  P(500).wildHoller = Date.now() - 46 * 60000;
  n = sent.length; W.__wildHelpTick(); await wait(3500);
  ok(/farm girl/.test(room(n)) && /Moo/.test(room(n)), 'nobody came in 45 minutes: the farm girl comes');
  ok(!Object.values(P(500).gear || {}).some(g => g && g.src === 'wild'), '...and the kit comes off');
  ok(!P(500).wildHoller && !P(500).wildAlone, '...and the clocks reset');

  // two hours on the farm in it, never hollered: the same
  P(500).gear = kit(); P(500).wildAlone = 0; W.__wildHelpTick();
  P(500).wildAlone = 119 * 60000; n = sent.length; W.__wildHelpTick(Date.now() + 2 * 60000); await wait(3500);
  ok(/farm girl/.test(room(n)) && !Object.values(P(500).gear || {}).some(g => g && g.src === 'wild'), 'two hours on the farm in it: the farm girl frees them');

  // off the farm doesn't count
  P(500).gear = kit(); P(500).wildAlone = 0; const was = chars.splice(2, 1)[0];
  W.__wildHelpTick(); W.__wildHelpTick(Date.now() + 5 * 3600000);
  ok(!P(500).wildAlone && Object.values(P(500).gear || {}).some(g => g && g.src === 'wild'), 'off the farm: the clock doesn\'t run, and the kit stays');
  chars.splice(2, 0, was);
  ok(W.__wildWhere(500) === 'the barn', 'where: the barn (its wild label)');
  was.MapData.Pos = { X: 30, Y: 10 };
  ok(W.__wildWhere(500) === 'the pasture', 'where: the pasture');
  was.MapData.Pos = { X: 2, Y: 2 };
  ok(W.__wildWhere(500) === 'the farm', 'nowhere in particular: the farm');
  ok(!warns.some(w => /wild/i.test(w)), 'no warnings' + (warns.filter(w => /wild/i.test(w)).length ? ' (' + warns.filter(w => /wild/i.test(w)).slice(-2).join(' | ') + ')' : ''));
  out(fails ? 'FAILED: ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
