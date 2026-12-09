// A DRONE BETWEEN JOBS, ON ITS OWN COMPUTER (Dec 9, drone routines batch 1: extension/src/droneidle.js, drone.js, the
// lines in shared/drone-more3.js). Laynie: "more idea behaviors, and ambient sexyness would be nice", and standby spots
// "so having a few spots drones rotate to when standing by woud be good".
//   • the farm sends it to a standby spot: a line about the place when it gets there; its screen says where
//   • a beat every few minutes: its talk, its heat (warm, needy, desperate off its own meter), a pose, its own hands
//     through the game's own touches (only what its settings allow, nothin' rough), the place
//   • somebody walks up: it reacts, once every 12 minutes a person; never the farm girl or a drone
//   • another drone beside it: the pair of them, said once; beside a nugget: its glass
//   • "Ambient heat" off: no heat, no touchin', no showin'-off poses; "Kept on its knees" keeps it kneelin'
//   • its meter creeps up only with "Farm can stir me up", never past 90 by itself; standin' plain again after its shift
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.__FARMHAND_TEST__ = true;
  W.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/webp;base64,AAAA';
  W.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true }); };
  W.document.getElementById('MainCanvas').getBoundingClientRect = () => ({ left: 0, top: 0, width: 1600, height: 800, right: 1600, bottom: 800 });
  W.LZString = { compressToBase64: (t) => Buffer.from(t).toString('base64'), decompressFromBase64: (t) => Buffer.from(t, 'base64').toString() };
  const BOT = 260239;
  let skew = 0; const realNow = Date.now; Date.now = () => realNow() + skew;
  const BODY = new Set(['HairBack', 'BodyUpper', 'BodyLower', 'Eyes']);
  W.AssetGroupGet = (fam, g) => (g ? { Name: g, Category: /^Item/.test(g) ? 'Item' : 'Appearance', Clothing: !/^Item/.test(g) && !BODY.has(g) } : null);
  W.AssetGet = (fam, g, n) => (g && n ? { Name: n, Group: W.AssetGroupGet(fam, g), Layer: [{ Name: 'Base', ColorIndex: 0, AllowColorize: true }], ColorableLayerCount: 1, AllowLock: /^Item/.test(g) } : null);
  const copy = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  W.ServerAppearanceBundle = (App) => App.map((it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Color: copy(it.Color), Property: copy(it.Property) }));
  W.ServerAppearanceLoadFromBundle = (C, fam, bundle) => { C.Appearance = bundle.map((b) => ({ Asset: W.AssetGet(fam, b.Group, b.Name), Color: copy(b.Color), Property: copy(b.Property) })).filter((x) => x.Asset); };
  W.CharacterRefresh = () => {}; W.ChatRoomCharacterUpdate = () => {}; W.ChatRoomCharacterItemUpdate = () => {};
  W.ExtendedItemSetOptionByRecord = (C, it, rec) => { it.Property = Object.assign({}, it.Property || {}, { TypeRecord: Object.assign({}, rec) }); };
  W.CharacterSetNickname = (C, n) => { C.Nickname = n; return null; };
  // poses: what it took, by category
  const poses = [];
  const CAT = { BaseUpper: 'U', BackElbowTouch: 'U', BackBoxTie: 'U', OverTheHead: 'U', BaseLower: 'L', Kneel: 'L', KneelingSpread: 'L', Spread: 'L', LegsClosed: 'L' };
  W.PoseSetActive = (C, pose) => { poses.push(pose); const keep = (C.ActivePose || []).filter((p) => CAT[p] !== CAT[pose]); C.ActivePose = keep.concat(pose); };
  W.PoseCategoryAvailable = () => true;
  // the game's own touch: what its settings allow, and what it ran
  let allowed = { ItemBreast: ['Grope', 'Caress', 'Choke'], ItemLegs: ['Caress', 'Slap'], ItemVulva: ['MasturbateHand'], ItemButt: ['Grope', 'Spank'], ItemTorso: ['Caress'], ItemPelvis: ['Caress'], ItemNipples: ['Pinch'] };
  const touched = [];
  W.ActivityAllowedForGroup = (C, g) => (allowed[g] || []).map((n) => ({ Activity: { Name: n }, Item: null }));
  W.ActivityRun = (C, T, grp, act) => { touched.push(act.Activity.Name + '@' + act.Group + (C === T ? '' : '!other')); };
  W.ActivitySetArousal = (C, v) => { C.ArousalSettings.Progress = v; };
  const item = (g, n) => ({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} });
  const pos = (X, Y) => ({ MapData: { Pos: { X, Y } } });
  W.Player = Object.assign({ MemberNumber: 500, Name: 'Moo', AssetFamily: 'Female3DCG', Appearance: [item('BodyUpper', 'Normal'), item('Cloth', 'Shirt')], Ownership: { MemberNumber: 700 }, ActivePose: [], ArousalSettings: { Active: 'Hybrid', Progress: 10 }, IsPlayer: () => true, Canvas: { width: 500, height: 1000 } }, pos(10, 10));
  const rando = Object.assign({ MemberNumber: 620, Name: 'Rando' }, pos(20, 20)), keeper = Object.assign({ MemberNumber: 700, Name: 'Keeper' }, pos(25, 25));
  const farmgirl = Object.assign({ MemberNumber: BOT, Name: 'Farm' }, pos(11, 10)), mate = Object.assign({ MemberNumber: 830, Name: 'Sparky' }, pos(30, 30)), low = Object.assign({ MemberNumber: 400, Name: 'Lowy' }, pos(30, 31));
  W.ChatRoomCharacter = [W.Player, rando, keeper, farmgirl, mate, low];
  W.ChatRoomData = { Name: 'Barn', MapData: { Type: 'Always' } }; W.CurrentScreen = 'ChatRoom';
  W.ServerPlayerIsInChatRoom = () => true;
  const sent = [], chats = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = () => {}; W.ChatRoomRegisterMessageHandler = () => {}; W.fetch = async () => ({ ok: false });

  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-didle-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-didle-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Idle from ' + src('extension/src/droneidle.js') +
    ';\nexport * as Cues from ' + src('extension/src/cues.js') + ';\nexport * as Acct from ' + src('extension/src/acct.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.109.0"' } });
  const Dr = require(tmp), S = Dr.Shared, I = Dr.Idle;
  const prefs = { droneOk: true, stir: true }; const panel = { prefs, s: {} };
  Dr.Cues.initCues({ toBot: () => {}, panel, local: {} });
  const c = { toBot: () => {}, toChat: (t) => chats.push(t), add: () => {}, prefs: () => prefs, botHere: () => true, mod: { hookFunction: () => {} }, props: () => [221397], s: () => ({}) };
  Dr.initDrone(c); Dr.Acct.accountCheck();
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => String(d.Content).replace(/⁠⁣[⁡-⁤]+⁠/g, ''));
  const msg = (m) => Dr.onDroneMsg(Object.assign({ from: BOT, type: 'drone' }, m));
  const tick = () => wait(1150);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = (line, kind, key) => [].concat(kind === 'nugget' && (S.DRONE_LINES.nugget[key] || []).length ? S.DRONE_LINES.nugget[key] : (S.DRONE_LINES[kind][key] || []).concat(S.DRONE_LINES._[key] || []))
    .some((l) => new RegExp('^\\*?' + esc(l).replace(/%[a-z]/g, '.*') + '$').test(String(line).replace(/^\*/, '')));
  const KINDS = ['labour', 'pony', 'kennel', 'sex', 'breeding', 'milking', 'nugget'];
  // a beat right now (the queue's never in the way: the clock's moved on past the gap between lines)
  const beatNow = () => { skew += 13000; return I.idleTick(Date.now(), true); };

  // ── 1. the lines ──
  const thin = [];
  for (const k of KINDS) for (const key of ['amb0', 'amb1', 'amb2', 'folk', 'at.barn', 'at.trough', 'at.milking', 'at.pond', 'at.yard', 'at.track', 'at.kennel', 'at.doll', 'at.pasture', 'at.stocks', 'duet']) {
    const n = (k === 'nugget' && (S.DRONE_LINES.nugget[key] || []).length ? S.DRONE_LINES.nugget[key] : (S.DRONE_LINES[k][key] || []).concat(S.DRONE_LINES._[key] || [])).length;
    if (n < (k === 'nugget' ? 2 : /^amb|folk/.test(key) ? 12 : 4)) thin.push(k + ' ' + key + ': ' + n);
  }
  ok(!thin.length, 'every kind: its heat at three levels (a dozen or more each), somebody walkin\' up, every place it can be stood, a pair' + (thin.length ? ': ' + thin.slice(0, 4).join(', ') : ''));
  const nugLines = KINDS.slice(-1).flatMap((k) => ['amb2', 'at.pond', 'folk', 'duet'].map((key) => S.droneLine(k, key, 1, { u: 'Unit 04', t: 'Moo' })));
  ok(nugLines.every((l) => l && !/\b(stands?|kneels?|walks?|knees)\b/.test(l)), 'a nugget\'s are its own: never standin\', kneelin\' or walkin\': ' + nugLines[1].slice(0, 70));
  const FIRST = /\b(I|me|my|mine|myself)\b/, bad = [];
  for (const T of Object.values(S.DRONE_LINES)) for (const [key, v] of Object.entries(T)) if (S.MIXED.test(key)) for (const l of v) if (FIRST.test((l.match(/"[^"]*"/g) || []).join(' ')) || /[()]/.test(l)) bad.push(l);
  ok(!bad.length, 'out of a drone\'s mouth: never I, me or my; no round brackets' + (bad.length ? ': ' + bad[0] : ''));
  ok(I.heatNow(0) === 0 && (W.Player.ArousalSettings.Progress = 50, I.heatNow(0) === 1) && (W.Player.ArousalSettings.Progress = 80, I.heatNow(0) === 2), 'its heat off its own meter: warm, needy, desperate');
  W.Player.ArousalSettings.Active = 'NoMeter';
  ok(I.heatNow(1) === 0 && I.heatNow(3) === 2, '...no meter: off how deep the shift\'s got');
  W.Player.ArousalSettings.Active = 'Hybrid'; W.Player.ArousalSettings.Progress = 10;

  // ── 2. clocked in; the farm sends it to a standby spot ──
  ok(Dr.droneOn('sex').ok, 'Moo clocks in as a sex drone');
  await tick(); await tick();
  Dr.droneState().busy = false;
  msg({ do: 'stand', place: 'pond', word: 'the pond', X: 12, Y: 10 });
  ok(Dr.droneState().stand && Dr.droneState().stand.place === 'pond' && Dr.droneState().task.s === 'standby: the pond', 'the farm sends it to the pond: its screen says "standby: the pond"');
  msg({ do: 'stand', place: 'nowhere<script>', X: 'x' });
  ok(Dr.droneState().stand.place === 'pond', '...only a place name the farm could send counts');
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'stand', place: 'yard', word: 'the yard', X: 1, Y: 1 });
  ok(Dr.droneState().stand.place === 'pond', '...and only the farm girl can send it anywhere');
  skew += 61000; let e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, 'still walkin\': nothin\' yet');
  W.Player.MapData.Pos = { X: 12, Y: 11 };
  ok(I.idleTick(Date.now(), false) === 'event' && matches(emotes().pop(), 'sex', 'at.pond'), 'it gets there: a line about the pond: ' + emotes().slice(-1)[0].slice(0, 70));
  skew += 13000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, '...once');

  // ── 3. somebody walks up ──
  skew += 61000; e0 = emotes().length;
  rando.MapData.Pos = { X: 13, Y: 12 };
  ok(I.idleTick(Date.now(), false) === 'event' && matches(emotes().pop(), 'sex', 'folk') && /Rando/.test(emotes().slice(-1)[0]), 'Rando walks up: it reacts the way a sex drone would: ' + emotes().slice(-1)[0].slice(0, 80));
  keeper.MapData.Pos = { X: 11, Y: 12 };
  skew += 10000; ok(I.idleTick(Date.now(), false) === '', 'Keeper walks up, but it just spoke: it waits a minute');
  skew += 61000; ok(I.idleTick(Date.now(), false) === 'event' && /Keeper/.test(emotes().pop()), '...then Keeper gets one');
  skew += 61000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, '...not again for Rando or Keeper straight off');
  skew += 61000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, 'the farm girl standin\' right beside it: never');
  skew += 12 * 60000;
  ok(I.idleTick(Date.now(), false) === 'event' && /Rando|Keeper/.test(emotes().pop()), 'twelve minutes on, still there: it reacts again');
  rando.MapData.Pos = { X: 20, Y: 20 }; keeper.MapData.Pos = { X: 25, Y: 25 };

  // ── 4. two drones together ──
  msg({ do: 'mates', list: [{ mn: 830, unit: '12', kind: 'labour' }] });
  mate.MapData.Pos = { X: 13, Y: 11 }; skew += 5 * 60000;
  ok(I.idleTick(Date.now(), false) === 'event' && matches(emotes().pop(), 'sex', 'duet') && /Unit 12/.test(emotes().slice(-1)[0]), 'Unit 12 stands beside it: the pair of them: ' + emotes().slice(-1)[0].slice(0, 80));
  skew += 2 * 60000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, '...not again for a good while');
  msg({ do: 'mates', list: [{ mn: 830, unit: '12', kind: 'nugget' }] });
  skew += 15 * 60000;
  ok(I.idleTick(Date.now(), false) === 'event' && matches(emotes().pop(), 'sex', 'duet.case'), 'beside a nugget on display: its glass, its placard: ' + emotes().slice(-1)[0].slice(0, 80));
  mate.MapData.Pos = { X: 30, Y: 30 };   // (Unit 12 walks off)
  msg({ do: 'mates', list: [{ mn: 400, unit: '03', kind: 'labour' }] }); low.MapData.Pos = { X: 13, Y: 12 };
  skew += 15 * 60000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, 'beside a drone with a lower member number: that one says it, so it\'s said once');
  mate.MapData.Pos = { X: 30, Y: 30 }; low.MapData.Pos = { X: 30, Y: 31 }; msg({ do: 'mates', list: [] });

  // ── 5. the beats ──
  const did = { amb: 0, pose: 0, touch: 0, place: 0, idle: 0 }, hot = [];
  W.Player.ArousalSettings.Progress = 10;
  for (let i = 0; i < 70; i++) {
    const p0 = poses.length, t0 = touched.length, e1 = emotes().length;
    beatNow();
    const line = emotes().length > e1 ? emotes().pop() : '';
    if (touched.length > t0) did.touch++;
    else if (poses.length > p0) did.pose++;
    else if (/^\*?/.test(line) && ['amb0', 'amb1', 'amb2'].some((k) => matches(line, 'sex', k))) { did.amb++; hot.push(line); }
    else if (matches(line, 'sex', 'at.pond')) did.place++;
    else if (line) did.idle++;
  }
  ok(Object.values(did).every((n) => n > 0), 'seventy beats: its talk, its heat, its poses, its own hands, the place, all of them: ' + JSON.stringify(did));
  const prog = W.Player.ArousalSettings.Progress;
  ok(prog > 10 && prog <= 90, 'its meter crept up as it went, never past 90 by itself: ' + Math.round(prog));
  ok(touched.every((t) => /^(Grope|Caress|MasturbateHand|Pinch)@/.test(t) && !/!other/.test(t)), 'its own hands: a grope, a caress, a pinch, a hand between its legs, on itself; never a slap, a spank or a choke, whatever its settings allow: ' + [...new Set(touched)].join(', '));
  ok(poses.every((p) => ['BaseLower', 'BackElbowTouch', 'Kneel', 'BaseUpper', 'KneelingSpread', 'BackBoxTie', 'Spread', 'OverTheHead', 'LegsClosed'].includes(p)), 'only the game\'s own poses, from the menu');
  // its own settings decide
  allowed = {}; touched.length = 0;
  ok(I.touchBeat('sex') === false && !touched.length, 'its activity settings allow nothin\' on itself: no touchin\'');
  allowed = { ItemVulva: ['MasturbateHand'] }; W.Player.ArousalSettings.Progress = 10;
  ok(I.touchBeat('sex') === false, '...a hand between its legs only once it\'s worked up');
  W.Player.ArousalSettings.Progress = 50;
  ok(I.touchBeat('sex') === true && touched.pop() === 'MasturbateHand@ItemVulva', '...needy: there it goes');
  allowed = { ItemBreast: ['Grope'], ItemLegs: ['Caress'] };
  ok(I.touchBeat('nugget') === false, 'a nugget has no hands to use');

  // ── 6. switches ──
  prefs.droneAmbient = false; touched.length = 0; const p1 = poses.length; const e2 = emotes().length;
  W.Player.ArousalSettings.Progress = 50;
  for (let i = 0; i < 40; i++) beatNow();
  const lines6 = emotes().slice(e2);
  ok(!touched.length && !lines6.some((l) => ['amb0', 'amb1', 'amb2'].some((k) => matches(l, 'sex', k))) && poses.slice(p1).every((p) => !['KneelingSpread', 'Spread', 'LegsClosed', 'OverTheHead', 'BackBoxTie'].includes(p)) && W.Player.ArousalSettings.Progress === 50,
    '"Ambient heat" off: no heat lines, no touchin\', no showin\'-off poses, its meter left be (' + lines6.length + ' lines, all talk, places and plain poses)');
  prefs.droneAmbient = true; prefs.stir = false; const pr = W.Player.ArousalSettings.Progress;
  for (let i = 0; i < 20; i++) beatNow();
  ok(W.Player.ArousalSettings.Progress === pr, '"Farm can stir me up" off: its meter\'s never touched');
  prefs.stir = true;
  Dr.droneState().x.kneel = true; const p2 = poses.length;
  for (let i = 0; i < 30; i++) beatNow();
  ok(poses.slice(p2).filter((p) => CAT[p] === 'L').every((p) => p === 'Kneel' || p === 'KneelingSpread'), '"Kept on its knees": every pose it takes is on its knees');
  Dr.droneState().x.kneel = false;
  ok(I.posesFor('pony', true, false).every((p) => p[2] !== 'pose.display') && I.posesFor('sex', true, false).some((p) => p[2] === 'pose.display') && I.posesFor('sex', false, false).every((p) => !/spread|display|squeeze/.test(p[2])), 'a trainer stands to work; a sex drone puts itself on display; no showin\' off when it isn\'t warm');
  Dr.droneState().busy = true; e0 = emotes().length;
  ok(beatNow() === '' && emotes().length === e0, 'on a job: none of it');
  Dr.droneState().busy = false;

  // ── 7. the switch in Settings, and the end of the shift ──
  const card = W.document.createElement('div');
  Dr.droneCards({ prefs, setPref: (k, v) => { prefs[k] = v; }, setUi: () => {}, s: {}, ui: {} }).forEach((x) => x && card.appendChild(x));
  ok(/Ambient heat/.test(card.textContent) && /activity settings allow/.test(card.textContent) && /never past 90/.test(card.textContent), 'the "Ambient heat" switch is in Settings › 🤖 Drone duty, and says what it does');
  W.Player.ActivePose = ['KneelingSpread', 'OverTheHead'];
  Dr.droneSafe(); await wait(200);
  ok(!Dr.droneNow() && W.Player.ActivePose.includes('BaseLower') && W.Player.ActivePose.includes('BaseUpper'), 'the safeword: the shift\'s over, and it\'s standin\' plain again');

  out(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((e) => { out('CRASH ' + (e && e.stack || e)); process.exit(1); });
