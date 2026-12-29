// NEEDS AND THE CLICKER (Dec 25). Laynie: "yes, heavily influenced by mpa. You could run drone needs from there as well
// as a module. I love the clicker training." Here: off till switched on; four needs runnin' down only while online (a
// long gap counts as a minute); a bowl, beds and sleep, somebody's care (more from an owner), rough handlin'; low lines
// and the room hearin' it; the sleepy dark and dozin' off with a Wake up that works; the farm's feedin' time and the barn
// at curfew; everybody's bars, feedin' somebody; a drone's fuel, coolant, charge; keyholders' switches; the clicker.
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const near = (a, b, e) => Math.abs(a - b) < (e || 0.002);
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  const sent = [], chats = [], faces = [], aroused = [];
  const app = (g, name, extra) => Object.assign({ Asset: { Name: name, Group: { Name: g } } }, extra || {});
  W.Player = { MemberNumber: 500, Name: 'Moo', Appearance: [], Ownership: { MemberNumber: 700 }, Lovership: [], WhiteList: [], FriendList: [], BlackList: [666], IsPlayer: () => true, CanTalk: () => true, IsMouthBlocked: () => false, PoseMapping: {} };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 300, Name: 'Bess' }, { MemberNumber: 700, Name: 'Keeper' }, { MemberNumber: 666, Name: 'Pest' }];
  W.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  W.CurrentScreen = 'ChatRoom'; W.ChatRoomData = { Name: 'B&B Farm' };
  W.CharacterSetFacialExpression = (C, g, e) => { faces.push([g, e]); const it = C.Appearance.find((x) => x.Asset.Group.Name === g); if (e == null) { if (it) it.Property = {}; return; } if (it) it.Property = { Expression: e }; else C.Appearance.push(app(g, g, { Property: { Expression: e } })); };
  let started = 0;
  W.AudioContext = class { constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; } createBufferSource() { return { connect() {}, start() { started++; } }; }
    createBiquadFilter() { return { frequency: {}, Q: {}, connect() {} }; } createGain() { return { gain: {}, connect() {} }; } };
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-needs-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-needs-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../extension/src/', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * as N from ' + src('needs.js') + ';\nexport * as K from ' + src('clicker.js') + ';\nexport * as R from ' + src('remoteprefs.js') + ';\nexport * as V from ' + src('views/needs.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.127.0"' } });
  const { N, K, R, V } = require(tmp);
  const prefs = {}, hooks = {};
  const mod = { hookFunction: (name, pri, f) => { (hooks[name] = hooks[name] || []).push(f); } };
  const chat = (data) => { for (const f of hooks.ChatRoomMessage || []) f([data], () => {}); };
  let droneOn = null, scene = null;
  let species = '';
  N.initNeeds({ toChat: (t) => chats.push(t), prefs: () => prefs, species: () => species, mod, droneNow: () => droneOn, droneScene: () => scene, clickTakes: K.clickTakes, click: K.clickAt });
  K.initClicker({ toChat: (t) => chats.push(t), prefs: () => prefs, mod, give: N.needGive, arouse: (m) => aroused.push(m) });
  const S = N.needsState, lv = () => S.lv, hud = () => W.document.getElementById('fhc-needs');
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => d.Content);
  const hidden = (type) => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Hidden' && d.Dictionary && d.Dictionary.type === type).map(([, d]) => Object.assign({ to: d.Target }, d.Dictionary));
  const act = (from, to, group, name) => chat({ Type: 'Activity', Content: 'ChatOther-' + group + '-' + name, Sender: from, Dictionary: [{ SourceCharacter: from }, { TargetCharacter: to }, { FocusGroupName: group }, { ActivityName: name }] });
  const set = (o) => { for (const k of ['food', 'water', 'sleep', 'love']) if (k in o) S.lv[k] = o[k]; };

  // ── off till switched on ──
  S.at = Date.now() - 50000; N.needsTick();
  ok(!hud() && lv().food === 1, 'off: no bars, nothin\' runs down');
  prefs.needsOn = true; prefs.needsHrs = { food: 2, water: 2, sleep: 2, love: 2 };
  S.at = Date.now() - 30 * 60000; N.needsTick();
  ok(near(lv().food, 1 - 60000 / 7200000) && near(lv().love, 1 - 60000 / 7200000), 'on, after half an hour away: only a minute counts (bein\' offline never counts against them)');
  set({ food: 1 }); S.at = Date.now() - 50000; N.needsTick();
  ok(near(lv().food, 1 - 50000 / 7200000, 0.001), '...and online, they run down: two hours full to empty');
  ok(hud() && hud().querySelectorAll('.row').length === 4, 'the four bars in the room\'s top corner');
  prefs.needsHrs = { food: 2, water: 2, sleep: 2, love: 0 }; N.hud();
  ok(hud().querySelectorAll('.row').length === 3, 'a need set to off: not one of theirs');
  prefs.needsHrs = { food: 2, water: 2, sleep: 2, love: 2 };
  hud().querySelector('.bars').click();
  const more = () => hud().querySelector('.more');
  ok(more() && /Your needs/.test(more().textContent) && more().querySelector('[data-do=eat]').disabled, 'click the bars: the numbers, and the bowl\'s buttons (no bowl: greyed out)');

  // ── a bowl ──
  ok(/nothin' to eat here/i.test(N.needsBowl('food')) && /bowl in front of you/.test(N.needsBowl('food')), 'no bowl: they\'re told what counts as one');
  W.Player.Appearance.push(app('ItemDevices', 'PetBowl'));
  set({ food: 0.2 }); sent.length = 0;
  ok(N.needsBowl('food') === '' && near(lv().food, 0.87) && emotes().some((t) => /bowl/.test(t)), 'the game\'s pet bowl: they eat from it (+67%), and the room sees');
  ok(/a minute/.test(N.needsBowl('food')), '...and not again for a minute');
  W.Player.CanTalk = () => false; set({ water: 0.2 }); sent.length = 0;
  N.needsBowl('water');
  ok(near(lv().water, 0.2 + 0.67 * 0.5) && emotes().some((t) => /gag/.test(t)), 'gagged: a messy business, and half of it goes in');
  W.Player.CanTalk = () => true; W.Player.IsMouthBlocked = () => true; S.bowlAt = {};
  ok(/stopped up/.test(N.needsBowl('food')), 'mouth stopped up: nothin\' gets past');
  W.Player.IsMouthBlocked = () => false;
  W.Player.Appearance = W.Player.Appearance.filter((x) => x.Asset.Name !== 'PetBowl');
  W.Player.Appearance.push(app('ItemDevices', 'WoodenBox', { Craft: { Name: 'Moo\'s Feed Trough' } }));
  S.bowlAt = {}; set({ food: 0.5 });
  ok(N.needsBowl('food') === '' && lv().food > 0.9, 'a craft on the floor named a trough counts as a bowl');
  W.Player.Appearance = W.Player.Appearance.filter((x) => x.Asset.Group.Name !== 'ItemDevices');

  // ── spots on a map room's map (Dec 27, Laynie: "filled from drinking at spots, or bowls, and the same for food") ──
  const tiles = {}, objs = {};
  W.MapManager = { Map: { getTile: (x, y) => tiles[x + ',' + y] || { Type: 'FloorExterior', Style: 'Grass' }, getObject: (x, y) => objs[x + ',' + y] || null } };
  W.ChatRoomMapViewIsActive = () => true; W.Player.MapData = { Pos: { X: 10, Y: 10 } };
  tiles['11,10'] = { Type: 'Water', Style: 'Pool' };
  S.bowlAt = {}; set({ water: 0.3, food: 0.3 }); sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(lv().water > 0.9 && near(lv().food, 0.3, 0.01) && emotes().length === 1 && /the pool/.test(emotes()[0]), 'standin\' beside the pool: they drink by themselves (+67%), the room sees it; nothin\' to eat there');
  set({ water: 0.3 }); S.bowlAt = {}; sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(lv().water > 0.9 && emotes().length === 0, '...another mouthful a minute later, quiet this time (still at the same spot)');
  set({ water: 0.3 }); S.at = Date.now(); N.needsTick();
  ok(near(lv().water, 0.3, 0.01), '...and not more than a mouthful a minute');
  delete tiles['11,10']; objs['9,9'] = { Type: 'FloorDecorationAnimal', Style: 'PetBowls' };
  S.bowlAt = {}; set({ water: 0.3, food: 0.3 }); sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(lv().water > 0.9 && lv().food > 0.9 && emotes().length === 2 && emotes().every((t) => /pet bowls/.test(t)), 'the pet bowls on the map: food and water both');
  delete objs['9,9']; objs['10,11'] = { Type: 'FloorObstacle', Style: 'Fountain' };
  S.bowlAt = {}; set({ water: 0.3 }); sent.length = 0;
  ok(N.needsBowl('water') === '' && lv().water > 0.9 && /fountain/.test(emotes()[0]), 'the 💧 Drink button (or /needs drink) at the fountain');
  ok(/nothin' to eat here/.test(N.needsBowl('food')), '...but there\'s nothin\' to eat at a fountain');
  delete objs['10,11']; tiles['10,10'] = { Type: 'FloorExterior', Style: 'LongGrass' };
  S.bowlAt = {}; set({ food: 0.3 }); S.at = Date.now(); N.needsTick();
  ok(near(lv().food, 0.3, 0.01), 'the long grass: not grazed standin\' up');
  W.Player.PoseMapping = { BodyFull: 'AllFours' }; sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(near(lv().food, 0.3 + 0.67 * 0.5 * 1.5, 0.02) && /long grass/.test(emotes()[0]), '...on all fours, they graze it (half a mouthful, and on all fours it counts half again)');
  // (Dec 28, seen live: a dog "grazes a while") a dog on the long grass noses about instead; a cow still grazes
  species = 'Dog'; S.atKey = {}; S.bowlAt = {}; set({ food: 0.3 }); sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(emotes().length === 1 && !/graz|crops|nibblin'|beast of the field/.test(emotes()[0]) && /long grass/.test(emotes()[0]), 'a dog on the long grass noses through it, it doesn\'t graze');
  species = 'Cow'; S.atKey = {}; S.bowlAt = {}; set({ food: 0.3 }); sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(emotes().length === 1 && /graz|crops|nibblin'|munches/.test(emotes()[0]), '...and a cow grazes it'); species = '';
  W.Player.PoseMapping = {}; delete tiles['10,10'];
  objs['10,10'] = { Type: 'FloorDecorationAnimal', Style: 'PetBed' }; set({ sleep: 0.2 }); S.at = Date.now() - 36000; N.needsTick();
  ok(lv().sleep > 0.2 + 0.04, 'a pet bed on the map counts as bein\' in bed: sleep comes back');
  delete objs['10,10'];
  N.needsFarmSpots({ trough: [20, 20], 'speaker-1': [3, 3], hay: [30, 30] });
  W.Player.MapData.Pos = { X: 21, Y: 19 }; S.bowlAt = {}; set({ water: 0.3, food: 0.3 }); sent.length = 0; S.at = Date.now(); N.needsTick();
  ok(lv().water > 0.9 && lv().food > 0.9 && emotes().some((t) => /the trough/.test(t)), 'the farm\'s trough spot (from the bot): food and water');
  W.Player.MapData.Pos = { X: 30, Y: 30 }; S.bowlAt = {}; set({ water: 0.3, food: 0.3 }); S.at = Date.now(); N.needsTick();
  ok(near(lv().water, 0.3, 0.01) && lv().food > 0.9, '...a spot named hay: food, not water');
  // (Dec 29, Laynie OK'd "walk me there") away from the trough: the bars offer a 🚶 button that walks them there
  W.Player.MapData.Pos = { X: 5, Y: 5 }; const nt = N.nearestFor('water');
  ok(nt && nt.X === 20 && nt.Y === 20 && nt.name === 'the trough', 'the nearest place to drink: the farm\'s trough (' + JSON.stringify(nt) + ')');
  const moves = []; W.ChatRoomMapViewCanEnterTile = () => 1; W.ChatRoomMapViewMove = (d) => { moves.push(d); }; W.ChatRoomMapViewWidth = 40; W.ChatRoomMapViewHeight = 40;
  set({ water: 0.3, food: 0.3 }); prefs.needsHud = true; S.open = true; N.hud(true);
  const goBtn = hud() && hud().querySelector("[data-do='go:food']");
  ok(goBtn && /🚶 To the trough/.test(goBtn.textContent) && !hud().querySelector("[data-do='go:water']"), 'the bars show one 🚶 To the trough button (food and water both there)');
  if (goBtn) goBtn.click(); await wait(400);
  ok(moves.length >= 1 && /East|South/.test(moves[0]), '...and clickin\' it starts walkin\' them, a step at a time (' + moves.slice(0, 3).join(',') + ')');
  W.Player.MapData.Pos = { X: 19, Y: 19 }; await wait(400); S.open = false; N.hud(true);
  W.ChatRoomData = { Name: 'Somewhere Else' }; S.bowlAt = {}; set({ food: 0.3 }); S.at = Date.now(); N.needsTick();
  ok(near(lv().food, 0.3, 0.01), '...and only in the farm\'s own room');
  W.ChatRoomData = { Name: 'B&B Farm' }; N.needsFarmSpots(null);
  W.ChatRoomMapViewIsActive = () => false; delete W.Player.MapData; S.bowlAt = {};

  // ── somebody's care ──
  set({ food: 0.2, love: 0.2 });
  act(700, 500, 'ItemMouth', 'EatItem');
  ok(near(lv().food, 0.2 + 0.33 * 1.5), 'their owner feeds them a bite (the game\'s own eat): it counts half again');
  act(300, 500, 'ItemHead', 'Pet');
  ok(near(lv().love, 0.2 + 0.05 * 3), 'a pat on the head: love (the head counts three times over)');
  act(300, 500, 'ItemButt', 'Spank');
  ok(near(lv().love, 0.35 - 0.06), 'a spankin\': a little love lost');
  prefs.needsMaso = true; act(300, 500, 'ItemButt', 'Spank');
  ok(near(lv().love, 0.29 + 0.06), '...unless they like it rough');
  prefs.needsMaso = false;
  W.Player.Appearance.push(app('ItemArms', 'Rope'), app('ItemLegs', 'Rope')); W.Player.PoseMapping = { BodyFull: 'AllFours' };
  set({ love: 0.2 }); act(300, 500, 'ItemTorso', 'Caress');
  ok(near(lv().love, 0.2 + 0.05 * (1 + 0.06 + 0.5)), 'tied and on all fours: care counts for more');
  W.Player.Appearance = []; W.Player.PoseMapping = {};
  set({ water: 0.5, sleep: 0.5 }); N.needsClimax();
  ok(near(lv().water, 0.45) && near(lv().sleep, 0.45), 'a climax costs a little water and a little sleep');

  // ── sleep ──
  set({ sleep: 0.5 }); S.at = Date.now() - 60000; N.needsTick();
  ok(lv().sleep < 0.5, 'awake: sleep runs down');
  W.Player.Appearance.push(app('Emoticon', 'Emoticon', { Property: { Expression: 'Sleep' } }));
  set({ sleep: 0.2 }); S.at = Date.now() - 60000; N.needsTick();
  ok(near(lv().sleep, 0.2 + 60000 / 7200000 * 5, 0.003), 'asleep (the game\'s sleepin\' face): it comes back, five times as fast as it went');
  W.Player.Appearance.push(app('ItemDevices', 'PetBed'));
  set({ sleep: 0.2 }); S.at = Date.now() - 60000; N.needsTick();
  ok(near(lv().sleep, 0.2 + 60000 / 7200000 * 50, 0.01), '...asleep in a pet bed: ten times faster again');
  W.Player.Appearance = [];
  N.onNeedsFarm({ do: 'bed', on: true }); set({ sleep: 0.2 }); S.at = Date.now() - 60000; N.needsTick();
  ok(near(lv().sleep, 0.2 + 60000 / 7200000 * 5, 0.003), 'the barn at curfew counts as a bed, awake or not');
  N.onNeedsFarm({ do: 'bed', on: false });

  // ── runnin' low ──
  set({ food: 0.1, water: 0.9, sleep: 0.9, love: 0.9 }); chats.length = 0; sent.length = 0; S.lastLine = {}; S.lastRoom = 0;
  N.needsTick();
  ok(chats.length === 1 && /tummy|hungry|stomach|food|feed|snack|belly/i.test(chats[0]) && emotes().some((t) => /tummy|stomach|belly/.test(t)), 'food runnin\' out: a line in their chat, and the room hears the tummy rumble');
  chats.length = 0; N.needsTick();
  ok(!chats.length, '...not again straight away');
  prefs.needsRoom = false; S.lastLine = {}; S.lastRoom = 0; sent.length = 0; N.needsTick();
  ok(!emotes().length, '"The room hears it too" off: only their own chat');
  prefs.needsRoom = true;
  set({ food: 0.9, sleep: 0.05 }); N.needsTick();
  const dk = W.document.getElementById('fhc-needs-dark');
  ok(dk && Number(dk.style.opacity) > 0.5, 'sleepy: the edges of the room close in, dark');
  set({ sleep: 0 }); sent.length = 0; faces.length = 0; S.lastDoze = 0; N.needsTick();
  const dz = () => W.document.getElementById('fhc-needs-doze');
  ok(dz() && S.dozing && emotes().some((t) => /asleep|nod off|drops off|out like a light/.test(t)) && faces.some(([g, e]) => g === 'Emoticon' && e === 'Sleep'), 'out of sleep: they doze off where they are, eyes shut, the room told');
  ok(!W.document.getElementById('fhc-needs-dark'), '...the dark gives way to the doze');
  dz().querySelector('button').click();
  ok(!dz() && !S.dozing && faces.some(([g, e]) => g === 'Emoticon' && e == null), 'Wake up: always works, their face back');
  S.at = Date.now(); N.needsTick();
  ok(!dz(), '...and not dozin\' off again for half an hour');

  // ── the farm ──
  set({ food: 0.1, water: 0.1 }); chats.length = 0;
  N.onNeedsFarm({ do: 'fed' });
  ok(near(lv().food, 0.9) && near(lv().water, 0.9) && chats.some((t) => /Feedin' time/.test(t)), 'feedin\' time at the trough: fills them right up');

  // ── everybody's bars ──
  S.sentAt = 0; sent.length = 0; N.share(true);
  const st = hidden('needsState').pop();
  ok(st && st.f % 5 === 0 && st.f >= 0 && st.w >= 0 && !st.d, 'their bars go to the room (to the nearest 5%)');
  N.onNeedsMsg({ type: 'needsState', from: 300, f: 40, w: 60, s: 80, l: 20 });
  N.onNeedsMsg({ type: 'needsState', from: 666, f: 40, w: 60, s: 80, l: 20 });
  S.open = true; N.hud(true);
  ok(/Bess/.test(more().textContent) && /🥣 40%/.test(more().textContent) && !/Pest/.test(more().textContent), 'the bars: everybody else\'s too (never somebody on their blacklist)');
  sent.length = 0; more().querySelector('[data-do="give:food"][data-mn="300"]').click();
  const g1 = hidden('needsGive').pop();
  ok(emotes().some((t) => /Moo/.test(t) && /Bess/.test(t)) && g1 && g1.k === 'food' && g1.to === 300, 'Feed Bess: the room sees it, and Bess\'s Companion is told');
  chats.length = 0; more().querySelector('[data-do="give:food"][data-mn="300"]').click();
  ok(chats.some((t) => /little while/.test(t)), '...not again straight off');
  set({ love: 0.2 }); chats.length = 0;
  N.onNeedsMsg({ type: 'needsGive', from: 700, k: 'love' });
  ok(near(lv().love, 0.2 + 0.06 * 1.5) && chats.some((t) => /Keeper gives you some love/.test(t)), 'their owner pats them from their bars: love, and they\'re told');
  N.onNeedsMsg({ type: 'needsGive', from: 700, k: 'love' });
  ok(near(lv().love, 0.29), '...one at a time');
  N.onNeedsMsg({ type: 'needsGive', from: 666, k: 'food' });
  ok(near(lv().food, 0.9), 'somebody on their blacklist: nothin\'');
  prefs.needsShare = false; S.sentAt = 0; sent.length = 0; N.share(true);
  ok(!hidden('needsState').length, '"Others see my bars" off: nothin\' sent');
  prefs.needsShare = true;

  // ── a drone on shift ──
  droneOn = { type: 'labour' }; scene = { charge: 40, charging: false };
  N.hud(true);
  ok(near(N.needLevel('sleep'), 0.4) && /⛽/.test(hud().innerHTML) && /🔋/.test(hud().innerHTML) && /Its systems/.test(more().textContent), 'a drone on shift: fuel, coolant, charge (the farm\'s own battery for it), maintenance');
  ok(N.needGive('sleep', 0.5, 0) === 0, '...its charge is the farm\'s to give');
  set({ food: 0.5 }); scene.charging = true; S.at = Date.now() - 60000; N.needsTick();
  ok(near(lv().food, 0.5 + 60000 / 7200000 * 5, 0.003), '...on the charger: the fuel line fills it too');
  set({ food: 0.1 }); chats.length = 0; S.lastLine = {}; N.needsTick();
  ok(chats.some((t) => /fuel/i.test(t)), '...and runnin\' low, it\'s in the drone\'s own words');
  droneOn = null; scene = null;

  // ── keyholders' switches (the Deed) ──
  const groups = R.remotePrefsOf({ needsOn: true }, null), ng = groups.find((g) => g.id === 'needs');
  ok(ng && ng.items.find((i) => i.id === 'needsOn').on === true && ng.items.find((i) => i.id === 'clickOn').on === false, 'their keyholders see their needs and clicker switches');
  const rp = { needsOn: true }, said = R.setRemoteOn(rp, null, { needsOn: false, clickOn: true }, (k, v) => { rp[k] = v; }, () => {}, () => {});
  ok(rp.needsOn === false && rp.clickOn === true && said.length === 2 && said.every((s) => /^Companion "/.test(s)), '...and can switch them, each change said');

  // ── the clicker ──
  chat({ Type: 'Chat', Content: 'good pet *click*', Sender: 700 });
  ok(K.clickState.n === 0 && !started, 'clicker off: nothin\'');
  prefs.clickOn = true; set({ love: 0.2 });
  chat({ Type: 'Chat', Content: 'good pet *click*', Sender: 700 });
  ok(K.clickState.n === 1 && started === 2 && near(lv().love, 0.2 + 0.02 * 1.5), 'their owner says *click*: the clicker sounds (made right here), and it\'s a little love');
  await wait(650);
  chat({ Type: 'Chat', Content: '*click*', Sender: 300 });
  ok(K.clickState.n === 1, 'somebody they haven\'t let: nothin\'');
  prefs.clickWho = 'any'; chat({ Type: 'Emote', Content: '*click* *click*', Sender: 300 });
  ok(K.clickState.n === 3, '"Anybody": Bess clicks twice, heard twice');
  await wait(650);
  chat({ Type: 'Chat', Content: '(*click*) sorry', Sender: 300 });
  ok(K.clickState.n === 3, 'in round brackets, out of character: not a click');
  chat({ Type: 'Chat', Content: '*click*', Sender: 666 });
  ok(K.clickState.n === 3, 'somebody on their blacklist: never');
  sent.length = 0; const cr = K.clickCmd('Bess 2');
  ok(cr === '' && emotes().some((t) => /Bess.*, twice\./.test(t)) && hidden('click').pop().n === 2, '/click Bess 2: the room sees it, Bess\'s Companion hears two');
  K.onClickMsg({ type: 'click', from: 700, n: 1 });
  ok(K.clickState.n === 4, 'clicked at by their owner (their 🔘): heard');
  K.clickState.n = 149; K.clickState.heardAt = 0; chats.length = 0; aroused.length = 0;
  K.onClickMsg({ type: 'click', from: 700, n: 1 });
  ok(/conditioned/.test(chats.join(' ')) && aroused.length === 1, 'the 150th: conditioned, and from now each click stirs them a little');
  prefs.clickStir = false; K.clickState.heardAt = 0; aroused.length = 0; K.onClickMsg({ type: 'click', from: 700, n: 1 });
  ok(!aroused.length, '...unless they say not');
  N.onNeedsMsg({ type: 'needsState', from: 300, f: -1, w: -1, s: -1, l: -1, c: 1 }); N.hud(true);
  ok(more().querySelector('[data-do=click][data-mn="300"]'), 'somebody who takes clicks: a 🔘 by their name');

  // ── the settings page ──
  const box = W.document.createElement('div'); box.append(...V.needsCards({ prefs, setPref: (k, v) => { prefs[k] = v; }, setUi: () => {} }));
  ok(/I have needs/.test(box.textContent) && /Out of sleep, I doze off/.test(box.textContent) && /Clicker trainin'/.test(box.textContent) && /conditioned to the click/.test(box.textContent), '⚙ Settings › 🍽 Needs and clicker: every switch, the hours, the clicks heard');
  [...box.querySelectorAll('button')].find((b) => b.textContent === '4h').click();
  ok(prefs.needsHrs.food === 4, '...the hours each lasts, picked');
  ok(/🍽/.test(N.needsCmd('')) && N.needsCmd('sleep') === '', '/needs: where they\'re at, or see to it');

  out(fails ? 'FAIL ' + fails : 'ALL OK'); try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
