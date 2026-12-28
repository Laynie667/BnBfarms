// EVERY DRONE'S ROUTINES, ON THE DRONE'S OWN COMPUTER (Dec 9, drone routines batch 2: extension/src/droneroutine.js,
// drone.js, dronescene.js, droneidle.js; the lines in shared/drone-more4.js). Laynie: "most of that looks great. the role
// call seems a bit much", then for drones with drones, "with batch 2", and "make sure the drones lines dont repeat
// themselves too much. Variety is the spice of life".
//   • an ORDER: second nature, its body does it at once; habit, its body starts it if they don't; by hand, it's theirs;
//     away from the keyboard, its program does what's sunk in (and acknowledges, if that's sunk in too)
//   • REBOOTING: the bar on its screen, REBOOTING on its catsuit, "Rebootin'" out of its mouth, nothin' else moves it
//   • OUT OF ORDER: the sign on its screen and catsuit, "Out of order" out of its mouth, now and then a line about it
//   • its battery; on the charger the hum creeps its meter up (with "Ambient heat" and "Farm can stir me up" on, never past 90)
//   • SYNCED: a follower's body takes the leader's poses; ⇄ by a workmate asks to sync
//   • UNIT OF THE SHIFT: a gold star for two hours
//   • a needy drone close by: its heat catches; a bonded mate: the two of them, oftener
//   • Settings › 🤖 Drones with drones; the safeword ends all of it
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.__FARMHAND_TEST__ = true;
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
  const CAT = { BaseUpper: 'U', BackElbowTouch: 'U', BackBoxTie: 'U', OverTheHead: 'U', Yoked: 'U', BackCuffs: 'U', BaseLower: 'L', Kneel: 'L', KneelingSpread: 'L', Spread: 'L', LegsClosed: 'L', LegsOpen: 'L' };
  W.PoseSetActive = (C, pose) => { const keep = (C.ActivePose || []).filter((p) => CAT[p] !== CAT[pose]); C.ActivePose = keep.concat(pose); };
  W.PoseCategoryAvailable = () => true;
  W.ActivityAllowedForGroup = () => []; W.ActivityRun = () => {};
  W.ActivitySetArousal = (C, v) => { C.ArousalSettings.Progress = v; };
  const item = (g, n) => ({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} });
  const pos = (X, Y) => ({ MapData: { Pos: { X, Y } } });
  const cv = { width: 500, height: 1000 };
  W.Player = Object.assign({ MemberNumber: 500, Name: 'Moo', AssetFamily: 'Female3DCG', Appearance: [item('BodyUpper', 'Normal'), item('Cloth', 'Shirt')], Ownership: { MemberNumber: 700 }, ActivePose: [], ArousalSettings: { Active: 'Hybrid', Progress: 10 }, IsPlayer: () => true, Canvas: cv }, pos(10, 10));
  const rando = Object.assign({ MemberNumber: 620, Name: 'Rando', Canvas: cv }, pos(20, 20)), keeper = Object.assign({ MemberNumber: 700, Name: 'Keeper', Canvas: cv }, pos(25, 25));
  const farmgirl = Object.assign({ MemberNumber: BOT, Name: 'Farm', Canvas: cv }, pos(11, 10)), mate = Object.assign({ MemberNumber: 830, Name: 'Sparky', Canvas: cv, ActivePose: [], ArousalSettings: { Active: 'Hybrid', Progress: 10 } }, pos(30, 30));
  W.ChatRoomCharacter = [W.Player, rando, keeper, farmgirl, mate];
  W.ChatRoomData = { Name: 'Barn', MapData: { Type: 'Always' } }; W.CurrentScreen = 'ChatRoom';
  W.ServerPlayerIsInChatRoom = () => true;
  const sent = [], chats = [], asked = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = () => {}; W.ChatRoomRegisterMessageHandler = () => {}; W.fetch = async () => ({ ok: false });

  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-drout-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-drout-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Idle from ' + src('extension/src/droneidle.js') +
    ';\nexport * as Cues from ' + src('extension/src/cues.js') + ';\nexport * as Acct from ' + src('extension/src/acct.js') + ';\nexport * as Scene from ' + src('extension/src/dronescene.js') +
    ';\nexport * as Rt from ' + src('extension/src/droneroutine.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.110.0"' } });
  const Dr = require(tmp), S = Dr.Shared, I = Dr.Idle, RT = Dr.Rt;
  const prefs = { droneOk: true, stir: true }; const panel = { prefs, s: {} }; const hooks = {};
  Dr.Cues.initCues({ toBot: () => {}, panel, local: {} });
  const c = { toBot: () => {}, toChat: (t) => chats.push(t), add: () => {}, prefs: () => prefs, botHere: () => true, ask: (cmd) => asked.push(cmd),
    mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } }, props: () => [221397], s: () => ({}) };
  Dr.initDrone(c); Dr.Acct.accountCheck();
  fs.unlinkSync(entry);
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => String(d.Content).replace(/⁠⁣[⁡-⁤]+⁠/g, '').replace(/⁠/g, ''));
  const msg = (m) => Dr.onDroneMsg(Object.assign({ from: BOT, type: 'drone' }, m));
  const tick = () => wait(1150);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const L = S.DRONE_LINES;
  const poolOf = (kind, key) => (kind === 'nugget' && (L.nugget[key] || []).length ? L.nugget[key] : (L[kind][key] || []).concat(L._[key] || []));
  const matches = (line, kind, key) => poolOf(kind, key).some((l) => new RegExp('^\\*?' + esc(l).replace(/%[a-z]/g, '.*') + '$').test(String(line).replace(/^\*/, '')));
  const lastEmote = () => emotes().slice(-1)[0] || '';
  const newEmotes = (n) => emotes().slice(n);
  const hudText = () => { const el = W.document.getElementById('fhc-drone-hud'); return el ? el.textContent : ''; };
  const scene = () => W.document.getElementById('fhc-drone-scene');
  const drawnText = () => { letters = []; W.__droneScene.draw(1e6 + Math.random() * 1e5); return letters.join(''); };
  const suit = () => W.Player.Appearance.find((it) => it.Asset && it.Asset.Group.Name === 'Suit');
  const rt = () => Dr.droneState().rt || {};
  const KINDS = ['labour', 'pony', 'kennel', 'sex', 'breeding', 'milking', 'nugget'];
  const said = (fn) => { let got = null; hooks.ServerSend(fn, (a) => { got = a; }); return got; };

  // ── 1. the lines ──
  const NEW = Object.keys(L._).filter((k) => /^(order|insp\.auto|reboot|ooo|charge|board|sync|hand|senior|bond|duet\.bond|heat\.near|relief)/.test(k));
  const thin = [];
  for (const key of NEW) for (const k of KINDS) { const n = poolOf(k, key).length; if (n && n < (k === 'nugget' ? 3 : 5)) thin.push(k + ' ' + key + ': ' + n); }
  for (const key of ['dd.go', 'dd.mount', 'dd.beat', 'dd.done', 'dd.case.mount', 'dd.case.beat', 'dd.case.done', 'dd.refused', 'dd.lost']) if (poolOf('breeding', key).length < 4) thin.push('breeding ' + key);
  for (const key of ['relief.go', 'relief.start', 'relief.done', 'relief.denied', 'relief.lost']) if (poolOf('sex', key).length < 5) thin.push('sex ' + key);
  ok(!thin.length && NEW.length >= 40, 'every new key (' + NEW.length + ' of them, plus the breedin\' drone\'s and the sex drone\'s own), every kind: five or more lines to pick from (three for a nugget)' + (thin.length ? ': ' + thin.slice(0, 5).join(', ') : ''));
  const FIRST = /\b(I|me|my|mine|myself)\b/, bad = [];
  for (const [k, T] of Object.entries(L)) for (const [key, v] of Object.entries(T)) if (S.MIXED.test(key)) for (const l of v) if (FIRST.test((l.match(/"[^"]*"/g) || []).join(' ')) || /[()]/.test(l)) bad.push(k + ' ' + key + ': ' + l);
  ok(!bad.length, 'out of a drone\'s mouth: never I, me or my, no round brackets' + (bad.length ? ': ' + bad[0] : ''));
  const nugBad = Object.entries(L.nugget).filter(([key]) => S.MIXED.test(key)).flatMap(([key, v]) => v.filter((l) => /\b(stands?|stood|kneels?|kneelin'|walks?|walkin'|knees)\b/i.test(l)).map((l) => key + ': ' + l));
  ok(!nugBad.length, 'a nugget\'s own: never standin\', kneelin\' or walkin\'' + (nugBad.length ? ': ' + nugBad[0] : ''));
  ok(!/\bmy\b/.test([].concat(L.pony['train.pass'] || [], L.kennel['train.pass'] || [], L.kennel['set.done'] || []).join(' ')), 'and the trainers\' praise: "There\'s a good pony", never "my"');
  let rep = 0;
  for (const [kind, key] of [['labour', 'order.kneel.auto'], ['sex', 'order.ack'], ['pony', 'sync.beat'], ['milking', 'charge.beat'], ['kennel', 'heat.near'], ['breeding', 'dd.beat']]) {
    const n = poolOf(kind, key).length, r = new Set(), seen = [];
    for (let i = 0; i < 40; i++) { const l = S.droneLine(kind, key, 1, { u: 'Unit 04', t: 'Laynie', k: '42', c: 'kneel' }, r); if (seen.slice(i < n ? 0 : -Math.floor(n / 2)).includes(l)) rep++; seen.push(l); }
  }
  ok(rep === 0, 'forty in a row from six of the busiest (kneelin\', acknowledgin\', a sync, the charger, heat, breedin\'): every one said before any comes back, then never one of the last half');

  // ── 2. clocked in ──
  ok(Dr.droneOn('labour').ok, 'Moo clocks in as a chore drone');
  await tick(); await tick();
  const D = () => Dr.droneState();
  D().busy = true;   // (its idle beats kept out of it, till they're what's bein' looked at)
  ok(suit() && suit().Property.Text === 'WORK', 'in uniform: WORK across its catsuit');
  ok(/🔋100%/.test(hudText()) && !/⚡|★/.test(hudText()), 'its bar at the top: a full battery');

  // ── 3. orders ──
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'order', o: 'kneel', live: true });
  ok(!rt().order, 'only the farm girl passes on an order');
  msg({ do: 'order', o: 'dance', live: true });
  ok(!rt().order, '...and only one it knows (kneel, attention, rise)');
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; let e0 = emotes().length, ch0 = chats.length;
  msg({ do: 'order', o: 'kneel', by: 'Laynie', live: true, stage: 'hand', ack: 'hand', ms: 30000 });
  ok(rt().order && rt().order.o === 'kneel' && RT.routineHolds() === 'order' && /ORDER from Laynie: KNEEL\. 30 seconds: the game's own pose, then "This unit acknowledges\."/.test(chats.slice(ch0).join(' ')), 'at the keyboard, Kneel by hand: told, thirty seconds, the pose then "This unit acknowledges."');
  let txt = drawnText();
  ok(/ORDER/.test(txt) && /KNEEL/.test(txt) && /COMPLY · (29|30)s · LAYNIE/.test(txt), 'its screen: ORDER, KNEEL, COMPLY with the seconds left');
  await wait(1800);
  ok(!W.Player.ActivePose.includes('Kneel') && emotes().length === e0, '...and its body leaves it to them');
  W.Player.ActivePose = ['Kneel', 'BaseUpper'];
  ok(/EXECUTED · ACKNOWLEDGE/.test(drawnText()), 'they kneel: EXECUTED, now ACKNOWLEDGE');
  msg({ do: 'order', o: 'kneel', by: 'Laynie', live: true, stage: 'hand', ack: 'hand', ms: 999999 });
  ok(rt().order.until - Date.now() <= 60000, 'never more than a minute to do it');
  // second nature, away
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; e0 = emotes().length;
  msg({ do: 'order', o: 'kneel', by: 'Laynie', live: false, stage: 'second', ack: 'second', ms: 30000 });
  await wait(600);
  ok(W.Player.ActivePose.includes('Kneel') && matches(lastEmote(), 'labour', 'order.kneel.auto'), 'away, Kneel second nature: its body\'s on its knees before the word\'s done: ' + lastEmote().slice(0, 90));
  await wait(3200);
  ok(matches(lastEmote(), 'labour', 'order.ack') && newEmotes(e0).length === 2, '...and Acknowledge second nature too: the program says it for it: ' + lastEmote());
  // habit, at the keyboard, nothin' done
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; e0 = emotes().length; ch0 = chats.length;
  msg({ do: 'order', o: 'attention', by: 'Keeper', live: true, stage: 'habit', ack: 'hand', ms: 30000 });
  ok(/Your body starts it for you if you don't/.test(chats.slice(ch0).join(' ')), 'at the keyboard, Attention a habit: told its body\'ll start it if they don\'t');
  await wait(2500);
  ok(!W.Player.ActivePose.includes('BackBoxTie'), '...two seconds in: still theirs to do');
  await wait(3000);
  ok(W.Player.ActivePose.includes('BackBoxTie') && W.Player.ActivePose.includes('BaseLower') && matches(lastEmote(), 'labour', 'order.attention.auto') && newEmotes(e0).length === 1, '...five seconds, nothin\': its body comes to attention (hands behind its back), a line, and no acknowledgin\' for it: ' + lastEmote().slice(0, 80));
  // habit, at the keyboard, done by hand
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; e0 = emotes().length;
  msg({ do: 'order', o: 'kneel', by: 'Keeper', live: true, stage: 'habit', ack: 'hand', ms: 30000 });
  W.Player.ActivePose = ['Kneel', 'BaseUpper'];
  await wait(5400);
  ok(emotes().length === e0, '...they kneel themselves first: its body leaves it be');
  // by hand, away
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; e0 = emotes().length;
  msg({ do: 'order', o: 'kneel', by: 'Laynie', live: false, stage: 'hand', ack: 'hand', ms: 30000 });
  await wait(1800);
  ok(matches(lastEmote(), 'labour', 'order.unprog') && /kneel/i.test(lastEmote()) && !W.Player.ActivePose.includes('Kneel'), 'away, and Kneel isn\'t in it yet: the program says so, and nothin\' moves: ' + lastEmote().slice(0, 90));
  // habit, away, rise, Acknowledge a habit
  W.Player.ActivePose = ['Kneel', 'BackElbowTouch']; e0 = emotes().length;
  msg({ do: 'order', o: 'rise', by: 'Laynie', live: false, stage: 'habit', ack: 'habit', ms: 30000 });
  await wait(2200);
  ok(W.Player.ActivePose.includes('BaseLower') && !W.Player.ActivePose.includes('Kneel') && matches(lastEmote(), 'labour', 'order.rise.auto'), 'away, Rise a habit: up off its knees: ' + lastEmote().slice(0, 80));
  await wait(3600);
  ok(matches(lastEmote(), 'labour', 'order.ack') && newEmotes(e0).length === 2, '...and its program acknowledges it');
  skew += 40000; await tick();
  ok(!rt().order && RT.routineHolds() === '', 'the order\'s time runs out: gone from its screen');

  // ── 4. rebootin' ──
  e0 = emotes().length; ch0 = chats.length;
  msg({ do: 'reboot', ms: 30000 });
  ok(matches(lastEmote(), 'labour', 'reboot.start') && /REBOOTING: you said I, me or my out loud\. 30 seconds\. Three in half an hour/.test(chats.slice(ch0).join(' ')), 'a slip: it locks up, and they\'re told why: ' + lastEmote().slice(0, 90));
  ok(suit().Property.Text === 'REBOOTING' && /REBOOTING/.test(hudText()) && RT.routineHolds() === 'reboot', '...REBOOTING across its catsuit and on its bar');
  txt = drawnText();
  ok(/REBOOTING/.test(txt) && /PROTOCOL FAULT · FIRST PERSON PURGED · (29|30)s/.test(txt), '...and over its screen, with the bar and the seconds');
  let g = said(['ChatRoomChat', { Type: 'Chat', Content: 'I want to go home' }]);
  ok(W.__droneRoutine.REBOOT_SAY.includes(g[1].Content), 'out loud: only "' + g[1].Content + '" comes out');
  ok(said(['ChatRoomChat', { Type: 'Whisper', Content: 'help', Target: 700 }])[1].Content === 'help' && said(['ChatRoomChat', { Type: 'Chat', Content: '(brb)' }])[1].Content === '(brb)' && said(['ChatRoomChat', { Type: 'Emote', Content: '*squirms' }])[1].Content === '*squirms',
    '...never a whisper, an out-of-character line or an emote');
  D().busy = false; skew += 15000; e0 = emotes().length;
  await tick(); await tick();
  ok(emotes().length === e0, 'no idle talk or posin\' while it reboots');
  D().busy = true; skew += 16000; await tick();
  ok(matches(lastEmote(), 'labour', 'reboot.done') && suit().Property.Text === 'WORK' && RT.routineHolds() === '' && !/REBOOTING/.test(hudText()), 'the bar fills: back up, WORK on its catsuit again: ' + lastEmote().slice(0, 80));
  ch0 = chats.length; msg({ do: 'reboot', ms: 60000, again: true });
  ok(matches(lastEmote(), 'labour', 'reboot.again') && /60 seconds, the second time in ten minutes/.test(chats.slice(ch0).join(' ')), 'again inside ten minutes: a minute, and it says so');
  ch0 = chats.length; msg({ do: 'reboot', ms: 30000, by: 'Laynie' });
  ok(/Laynie rebooted you: 30 seconds/.test(chats.slice(ch0).join(' ')), 'Laynie reboots it: told who');
  skew += 31000; await tick();

  // ── 5. out of order ──
  e0 = emotes().length; ch0 = chats.length;
  msg({ do: 'ooo', on: true, mins: 15, until: Date.now() + 15 * 60000, by: 'Laynie', why: 'test' });
  ok(matches(lastEmote(), 'labour', 'ooo.on') && /OUT OF ORDER, hung on you by Laynie\. 15 minutes/.test(chats.slice(ch0).join(' ')), 'Laynie hangs a sign on it: it says so, and they\'re told: ' + lastEmote().slice(0, 80));
  ok(suit().Property.Text === 'OUT OF ORDER' && /OUT OF ORDER/.test(hudText()) && RT.routineHolds() === 'ooo', '...OUT OF ORDER on its catsuit and its bar');
  txt = drawnText();
  ok(/OUT OF ORDER/.test(txt) && /PLEASE DO NOT USE/.test(txt) && /SIGN HUNG BY LAYNIE · 15 MIN TO REPAIR/.test(txt), '...and its screen: the sign, who hung it, how long');
  g = said(['ChatRoomChat', { Type: 'Chat', Content: 'this unit wants to work' }]);
  ok(W.__droneRoutine.OOO_SAY.includes(g[1].Content), 'out loud: "' + g[1].Content + '"');
  skew += 6 * 60000; e0 = emotes().length; await tick(); await tick();
  ok(newEmotes(e0).some((l) => matches(l, 'labour', 'ooo.idle')), 'a few minutes on: a line about the sign: ' + (newEmotes(e0)[0] || '').slice(0, 80));
  ch0 = chats.length; msg({ do: 'ooo', on: false, by: 'Laynie' });
  ok(matches(lastEmote(), 'labour', 'ooo.off') && /The sign comes off \(Laynie\)\. Back in order\./.test(chats.slice(ch0).join(' ')) && suit().Property.Text === 'WORK', 'the sign comes off: back to work');
  ch0 = chats.length; msg({ do: 'ooo', on: true, mins: 10, until: Date.now() + 10 * 60000, by: '', why: 'reboots' });
  ok(/OUT OF ORDER: three reboots in half an hour\. 10 minutes/.test(chats.slice(ch0).join(' ')), 'three reboots in half an hour: out of order, and told why');
  skew += 10 * 60000 + 2000; await tick();
  ok(RT.routineHolds() === '' && suit().Property.Text === 'WORK', '...its time\'s up: back in order by itself');

  // ── 6. the battery, the charger ──
  msg({ do: 'charge', pct: 42, on: false });
  ok(/🔋42%/.test(hudText()) && !/⚡/.test(hudText()) && /POWER/.test(drawnText()) && !/CHARGING/.test(drawnText()), 'its battery at 42%: on its bar and its screen');
  msg({ do: 'charge', pct: 55, on: true });
  txt = drawnText();
  ok(/🔋55%⚡/.test(hudText()) && /CHARGING · 55%/.test(txt) && /POWER ⚡/.test(txt), 'plugged in: ⚡, and CHARGING on its screen');
  W.Player.ArousalSettings.Progress = 10; skew += 31000; await tick();
  const p1 = W.Player.ArousalSettings.Progress;
  ok(p1 > 11 && p1 <= 13.6, 'the charger\'s hum: its meter creeps up a little (' + p1.toFixed(1) + ')');
  W.Player.ArousalSettings.Progress = 89.5; skew += 31000; await tick();
  ok(W.Player.ArousalSettings.Progress <= 90, '...never past 90 by itself');
  prefs.droneAmbient = false; W.Player.ArousalSettings.Progress = 40; skew += 31000; await tick();
  ok(W.Player.ArousalSettings.Progress === 40, '"Ambient heat" off: left be');
  prefs.droneAmbient = true; prefs.stir = false; skew += 31000; await tick();
  ok(W.Player.ArousalSettings.Progress === 40, '"Farm can stir me up" off: left be');
  prefs.stir = true; msg({ do: 'charge', pct: 100, on: false }); skew += 31000; await tick();
  ok(W.Player.ArousalSettings.Progress === 40 && /🔋100%/.test(hudText()), 'full and unplugged: no hum');
  W.Player.ArousalSettings.Progress = 10;

  // ── 7. synced ──
  mate.MapData.Pos = { X: 11, Y: 11 }; mate.ActivePose = ['Kneel', 'BackElbowTouch'];
  msg({ do: 'mates', list: [{ mn: 830, unit: '12', kind: 'labour', bond: true }] });
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; ch0 = chats.length;
  msg({ do: 'sync', with: 830, unit: '12', lead: false, until: Date.now() + 5 * 60000 });
  ok(/SYNCED with Unit 12 for five minutes: you follow, and your body takes its poses/.test(chats.slice(ch0).join(' ')) && RT.routineHolds() === 'sync', 'synced with Unit 12, followin\': told');
  await tick(); await wait(400);
  ok(W.Player.ActivePose.includes('Kneel') && W.Player.ActivePose.includes('BackElbowTouch'), 'its body takes Unit 12\'s pose: knees, hands behind');
  mate.ActivePose = ['BaseLower', 'OverTheHead']; skew += 3100; await tick(); await wait(400);
  ok(W.Player.ActivePose.includes('BaseLower') && W.Player.ActivePose.includes('OverTheHead'), '...Unit 12 stands and puts its arms up: so does it');
  txt = drawnText();
  ok(/SYNCED 12/.test(hudText()) && /⇄ SYNCED · UNIT 12 · FOLLOW/.test(txt) && /♥ UNIT 12/.test(txt) && /SYNCED/.test(txt), 'SYNCED on its bar and its screen, and on Unit 12 beside it (♥: they\'re bonded)');
  ok(!scene().querySelectorAll('.mates > button.sync').length, '...no ⇄ while they\'re synced');
  ch0 = chats.length; msg({ do: 'sync', off: true });
  ok(/Sync ended/.test(chats.slice(ch0).join(' ')) && RT.routineHolds() === '', 'the sync ends: told');
  txt = drawnText();
  const sb = scene().querySelectorAll('.mates > button.sync');
  ok(/BONDED/.test(txt) && sb.length === 1, 'Unit 12 on its screen: BONDED, and a ⇄ by it again');
  sb[0].click();
  ok(asked.includes('drone sync 12'), '...click the ⇄: it asks the farm to sync them');
  msg({ do: 'sync', with: 830, unit: '12', lead: true, until: Date.now() + 5 * 60000 });
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; mate.ActivePose = ['Kneel', 'Yoked']; skew += 3100; await tick(); await wait(400);
  ok(!W.Player.ActivePose.includes('Kneel') && /⇄ SYNCED · UNIT 12 · LEAD/.test(drawnText()), 'leadin\': its body\'s its own, and its screen says LEAD');
  msg({ do: 'sync', off: true });

  // ── 8. Unit of the shift ──
  msg({ do: 'star', until: Date.now() + 2 * 3600000 });
  ok(/★/.test(hudText()) && /★ UNIT OF THE SHIFT/.test(drawnText()), 'Unit of the shift: a gold star on its bar and its screen');
  skew += 2 * 3600000 + 2000; await tick();
  ok(!/★/.test(hudText()) && !/UNIT OF THE SHIFT/.test(drawnText()), '...for two hours');

  // ── 9. the farm's lines for the rest of it ──
  const bad9 = [];
  for (const key of ['hand.brief', 'hand.ack', 'senior.go', 'senior.collect', 'board.top', 'charge.go', 'charge.done', 'sync.on', 'sync.beat', 'bond.made', 'bond.reboot', 'dd.wait', 'dd.filled', 'relief.got']) {
    msg({ do: 'say', key, vars: { t: 'Unit 12', k: 'Three' }, now: true });
    const l = lastEmote();
    if (!matches(l, 'labour', key) || /%[a-z]/.test(l)) bad9.push(key + ': ' + l);
  }
  ok(!bad9.length, 'the handover, a senior\'s rounds, the board, the charger, a sync, a bond, bein\' bred, bein\' seen to: its own lines, names filled in' + (bad9.length ? ': ' + bad9[0] : ''));

  // ── 10. heat, and a bonded mate ──
  skew += 15000; await tick(); skew += 15000; await tick();   // (anythin' queued goes out first)
  I.idleReset(Date.now()); D().busy = false;
  mate.MapData.Pos = { X: 11, Y: 11 }; mate.ArousalSettings.Progress = 80; W.Player.ArousalSettings.Progress = 20;
  skew += 2.5 * 60000;
  ok(I.idleTick(Date.now(), false) === 'event' && matches(lastEmote(), 'labour', 'heat.near') && /Unit 12/.test(lastEmote()) && W.Player.ArousalSettings.Progress > 20, 'Unit 12 beside it at 80 on its meter: its heat catches: ' + lastEmote().slice(0, 90));
  ok(I.needOf(mate) === 80 && I.needOf({ ArousalSettings: { Active: 'NoMeter', Progress: 90 } }) === 0, '...off Unit 12\'s own meter (none, no heat to catch)');
  mate.MapData.Pos = { X: 30, Y: 30 }; skew += 7 * 60000; e0 = emotes().length;
  ok(I.idleTick(Date.now(), false) === '' && emotes().length === e0, 'Unit 12 across the yard: nothin\'');
  prefs.droneAmbient = false; mate.MapData.Pos = { X: 11, Y: 11 }; I.idleReset(Date.now() - 3 * 60000); skew += 90000; e0 = emotes().length;
  ok(!newEmotes(e0).some((l) => matches(l, 'labour', 'heat.near')) && !(I.idleTick(Date.now(), false) === 'event' && matches(lastEmote(), 'labour', 'heat.near')), '"Ambient heat" off: never');
  prefs.droneAmbient = true; mate.ArousalSettings.Progress = 10;
  let bonds = 0, duets = 0;
  for (let i = 0; i < 12; i++) { skew += 10 * 60000; if (I.idleTick(Date.now(), false) === 'event') { const l = lastEmote(); if (matches(l, 'labour', 'duet.bond')) bonds++; else if (matches(l, 'labour', 'duet')) duets++; } }
  ok(bonds >= 1 && bonds + duets >= 10, 'its bonded mate beside it: the two of them, every five to nine minutes, mostly as a pair (' + bonds + ' bonded, ' + duets + ' plain)');
  D().busy = true; mate.MapData.Pos = { X: 30, Y: 30 };

  // ── 11. Settings › 🤖 Drones with drones ──
  const cardsFor = (s) => { const box = W.document.createElement('div'); Dr.droneCards({ prefs, setPref: (k, v) => { prefs[k] = v; }, setUi: () => {}, s, ui: {}, send: (cmd) => asked.push(cmd) }).forEach((x) => x && box.appendChild(x)); return box; };
  let box = cardsFor({ droneLet: { milk: true, drones: 'breeders', pair: 'first', bond: 'Unit 12 (Sparky)' } });
  const card = [...box.children].find((x) => /🤖 Drones with drones/.test(x.textContent));
  const btnOf = (txt2) => [...card.querySelectorAll('button')].find((b) => b.textContent.replace(/^✓ /, '') === txt2 || b.textContent.startsWith(txt2));
  ok(card && btnOf('Breeders').className.includes('on') && !btnOf('Any drone').className.includes('on') && btnOf('Drones first').className.includes('on'), 'Settings › 🤖 Drones with drones: who may have it (Breeders, as the farm has it) and who a breedin\' drone goes after (Drones first)');
  asked.length = 0;
  btnOf('Any drone').click(); btnOf('Nobody').click(); btnOf('The herd').click(); btnOf('Its pick').click();
  ok(asked.join('|') === 'drone let drones any|drone let drones none|drone pair herd|drone pair pick', '...each one asks the farm: ' + asked.join(', '));
  ok(/Bonded to Unit 12 \(Sparky\)/.test(card.textContent) && btnOf('Break the bond'), '...bonded to Unit 12 (Sparky), with a button to break it');
  asked.length = 0; btnOf('Break the bond').click();
  ok(asked[0] === 'drone unbond', '...which asks the farm');
  box = cardsFor({ droneLet: { milk: true } });
  const card2 = [...box.children].find((x) => /🤖 Drones with drones/.test(x.textContent));
  ok(/Not bonded\. \?drone bond <unit>/.test(card2.textContent) && ![...card2.querySelectorAll('button')].some((b) => /Break/.test(b.textContent)) && [...card2.querySelectorAll('button')].find((b) => /Whoever's nearest/.test(b.textContent)).className.includes('on'), 'not bonded: how to ask; unset, a breedin\' drone goes to whoever\'s nearest');
  ok(/Reboots on a slip/.test(box.textContent), '"Reboots on a slip" in Your shift, your way');

  // ── 11a. Settings › 🤖 Chores and trainers (routines batch 3, Laynie: "yes please" to buttons for the opt-outs) ──
  box = cardsFor({ droneLet: { milk: true, furniture: false, clothes: true, kennel: true, lap: '1:01' } });
  const ct = [...box.children].find((x) => /🤖 Chores and trainers/.test(x.textContent));
  const cb = (t) => [...ct.querySelectorAll('button')].find((b) => b.textContent.replace(/^✓ /, '') === t || b.textContent.startsWith(t));
  ok(ct && !cb('Footrests').className.includes('on') && cb('Clothes back after a trap').className.includes('on') && cb('Kennel trainers').className.includes('on') && /Your best lap: 1:01/.test(ct.textContent),
    'Settings › 🤖 Chores and trainers: footrests off (as the farm has it), clothes back and the kennel trainers on, and the best lap');
  asked.length = 0;
  cb('Footrests').click(); cb('Clothes back after a trap').click(); cb('Kennel trainers').click(); cb('The lap board').click(); cb('What\'s on the floor').click();
  ok(asked.join('|') === 'drone furniture on|drone clothes off|drone kennel off|laps|drone mess', '...each one asks the farm: ' + asked.join(', '));
  box = cardsFor({ droneLet: { milk: true } });
  const ct2 = [...box.children].find((x) => /🤖 Chores and trainers/.test(x.textContent));
  ok(ct2 && [...ct2.querySelectorAll('button')].filter((b) => b.className.includes('on')).length === 3 && /times a lap of the track after your lesson/.test(ct2.textContent), '...unset: all three on, and no lap yet');

  // ── 11c. routines batch 4 (Dec 10): its numbers on its bar, the lines ──
  for (const [k6, L6] of [['sex', 'quota.beg'], ['sex', 'bench.on'], ['sex', 'stall.in'], ['sex', 'insp.auto.position'], ['breeding', 'heat.call'], ['breeding', 'check.belly'], ['breeding', 'handle.mount'],
    ['milking', 'pump.on'], ['milking', 'pump.late'], ['milking', 'bottle.done'], ['milking', 'insp.auto.moo'], ['nugget', 'tap.react'], ['nugget', 'visit.close'], ['nugget', 'insp.auto.full'], ['labour', 'bottles.shelve'], ['sex', 'milked.start']])
    ok(poolOf(k6, L6).length >= 6, 'a ' + k6 + ' drone\'s ' + L6 + ': six lines or more');
  msg({ do: 'stat', k: 'quota', s: '2/5' }); msg({ do: 'stat', k: 'shelf', s: '12' }); msg({ do: 'stat', k: 'nonsense', s: 'x' }); await wait(60);
  ok(/QUOTA 2\/5/.test(hudText()) && /SHELF 12/.test(hudText()) && !/NONSENSE/.test(hudText()), 'the farm\'s numbers on its bar: QUOTA 2/5, SHELF 12 (and nothin\' it doesn\'t know)');
  msg({ do: 'stat', k: 'quota', s: '' }); await wait(60);
  ok(!/QUOTA/.test(hudText()) && /SHELF 12/.test(hudText()), '...one cleared, the other kept');
  msg({ do: 'stat', k: 'shelf', s: '' }); await wait(60);

  // ── 11d. daisy chains (Dec 10): CHAIN on its bar, the switch, the lines ──
  for (const [k7, L7] of [['_', 'chain.head'], ['nugget', 'chain.head'], ['breeding', 'chain.breed.on'], ['sex', 'chain.ride.on'], ['sex', 'chain.mouth.beat'], ['milking', 'chain.milk.done'], ['nugget', 'chain.breed.took'],
    ['labour', 'chain.mid'], ['sex', 'chain.mid'], ['nugget', 'chain.come'], ['nugget', 'chain.denied'], ['pony', 'chain.after'], ['kennel', 'chain.lost'], ['nugget', 'chain.fizzle']])
    ok((k7 === '_' ? L._[L7] || [] : poolOf(k7, L7)).length >= 6, 'a ' + k7 + ' drone\'s ' + L7 + ': six lines or more');
  ok(!poolOf('nugget', 'chain.after').some((l) => /\b(stands?|stood|kneels?|walks?|walkin'|knees)\b/i.test(l)) && poolOf('sex', 'chain.mid').length > poolOf('labour', 'chain.mid').length, '...a nugget never stands or walks off after; a sex drone\'s own lines on top of every drone\'s');
  msg({ do: 'stat', k: 'chain', s: '2/4' }); await wait(60);
  ok(/CHAIN 2\/4/.test(hudText()), 'CHAIN 2/4 on its bar');
  msg({ do: 'stat', k: 'chain', s: '' }); await wait(60);
  ok(!/CHAIN/.test(hudText()), '...and off again');
  box = cardsFor({ droneLet: { milk: true, drones: 'any', chain: false } });
  const dw = [...box.children].find((x) => /🤖 Drones with drones/.test(x.textContent));
  const dwb = (t) => [...dw.querySelectorAll('button')].find((b) => b.textContent.replace(/^✓ /, '') === t || b.textContent.startsWith(t));
  ok(dw && dwb('Daisy chains') && !dwb('Daisy chains').className.includes('on'), 'Settings › 🤖 Drones with drones: Daisy chains, off as the farm has it');
  asked.length = 0; dwb('Daisy chains').click(); dwb('The chain board').click();
  ok(asked.join('|') === 'drone chain on|drone chain', '...the switch and the board ask the farm: ' + asked.join(', '));
  box = cardsFor({ droneLet: { milk: true } });
  const dw2 = [...box.children].find((x) => /🤖 Drones with drones/.test(x.textContent));
  ok(dw2 && [...dw2.querySelectorAll('button')].find((b) => /Daisy chains/.test(b.textContent)).className.includes('on'), '...unset: on');

  // ── 11b. routines batch 3 (Dec 9): a chore drone as furniture, the game's own leash for walkies ──
  for (const L5 of ['order.furniture.auto', 'muck.go', 'furn.down', 'table.down', 'insp.auto.furniture', 'insp.auto.polish', 'insp.auto.tidy']) ok(poolOf('labour', L5).length >= 6, 'a chore drone\'s ' + L5 + ': six lines or more');
  for (const [k5, L5] of [['pony', 'tack.bridle'], ['pony', 'laps.time'], ['pony', 'insp.auto.tack'], ['kennel', 'walk.clip'], ['kennel', 'supper.eat'], ['kennel', 'lockup.in'], ['kennel', 'insp.auto.leash'], ['nugget', 'case.polished']]) ok(poolOf(k5, L5).length >= (k5 === 'nugget' ? 3 : 6), 'a ' + k5 + '\'s ' + L5 + ': plenty to pick from');
  W.Player.ActivePose = ['BaseLower', 'BaseUpper']; e0 = emotes().length;
  msg({ do: 'order', o: 'furniture', by: 'Laynie', live: false, stage: 'second', ack: 'second', ms: 30000 });
  await wait(700);
  ok(rt().order && rt().order.o === 'furniture' && W.Player.ActivePose.includes('AllFours') && matches(lastEmote(), 'labour', 'order.furniture.auto'), 'away, "Unit 05, footrest" second nature: down on all fours at once (the game\'s own pose): ' + lastEmote().slice(0, 90));
  skew += 61000; await tick();
  W.Player.ActivePose = ['BaseLower', 'BaseUpper'];
  msg({ do: 'pose', pose: { full: 'AllFours' } }); await wait(150);
  ok(W.Player.ActivePose.includes('AllFours'), 'the farm\'s pose for a footrest or a table: all fours');
  W.Player.ActivePose = ['BaseLower', 'BaseUpper'];
  const pup = Object.assign({ MemberNumber: 710, Name: 'Biscuit', OnlineSharedSettings: {} }, pos(12, 10));
  W.ChatRoomCharacter.push(pup); W.ChatRoomLeashList = []; W.ChatRoomCanBeLeashedBy = (by, C) => C === pup && by === 500;
  const lsh = (s, what, type) => sent.slice(s).some(([e, d]) => e === 'ChatRoomChat' && d.Content === what && d.Type === type && (type !== 'Hidden' || d.Target === 710));
  let s0 = sent.length;
  msg({ do: 'leash', t: 710, on: true }); await wait(60);
  ok(W.ChatRoomLeashList.includes(710) && lsh(s0, 'HoldLeash', 'Hidden') && lsh(s0, 'HoldLeash', 'Action'), 'walkies: its own hand takes the game\'s leash on Biscuit');
  s0 = sent.length; msg({ do: 'leash', t: 710, on: false }); await wait(60);
  ok(!W.ChatRoomLeashList.includes(710) && lsh(s0, 'StopHoldLeash', 'Hidden'), '...and lets it go');
  pup.OnlineSharedSettings.AllowPlayerLeashing = false; s0 = sent.length;
  msg({ do: 'leash', t: 710, on: true }); await wait(60);
  ok(!W.ChatRoomLeashList.includes(710) && !lsh(s0, 'HoldLeash', 'Hidden'), 'Biscuit won\'t be leashed by anybody: nothin\' sent (the farm\'s lead does it)');
  pup.OnlineSharedSettings.AllowPlayerLeashing = true; W.ChatRoomCanBeLeashedBy = () => false;
  msg({ do: 'leash', t: 710, on: true }); await wait(60);
  ok(!W.ChatRoomLeashList.includes(710), '...nor when the game says this unit may not');
  W.ChatRoomCanBeLeashedBy = (by, C) => C === pup && by === 500;
  msg({ do: 'leash', t: 710, on: true }); await wait(60);
  ok(W.ChatRoomLeashList.includes(710), 'held again');

  // ── 12. the safeword ──
  msg({ do: 'star', until: Date.now() + 2 * 3600000 }); msg({ do: 'charge', pct: 30, on: true }); msg({ do: 'ooo', on: true, mins: 30, until: Date.now() + 30 * 60000, by: 'Laynie' });
  ok(RT.routineHolds() === 'ooo', 'out of order, starred, on the charger...');
  s0 = sent.length;
  Dr.droneSafe(); await wait(200);
  ok(!Dr.droneNow() && RT.routineHolds() === '' && !W.document.getElementById('fhc-drone-hud'), '...the safeword: all of it gone at once');
  ok(!W.ChatRoomLeashList.includes(710) && lsh(s0, 'StopHoldLeash', 'Hidden'), '...the leash let go too');
  ok(Dr.droneOn('nugget').ok, 'clocked in again, as a nugget');
  await tick();
  const sc = RT.routineScene();
  ok(sc && !sc.star && !sc.charging && sc.charge === 100 && sc.mode === '', '...nothin\' carried over: no star, no sign, a full battery');
  W.Player.ActivePose = ['BaseLower']; e0 = emotes().length;
  msg({ do: 'order', o: 'kneel', by: 'Laynie', live: false, stage: 'second', ack: 'second' });
  await wait(700);
  ok(!rt().order && !W.Player.ActivePose.includes('Kneel'), 'a nugget isn\'t ordered onto knees it hasn\'t got');
  Dr.droneSafe(); await wait(100);

  // (Dec 28, seen live) a creature sire first in the line: a capital, not "the boar is led up to the jar"
  { const seen = new Set(); for (let i = 0; i < 30; i++) seen.add(S.droneLine('nugget', 'jar.creature', 1, { u: 'Unit 49', t: 'the boar', m: '846 mL' }, []));
    ok([...seen].every((l) => !/^["*(]?(the|a|an) /.test(l)) && [...seen].some((l) => /^The boar is led/.test(l)), 'a line startin\' with a creature starts with a capital', [...seen].join(' | ').slice(0, 200));
    ok(S.droneLine('nugget', 'jar.creature', 1, { u: 'Unit 49', t: 'skye', m: '1 mL' }, []).length > 0, '...and a player\'s own name is never touched'); }
  out(fails ? 'FAIL ' + fails : 'ALL OK');
  try { fs.unlinkSync(tmp); } catch (e) { /* fine */ }
  process.exit(fails ? 1 : 0);
})().catch((e) => { out('CRASH ' + (e && e.stack || e)); process.exit(1); });
