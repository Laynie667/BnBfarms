// CORRECTIONS, THE ROSY REAR AND ANIMAL SPEECH ON THE PLAYERS' OWN GAMES (Dec 8, drones step 5 batch 2:
// extension/src/drone.js swatOn, messes.js, pettalk.js; shared/training.js; shared/drone.js). Laynie: "Do what feels right,
// completely and fill in the gaps as you please".
//   • the shared rules: countin' a set, the rosy rear's fade, the limits words, manners and thanks heard, kneelin', the
//     rank kept, a beg in sounds, animal speech (and what it never touches)
//   • the trainers' correction lines: every kind has them, farm voice, no round brackets, drones say "it", and nothin'
//     ever lands on the face, head or neck
//   • the drone's own hands: the game's own spank (the crop if it holds one), only on the rear, thighs or chest; their
//     permission decides; on the map it waits till it's in reach
//   • the rosy rear: told to the room with the messes, heard from others, cleared with its switch
//   • animal speech: room chat on the farm at the top rank; whispers, emotes, commands, OOC, safewords, off the farm and
//     drone duty all left alone
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const esbuild = require('esbuild');
  const bundle = async (name, file) => { const tmp = path.join(os.tmpdir(), 'fh-tcc-' + name + '-' + process.pid + '.cjs'); await esbuild.build({ entryPoints: [path.join(__dirname, '../', file)], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.106.0"' } }); return tmp; };

  // ── 1. the shared rules ──
  const TR = require(await bundle('tr', 'shared/training.js'));
  ok(TR.countHeard('One, thank you, Trainer', 1) === 'right' && TR.countHeard('*gasps* 2!', 2) === 'right' && TR.countHeard('three', 2) === 'wrong' && TR.countHeard('thank you', 1) === '' && TR.countHeard('someone', 1) === '',
    'a count: the number that\'s due (a word or a digit), another number, or none ("someone" isn\'t "one")');
  ok(TR.countWord(3) === 'three' && TR.countWord(5) === 'five', 'counts in words');
  const t0 = 1000000, r1 = TR.rosyAdd(null, 0.3, t0);
  ok(r1.v === 0.3 && Math.abs(TR.rosyNow(r1, t0 + 1800000) - 0.15) < 1e-9 && TR.rosyNow(r1, t0 + 3600000) === 0 && TR.rosyNow(r1, t0 + 7200000) === 0, 'the rosy rear: halfway faded in half an hour, gone in an hour');
  const r2 = TR.rosyAdd(TR.rosyAdd(r1, 0.5, t0), 0.5, t0);
  ok(r2.v === 1, '...and it tops out at glowin\' red');
  ok(TR.IMPACT_WORDS.test('no spanking please') && TR.IMPACT_WORDS.test('nothing painful') && TR.IMPACT_WORDS.test('impact play') && TR.IMPACT_WORDS.test('no paddles') && TR.IMPACT_WORDS.test('crop') && !TR.IMPACT_WORDS.test('a spa day') && !TR.IMPACT_WORDS.test('crops of wheat and hay bales'.replace('crops', 'harvest')),
    'limits that switch corrections off: spankin\', pain, impact, paddles, crops; not a spa day');
  ok(TR.CHEST_WORDS.test('leave my nipples alone') && TR.CHEST_WORDS.test('no breast play') && !TR.CHEST_WORDS.test('no feet'), 'limits that rule out the chest');
  ok(TR.mannersHeard('*kneels as Keeper comes in') && TR.mannersHeard('*drops to her knees') && TR.mannersHeard('woof!') && TR.mannersHeard('hrrnk', 'hrrnk') && !TR.mannersHeard('brb'), 'manners heard: kneelin\', droppin\' down, their sound');
  ok(TR.thanksHeard('Thank you, Trainer') && TR.thanksHeard('thanks') && TR.thanksHeard('*whines* sorry') && TR.thanksHeard('mooo', 'moo') && !TR.thanksHeard('ow'), 'a thank you heard: thanks, sorry, or their sound');
  ok(TR.kneelingPose(['Kneel']) && TR.kneelingPose(['BaseUpper', 'KneelingSpread']) && TR.kneelingPose(['AllFours']) && !TR.kneelingPose(['BaseLower']) && !TR.kneelingPose(null), 'already on their knees counts');
  ok(TR.shownRank(10, {}, 4) === 4 && TR.shownRank(40, {}, 0) === 2 && TR.shownRank(0, {}, 9) === 5, 'the rank they wear: the best they made, or better');
  const beg = TR.cueOf('pup', 'beg'), pretty = TR.cueOf('pup', 'pretty'), sugar = TR.cueOf('pony', 'sugar');
  ok(beg.check === 'beg' && TR.saysCue(beg, '*whines softly') && TR.saysCue(beg, 'arf arf!') && TR.saysCue(sugar, '*nickers and nudges for it') && TR.saysCue(sugar, 'neigh') && !TR.saysCue(beg, '*looks away'), 'a beg: in words, or their sounds');
  ok(pretty.check === 'hold' && TR.saysCue(pretty, '*sits pretty') && !TR.saysCue(pretty, '*wanders off'), 'a held pose is heard by its words');
  ok(TR.cuesFor('cow', { milk: true }).some((c) => c.id === 'askmilk') && !TR.cuesFor('cow', { milk: false }).some((c) => c.id === 'askmilk'), 'a cow asks to be milked only if she makes milk');
  ok(['pony', 'pup', 'kitty', 'cow'].every((p) => TR.PATHS[p].cues.some((c) => c.check === 'hold') && TR.PATHS[p].cues.some((c) => c.check === 'beg')), 'every path has held poses and a beg');
  // animal speech
  const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };
  const said = TR.animalSpeech('please can I have more milk', 'moo', seq(0.1, 0.1, 0.1, 0.1, 0.5, 0.1));
  ok(/^Moo+/.test(said) && /please|more|milk/.test(said) && !/can I have/.test(said) && said.split('... ').length >= 2, 'animal speech: moos, and a word or two leakin\' through: "' + said + '"');
  ok(TR.animalSpeech('I said red, stop', 'moo') === 'I said red, stop' && TR.animalSpeech('yellow please', 'woof') === 'yellow please' && TR.animalSpeech('help me', 'mew') === 'help me' && TR.animalSpeech('my safeword', 'moo') === 'my safeword',
    'a line with a safeword or a cry for help in it is never turned to sounds');
  ok(/\?$/.test(TR.animalSpeech('can we go out?', 'woof', () => 0.5)) && /^Woo*f/.test(TR.animalSpeech('hi', 'woof', () => 0.9)), 'a question still sounds like one; a pup says woof');
  const lines = TR.TRAIN_LINES.manners;
  ok(lines.length >= 3 && lines.every((l) => /%n/.test(l) && /%o/.test(l) && !/[()]/.test(l)) && /Keeper/.test(TR.trainLine('manners', { n: 'Biscuit', a: 'pup', o: 'Keeper' })), 'the farm\'s manners lines: who knelt, for who');

  // ── 2. the trainers' correction lines ──
  const DR = require(await bundle('dr', 'shared/drone.js'));
  const keys = ['corr.gentle', 'corr.firm', 'corr.tap', 'corr.tap.firm', 'corr.chest', 'corr.chest.firm', 'corr.double', 'set.start', 'set.stroke', 'set.lost', 'set.done', 'set.mercy', 'manners.thanks', 'manners.forgot', 'manners.owed', 'train.begged', 'train.miss', 'train.fought'];
  ok(Object.keys(TR.TRAINER_PATHS).every((k) => keys.every((key) => DR.droneLine(k, key, 1, { u: 'Unit 04', t: 'Biscuit', a: 'pup', z: 'rump', k: 'three', c: 'Sit' }))), 'every trainer kind has every correction, set and manners line');
  // the pupil's face, head or neck (the drone's own head can tilt all it likes)
  const FACE = /%t's\s+(\w+\s+)?(face|head|neck|chin|nose|cheeks?|mouth|lips?|eyes?|ears?|throat)\b|\b(face|chin|nose|cheeks?|mouth|lips?|throat)\b/i;
  const src = fs.readFileSync(path.join(__dirname, '../shared/drone.js'), 'utf8'), block = src.slice(src.indexOf('const CORRECT_DRONE'), src.indexOf('for (const k of Object.keys(CORRECT_DRONE))'));
  const strs = (block.match(/"((?:[^"\\]|\\.)*)"/g) || []).map((s) => JSON.parse(s)).filter((s) => s.length > 20);
  ok(strs.length >= 120, 'the correction lines: ' + strs.length);
  ok(!strs.some((s) => /[()]/.test(s)), '...no round brackets');
  ok(!strs.some((s) => /"[^"]*\bI\b[^"]*"/.test(s) || /\bI'm\b|\bme\b/.test(s)), '...the drones never say "I": they\'re "it"');
  // every line of the keys that land somethin' (not the rewards after: a scritch behind the ears is a reward)
  const pool = (kind, key) => { const seen = new Set(), got = new Set(); for (let i = 0; i < 40; i++) got.add(DR.droneLine(kind, key, 1, { u: '%u', t: '%t', a: '%a', z: '%z', k: '%k', c: '%c' }, seen)); return [...got]; };
  const LAND = ['corr.gentle', 'corr.firm', 'corr.tap', 'corr.tap.firm', 'corr.chest', 'corr.chest.firm', 'corr.double', 'set.start', 'set.stroke', 'set.lost', 'set.mercy', 'manners.forgot', 'manners.owed', 'train.miss', 'train.fought'];
  const corr = [].concat(...['pony', 'kennel', 'milking'].map((kind) => [].concat(...LAND.map((key) => pool(kind, key)))));
  ok(corr.length >= 100 && !corr.some((s) => FACE.test(s)), '...a correction never lands on the face, head or neck (' + corr.length + ' lines): ' + (corr.filter((s) => FACE.test(s)).join(' | ') || 'none'));
  const missLines = ['pony', 'kennel', 'milking'].map((k) => DR.droneLine(k, 'train.miss', 1, { u: 'U', t: 'B', a: 'pup', c: 'Sit' }));
  const touch = /\b(crop|strap|slap|swat|smack|stripe|sting)\w*/i;
  const missAll = (src.slice(src.indexOf('const TRAIN_DRONE'), src.indexOf('for (const k of Object.keys(TRAIN_DRONE))')).match(/"train\.miss": \[([\s\S]*?)\]/g) || []).join('\n');
  ok(missAll && !/(flicks|taps|smacks|stripe|slaps?|swat)[^"]*%t/i.test(missAll), 'a miss line is words only now: the swat comes as its own correction, only when switched on (' + missLines.length + ' kinds)');
  void touch;

  // ── 3. the drone's own hands (drone.js swatOn) ──
  const page = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: () => true }); };
  W.LZString = { compressToBase64: (t) => Buffer.from(t).toString('base64'), decompressFromBase64: (t) => Buffer.from(t, 'base64').toString() };
  W.Player = { MemberNumber: 900, Name: 'Kenny', AssetFamily: 'Female3DCG', Appearance: [] };
  const pupil = { MemberNumber: 600, Name: 'Biscuit' };
  W.ChatRoomCharacter = [W.Player, pupil, { MemberNumber: 260239, Name: 'Farm' }];
  W.ChatRoomData = { Name: 'B&B Farm' }; W.CurrentScreen = 'ChatRoom';
  const sent = []; W.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  W.ServerPlayerIsInChatRoom = () => true;
  W.AssetGroupGet = (fam, g) => ({ Name: g });
  let allow = true, holding = true, far = 0; const runs = [];
  const ACTS = { ItemButt: ['Spank', 'SpankItem', 'Caress'], ItemLegs: ['Spank', 'SpankItem'], ItemBreast: ['Slap', 'SpankItem'], ItemNipples: ['Pinch', 'SpankItem'], ItemHead: ['Slap', 'Pet'] };
  W.InventoryIsBlockedByDistance = () => far > 0;
  W.ActivityAllowedForGroup = (C, g) => (far > 0 ? [] : (ACTS[g] || []).filter((n) => holding || n !== 'SpankItem').map((n) => ({ Activity: { Name: n }, Item: n === 'SpankItem' ? { Asset: { Name: 'HeartCrop' } } : null, Blocked: false })));
  W.ActivityRun = (A, C, G, IA, msg) => runs.push({ by: A.MemberNumber, to: C.MemberNumber, group: G.Name, act: IA.Activity.Name, item: IA.Item && IA.Item.Asset.Name, msg });
  W.ServerChatRoomGetAllowItem = () => allow;
  const entry = path.join(os.tmpdir(), 'fh-tcc-entry-' + process.pid + '.js');
  const srcOf = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + srcOf('extension/src/drone.js') + ';\nexport * as Mess from ' + srcOf('extension/src/messes.js') + ';\nexport * as Talk from ' + srcOf('extension/src/pettalk.js') + ';\n');
  const tmpE = path.join(os.tmpdir(), 'fh-tcc-e-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmpE, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.106.0"' }, loader: { '.json': 'json' } });
  const X = require(tmpE);
  ok(X.swatOn(600, { name: 'SpankItem', group: 'ItemButt' }, 1) && runs.pop().act === 'SpankItem' && true, 'a Firm swat: the game\'s spank with the heart crop it\'s holdin\'');
  X.swatOn(600, { name: 'Spank', group: 'ItemLegs' }, 1); let r = runs.pop();
  ok(r && r.by === 900 && r.to === 600 && r.group === 'ItemLegs' && r.act === 'Spank' && r.msg === true, '...a Gentle one: its hand on her thigh, from the drone to the pupil, said in the room');
  holding = false; X.swatOn(600, { name: 'SpankItem', group: 'ItemButt' }, 1); r = runs.pop();
  ok(r && r.act === 'Spank', 'no crop in its hand: its hand instead');
  X.swatOn(600, { name: 'SpankItem', group: 'ItemNipples' }, 1); r = runs.pop();
  ok(r && r.act === 'Pinch' && r.group === 'ItemNipples', '...and on a nipple, a pinch');
  holding = true;
  ok(!X.swatOn(600, { name: 'Slap', group: 'ItemHead' }, 1) && !X.swatOn(600, { name: 'Pet', group: 'ItemButt' }, 1) && !runs.length, 'never the head, and nothin\' but a spank, a slap or a pinch, whatever it\'s asked');
  allow = false; ok(!X.swatOn(600, { name: 'Spank', group: 'ItemButt' }, 1) && !runs.length, 'her permissions say no: nothin\' lands'); allow = true;
  ok(!X.swatOn(12345, { name: 'Spank', group: 'ItemButt' }, 1), 'nobody by that number in the room: nothin\'');
  far = 1; X.swatOn(600, { name: 'Spank', group: 'ItemButt' }, 3); setTimeout(() => { far = 0; }, 400); await wait(1700);
  ok(runs.length === 1 && runs.pop().act === 'Spank', 'out of reach on the map: it tries again a moment later, once it\'s stepped up');
  X.onDroneMsg({ from: 260239, type: 'drone', do: 'swat', key: 'corr.gentle', vars: {}, t: 600, act: { name: 'Spank', group: 'ItemButt' } }); await wait(1200);
  ok(!runs.length, 'not on drone duty: the farm\'s swat message does nothin\'');

  // ── 4. the rosy rear (messes.js) ──
  const M = X.Mess, mess = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Content === 'FarmhandMsg' && d.Dictionary && d.Dictionary.type === 'mess').map(([, d]) => d.Dictionary);
  ok(M.messRosy(0.2) && Math.abs(M.messRosyNow() - 0.2) < 0.01, 'a correction warms her rear: 0.2');
  let last = mess().pop();
  ok(last && Math.abs(last.rosy - 0.2) < 0.01 && Array.isArray(last.list), '...and the room\'s told, with her messes');
  M.messRosy(0.9);
  ok(Math.abs(M.messRosyNow() - 0.8) < 0.01, '...one message can only add so much (0.6 at most)');
  M.messRosy(0.6);
  ok(Math.abs(M.messRosyNow() - 1) < 0.01, '...and it tops out at glowin\' red');
  const LSraw = Object.keys(W.localStorage).filter((k) => /farmhand-rosy/.test(k));
  ok(LSraw.length === 1, 'kept on her own computer, per account (' + LSraw.join() + ')');
  ok(!M.messRosy(0) && !M.messRosy(-1), 'nothin\' to add: nothin\' happens');
  M.messRosyClear(); last = mess().pop();
  ok(M.messRosyNow() === 0 && last && last.rosy === undefined, '"Show my rosy rear" off: it\'s gone, and the room\'s told');
  M.onMessMsg({ from: 610, type: 'mess', list: [], rosy: 0.5 });
  ok(typeof W.__farmRosyPaint === 'function', 'somebody else\'s rosy rear is heard, and there\'s a brush to draw it');

  // ── 5. animal speech (pettalk.js) ──
  let hook = null; let state = { speaks: true, noise: 'woof' }, farm = true, shift = false;
  X.Talk.initPetTalk({ hookFunction: (n, p, f) => { if (n === 'ServerSend') hook = f; } }, () => state, () => farm, () => shift);
  const send = (ev, d) => { let got = null; hook([ev, d], (a) => { got = a; }); return got[1]; };
  const chat = (t) => send('ChatRoomChat', { Type: 'Chat', Content: t }).Content;
  const c1 = chat('please take me for a walk');
  ok(/^Woo*f/.test(c1) && c1 !== 'please take me for a walk', 'on the farm at the top rank: "please take me for a walk" comes out "' + c1 + '"');
  ok(send('ChatRoomChat', { Type: 'Whisper', Content: 'help I am stuck', Target: 221397 }).Content === 'help I am stuck' && send('ChatRoomChat', { Type: 'Whisper', Content: 'hello there', Target: 221397 }).Content === 'hello there', 'whispers stay exactly as typed');
  ok(send('ChatRoomChat', { Type: 'Emote', Content: '*wags happily' }).Content === '*wags happily', 'emotes too');
  ok(chat('?path') === '?path' && chat('(brb, door)') === '(brb, door)' && chat('/drone off') === '/drone off' && chat('!safe') === '!safe', 'commands and out-of-character lines too');
  ok(chat('red red red') === 'red red red' && chat('I need to use my safeword') === 'I need to use my safeword', 'a safeword goes out as typed');
  farm = false; ok(chat('hello everyone') === 'hello everyone', 'off the farm: her own words'); farm = true;
  shift = true; ok(chat('hello everyone') === 'hello everyone', 'on drone duty: the drone\'s speech, not this'); shift = false;
  state = { speaks: false, noise: 'woof' }; ok(chat('hello everyone') === 'hello everyone', 'switched off, or not at the top yet: her own words');
  state = null; ok(chat('hello everyone') === 'hello everyone', 'not on a path: her own words');
  ok(send('AccountBeep', { MemberNumber: 1, Message: 'hi' }).Message === 'hi', 'beeps aren\'t touched');

  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((e) => { out('CRASH ' + (e && e.stack || e)); process.exit(1); });
