// TRAINING ON YOUR OWN GAME (Dec 8, drones step 2: extension/src/trance.js, the farm's habit beat and second-nature trick;
// shared/training.js). A cue that's habit: their body starts it (the pose, a line of it beginnin' in their own name). A
// cue that's second nature: it reaches in like the farm's triggers, "Unit 04 says "Sit"", give in or fight it; givin' in,
// the pose, their trainer's side for a heel, the line; the farm hears how it went. And the shared paths themselves.
const path = require('path'), os = require('os');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const esbuild = require('esbuild');
  // ── the shared paths ──
  const tmpS = path.join(os.tmpdir(), 'fh-train-s-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../shared/training.js')], bundle: true, format: 'cjs', outfile: tmpS, logLevel: 'silent' });
  const TR = require(tmpS);
  ok(TR.PATH_KEYS.join() === 'pony,pup,kitty,cow', 'four paths: pony, pup, kitty, and a cow path');
  ok(TR.PATH_KEYS.every((k) => TR.PATHS[k].ranks.length === 6 && TR.PATHS[k].cues.length >= 6 && Object.values(TR.TRAINER_PATHS).some((l) => l.includes(k))), '...six ranks each, six cues or more, a trainer drone for every one');
  ok(TR.pathForSpecies('kitt') === 'kitty' && TR.pathForSpecies('bunny') === 'kitty' && TR.pathForSpecies('wolf') === 'pup' && TR.pathForSpecies('deer') === 'pony' && TR.pathForSpecies('goat') === 'cow' && TR.pathForSpecies('dragon') === '',
    'the other animals use the closest path (a bunny the kitty\'s, a wolf the pup\'s, a deer the pony\'s, a goat the cow\'s); a dragon picks its own');
  ok(TR.cuesFor('cow', { milk: true }).some((c) => c.id === 'letdown') && !TR.cuesFor('cow', { milk: false }).some((c) => c.id === 'letdown'), '"Let down" only for a cow that makes milk');
  ok(TR.stageOf(39) === 'hand' && TR.stageOf(40) === 'habit' && TR.stageOf(79) === 'habit' && TR.stageOf(80) === 'second', 'stages: by hand to 39, habit 40 to 79, second nature from 80');
  ok(TR.capFor(false, 3) === 79 && TR.capFor(true, 0) === 79 && TR.capFor(true, 1) === 100, 'second nature needs ?hypno on and conditioning tier 1');
  ok(TR.gainCue(0, 'pass', 1, 79) === 10 && TR.gainCue(50, 'pass', 1, 79) === 57 && TR.gainCue(76, 'pass', 1, 79) === 79 && TR.gainCue(85, 'second', 1, 100) === 90 && TR.gainCue(2, 'miss', 1, 79) === 0 && TR.gainCue(85, 'fought', 1, 100) === 82,
    'a pass: 10 by hand, 7 at habit, capped; 5 when it lands as second nature; a miss 4 back, fightin\' it off 3');
  ok(TR.learnX(true, 0) === 2 && TR.learnX(false, 50) === 1.5 && TR.gainCue(0, 'pass', TR.learnX(true, 50), 79) === 30, 'under: double; corruption 50: half again; both: three times');
  ok(TR.rankOf(11, {}) === 0 && TR.rankOf(12, {}) === 1 && TR.rankOf(30, {}) === 2 && TR.rankOf(70, {}) === 2 && TR.rankOf(70, { hypno: true, tier: 2 }) === 4 && TR.rankOf(70, { tier: 2 }) === 2 && TR.rankOf(70, { corr: 60 }) === 4 && TR.rankOf(79, { corr: 90 }) === 5,
    'ranks: practice gets three; past that the mind way (?hypno on and a tier) or the body way (corruption); the body way reaches the top at habit');
  const sit = TR.cueOf('pup', 'sit'), speak = TR.cueOf('pup', 'speak');
  ok(TR.saysCue(sit, '*Biscuit sits down.') && TR.saysCue(sit, 'sat') && !TR.saysCue(sit, '*Biscuit wags.') && TR.saysCue(speak, 'woof!') && TR.saysCue(speak, 'Mrrrp', '') && TR.saysCue(speak, 'hrrnk', 'hrrnk') && !TR.saysCue(speak, 'hello'),
    'a cue heard: its word in an emote; "speak" any animal sound, or their own');
  const lines = [].concat(...Object.values(TR.TRAIN_LINES)), CLIN = /\b(lactat\w*|mammar\w*|ejaculat\w*|genital\w*|vagina\w*|penis(es)?|semen|anus|rectum|testicles?)\b/i;
  ok(lines.length >= 15 && !lines.some((l) => /[()]/.test(l) || CLIN.test(l) || /%[^navVcsuro]/.test(l)), 'their lines: no round brackets, no clinical words, only their own %-names (' + lines.length + ')');
  const filled = TR.trainLine('second', Object.assign({ n: 'Biscuit', a: 'pup', s: 'woof', u: 'Unit 04' }, TR.cueVars(sit)), () => 0);
  ok(filled.startsWith('Biscuit sits on the word') && !/%/.test(filled), 'filled in: ' + filled);
  ok(TR.PATH_KEYS.every((k) => TR.PATHS[k].cues.every((c) => c.say && c.v && c.v.length === 2 && ['word', 'move', 'stay', 'heel', 'speak', 'hold', 'beg'].includes(c.check) && (!['word', 'move', 'hold', 'beg'].includes(c.check) || (c.words && c.words.length)))), 'every cue has its call, its verbs and a way to tell it was done');

  // ── the trainers' own lines ──
  const tmpD = path.join(os.tmpdir(), 'fh-train-d-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../shared/drone.js')], bundle: true, format: 'cjs', outfile: tmpD, logLevel: 'silent' });
  const DR = require(tmpD);
  const keys = ['train.go', 'train.take', 'train.start', 'train.cue', 'train.pass', 'train.miss', 'train.auto', 'train.fought', 'train.done'];
  ok(Object.keys(TR.TRAINER_PATHS).every((k) => keys.every((key) => DR.droneLine(k, key, 1, { u: 'Unit 04', t: 'Biscuit', c: 'Sit', a: 'pup' }))), 'every trainer kind has a line for every step of a lesson');
  const pass = DR.droneLine('kennel', 'train.pass', 1, { u: 'Unit 04', t: 'Biscuit', a: 'pup' });
  ok(pass.includes('~click~') && pass.includes('*click*') && /pup/.test(pass) && !/%/.test(pass), 'a pass says ~click~ and *click*, for MPA\'s and BC+\'s clickers: ' + pass);
  ok(/Sit/.test(DR.droneLine('pony', 'train.cue', 1, { u: 'Unit 03', t: 'Dash', c: 'Sit', a: 'pony' })), 'a cue line says the cue');

  // ── the habit beat and the second-nature trick (trance.js) ──
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window;
  global.window = W; global.document = W.document;
  const sent = [], chatBoxes = [], poses = [];
  W.Player = { MemberNumber: 600, Name: 'Biscuit', AssetFamily: 'Female3DCG', ActivePose: [], ArousalSettings: { Progress: 10 }, CanChangeOwnClothes: () => true, IsPlayer: () => true };
  W.ServerSend = (ev, d) => sent.push([ev, d]);
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 900, Name: 'Kenny', MapData: { Pos: { X: 12, Y: 3 } } }, { MemberNumber: 260239, Name: 'Farmhand' }];
  W.ChatRoomRegisterMessageHandler = () => {};
  W.ChatRoomAppendChat = (el) => { chatBoxes.push(el); W.document.body.appendChild(el); };
  W.ServerChatRoomGetAllowItem = () => true;
  W.PoseSetActive = (C, p) => poses.push(p); W.PoseCategoryAvailable = () => true; W.CharacterLoadCanvas = () => {};
  const tmp = path.join(os.tmpdir(), 'fh-train-c-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../extension/src/trance.js')], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.102.0"' } });
  const Tr = require(tmp);
  const toBot = [], chats = [], leads = [];
  Tr.initTrance({ toBot: (t, m) => toBot.push([t, JSON.parse(JSON.stringify(m))]), toChat: (t) => chats.push(t), prefs: () => ({}), botHere: () => true,
    mod: { hookFunction: () => {} }, arouse: () => {}, lead: (m) => leads.push(m) });
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => d.Content);

  Tr.onHypno({ do: 'habit', text: 'The word\'s barely out and Biscuit\'s body is already startin\' to sit (really).', pose: { lower: 'Kneel' } });
  ok(poses.includes('Kneel') && emotes().pop() === '*The word\'s barely out and Biscuit\'s body is already startin\' to sit really.', 'habit: her body starts it, kneelin\', with the line in her own name (no round brackets)');
  ok(!chats.some((c) => /sinks into it/.test(c)) && !emotes().some((e) => /sinks into it/.test(e)), '...quietly: no extra line about the pose');

  poses.length = 0; const b0 = chatBoxes.length;
  Tr.onHypno({ do: 'compel', id: 'train:pup:sit', name: 'Sit', why: 'Unit 04 says "Sit"', by: 900, byName: 'Unit 04',
    instructions: [{ type: 'farmhand-train.trick', arguments: { options: { text: 'Biscuit sits on the word. No thought in it at all, just a good pup doin\' what it\'s told.', pose: { lower: 'Kneel' }, follow: false } }, delay: 0 }] });
  const box = chatBoxes[chatBoxes.length - 1];
  ok(chatBoxes.length === b0 + 1 && /Unit 04 says "Sit"… and somethin' the farm put in you stirs/.test(box.textContent) && box.querySelectorAll('button').length === 2, 'second nature: it reaches in, from the trainer\'s cue: give in, or fight it');
  box.querySelectorAll('button')[0].click(); await wait(300);
  const fired = toBot.filter((x) => x[0] === 'hypnoEvent').map((x) => x[1]).pop();
  ok(poses.includes('Kneel') && /^\*Biscuit sits on the word/.test(emotes().pop()) && fired && fired.ev === 'fired' && fired.id === 'train:pup:sit' && fired.resisted === false,
    '...she gives in: down she goes, the line of it in her own name, and the farm hears it landed');

  const b1 = chatBoxes.length;
  Tr.onHypno({ do: 'compel', id: 'train:pup:heel', name: 'Heel', why: 'Unit 04 says "Heel"', by: 900, byName: 'Unit 04',
    instructions: [{ type: 'farmhand-train.trick', arguments: { options: { text: 'Biscuit comes to heel on the word.', pose: null, follow: true } }, delay: 0 }] });
  chatBoxes[b1].querySelectorAll('button')[0].click(); await wait(300);
  ok(leads.length === 1 && leads[0].X === 12 && leads[0].Y === 3 && /Unit 04/.test(leads[0].why), '"Heel": her feet take her to the trainer\'s side');

  const R = Math.random; Math.random = () => 0.99;
  const b2 = chatBoxes.length, e2 = emotes().length;
  Tr.onHypno({ do: 'compel', id: 'train:pup:beg', name: 'Beg', why: 'Unit 04 says "Beg"', by: 900, byName: 'Unit 04',
    instructions: [{ type: 'farmhand-train.trick', arguments: { options: { text: 'Biscuit begs.', pose: { lower: 'Kneel' } } }, delay: 0 }] });
  chatBoxes[b2].querySelectorAll('button')[1].click(); await wait(300); Math.random = R;
  const f2 = toBot.filter((x) => x[0] === 'hypnoEvent').map((x) => x[1]).pop();
  ok(f2.id === 'train:pup:beg' && f2.resisted === true && emotes().length === e2 && /shake Unit 04's words off/.test(chats.pop()), 'she fights "Beg" and the dice let her: nothin\' happens, and the farm hears she fought it off');

  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch((e) => { out('CRASH ' + (e && e.stack || e)); process.exit(1); });
