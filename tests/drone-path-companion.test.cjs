// THE DRONES' OWN PATHS, ON THE DRONE'S OWN COMPUTER (Dec 9, drones step 5 batch 3: extension/src/drone.js,
// shared/dronepath.js, the drone's lines in shared/drone.js). Laynie: "sounds good, knock it out dear~ fill any gaps,
// and dont make it too easy or short".
//   • the rules themselves: ranks, gates, what the next one needs, protocols heard, in protocol, the unit number
//   • every kind has an answer for every protocol, in its own words: no I, no round brackets, every %-name filled
//   • its rank: told by the farm, on the bar up top, and a shift starts deeper the higher it is (Empty unit: all the way)
//   • the game's pose for Attention and presentin'
//   • bein' inspected or corrected: the program stops fixin' its words (Talks like a unit), so what comes out is its own
//   • Settings › 🤖 Drone duty › 🤖 Your programming
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); };
  W.LZString = { compressToBase64: (t) => Buffer.from(t).toString('base64'), decompressFromBase64: (t) => Buffer.from(t, 'base64').toString() };
  const BOT = 260239;
  let skew = 0; const realNow = Date.now; Date.now = () => realNow() + skew;
  const BODY = new Set(['HairBack', 'BodyUpper', 'BodyLower', 'Eyes']);
  W.AssetGroupGet = (fam, g) => (g ? { Name: g, Category: /^Item/.test(g) ? 'Item' : 'Appearance', Clothing: !/^Item/.test(g) && !BODY.has(g) } : null);
  const layers = (n) => (n === 'DroneMask'
    ? [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Shine', ColorIndex: 1 }, { Name: 'Text', ColorIndex: 2 }, { Name: 'EyeRegular', ColorIndex: 3 }, { Name: 'MouthOnahole', ColorIndex: 4 }, { Name: 'EyeConcave', ColorIndex: 0 }]
    : [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Glow', ColorIndex: 1 }]).map((L) => Object.assign({ AllowColorize: true }, L));
  W.AssetGet = (fam, g, n) => {
    if (!g || !n) return null;
    const L = layers(n);
    return { Name: n, Group: W.AssetGroupGet(fam, g), Layer: L, ColorableLayerCount: Math.max(...L.map((x) => x.ColorIndex)) + 1, AllowLock: /^Item/.test(g) };
  };
  const copy = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  W.ServerAppearanceBundle = (App) => App.map((it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Color: copy(it.Color), Property: copy(it.Property), Craft: copy(it.Craft) }));
  W.ServerAppearanceLoadFromBundle = (C, fam, bundle) => { C.Appearance = bundle.map((b) => ({ Asset: W.AssetGet(fam, b.Group, b.Name), Color: copy(b.Color), Property: copy(b.Property), Craft: copy(b.Craft) })).filter((x) => x.Asset); };
  W.CharacterRefresh = () => {}; W.ChatRoomCharacterUpdate = () => {}; W.ChatRoomCharacterItemUpdate = () => {};
  W.ExtendedItemSetOptionByRecord = (C, it, rec) => { it.Property = Object.assign({}, it.Property || {}, { TypeRecord: Object.assign({}, rec) }); };
  W.CharacterSetNickname = (C, n) => { C.Nickname = n; return null; };
  const item = (g, n, extra) => Object.assign({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} }, extra || {});
  const own = () => [item('HairBack', 'HairBack6'), item('BodyUpper', 'Normal'), item('Cloth', 'Shirt', { Color: '#FFFFFF' }), item('ClothLower', 'Jeans'), item('Shoes', 'Sneakers')];
  W.Player = { MemberNumber: 500, Name: 'Moo', Nickname: 'Moo-moo', AssetFamily: 'Female3DCG', Appearance: own(), Ownership: { MemberNumber: 700 } };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 700, Name: 'Keeper' }, { MemberNumber: BOT, Name: 'Farm' }];
  W.ChatRoomData = { Name: 'Barn' }; W.CurrentScreen = 'ChatRoom';
  const sent = [], chats = [], toBot = [], cmds = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = (list) => cmds.push(...list);
  W.ChatRoomRegisterMessageHandler = () => {};
  const poses = [];
  W.PoseSetActive = (C, pose) => { C.ActivePose = [pose]; poses.push(pose); };

  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-dpath-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-dpath-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Path from ' + src('shared/dronepath.js') + ';\nexport * as Dom from ' + src('extension/src/dom.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.107.0"' } });
  const Dr = require(tmp), S = Dr.Shared, X = Dr.Path, T = S.DRONE_TYPES;
  const prefs = { droneOk: true }; const hooks = {};
  Dr.initDrone({ toBot: (t, m) => toBot.push([t, copy(m)]), toChat: (t) => chats.push(t), add: () => {}, prefs: () => prefs, botHere: () => true,
    mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } }, props: () => [221397] });
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => d.Content);
  const hud = () => W.document.getElementById('fhc-drone-hud');
  const speak = (type, text) => { let got = null; hooks.ServerSend(['ChatRoomChat', { Type: type, Content: text }], (a) => { got = a; }); return got && got[1].Content; };
  const msg = (m) => Dr.onDroneMsg(Object.assign({ from: BOT, type: 'drone' }, m));

  // ── 1. the rules ──
  ok(X.RANKS.join() === 'Trainee unit,Unit,Senior unit,Model unit,Perfect unit,Empty unit', 'six ranks: Trainee unit up to Empty unit');
  const g0 = { hypno: false, tier: 0, corr: 0 }, g2 = { hypno: true, tier: 2, corr: 0 }, g3 = { hypno: true, tier: 3, corr: 0 };
  const st = (score, hours, jobs, insp, second) => ({ score, hours, jobs, insp, second: !!second });
  ok(X.rankOf(st(0, 0, 0, 0), g0) === 0 && X.rankOf(st(15, 3, 15, 0), g0) === 1 && X.rankOf(st(15, 2.9, 15, 0), g0) === 0 && X.rankOf(st(30, 10, 60, 2), g0) === 2, 'Unit: 3 hours, 15 jobs, protocols at 15; Senior unit: 10 hours, 60 jobs, 2 inspections, 30');
  ok(X.rankOf(st(50, 25, 150, 5), g0) === 2 && X.rankOf(st(50, 25, 150, 5), g2) === 3 && X.rankOf(st(50, 25, 150, 5), { hypno: false, tier: 0, corr: 30 }) === 3, 'Model unit: 25 hours, 150 jobs, 5 inspections, 50, and ?hypno with conditioning tier 1 (or corruption 30)');
  ok(X.rankOf(st(70, 50, 300, 10), g2) === 4 && X.rankOf(st(70, 50, 300, 10), { hypno: true, tier: 1, corr: 0 }) === 3, 'Perfect unit: 50 hours, 300 jobs, 10 inspections, 70, tier 2');
  ok(X.rankOf(st(99, 200, 900, 40, false), g3) === 4 && X.rankOf(st(88, 100, 600, 20, true), g3) === 5 && X.rankOf(st(88, 100, 600, 20, true), g2) === 4, 'Empty unit: a hundred hours, 600 jobs, 20 inspections, 88, tier 3, and every protocol second nature');
  ok(X.shownRank(st(0, 0, 0, 0), g0, 3) === 3, 'a rank once made is kept');
  ok(X.nextNeed(st(20, 3, 15, 0), g0, 1).join(' / ') === "protocols averagin' 30 (now 20) / 10 hours on shift (now 3) / 60 jobs done (now 15) / 2 inspections passed (now 0)" && X.nextNeed(st(99, 999, 999, 99, true), g3, 5).length === 0, 'what the next rank needs, in plain words; nothin\' past Empty unit');
  ok(/\?hypno on and conditioning tier 1, or corruption 30/.test(X.nextNeed(st(50, 25, 150, 5), g0, 2).join()) && /every protocol second nature/.test(X.nextNeed(st(88, 100, 600, 20), g3, 4).join()), '...the gates said too');
  ok(X.startDepth(0) === 0 && X.startDepth(2) === 1 && X.startDepth(4) === 2 && X.startDepth(5) === 3, 'how deep a shift starts: Senior unit one step, Perfect two, Empty all the way');
  ok(X.capFor(false, 3) === 79 && X.capFor(true, 0) === 79 && X.capFor(true, 1) === 100, 'without ?hypno and tier 1, nothin\' past 79');
  ok(X.gainProto(20, 'hand', 1, 79) === 28 && X.gainProto(50, 'habit', 1, 79) === 56 && X.gainProto(78, 'habit', 1, 79) === 79 && X.gainProto(85, 'second', 1, 100) === 89 && X.gainProto(20, 'slip', 1, 79) === 16 && X.gainProto(2, 'slip', 1, 79) === 0 && X.gainProto(50, 'auto', 2, 79) === 51 && X.gainProto(20, 'hand', 2, 79) === 36,
    'a pass by hand +8, at habit +6, second nature +4 (twice that in a trance); a fault -4; the program\'s answer +1');
  ok(X.unitCalled('Unit 04, here', '04') && X.unitCalled('unit 4!', '04') && X.unitCalled('Unit #04', '4') && X.unitCalled('UNIT-04', '04') && !X.unitCalled('unit 40', '04') && !X.unitCalled('unit 404', '04') && !X.unitCalled('community 04', '04'), 'its number: Unit 04, unit 4, Unit #04, UNIT-04; not 40, 404, or "community 04"');
  ok(X.firstPerson("I'm ready") && X.firstPerson('give me a task') && X.firstPerson('my hooves') && X.firstPerson('i obey') && !X.firstPerson('This unit is ready') && !X.firstPerson('Its Inspector is here'), 'I, me, my (and a quick lowercase i); not "Its" or "Inspector"');
  ok(X.speechOk('This unit obeys.') && !X.speechOk('I obey.') && !X.speechOk('Obeying.') && !X.speechOk('This unit obeys me.'), 'Speech: "this unit", and no I, me or my');
  const pr = (k, id) => X.protocolOf(k, id);
  ok(X.heard(pr('kennel', 'designation'), 'This unit is Unit 04.', { unit: '04' }) && !X.heard(pr('kennel', 'designation'), 'This unit is Unit 07.', { unit: '04' }), 'Designation: its own number, not another');
  ok(X.heard(pr('kennel', 'attention'), '', { pose: ['BackBoxTie', 'BaseLower'] }) && X.heard(pr('kennel', 'attention'), '*stands to attention', {}) && !X.heard(pr('kennel', 'attention'), '', { pose: ['BackBoxTie', 'Kneel'] }) && !X.heard(pr('kennel', 'attention'), '', { pose: ['Yoked'] }), 'Attention: hands behind its back standin\' (not kneelin\'), or said');
  ok(X.heard(pr('kennel', 'report'), 'Unit 04 functional, awaitin\' a task', {}) && !X.heard(pr('kennel', 'report'), 'functional', {}), 'Report: what it is, and the unit in it');
  ok(!X.heard(pr('kennel', 'standby'), 'standin\' by', {}), 'Standby is watched, not said');
  ok(X.heard(pr('breeding', 'present'), '', { pose: ['Kneel'] }) && X.heard(pr('breeding', 'present'), '*raises its rump', {}), 'Present: down on its knees, or said');
  ok(X.heard(pr('labour', 'task'), 'This unit requests a task.', {}) && !X.heard(pr('labour', 'task'), 'Task.', {}), 'a beg has to beg');
  // (routines batch 3, Dec 9: the chore drone's, the pony trainer's and the kennel trainer's own three each)
  ok(X.heard(pr('labour', 'furniture'), '', { pose: ['AllFours'] }) && X.heard(pr('labour', 'furniture'), '*drops onto all fours, a footrest', {}) && !X.heard(pr('labour', 'furniture'), '', { pose: ['Kneel'] }), 'Furniture: on all fours (the game\'s pose, or said), not just kneelin\'');
  ok(X.heard(pr('labour', 'polish'), '*polishes Laynie\'s boots till they shine', {}) && !X.heard(pr('labour', 'polish'), '*polishes the glass', {}), 'Polish: boots, not the glass');
  ok(X.heard(pr('labour', 'tidy'), 'This unit has mucked out the barn.', {}) && !X.heard(pr('labour', 'tidy'), 'Mucked out the barn.', {}), 'Tidy: what this unit cleaned, in protocol');
  ok(X.heard(pr('pony', 'tack'), 'The bit, then the bridle, then the harness.', {}) && !X.heard(pr('pony', 'tack'), 'The bit and the bridle.', {}), 'Tack: all three named, the harness too');
  ok(X.heard(pr('pony', 'lead'), '*takes the lead rope and walks the pony on', {}) && X.heard(pr('pony', 'praise'), 'Good pony. A sugar lump.', {}), 'Lead, Praise');
  ok(X.heard(pr('kennel', 'leash'), '*clips the leash to the collar ring', {}) && !X.heard(pr('kennel', 'leash'), 'Leash.', {}) && X.heard(pr('kennel', 'heel'), 'Heel.', {}) && pr('kennel', 'stay').check === 'still', 'Leash: clipped to somethin\'; Heel; Stay is held, not said');
  const seeded = { labour: { fetch: { v: 40 }, task: { v: 20 } }, pony: { drill: { v: 60 } } };
  X.seedNewKind('labour', seeded.labour); X.seedNewKind('pony', seeded.pony);
  ok(seeded.labour.furniture && seeded.labour.furniture.v === 15 && seeded.labour.tidy.v === 15 && seeded.pony.tack.v === 7.5 && !seeded.labour.lead, 'a drone with a file already: its kind\'s new three start at half what its old ones average (one never worked counts as nothin\')');
  // (routines batch 4, Dec 10: the sex, breedin', milkin' and nugget drones' three each)
  ok(X.heard(pr('sex', 'thanks'), 'This unit thanks you for its use.', {}) && !X.heard(pr('sex', 'thanks'), 'Thanks.', {}) && X.heard(pr('sex', 'cleanup'), '*licks it clean', {}) && !X.heard(pr('sex', 'cleanup'), '*licks its lips', {}), 'Thank the user: in protocol, for its use; Clean up: licked clean');
  ok(X.heard(pr('sex', 'position'), '*bends over the bench', {}) && X.heard(pr('sex', 'position'), '', { pose: ['Kneel'] }), 'Position: bent over, or the game\'s kneel');
  ok(X.heard(pr('breeding', 'inheat'), 'This unit is in heat, two hours in.', {}) && !X.heard(pr('breeding', 'inheat'), 'In heat.', {}) && X.heard(pr('breeding', 'thanksire'), 'This unit thanks the sire for its seed.', {}) && pr('breeding', 'holdit').check === 'still', 'In heat: how far along, in protocol; Thank the sire; Hold it in is held');
  ok(X.heard(pr('milking', 'strip'), '*works the last drops out of its teats by hand', {}) && X.heard(pr('milking', 'moo'), 'Mooooo.', {}) && X.heard(pr('milking', 'moo'), '*lows softly', {}) && pr('milking', 'pump').check === 'still', 'Strip, Moo (a moo or a low), Hold for the pump is held');
  ok(X.heard(pr('nugget', 'placard'), 'Unit 04. Breedin\' stock. On display.', {}) && X.heard(pr('nugget', 'visitor'), 'This unit thanks you for visiting.', {}) && pr('nugget', 'full').check === 'still', 'Placard, Thank the visitor, Stay full');
  const seeded4 = { milking: { udders: { v: 60 }, letdown: { v: 30 }, milk: { v: 30 } }, nugget: {} };
  X.seedNewKind('milking', seeded4.milking); X.seedNewKind('nugget', seeded4.nugget);
  ok(seeded4.milking.strip && seeded4.milking.strip.v === 20 && seeded4.milking.moo.v === 20 && !seeded4.nugget.placard && X.protocolsFor('sex').length === 15 && X.protocolsFor('nugget').length === 14, '...seeded at half for a drone that\'s worked the kind (none for one that never has); fifteen protocols a sex drone, fourteen a nugget');
  ok(X.inProtocol('I am ready', 1) && !X.inProtocol('I am ready', 2) && X.inProtocol('This unit is ready', 5), 'from Senior unit, every answer in protocol');
  ok(X.KINDS.every((k) => { const o = X.inspectOrder(k); return o[0] === 'designation' && o[o.length - 1] === 'gratitude' && o.length === X.protocolsFor(k).length && new Set(o).size === o.length; }), 'every kind\'s inspection: Designation first, Gratitude last, every protocol once');
  ok(X.KINDS.every((k) => (X.KIND_PROTOCOLS[k] || []).some((p) => p.beg)), '...and every kind has somethin\' to beg for');

  // ── 2. every line ──
  const vars = { n: 'Moo', u: 'Unit 04', t: 'Laynie', k: 'Three', c: 'Designation', f: 'kennel trainer drone', r: 'Model unit', a: 'pup', z: 'rump', m: '20 ml' };
  const FIRST = /\b(I|me|my|mine|myself)\b|\bI'(m|ve|ll|d)\b/;
  const bad = [];
  for (const k of X.KINDS) {
    const keys = ['insp.start', 'insp.call', 'insp.ok', 'insp.slip', 'insp.unprog', 'insp.clean', 'insp.faults', 'insp.away', 'cor.present', 'cor.count', 'cor.lost', 'cor.done', 'cor.lapse', 'rank.up', 'rank.empty']
      .concat(X.protocolsFor(k).map((p) => 'insp.auto.' + p.id));
    for (const key of keys) for (let d = 0; d < 4; d++) {
      const seen = new Set();
      for (let i = 0; i < 12; i++) {
        const l = S.droneLine(k, key, d, vars, seen);
        if (!l || /%[a-z]/.test(l) || /[()]/.test(l) || FIRST.test(l)) bad.push(k + ' ' + key + ': ' + (l || '(none)'));
      }
    }
  }
  ok(!bad.length, 'every kind answers every protocol, presents, counts and takes a rank in its own words: no I, no round brackets, every %-name filled' + (bad.length ? ': ' + [...new Set(bad)].slice(0, 4).join(' | ') : ''));
  const count = S.droneLine('kennel', 'cor.count', 2, { k: 'Four' });
  ok(/Four/.test(count) && /this unit/i.test(count), 'a count, in protocol: ' + count);
  ok(X.KINDS.every((k) => S.DRONE_LINES[k] && X.KIND_PROTOCOLS[k].every((p) => (S.DRONE_LINES[k]['insp.auto.' + p.id] || []).length >= 2)), 'every kind\'s own protocols have their own program answers, two or more each');
  const pbad = [];
  for (const key of Object.keys(X.PATH_LINES)) for (const l of X.PATH_LINES[key]) { const f = X.pathLine(key, { n: 'Moo', u: 'Unit 04', r: 'Model unit', f: 'kennel trainer drone', t: 'Laynie', c: 'Report' }, () => X.PATH_LINES[key].indexOf(l) / X.PATH_LINES[key].length + 0.0001); if (/%[a-z]/.test(f) || /[()]/.test(f)) pbad.push(key + ': ' + f); }
  ok(X.PATH_LINES.rank.every((l) => /%n/.test(l)), 'every rank line names them (the farm hands a line to their own Companion only if it says who)');
  ok(!pbad.length && X.PATH_LINES.trigger3.every((l) => /%u/.test(l)) && X.PATH_LINES.trigger5.every((l) => /%u/.test(l)),'the farm\'s own lines (a new rank, its body startin\' a habit, its number off shift): every %-name filled, no round brackets, the number in every trigger' + (pbad.length ? ': ' + pbad.slice(0, 2).join(' | ') : ''));
  ok(X.triggerKey(3) === 'trigger3' && X.triggerKey(5) === 'trigger5' && X.triggerKey(0) === 'trigger3', 'the deeper its rank, the deeper its number takes it');

  // ── 3. its rank, and how deep a shift starts ──
  prefs.droneX = { unit: true };
  ok(Dr.droneOn('kennel').ok, 'Moo clocks in as a kennel drone, talkin\' like a unit');
  // (Dec 9: every kind's idle lines come with the shared ones mixed in, shared/drone.js droneLine)
  const idlePool = (d) => (S.DRONE_LINES.kennel.idle || S.DRONE_LINES.labour.idle)[d].concat((S.DRONE_LINES._.idle || [])[d] || []).map((l) => new RegExp('^\\*' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%[a-z]/g, '.*') + '$'));
  const lastEmote = () => String(emotes().pop() || '').replace(/\u2060\u2063[\u2061-\u2064]+\u2060/g, '');
  msg({ do: 'say', key: 'idle', now: true });
  ok(idlePool(0).some((re) => re.test(lastEmote())), 'a fresh shift, Trainee unit: the first, lightest lines');
  msg({ do: 'rank', rank: 5, name: 'Empty unit' });
  ok(Dr.droneState().rank === 5 && Dr.droneState().rankName === 'Empty unit', 'the farm says it\'s an Empty unit');
  msg({ do: 'say', key: 'idle', now: true });
  ok(idlePool(3).some((re) => re.test(lastEmote())), '...and the shift starts all the way down, from its first word');
  ok(/EMPTY UNIT/.test(hud().textContent), '...on the bar up top too');
  msg({ do: 'rank', rank: 2, name: 'Senior unit' });
  msg({ do: 'say', key: 'idle', now: true });
  ok(idlePool(1).some((re) => re.test(lastEmote())) && /SENIOR UNIT/.test(hud().textContent), 'Senior unit: one step down from the start');
  msg({ do: 'rank', rank: 99, name: 'Teapot' });
  ok(Dr.droneState().rank === 5 && Dr.droneState().rankName === 'Empty unit', 'a rank nobody knows is held to the ladder');
  msg({ do: 'rank', rank: 2, name: 'Senior unit' });
  skew += 70 * 60000; msg({ do: 'say', key: 'idle', now: true }); skew -= 70 * 60000;
  ok(idlePool(3).some((re) => re.test(lastEmote())), '...and time on shift still takes it the rest of the way');

  // ── 4. the game's pose ──
  poses.length = 0; sent.length = 0;
  msg({ do: 'pose', pose: { upper: 'BackBoxTie', lower: 'BaseLower' } }); await wait(400);
  ok(poses.join() === 'BackBoxTie,BaseLower' && sent.some(([e, d]) => e === 'ChatRoomCharacterPoseUpdate'), 'Attention: hands behind its back, standin\', and the room sees it');
  poses.length = 0; msg({ do: 'pose', pose: 'BackBoxTie' }); msg({ do: 'pose' });
  ok(!poses.length, 'nothin\' that isn\'t a pose');

  // ── 5. its own words, while it's inspected or corrected ──
  ok(speak('Chat', "I'm ready") === 'This unit is ready', 'on shift, the program fixes what it says');
  msg({ do: 'own', on: true });
  ok(speak('Chat', "I'm ready") === "I'm ready", 'bein\' inspected: what comes out is its own, slips and all');
  msg({ do: 'own', on: false });
  ok(speak('Chat', "I'm ready") === 'This unit is ready', '...and after, the program has it again');
  msg({ do: 'own', on: true }); skew += 16 * 60000;
  ok(speak('Chat', "I'm ready") === 'This unit is ready', '...never longer than fifteen minutes, whatever happens to the farm');
  skew -= 16 * 60000;
  msg({ do: 'own', on: false });
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'own', on: true });
  ok(speak('Chat', "I'm ready") === 'This unit is ready', 'only the farm girl can do that');

  // ── 6. the card ──
  Dr.droneOff();
  const P = { droneOk: true };
  const cardOf = (s) => { const pc = { prefs: P, setPref: (k, v) => { P[k] = v; }, setUi: () => {}, s, ui: {} }; const c = W.document.createElement('div'); Dr.droneCards(pc).forEach((x) => x && c.appendChild(x)); return c.textContent; };
  let txt = cardOf({});
  ok(/Your programming/.test(txt) && /Nothin' on file yet/.test(txt) && /take months/.test(txt), 'never on shift: the card says nothin\'s on file, and what\'s comin\'');
  const protos = X.protocolsFor('kennel').map((p, i) => ({ id: p.id, say: p.say, v: [20, 45, 85][i % 3], stage: X.stageOf([20, 45, 85][i % 3]), core: X.isCore(p.id) }));
  const dp = { kind: 'kennel', label: 'Kennel trainer drone', unit: '04', rank: 2, rankName: 'Senior unit', nextName: 'Model unit', next: ['?hypno on and conditioning tier 1, or corruption 30'], score: 50, hours: 25.5, jobs: 151, insp: 6, cap: 79, owed: 3,
    protos, kinds: [{ k: 'kennel', label: 'Kennel trainer drone', rank: 2, rankName: 'Senior unit', hours: 25.5 }, { k: 'pony', label: 'Pony trainer drone', rank: 0, rankName: 'Trainee unit', hours: 1.2 }], trigger: false, protocolAt: 'Senior unit', triggerAt: 'Model unit' };
  txt = cardOf({ dronePath: dp });
  ok(/Your programming: Unit 04/.test(txt) && /As a kennel trainer drone you're Senior unit\. 25\.5 hours on shift, 151 jobs done, 6 inspections passed; protocols average 50\./.test(txt), 'its file: kind, rank, hours, jobs, inspections');
  ok(X.RANKS.every((r) => txt.includes(r)) && /Next, Model unit: \?hypno on and conditioning tier 1, or corruption 30\./.test(txt), '...the whole ladder, and what the next rung needs');
  ok(/Every drone's protocols:/.test(txt) && /The kennel trainer drone's own:/.test(txt) && protos.every((p) => txt.includes(p.say)) && /85 · second nature/.test(txt) && /45 · habit/.test(txt) && /20 · by hand/.test(txt), '...every protocol, how deep, by hand, habit or second nature');
  ok(/nothin' sinks past 79/.test(txt) && /Owed: 3 strokes from an inspection/.test(txt) && /From Model unit, once Designation's second nature, your number reaches you/.test(txt) && /Other kinds: Pony trainer drone, Trainee unit \(1\.2 h\)/.test(txt), '...the cap, what it owes, what its number will do, its other kinds');
  ok(/How it climbs/.test(txt) && /From Senior unit every answer has to be in protocol: "this unit", never I, me or my/.test(txt), '...and how it all works');
  txt = cardOf({ dronePath: Object.assign({}, dp, { cap: 100, owed: 0, trigger: true, kinds: [], rank: 5, rankName: 'Empty unit', nextName: '', next: [] }) });
  ok(!/sinks past 79/.test(txt) && !/Owed/.test(txt) && /Your number reaches you off shift, on the farm/.test(txt) && /There's nothin' past Empty unit/.test(txt) && !/Other kinds/.test(txt), 'at the top: no cap, nothin\' owed, its number reaches it, nothin\' past Empty unit');

  out(fails ? fails + ' FAILED' : 'ALL OK');
  try { fs.unlinkSync(entry); fs.unlinkSync(tmp); } catch (e) { /* fine */ }
  process.exit(fails ? 1 : 0);
})();
