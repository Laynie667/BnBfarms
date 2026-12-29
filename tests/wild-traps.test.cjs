// WILD TRAPS (Nov 20). Laynie: "What if trap spots place and move themselves at random? more when a hunt is active?",
// then "id like for the spots I have set to stay as is, but 3-8 roaming spots would be great. the barn and pasture
// mostly, and receiving." and no warning: "they hit harder, more ruthlessly, and by suprise with much much heavier
// consequences. Id even let the gear remain til removed by someone else."
const fs = require('fs'), path = require('path');
const store = {}; const sent = []; const handlers = {};
const S = (mn, name, extra) => Object.assign({ mn, name, roles: ["LIVESTOCK"], species: "cow", gender: "female", onDuty: true, herds: [], tempKeys: [], cover: [], limits: "", trapsOn: true, breedable: true, fertile: true }, extra || {});
// a made-up farm (not the real map): zones grouped like the real one's, a safe pen inside the barn, and a few spots
const ZONES = { barn: { a: { X: 24, Y: 2 }, b: { X: 14, Y: 2 }, group: "barn" }, barn1: { a: { X: 14, Y: 4 }, b: { X: 24, Y: 12 }, group: "barn" },
  barnsafe: { a: { X: 15, Y: 5 }, b: { X: 18, Y: 8 }, group: "barnsafe" }, pasture: { a: { X: 26, Y: 14 }, b: { X: 38, Y: 2 }, group: "pasture" },
  receiving: { a: { X: 14, Y: 16 }, b: { X: 22, Y: 20 }, group: "receiving" }, office: { a: { X: 26, Y: 16 }, b: { X: 34, Y: 20 }, group: "office" } };
const SPOTS = { "trap-snare": { X: 5, Y: 5 }, "door-barn": { X: 20, Y: 2 }, "milking-1": { X: 21, Y: 9 }, "pond": { X: 3, Y: 30 } };
store.bnb_ledger_v1 = JSON.stringify({ v: 4, people: { "221397": { mn: 221397, name: "Laynie", roles: ["PROPRIETOR"], onDuty: true, herds: [], tempKeys: [], cover: [] },
  "500": S(500, "Moo", { wildIn: true }), "501": S(501, "Bea"), "502": S(502, "Cass"), "503": S(503, "Dot"), "504": S(504, "Eve"), "600": S(600, "Fay", { trapsOn: false }) },
  applications: [], archive: {}, log: [], stuckLog: [], chores: [], wheel: [], spots: SPOTS, zones: ZONES });
global.GM_getValue = (k, d) => k in store ? store[k] : d; global.GM_setValue = (k, v) => store[k] = v; global.GM_registerMenuCommand = () => {};
const doc = { body: { appendChild() {} }, createElement() { return { style: {}, addEventListener() {} }; }, addEventListener() {}, getElementById() { return null; }, visibilityState: 'visible' };
const at = (m, X, Y, name) => ({ MemberNumber: m, Name: name, Appearance: [], MapData: { Pos: { X, Y }, PrivateState: {} } });
const moo = at(500, 10, 10, 'Moo'), fay = at(600, 11, 11, 'Fay');
const chars = [at(260239, 1, 1, 'Farm'), at(221397, 2, 2, 'Laynie'), moo, fay];
const evts = {};
const walls = new Set(); for (let x = 14; x <= 24; x++) walls.add(x + ',12');   // (a wall along the barn's back)
const W = { document: doc, addEventListener(e, f) { (evts[e] = evts[e] || []).push(f); }, dispatchEvent(ev) { (evts[ev.type] || []).forEach(f => f(ev)); },
  CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } }, location: { reload() {} }, alert() {}, prompt() {},
  ServerSend: (ev, d) => { sent.push([ev, d]); }, ServerSocket: { connected: true, on: (e, f) => handlers[e] = f },
  Player: { MemberNumber: 260239, FriendList: [] }, ChatRoomData: { Name: 'B&B Farm', Admin: [260239], MapData: { Type: 'Always' } }, ChatRoomCharacter: chars,
  ChatRoomPlayerIsAdmin: () => true, Commands: [], ChatRoomMapViewPositionIsBlocked: (x, y) => walls.has(x + ',' + y) };
global.unsafeWindow = W; global.window = W; global.Blob = class {}; global.URL = { createObjectURL() {} };
const warns = []; global.console = { ...console, log: () => {}, warn: (...a) => warns.push(a.join(' ')) };
W.__FARMHAND_TEST__ = true; eval(fs.readFileSync(path.join(__dirname, '../dist/farmhand-bot.user.js'), 'utf8'));
const L = () => W.FarmhandLedger(), P = mn => L().people[mn];
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const say = async (mn, msg, ms) => { handlers.ChatRoomMessage({ Sender: mn, Type: 'Whisper', Content: msg, Target: 260239 }); await wait(ms || 900); };
const reply = (n, mn) => sent.slice(n).filter(([e, d]) => e === 'ChatRoomChat' && d && d.Type === 'Whisper' && d.Target === mn).map(([, d]) => String(d.Content)).join('\n');
const move = (c, X, Y) => { c.MapData.Pos = { X, Y }; handlers.ChatRoomSyncMapData({ MemberNumber: c.MemberNumber, MapData: { Pos: { X, Y } } }); };
// (some traps keep hold of them after the story: a pen, the stocks, the bench. The test lets them go before the next)
const free = (mn) => { const r = W.FarmhandLedger().people[mn]; if (r) { r.penned = null; r.stocked = null; r.benched = null; r.trapWait = null; } };
const done = async () => { for (let i = 0; i < 600; i++) { await wait(60); if (!(W.__st().trapRuns && W.__st().trapRuns.has(500))) break; } await wait(400); };
const inZ = (z, p) => p.X >= Math.min(z.a.X, z.b.X) && p.X <= Math.max(z.a.X, z.b.X) && p.Y >= Math.min(z.a.Y, z.b.Y) && p.Y <= Math.max(z.a.Y, z.b.Y);
const companion = (mn, d) => handlers.ChatRoomMessage({ Sender: mn, Type: 'Hidden', Content: 'FarmhandMsg', Dictionary: Object.assign({ v: 2 }, d) });
(async () => {
  await wait(3500);
  const cfg = W.__cfg; cfg.USER_COOLDOWN_S = 0; cfg.SEND_INTERVAL_MS = 1; cfg.TRAP_BEAT_S = 0.03; cfg.CHAIN_CHANCE = 0; cfg.WILD.CHAIN = 0; cfg.AFTER_CHANCE = 0;
  cfg.SPIDERS.CHANCE = { barn: 0, pasture: 0, receiving: 0 }; cfg.SPIDERS.LAB_CHANCE = 0;   // (the spiders and the lab have their own test: spiders-morph)
  await say(500, '?stats', 400);

  // ── where they go, and how many ──
  W.__wildTick();
  let ws = W.__wild();
  ok(ws.length === 3, 'three wild traps out with one person in the room with traps on (' + ws.length + ')');
  const allowed = ['barn', 'pasture', 'receiving'];
  let bad = [];
  for (let k = 0; k < 40; k++) {   // (placed again and again: never anywhere it shouldn't be)
    for (const w of ws) w.moveAt = 0; W.__wildTick(); ws = W.__wild();
    for (const w of ws) {
      const p = { X: w.X, Y: w.Y };
      if (!allowed.includes(w.g)) bad.push('group ' + w.g);
      if (!Object.values(ZONES).some(z => allowed.includes(z.group) && inZ(z, p))) bad.push('outside ' + JSON.stringify(p));
      if (inZ(ZONES.barnsafe, p)) bad.push('barnsafe ' + JSON.stringify(p));
      if (walls.has(p.X + ',' + p.Y)) bad.push('wall');
      if (Object.values(SPOTS).some(s => Math.max(Math.abs(s.X - p.X), Math.abs(s.Y - p.Y)) <= 1)) bad.push('by a spot ' + JSON.stringify(p));
    }
  }
  ok(!bad.length, 'always in the barn, the pasture or receiving: never a wall, the safe barn, the office, or on or beside a spot (' + bad.slice(0, 3).join('; ') + ')');
  const groups = {}; for (let k = 0; k < 60; k++) { for (const w of W.__wild()) { w.moveAt = 0; } W.__wildTick(); for (const w of W.__wild()) groups[w.g] = (groups[w.g] || 0) + 1; }
  ok(groups.barn > groups.receiving && groups.pasture > groups.receiving && groups.receiving > 0, 'the barn and the pasture most, receiving less (' + JSON.stringify(groups) + ')');
  ok(SPOTS['trap-snare'] && L().spots['trap-snare'].X === 5, 'the trap tiles you set stay just as they are');
  // more people with traps on: more of them, eight at most; eight in a hunt
  for (const [mn, nm] of [[501, 'Bea'], [502, 'Cass'], [503, 'Dot'], [504, 'Eve']]) chars.push(at(mn, 1, 20 + mn - 500, nm));
  W.__wildTick();
  ok(W.__wild().length === 5, 'five people with traps on: five wild traps (' + W.__wild().length + ')');
  L().hunt = { until: Date.now() + 600000, goal: 'pasture', done: [] };
  W.__wildTick();
  const now = Date.now();
  ok(W.__wild().length === 8 && W.__wild().every(w => w.moveAt - now <= 3 * 60000 + 1000), 'a hunt: eight, and each movin\' on within three minutes');
  L().hunt = null; chars.splice(4); W.__wildTick();
  ok(W.__wild().length === 3, 'back to three when the hunt\'s over and the room\'s quiet');
  // movin' on when it's due
  const w0 = W.__wild()[0], was = w0.X + ',' + w0.Y; w0.moveAt = 0; W.__wildTick();
  ok(w0.X + ',' + w0.Y !== was || w0.moveAt > Date.now(), 'one that\'s due moves to another tile');

  // ── it has them: no warnin', no breather ──
  const r = P(500); r.trapAt = Date.now() - 2 * 60000; r.spotTrapAt = {}; r.gear = {};
  const w1 = W.__wild()[0], pos = w1.X + ',' + w1.Y, area1 = w1.g, n0 = (r.trapLog || []).length;
  let n = sent.length; move(moo, w1.X, w1.Y); await wait(50);
  ok(W.__wildOn(500), 'step on one two minutes after the last trap: it has them at once, breather or no');
  await done();
  ok((P(500).trapLog || []).length === n0 + 1, '...it springs a trap on them');
  const told = sent.slice(n).map(([, d]) => String(d && d.Content || '')).join(' ');
  ok(/Nobody set this one|wasn't there|never sees it|only a board|isn't straw|nothin' on that tile|ground that was solid|rolls over on its own|lyin' in it all along|one click under the boards|ground reaches up|The farm isn't/.test(told), '...with a line that says it came out of nowhere');
  ok(W.__wild()[0].X + ',' + W.__wild()[0].Y !== pos, '...and it\'s somewhere else now');
  ok(!W.__wildOn(500), '...and it stops hittin\' harder once it lets them go');
  const g = Object.values(P(500).gear || {});
  ok(g.length > 0 && g.every(x => x.keep && x.src === 'wild' && x.until > Date.now() + 7 * 86400000), 'what it left on them stays: no time on it, till somebody else takes it off (' + g.map(x => x.label).join(', ') + ')');
  // a whole kit from the place it hid (Nov 20: "definitely could use more complete, restrictive sets")
  const KITS = W.__farmSets().WILD_KITS, kit = (KITS[area1] || []).find(k => k.pieces.every(p => g.some(x => x.label === p.label)));
  ok(!!kit && g.length >= 5 && P(500).wildKit === kit.name, 'what it leaves is a whole kit from ' + area1 + ' (' + (kit ? kit.name + ', ' + g.length + ' pieces' : g.map(x => x.label).join(', ')) + ')');
  ok(/It'll take somebody else to undo any of it/.test(told), '...and the story ends on what it left them in');
  ok(W.__farmGear(500).filter(x => x.keep).length === g.length, '...every piece of it on the list their Companion gets');
  const fg0 = P(500).gear.leash; P(500).gear.leash = { label: 'Field Stake', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true, items: ['PetPost'], rec: { d: 1, l: 2 }, text: ['Free', 'To', 'Breed'] };
  const stake = W.__farmGear(500).find(x => x.name === 'Field Stake');
  ok(stake && stake.rec && stake.rec.l === 2 && stake.text.join(' ') === 'Free To Breed', 'a stake goes to their Companion with its mud, its chain and its sign');
  if (fg0) P(500).gear.leash = fg0; else delete P(500).gear.leash;
  ok(Object.values(KITS).every(ks => ks.every(k => k.pieces.length >= 5 && k.pieces.every(p => p.label.length <= 28 && p.slot && p.items && p.items.length) && new Set(k.pieces.map(p => p.slot)).size === k.pieces.length)),
    'every kit: five pieces or more, each in its own slot, each with a name that fits');
  // within a minute of the last: it lets them be
  move(moo, 10, 10); await wait(50);
  const w2 = W.__wild()[1], n1 = (P(500).trapLog || []).length; P(500).trapAt = Date.now() - 20000;
  move(moo, w2.X, w2.Y); await wait(300);
  ok((P(500).trapLog || []).length === n1 && !W.__wildOn(500), 'twenty seconds after the last trap let go: it waits (a minute\'s all the grace there is)');
  // somebody with traps off walks right over one
  const w3 = W.__wild()[2]; move(fay, w3.X, w3.Y); await wait(300);
  ok(!(P(600).trapLog || []).length, 'somebody with traps off walks right over a wild one');
  // ?traps wild off (Nov 20: off till they say so, "the normal farm traps could still trigger on the wild spots")
  move(moo, 10, 10); await wait(50);
  ok(!P(501).wildIn && W.__stateFor(501).switches.wildtraps === false, 'somebody who never said yes: wild traps off, and their Toggles say so');
  const keptOn = Object.values(P(500).gear || {}).filter(x => x.keep).length;
  n = sent.length; await say(500, '?traps wild off');
  ok(P(500).wildIn === false && /Wild traps: off for you/.test(reply(n, 500)), '?traps wild off: off for you');
  ok(keptOn > 0 && !Object.values(P(500).gear || {}).some(x => x.keep) && /comes off now/.test(reply(n, 500)), '...and what a wild trap left on them comes off (Nov 21: kept only while they say yes)');
  const keptBefore = Object.values(P(500).gear || {}).filter(x => x.keep).length;
  free(500); P(500).trapAt = Date.now() - 5 * 60000; const n2 = (P(500).trapLog || []).length, wOrd = W.__wild()[1];
  move(moo, wOrd.X, wOrd.Y); const ordWild = W.__wildOn(500); await done();
  ok((P(500).trapLog || []).length === n2 + 1 && !ordWild && Object.values(P(500).gear || {}).filter(x => x.keep).length === keptBefore,
    '...steppin\' on a wild tile springs an ordinary farm trap: no wild strength, nothin\' new kept on them, nothin\' kept pushed off (traps ' + n2 + '->' + (P(500).trapLog || []).length + ', wild ' + ordWild + ', kept ' + keptBefore + '->' + Object.values(P(500).gear || {}).filter(x => x.keep).length + ', ' + ((P(500).trapLog || []).slice(-1)[0] || {}).kind + ')');
  move(moo, 10, 10); await wait(50); move(moo, wOrd.X, wOrd.Y); await wait(300);
  ok((P(500).trapLog || []).length === n2 + 1, '...and like any ordinary trap it waits out the breather');
  move(moo, 10, 10); await wait(50);
  n = sent.length; await say(500, '?traps wild on');
  ok(P(500).wildIn === true && /NOT FOR THE FAINT OF HEART/.test(reply(n, 500)), '?traps wild on: on, with the warnin\' first');
  ok(W.__stateFor(500).switches.wildtraps === true, '...and their Toggles show it on');
  // (caught again, for the gear checks below)
  free(500); P(500).trapAt = Date.now() - 5 * 60000; move(moo, W.__wild()[0].X, W.__wild()[0].Y); await done(); move(moo, 10, 10); await wait(50);
  ok(Object.values(P(500).gear || {}).some(x => x.keep), '(caught again: a kit on them)');
  n = sent.length; await say(221397, '?traps wild');
  ok(/Wild traps: off/.test(reply(n, 221397)) && /NOT FOR THE FAINT OF HEART/.test(reply(n, 221397)) && !/\(/.test(reply(n, 221397).replace(/^\(|\)$/gm, '')),'?traps wild says what they are, plainly, and that they\'re off till you say so' + (/\(/.test(reply(n, 221397)) ? ': ' + reply(n, 221397).replace(/\n/g, ' / ').slice(Math.max(0, reply(n, 221397).indexOf('(') - 80), reply(n, 221397).indexOf('(') + 40) : ''));

  // ── the gear: put back if they pull it off, off when somebody else does ──
  const piece = Object.values(P(500).gear).find(x => x.keep).label;
  companion(500, { type: 'gearFreed', name: piece, by: 500 });
  await wait(200);
  ok(Object.values(P(500).gear).some(x => x.label === piece), 'they can\'t free themselves: their own Companion sayin\' they took it off changes nothin\'');
  n = sent.length; companion(500, { type: 'gearFreed', name: piece, by: 221397 });
  await wait(400);
  ok(!Object.values(P(500).gear || {}).some(x => x.label === piece) && /Laynie takes the .* off Moo/.test(sent.slice(n).map(([, d]) => String(d && d.Content || '')).join(' ')), 'somebody else takes it off: it\'s off, and the room hears who did it');
  // a long name: the game keeps 30 letters of it, and that's what their Companion sends
  const long = 'Breeding Frame Strap Harness, Locked Tight';
  P(500).gear.legs = { label: long, desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true };
  companion(500, { type: 'gearFreed', name: long.slice(0, 30), by: 221397 });
  await wait(400);
  ok(!(P(500).gear || {}).legs, 'a piece with a name longer than the game keeps still comes off when somebody else frees it');
  // (Dec 29, Laynie: "restore the farm outfit, or their own outfit after each wild trap restraint comes off")
  { const dressMsgs = (n0) => sent.slice(n0).filter(([e, d]) => d && d.Content === 'FarmhandMsg' && d.Target === 500 && d.Dictionary && d.Dictionary.type === 'mark' && d.Dictionary.dress);
    P(500).gear = { arms: { label: 'Wild Trap Cuffs', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true }, neck: { label: 'Wild Collar', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true } };
    P(500).stripped = { at: Date.now(), part: 'all', what: 'jeans and panties', free: 0 }; P(500).noClothesBack = false;
    await done(); P(500).trapAt = Date.now(); W.__companionSet(500, { at: Date.now(), ver: '0.132.4' }); const bench0 = P(500).benched; P(500).benched = null;   // (an earlier trap left them on a bale: still held, so nothin' goes back on)
    n = sent.length; companion(500, { type: 'gearFreed', name: 'Wild Trap Cuffs', by: 221397 }); await wait(2000);
    ok(!dressMsgs(n).length && P(500).stripped, 'one piece off, one still on: their clothes stay off for now');
    n = sent.length; companion(500, { type: 'gearFreed', name: 'Wild Collar', by: 221397 }); await wait(2000);
    const said = sent.slice(n).map(([, d]) => String(d && d.Content || '') + ' ' + JSON.stringify((d && d.Dictionary) || '')).join(' ');
    ok(dressMsgs(n).length === 1 && !P(500).stripped && /get their jeans and panties back on/.test(said), 'the last piece off: their Companion puts back what the trap took, and the room hears');
    P(500).gear = { arms: { label: 'Wild Trap Cuffs', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true } }; P(500).stripped = { at: Date.now(), part: 'top', what: 'shirt', free: 0 }; P(500).noClothesBack = true;
    n = sent.length; companion(500, { type: 'gearFreed', name: 'Wild Trap Cuffs', by: 221397 }); await wait(2000);
    ok(!dressMsgs(n).length, '...not for somebody who\'d rather stay where the trap flung them (?drone clothes off)');
    P(500).noClothesBack = false; P(500).gear = { arms: { label: 'Wild Trap Cuffs', desc: 'x', until: Date.now() + 86400000, src: 'wild', keep: true } }; P(500).stripped = { at: Date.now(), part: 'top', what: 'shirt', free: 0 };
    n = sent.length; await say(500, '?traps wild off'); await wait(2000);
    ok(dressMsgs(n).length === 1 && !P(500).stripped, '?traps wild off takes the kit off, and their clothes go back on too');
    await say(500, '?traps wild on'); P(500).stripped = null; P(500).benched = bench0; W.__st().companions.delete(500); }
  // a safeword takes every bit of it off
  // ── laced and limbs (Nov 20: "can make use of dispensary crafts and even the limb teleporter from echoes") ──
  const KITS2 = W.__farmSets().WILD_KITS, all = Object.values(KITS2).flat(), pieces = all.flatMap(k => k.pieces);
  const { DOSE_WORDS } = await import(require('url').pathToFileURL(path.join(__dirname, '../shared/dose-words.js')).href);
  const HOW = /\b(drip\w*|iv|laced|coated|soaked|infused|seeping|injector|auto[- ]?inject\w*|dosing|dispenser|pump)\b|\b(on|when|whenever|every)\s+(climax\w*|cum\w*|orgasm\w*)\b|\bwhen\s+(kiss\w*|touch\w*|spank\w*)\b/i;
  const dosesOf = (t) => Object.entries(DOSE_WORDS).filter(([, re]) => re.test(t.toLowerCase())).map(([k]) => k);
  const strayDose = pieces.filter(x => { const t = W.__wildDesc(x, false); return dosesOf(t).length && HOW.test(t); });
  ok(!strayDose.length, 'unlaced, no kit piece doses anybody (' + strayDose.map(x => x.label).join(', ') + ')');
  const badLace = pieces.filter(x => x.laced).filter(x => { const t = W.__wildDesc(x, true); return dosesOf(t).length < 1 || !HOW.test(t) || t.length > W.__cfg.GEAR_DESC_MAX; });
  ok(pieces.filter(x => x.laced).length >= 20 && !badLace.length, 'laced: every laced piece names one dose and how it gets in, and fits in what the game keeps (' + badLace.map(x => x.label + ' ' + W.__wildDesc(x, true).length).join(', ') + ')');
  W.__companionSet(500, { limbs: true });
  let got = new Set(); for (let i = 0; i < 40; i++) { P(500).wildKit = null; got.add(W.__wildKitFor(500, 'barn').name); }
  ok(!all.some(k => k.limbs && got.has(k.name)), 'limbs switched off: never a kit that takes them');
  n = sent.length; await say(500, '?traps wild limbs on');
  ok(P(500).wildLimbs === true && /NOT FOR THE FAINT OF HEART/.test(reply(n, 500)), '?traps wild limbs on: on, with its own warnin\'');
  got = new Set(); for (let i = 0; i < 60; i++) { P(500).wildKit = null; got.add(W.__wildKitFor(500, 'barn').name); }
  ok(got.has("Kept as a Milkin' Torso"), 'limbs on, with Echo\'s teleporter in their game: the barn can leave them a torso');
  W.__companionSet(500, { limbs: false }); got = new Set(); for (let i = 0; i < 40; i++) { P(500).wildKit = null; got.add(W.__wildKitFor(500, 'barn').name); }
  ok(!got.has("Kept as a Milkin' Torso"), '...never when their game hasn\'t got it');
  ok(['barn', 'pasture', 'receiving', 'hunt'].every(a => KITS2[a].some(k => k.limbs && k.pieces.some(x => x.slot === 'addon' && x.items[0] === 'EchoLimbTeleporter' && x.only && x.rec))) &&
    all.filter(k => k.limbs).every(k => !k.pieces.some(x => ['legs', 'feet', 'ropeFeet', 'boots'].includes(x.slot))),
    'a limb kit in every place, each namin\' Echo\'s device and only that, chains set, and nothin\' on the legs it takes');
  n = sent.length; await say(500, '?traps wild laced on');
  ok(P(500).wildLaced === true && /NOT FOR THE FAINT OF HEART/.test(reply(n, 500)), '?traps wild laced on: on, with its own warnin\'');
  free(500); P(500).trapAt = Date.now() - 5 * 60000; move(moo, W.__wild()[2].X, W.__wild()[2].Y); await done();
  const lg = Object.values(P(500).gear || {}).filter(x => x.keep && x.src === 'wild');
  ok(lg.some(x => HOW.test(x.desc) && dosesOf(x.desc).length), 'caught with laced on: the kit it leaves is laced (' + P(500).wildKit + ')');
  move(moo, 10, 10); await wait(50);

  // caught again in a hunt: a hunt prize
  L().hunt = { until: Date.now() + 600000, goal: 'pasture', done: [] }; W.__wildTick();
  const hl0 = (P(500).trapLog || []).length, hw = W.__wild()[0], hpos = hw.X + ',' + hw.Y;
  free(500); P(500).trapAt = Date.now() - 5 * 60000; move(moo, hw.X, hw.Y); const hOn = W.__wildOn(500); await done();
  const hg = Object.values(P(500).gear || {});
  ok(hg.some(x => x.keep) && KITS.hunt.some(k => k.pieces.every(p => hg.some(x => x.label === p.label))), 'caught in a hunt, it leaves a hunt prize (' + P(500).wildKit + '; sprang ' + hOn + ', traps ' + hl0 + '->' + (P(500).trapLog || []).length + ' at ' + hpos + ', moo ' + JSON.stringify(moo.MapData.Pos) + ')');
  L().hunt = null; W.__wildTick();
  await say(500, '?safeword', 900);
  ok(!Object.values(P(500).gear || {}).some(x => x.keep), 'the safeword takes off everything a wild trap left');

  // ── staff can see them, nobody else ──
  n = sent.length; await say(221397, '?trap where'); const tw = reply(n, 221397);
  ok(/WILD TRAPS/.test(tw) && (tw.match(/ at \d+,\d+/g) || []).length === W.__wild().length, '?trap where: staff see every wild trap and where it is');
  n = sent.length; await say(500, '?trap where');
  ok(/That's for staff/.test(reply(n, 500)) && !/ at \d+,\d+/.test(reply(n, 500)), '...anybody else is told they\'re hidden');
  ok(!warns.some(w => /wild|trap|gear/i.test(w)), 'no errors: ' + warns.filter(w => /wild|trap|gear/i.test(w)).slice(0, 2).join(' | '));
  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
