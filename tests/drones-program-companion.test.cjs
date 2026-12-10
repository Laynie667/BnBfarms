// THE DRONE PROGRAM ON THE DRONE'S OWN COMPUTER (Dec 9, drones step 5 batch 4: extension/src/dronescene.js, drone.js,
// the drone's lines in shared/drone.js + drone-more.js + drone-more2.js, the drone set shared/trance-drone.js, the
// visor's drone subroutine in visor.js). Laynie: "I love it, please go ahead, and make sure the drones lines dont repeat
// themselves too much. Variety is the spice of life, after all. Please proceed with batch four"
//   • LINES: hundreds more of them, every kind; a line waits till most of its pool has had a turn, kept across reloads
//   • THE PROGRAM'S SCREEN: on shift, over the room's half; its body in its kind's scene; USER and the shift clock; its
//     protocols on the left; what it's doin' on the right; one word at a time; COMPLIANCE fillin' along the bottom;
//     sinkin' deeper as the shift goes on. Out of the way for a dialog, another screen, a visor's own hypno, a peek (not
//     in hardcore); Settings switches it off (not in hardcore); gone at the end of the shift and at the safeword
//   • STANDBY: somebody says its number; its keyholders get a "Standby" out of its mouth too
//   • THE DRONE SET: only ever for a drone; a drone visor on somebody on shift runs Drone Quiet Stretch
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.__FARMHAND_TEST__ = true;
  // (a stand-in for the browser's drawin': every letter written down, gradients that take their colours)
  let letters = [];
  W.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/webp;base64,AAAA';
  W.HTMLCanvasElement.prototype.getContext = function () {
    const cv = this, grad = () => ({ addColorStop() {} });
    return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? grad
      : k === 'fillText' ? (t) => { letters.push(String(t)); } : () => {}), set: () => true });
  };
  W.document.getElementById('MainCanvas').getBoundingClientRect = () => ({ left: 0, top: 0, width: 1600, height: 800, right: 1600, bottom: 800 });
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
  W.PoseSetActive = (C, pose) => { C.ActivePose = [pose]; };
  const item = (g, n, extra) => Object.assign({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} }, extra || {});
  const own = () => [item('HairBack', 'HairBack6'), item('BodyUpper', 'Normal'), item('Cloth', 'Shirt', { Color: '#FFFFFF' }), item('ClothLower', 'Jeans'), item('Shoes', 'Sneakers')];
  W.Player = { MemberNumber: 500, Name: 'Moo', Nickname: 'Moo-moo', AssetFamily: 'Female3DCG', Appearance: own(), Ownership: { MemberNumber: 700 }, ActivePose: [], ArousalSettings: { Progress: 10 }, IsPlayer: () => true, Canvas: { width: 500, height: 1000 } };
  const crafter = { MemberNumber: 221397, Name: 'Laynie', Canvas: { width: 500, height: 1000 } };
  W.ChatRoomCharacter = [W.Player, crafter, { MemberNumber: 700, Name: 'Keeper' }, { MemberNumber: 620, Name: 'Rando' }, { MemberNumber: BOT, Name: 'Farm' }];
  W.ChatRoomData = { Name: 'Barn' }; W.CurrentScreen = 'ChatRoom';
  W.ServerPlayerIsInChatRoom = () => true;
  const sent = [], chats = [], toBot = [], cmds = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = (list) => cmds.push(...list);
  W.ChatRoomRegisterMessageHandler = () => {};
  W.fetch = async () => ({ ok: false });

  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-dprog-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-dprog-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Path from ' + src('shared/dronepath.js') +
    ';\nexport * as Scene from ' + src('extension/src/dronescene.js') + ';\nexport * as TD from ' + src('shared/trance-drone.js') + ';\nexport * as TS from ' + src('shared/trance-script.js') +
    ';\nexport * as Tr from ' + src('extension/src/trance.js') + ';\nexport * as Vis from ' + src('extension/src/visor.js') + ';\nexport * as V from ' + src('shared/visor.js') + ';\nexport * as Acct from ' + src('extension/src/acct.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.108.0"' } });
  const Dr = require(tmp), S = Dr.Shared, X = Dr.Path, Sc = Dr.Scene, TD = Dr.TD, TS = Dr.TS;
  const prefs = { droneOk: true }; const hooks = {};
  let farm = {};
  const c = { toBot: (t, m) => toBot.push([t, copy(m)]), toChat: (t) => chats.push(t), add: () => {}, prefs: () => prefs, botHere: () => true,
    mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } }, props: () => [221397], s: () => farm };
  Dr.Tr.initTrance(Object.assign({}, c, { arouse: () => {}, lead: () => {} }));
  Dr.Vis.initVisor(c);
  Dr.initDrone(c);
  Dr.Acct.accountCheck();
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => String(d.Content).replace(/\u2060\u2063[\u2061-\u2064]+\u2060/g, ''));
  const msg = (m) => Dr.onDroneMsg(Object.assign({ from: BOT, type: 'drone' }, m));
  const scene = () => W.document.getElementById('fhc-drone-scene');
  const shown = () => !!scene() && scene().style.display !== 'none';
  const tick = () => wait(1150);
  const DS = () => W.__droneScene;
  const drawnText = (t) => { letters = []; DS().draw(t || 1e6 + Math.random() * 1e5); return letters.join(''); };
  const template = (pool) => pool.map((l) => new RegExp('^\\*?' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%[a-z]/g, '.*') + '$'));
  const KINDS = ['labour', 'pony', 'kennel', 'sex', 'breeding', 'milking', 'nugget'];

  // ── 1. more lines, every kind ──
  const count = (T) => Object.values(T).reduce((n, v) => n + (Array.isArray(v) ? (Array.isArray(v[0]) ? v.reduce((m, x) => m + x.length, 0) : v.length) : 0), 0);
  const total = Object.values(S.DRONE_LINES).reduce((n, T) => n + count(T), 0);
  ok(S.MORE_ADDED >= 600 && total >= 1350, 'hundreds more drone lines: ' + S.MORE_ADDED + ' added, ' + total + ' in all');
  const thin = [];
  for (const k of KINDS) for (let d = 0; d < 4; d++) { const n = ((S.DRONE_LINES[k].idle || [])[d] || []).length + ((S.DRONE_LINES._.idle || [])[d] || []).length; if (n < 14) thin.push(k + ' idle ' + d + ': ' + n); }
  ok(!thin.length, 'every kind, every depth: fourteen or more idle lines to pick from' + (thin.length ? ': ' + thin.join(', ') : ''));
  const keys = ['post', 'report', 'insp.call', 'cor.count', 'standby'];
  ok(keys.every((key) => (S.DRONE_LINES._[key] || []).length >= 8), 'the everyday ones (post, report, inspection, a correction\'s count, standby): eight or more each');
  const rules = [], CLIN = /lactat|mammar|ejaculat|genital|vagina|penis|semen|anus|rectum|testicle/i, FIRST = /\b(I|me|my|mine|myself)\b/;
  for (const [k, T] of Object.entries(S.DRONE_LINES)) for (const [key, v] of Object.entries(T)) for (const l of [].concat(...(Array.isArray(v) && Array.isArray(v[0]) ? v : [v]))) {
    if (typeof l !== 'string') continue;
    if (/[()]/.test(l) || CLIN.test(l) || /%[^nutkzcamfr]/.test(l)) rules.push(k + ' ' + key + ': ' + l);
  }
  ok(!rules.length, 'every line: no round brackets, nothin\' clinical, only the %-names it knows' + (rules.length ? ': ' + rules.slice(0, 3).join(' | ') : ''));
  const sb = S.DRONE_LINES._.standby.concat(S.DRONE_LINES.nugget.standby);
  ok(sb.length >= 16 && sb.every((l) => /%u/.test(l) && !FIRST.test(l)), 'Standby (' + sb.length + ' lines): its number in every one, and never I, me or my' + (sb.filter((l) => !/%u/.test(l) || FIRST.test(l)).slice(0, 2).map((l) => ': ' + l).join('')));

  // ── 2. a line waits its turn ──
  const pool = Array.from({ length: 12 }, (x, i) => 'line ' + i), recent = new Set();
  const first12 = Array.from({ length: 12 }, () => S.freshPick(pool, recent));
  ok(new Set(first12).size === 12, 'a pool of twelve: twelve picks, never the same line twice');
  const hist = first12.slice(); let soon = 0;
  for (let i = 0; i < 30; i++) { const l = S.freshPick(pool, recent); if (hist.slice(-6).includes(l)) soon++; hist.push(l); }
  ok(soon === 0, '...then only ever one of the half said longest ago: never one of the last six again');
  const r2 = new Set(), seen = [], n1 = S.DRONE_LINES.kennel.idle[1].length + S.DRONE_LINES._.idle[1].length; let rep = 0;
  for (let i = 0; i < 80; i++) { const l = S.droneLine('kennel', 'idle', 1, { u: 'Unit 04' }, r2); if (seen.slice(i < n1 ? 0 : -Math.floor(n1 / 2)).includes(l)) rep++; seen.push(l); }
  ok(rep === 0, 'eighty idle lines in a row for a kennel drone (' + n1 + ' to pick from): every one said before any comes back, then never one of the last ' + Math.floor(n1 / 2));
  ok(S.RECENT_MAX >= 300, 'it remembers the last ' + S.RECENT_MAX + ' things it said');

  // ── 3. clockin' in: the program's screen ──
  ok(Dr.droneOn('kennel').ok, 'Moo clocks in as a kennel drone');
  await tick();
  ok(shown() && scene().querySelectorAll('canvas').length === 4 && scene().querySelector('.peek'), 'the program\'s screen comes up: the scene, its body, the words, the frame, and a 👁 Peek');
  ok(scene().style.left === '0px' && scene().style.width === '800px' && scene().style.height === '800px', 'over the room\'s half of the game (the chat stays): ' + scene().style.width + ' x ' + scene().style.height);
  W.ChatRoomMapViewIsActive = () => true; W.ChatRoomMapViewSplitPosition = 1400; await tick();
  ok(scene().style.width === '1120px', '...as wide as the map\'s been dragged');
  W.ChatRoomMapViewIsActive = () => false;
  let txt = drawnText();
  ok(/B&B FARM · DRONE PROGRAM/.test(txt) && /KENNEL TRAINER DRONE/.test(txt) && /USER: FADING/.test(txt) && /SHIFT 00:00:0\d/.test(txt) && /COMPLIANCE/.test(txt) && /40%/.test(txt), 'the frame: the program, its unit and kind, USER: FADING on a fresh shift, the shift clock, COMPLIANCE at 40%');
  ok(/PROTOCOLS/.test(txt) && X.protocolsFor('kennel').every((p) => txt.includes('▸ ' + p.say.toUpperCase())), '...its kind\'s protocols loadin\' on the left');
  farm = { dronePath: { kind: 'kennel', protos: X.protocolsFor('kennel').map((p, i) => ({ id: p.id, say: p.say, v: i === 0 ? 92 : 37 })) } };
  txt = drawnText();
  ok(/LOADED/.test(txt) && /37%/.test(txt), '...its own, as the farm has them: second nature LOADED, the rest by how far in');
  ok(/LESSON/.test(txt) && /waitin' at post/.test(txt) && /LESSONS THIS SHIFT {2}0/.test(txt), 'on the right: what it\'s doin\' (waitin\' at its post), lessons this shift');

  // ── 4. what it's doin' ──
  msg({ do: 'say', key: 'train.go', vars: { t: 'Biscuit' }, now: true });
  ok(Sc.scenePanel(Dr.droneState() && Object.assign({}, Dr.droneState(), { task: Dr.droneState().task && Dr.droneState().task.s })).some((l) => l === '▸ lesson: Biscuit'), 'a lesson starts: ▸ lesson: Biscuit');
  msg({ do: 'say', key: 'train.done', vars: { t: 'Biscuit' }, now: true });
  txt = drawnText();
  ok(/✓ lesson: Biscuit/.test(txt) && /LESSONS THIS SHIFT {2}1/.test(txt), '...done: ticked off, one lesson this shift');
  msg({ do: 'busy', on: true, why: 'program' }); txt = drawnText();
  ok(/▸ program loading/.test(txt), 'the farm\'s runnin\' the program on it (a quiet stretch): ▸ program loading');
  msg({ do: 'busy', on: false, why: 'program' }); txt = drawnText();
  ok(/✓ program loaded/.test(txt), '...and loaded');

  // ── 5. sinkin' ──
  ok(Sc.sceneWords('kennel', 0).join() === 'CLICK,REWARD,SIT,STAY,GOOD' && Sc.sceneWords('kennel', 2).includes('IT TRAINS. IT IS TRAINED.') && !Sc.sceneWords('kennel', 2).includes('NOBODY HOME') && Sc.sceneWords('kennel', 3).includes('NOBODY HOME'), 'its words: its kind\'s; the deeper ones from depth 2; NOBODY HOME at the bottom');
  ok(KINDS.every((k) => Sc.sceneWords(k, 3).length >= 10), '...every kind has its own');
  const now = Date.now();
  ok(Sc.compliance({ since: now, rank: 0 }) === 40 && Sc.compliance({ since: now - 60 * 60000, rank: 0 }) === 81 && Sc.compliance({ since: now - 30 * 60000, rank: 0, deep: true }) === 81, 'COMPLIANCE: 40 at the start, 81 an hour in (half an hour, sinkin\' faster)');
  ok(Sc.compliance({ since: now, rank: 4 }) === 85 && Sc.compliance({ since: now, rank: 5 }) === 100 && Sc.compliance({ since: now, rank: 0, depth: 3 }) === 85, '...never under where its rank or depth has it; an Empty unit: 100');
  ok(Sc.userWord(0) === 'USER: FADING' && Sc.userWord(1) === 'USER: SUSPENDED' && Sc.userWord(3) === 'USER: NOT FOUND', 'the user: FADING, SUSPENDED, NOT FOUND');
  skew += 75 * 60000; txt = drawnText();
  ok(/USER: NOT FOUND/.test(txt) && /SHIFT 01:15/.test(txt), 'an hour and a quarter in: USER: NOT FOUND');
  skew -= 75 * 60000;
  const bad = [];
  for (const k of KINDS) { Dr.droneState().type = k; await tick(); try { for (let i = 0; i < 4; i++) { const t2 = drawnText(1e6 + i * 2600); if (!t2.includes((S.DRONE_TYPES[k].label).toUpperCase())) bad.push(k + ': no label'); } } catch (e) { bad.push(k + ': ' + e.message); } }
  ok(!bad.length, 'all seven scenes draw, frame after frame' + (bad.length ? ': ' + bad.join(' | ') : ''));
  Dr.droneState().type = 'nugget'; await tick(); txt = drawnText();
  ok(/please do not tap the glass/.test(txt) && /EXHIBIT · UNIT/.test(txt) && /ON DISPLAY/.test(txt) && /LOADS {7}0/.test(txt), 'the nugget: its placard (please do not tap the glass), how long on display, its loads');
  msg({ do: 'fill' }); txt = drawnText();
  ok(/LOADS {7}1/.test(txt), '...a load goes in: counted');
  Dr.droneState().type = 'kennel'; await tick();

  // ── 6. out of the way ──
  W.CurrentCharacter = { MemberNumber: 700 }; await tick();
  ok(!shown(), 'a dialog open with somebody: out of the way');
  W.CurrentCharacter = null; await tick();
  ok(shown(), '...closed: back');
  W.CurrentScreen = 'InformationSheet'; await tick();
  ok(!shown(), 'another screen: out of the way');
  W.CurrentScreen = 'ChatRoom'; await tick();
  ok(shown(), '...back in the room: back');
  ok(/"fhc-drone-scene"/.test(fs.readFileSync(path.join(__dirname, '../extension/src/hidehyp.js'), 'utf8')), '...and hidden with the rest of the farm\'s overlays off the room\'s screen');
  scene().querySelector('.peek').click(); await tick();
  ok(!shown() && Sc.sceneNow().peek, '👁 Peek: the room for twenty seconds');
  skew += 21000; await tick();
  ok(shown(), '...then back under');
  DS().S.peekUntil = 0; skew -= 21000; await tick();

  // ── 6b. the other drones on shift (Laynie: "so they can interact with eachother still, while on shift") ──
  W.ChatRoomCharacter[2].Canvas = { width: 500, height: 1000 };
  const focused = []; W.ChatRoomFocusCharacter = (C2) => { focused.push(C2.MemberNumber); W.CurrentCharacter = C2; };
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'mates', list: [{ mn: 700, unit: '07', kind: 'labour' }] });
  ok(!(Dr.droneState().mates || []).length, 'only the farm girl says who else is on shift');
  msg({ do: 'mates', list: [{ mn: 700, unit: '07', kind: 'labour' }, { mn: 500, unit: '00', kind: 'kennel' }, { mn: 4242, unit: '11', kind: 'pony' }, { mn: 'x' }] });
  ok(Dr.droneState().mates.map((m) => m.mn + ':' + m.unit + ':' + m.kind).join() === '700:07:labour,4242:11:pony', 'the farm says who else is on shift (never itself)');
  txt = drawnText();
  ok(/UNIT 07 · CHORE/.test(txt) && !/UNIT 11/.test(txt), 'Keeper, on shift as Unit 07, beside it on its screen, unit and kind over them; nobody who isn\'t in the room');
  let mb = scene().querySelectorAll('.mates > button:not(.sync)');
  ok(mb.length === 1 && mb[0].dataset.mn === '700' && /UNIT 07 · CHORE · Keeper/.test(mb[0].title) && parseInt(mb[0].style.width, 10) > 40, '...with somethin\' to click over them');
  const syncB = scene().querySelectorAll('.mates > button.sync');
  ok(syncB.length === 1 && syncB[0].dataset.unit === '07' && syncB[0].textContent === '⇄' && /Sync with Unit 07/.test(syncB[0].title), '...and a ⇄ beside it, to ask it to sync (routines batch 2)');
  mb[0].click(); await tick();
  ok(focused.join() === '700' && !shown(), 'a click: they\'re opened like anybody in the room, and the screen steps aside while that\'s open');
  W.CurrentCharacter = null; await tick();
  ok(shown(), '...closed: back under');
  msg({ do: 'mates', list: [] }); drawnText();
  ok(!scene().querySelectorAll('.mates > button').length && !/UNIT 07/.test(drawnText()), 'Keeper clocks off: gone from its screen');
  ok(Sc.mateSlots(3, 1000).length === 2 && Sc.mateSlots(5, 1400).length === 4 && Sc.mateSlots(1, 1000)[0].x < 300 && Sc.mateSlots(2, 1000)[1].x > 700, 'one either side of it, two a side on a room dragged wide');

  // ── 7. STANDBY ──
  sent.length = 0;
  Dr.droneMessage({ Type: 'Chat', Sender: 700, Content: 'Unit 37, hold right there.' });
  ok(!Sc.sceneNow().standby, 'somebody else\'s number: nothin\'');
  const unit = Dr.droneState().unit;
  Dr.droneMessage({ Type: 'Chat', Sender: 700, Content: 'Unit ' + unit + ', hold right there.' });
  ok(Sc.sceneNow().standby && Sc.sceneNow().by === 'Keeper', 'its number said in the room: STANDBY, called by Keeper');
  txt = drawnText();
  ok(/STANDBY/.test(txt) && /HOLD STILL/.test(txt) && /CALLED BY KEEPER/.test(txt) && /USER: STANDBY/.test(txt), '...on its screen: STANDBY, HOLD STILL, who called it');
  await wait(300);
  const sbLine = emotes().pop() || '';
  ok(template(S.DRONE_LINES._.standby).some((re) => re.test(sbLine)), 'its owner said it: a Standby out of its mouth: ' + sbLine.slice(0, 90));
  sent.length = 0;
  Dr.droneMessage({ Type: 'Chat', Sender: 620, Content: 'unit ' + Number(unit) });
  ok(Sc.sceneNow().by === 'Keeper', '...not again for a few seconds');
  skew += 13000;
  Dr.droneMessage({ Type: 'Chat', Sender: 620, Content: 'KENNEL ' + unit + '?' });
  await wait(200);
  ok(Sc.sceneNow().standby && Sc.sceneNow().by === 'Rando' && !emotes().length, 'its kind and number (KENNEL ' + unit + ') from somebody with no key: STANDBY on its screen, nothin\' out of its mouth');
  skew += 13000;
  Dr.droneMessage({ Type: 'Chat', Sender: 500, Content: 'unit ' + unit });
  ok(Sc.sceneNow().by === 'Rando', 'its own number, said by itself: nothin\'');
  skew -= 26000;
  ok(Sc.calledFor('PONY 04', '04', 'pony') && Sc.calledFor('pony #4 come', '04', 'pony') && !Sc.calledFor('04', '04', 'pony') && !Sc.calledFor('Unit 40', '04', 'pony') && !Sc.calledFor('KENNEL 04', '04', 'pony'), 'its number: Unit 04, PONY 04; never a bare 04, Unit 40, or another kind\'s word');
  scene().querySelector('.peek').click(); Sc.sceneStandby('Keeper');
  ok(!Sc.sceneNow().peek, '...and a peek\'s over the moment its number\'s said');

  // ── 8. switched off, hardcore ──
  prefs.droneScreen = false; await tick();
  ok(!scene(), 'Settings › the program\'s screen off: gone');
  prefs.droneScreen = true; await tick();
  ok(shown(), '...on again: back');
  Dr.droneState().hard = true; Dr.droneState().left = 3600e3; prefs.droneScreen = false; await tick();
  ok(shown() && scene().querySelector('.peek').style.display === 'none', 'hardcore: it stays on till the shift\'s over, and no peekin\'');
  prefs.droneScreen = true; Dr.droneState().hard = false; await tick();
  const card = W.document.createElement('div');
  Dr.droneCards({ prefs, setPref: (k, v) => { prefs[k] = v; }, setUi: () => {}, s: {}, ui: {} }).forEach((x) => x && card.appendChild(x));
  ok(/The program's screen/.test(card.textContent) && /never flashin'/.test(card.textContent), 'the switch is in Settings › 🤖 Drone duty, and says what it does');

  // ── 9. lines kept across a reload ──
  sent.length = 0;
  const said = [];
  const keyPool = S.DRONE_LINES._['report.none'];
  for (let i = 0; i < keyPool.length - 1; i++) { msg({ do: 'say', key: 'report.none', now: true }); said.push(emotes().pop()); }
  ok(new Set(said).size === said.length, keyPool.length - 1 + ' reports with nothin\' to report: all different');
  Dr.droneOff(); await wait(200);
  ok(!scene(), 'clocked out: the program\'s screen is gone');
  const kept = JSON.parse(W.localStorage.getItem('fhc-drone-said@500') || '[]');
  ok(kept.length >= said.length, 'what its mouth said is kept on this computer, for this account (' + kept.length + ')');
  W.Player.MemberNumber = 501; Dr.Acct.accountCheck(); W.Player.MemberNumber = 500; Dr.Acct.accountCheck();
  ok(Dr.droneOn('kennel').ok, 'another account, then back, then on shift again');
  sent.length = 0; msg({ do: 'say', key: 'report.none', now: true });
  const after = emotes().pop();
  ok(after && !said.includes(after), '...and the next one\'s the one it hadn\'t said yet: ' + String(after).slice(0, 70));
  await tick();
  Dr.droneSafe(); await wait(200);
  ok(!scene() && !Dr.droneNow(), 'the safeword: the shift and its screen, gone at once');

  // ── 10. the drone set ──
  const lib = TS.parseLibrary(TD.DRONE_TRANCE);
  ok(!lib.errors.length && !lib.warnings.length && lib.blocks.length === 14, 'the drone set: 14 blocks, not a mistake in them');
  const names = lib.blocks.map((b) => b.kind + ': ' + b.name);
  ok(['induction: Program Loading', 'deepener: Clearing the User', 'deepener: Clearing the User Deeper', 'suggestion: Every Unit', 'wake: Program Resumes', 'wake: Restoring the User', 'session: Drone Quiet Stretch', 'session: Drone Shift End'].every((n) => names.includes(n)),
    '...Program Loading, Clearing the User, the programs, Program Resumes, Restoring the User');
  ok(KINDS.every((k) => lib.blocks.some((b) => b.kind === 'suggestion' && b.labels.for.includes('drone-' + k))), '...a program for every kind');
  const blk = lib.blocks.find((b) => b.name === 'Every Unit');
  ok(TS.fits(blk, { species: 'drone-pony' }) && TS.fits(blk, { species: 'drone-nugget' }) && !TS.fits(blk, { species: 'pony' }) && !TS.fits(blk, { species: 'cow' }) && !TS.fits(blk, { species: '' }), '"for: drone": any drone on shift, never a pony, a cow, or nobody in particular');
  const plainLib = TS.parseLibrary('=== induction: Hi\n\nHello.\n\n=== wake: Up\n\nUp.\n');
  ok(TD.droneBlocks(plainLib.blocks).length === 14 && TD.droneBlocks(lib.blocks.concat(plainLib.blocks)).length === 14, 'a library with no drone blocks of its own (an old push): the farm\'s drone set is used');

  // ── 11. the visor's drone subroutine ──
  const T = { sessions: [], need: 0, show: 'self', words: ['obey'], pictures: [], drone: 'pony' };
  const nt = Dr.V.normTuning(T), code = Dr.V.tuningCode(nt);
  ok(nt.drone === 'pony', 'a pony drone visor: ' + code);
  ok(Dr.droneOn('pony').ok, 'Moo clocks in as a pony trainer drone');
  await tick();
  W.Player.Appearance = W.Player.Appearance.filter((it) => it.Asset.Group.Name !== 'ItemHead').concat([{ Asset: { Name: 'HypnoticVisor', Group: { Name: 'ItemHead' } }, Color: 'Default', Property: {}, Craft: { Name: 'Pony Unit Visor', Description: Dr.V.descLine(code, nt), MemberNumber: 221397 } }]);
  Dr.Vis.check(); Dr.Vis.onVisorMsg({ type: 'visorTune', from: 221397, code, t: nt });
  ok(W.document.getElementById('fhc-visor'), 'the drone visor takes hold');
  await tick();
  ok(!shown(), '...and the program\'s screen steps aside for it');
  chats.length = 0;
  await wait(5800);
  const run = Dr.Vis.visorState.run;
  ok(run && run.name === 'Drone Quiet Stretch' && run.steps[0].block === 'Program Loading' && run.steps.some((s) => s.block === 'The Trainer Program') && run.steps.some((s) => s.block === 'Every Unit'), 'its session: Drone Quiet Stretch, Program Loading first, Every Unit and the trainers\' own program: ' + (run && run.name));
  const said0 = chats.find((x) => /^\[Voice\]/.test(x)) || '';
  ok(said0 && !/\{unit\}|\{kind\}|\{name\}/.test(said0) && (!/\{unit\}/.test(run.steps[0].text) || /Unit \d\d/.test(said0)), '...in the farm\'s voice, every fill-in filled (its number where the line has one): ' + said0.slice(0, 90));
  ok(run.steps.filter((s) => /\{unit\}/.test(s.text)).length >= 3, '...and its number all through it');
  Dr.droneSafe(); await wait(200);

  out(fails ? fails + ' FAILED' : 'ALL OK');
  try { fs.unlinkSync(entry); fs.unlinkSync(tmp); } catch (e) { /* fine */ }
  process.exit(fails ? 1 : 0);
})().catch((e) => { out('CRASH ' + (e && e.stack || e)); process.exit(1); });
