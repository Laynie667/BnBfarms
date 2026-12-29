// YOUR SHIFT, YOUR WAY, ON THE DRONE'S OWN COMPUTER (Dec 8, drones step 5: extension/src/drone.js, shared/drone.js).
// Laynie: "Alexia and I might choose to be drones too, so might be nice to choose or switch which type we are - maybe
// with more degrading settings and options while we are on shift", and earlier "I do like the jars and small displays".
//   • switch kind on shift (the card, /drone switch); in hardcore only a keyholder, through the farm
//   • the extras: their name in the room becomes the unit, unit speech, kneelin', the stamp; hardcore adds, never removes
//   • the nugget's display: the jar (default), the small case or the tall one; the next one if the game refuses; the jar's
//     tube, liquid, hum and denial; the jar's own lines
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
  const BOT = 260239, ECHO = '隐形药水';
  let skew = 0; const realNow = Date.now; Date.now = () => realNow() + skew;

  // ── a little game ──
  const BODY = new Set(['HairBack', 'BodyUpper', 'BodyLower', 'Eyes']);
  W.AssetGroupGet = (fam, g) => (g ? { Name: g, Category: /^Item/.test(g) ? 'Item' : 'Appearance', Clothing: !/^Item/.test(g) && !BODY.has(g) } : null);
  let jarMissing = false;
  const layers = (n) => (n === 'DroneMask'
    ? [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Shine', ColorIndex: 1 }, { Name: 'Text', ColorIndex: 2 }, { Name: 'EyeRegular', ColorIndex: 3 }, { Name: 'MouthOnahole', ColorIndex: 4 }, { Name: 'EyeConcave', ColorIndex: 0 }]
    : [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Glow', ColorIndex: 1 }]).map((L) => Object.assign({ AllowColorize: true }, L));
  W.AssetGet = (fam, g, n) => {
    if (!g || !n) return null;
    if (n === ECHO) return null;
    if (n === 'GlassJar' && jarMissing) return null;
    const L = layers(n);
    return { Name: n, Group: W.AssetGroupGet(fam, g), Layer: L, ColorableLayerCount: Math.max(...L.map((x) => x.ColorIndex)) + 1, AllowLock: /^Item/.test(g) };
  };
  const copy = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  W.ServerAppearanceBundle = (App) => App.map((it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Color: copy(it.Color), Property: copy(it.Property), Craft: copy(it.Craft) }));
  W.ServerAppearanceLoadFromBundle = (C, fam, bundle) => { C.Appearance = bundle.map((b) => ({ Asset: W.AssetGet(fam, b.Group, b.Name), Color: copy(b.Color), Property: copy(b.Property), Craft: copy(b.Craft) })).filter((x) => x.Asset); };
  W.CharacterRefresh = () => {}; W.ChatRoomCharacterUpdate = () => {}; W.ChatRoomCharacterItemUpdate = () => {};
  let recSet = 0;
  W.ExtendedItemSetOptionByRecord = (C, it, rec) => { recSet++; it.Property = Object.assign({}, it.Property || {}, { TypeRecord: Object.assign({}, rec) }); };
  let nickLock = false;
  W.CharacterSetNickname = (C, n) => { if (nickLock) return 'NicknameLocked'; C.Nickname = n; return null; };
  const item = (g, n, extra) => Object.assign({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} }, extra || {});
  const own = () => [item('HairBack', 'HairBack6'), item('BodyUpper', 'Normal'), item('Cloth', 'Shirt', { Color: '#FFFFFF' }), item('ClothLower', 'Jeans'), item('Shoes', 'Sneakers')];
  W.Player = { MemberNumber: 500, Name: 'Moo', Nickname: 'Moo-moo', AssetFamily: 'Female3DCG', Appearance: own(), Ownership: { MemberNumber: 700 }, Lovership: [{ MemberNumber: 701 }] };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 700, Name: 'Keeper' }, { MemberNumber: 701, Name: 'Lover' }, { MemberNumber: 999, Name: 'Stranger' }, { MemberNumber: BOT, Name: 'Farm' }];
  W.ChatRoomData = { Name: 'Barn' }; W.CurrentScreen = 'ChatRoom';
  const sent = [], chats = [], toBot = [], cmds = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = (list) => cmds.push(...list);
  const handlers = []; W.ChatRoomRegisterMessageHandler = (h) => handlers.push(h);
  W.PoseSetActive = (C, pose) => { C.ActivePose = [pose]; };

  // ── the drone module, bundled ──
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-dshift-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-dshift-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Cut from ' + src('extension/src/nuggetcut.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.105.0"' } });
  const Dr = require(tmp), S = Dr.Shared, T = S.DRONE_TYPES;
  const prefs = { droneOk: true }; const hooks = {};
  Dr.initDrone({ toBot: (t, m) => toBot.push([t, copy(m)]), toChat: (t) => chats.push(t), add: () => {}, prefs: () => prefs, botHere: () => true,
    mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } }, props: () => [221397] });
  Dr.Cut.initNuggetCut({ hookFunction: () => {} }, () => !!(Dr.droneNow() && Dr.droneNow().type === 'nugget'));   // (as index.js starts it)
  const said = (re) => chats.some((x) => re.test(x));
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote').map(([, d]) => d.Content);
  const worn = (g) => W.Player.Appearance.find((it) => it.Asset.Group.Name === g) || null;
  const hud = () => W.document.getElementById('fhc-drone-hud');
  const lastBot = () => { const m = toBot.filter(([t]) => t === 'drone').pop(); return m && m[1]; };
  const pose = () => (Array.isArray(W.Player.ActivePose) ? W.Player.ActivePose : []);
  const speak = (type, text) => { let got = null; hooks.ServerSend(['ChatRoomChat', { Type: type, Content: text }], (a) => { got = a; }); return got && got[1].Content; };
  const flush = async () => { skew += 13000; await wait(1150); };
  const reset = () => { W.Player.Appearance = own(); W.Player.Nickname = 'Moo-moo'; W.Player.ActivePose = []; chats.length = 0; };
  const rec = () => (worn('ItemDevices') && worn('ItemDevices').Property && worn('ItemDevices').Property.TypeRecord) || {};

  // ── 1. clockin' in with extras ──
  prefs.droneX = { number: true, unit: true, kneel: true, stamp: 'CUMDUMP', bogus: true };
  ok(Dr.droneOn('labour').ok, 'Moo clocks in as a labour drone with its extras picked');
  const unit = Dr.droneNow().unit, uname = S.unitName(unit);
  ok(Dr.droneNow().x.number && Dr.droneNow().x.unit && Dr.droneNow().x.kneel && Dr.droneNow().x.stamp === 'CUMDUMP' && !Dr.droneNow().x.bogus, '...its extras on the shift, nothin\' the program doesn\'t know');
  ok(W.Player.Nickname === uname, 'Number, not name: its name in the room is its unit now (' + uname + ')');
  const hi = lastBot();
  ok(hi && hi.on && hi.x && hi.x.number && hi.x.stamp === 'CUMDUMP' && hi.display === 'jar' && hi.type === undefined, 'the farm is told its extras and its display (the jar, never picked)');
  ok(worn('Suit').Property.Text === 'CUMDUMP' && /^CUMDUMP /.test(worn('ItemHead').Property.Text), 'the stamp: CUMDUMP across its catsuit and its mask');
  ok(/CUMDUMP/.test(hud().textContent), '...and on the bar at the top');
  await flush(); await flush();
  ok(emotes().some((t) => /not in use|filed away|has no name|not needed on shift/.test(t)), 'it says its name is filed away');
  await wait(1500);
  ok(pose().includes('Kneel') && sent.some(([e, d]) => e === 'ChatRoomCharacterPoseUpdate' && d.Pose.includes('Kneel')), 'Kept on its knees: it kneels, and the room sees it');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'busy', on: true });
  ok(pose().includes('BaseLower'), '...stood up for a job');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'busy', on: false });
  ok(pose().includes('Kneel'), '...and back down after');

  // ── 2. talks like a unit ──
  ok(speak('Chat', "I'm so full, please milk me") === 'This unit is so full, please milk this unit', 'what it says out loud: "this unit", not I and me');
  ok(speak('Chat', 'can i have my turn') === 'can this unit have this unit\'s turn', '...a quick lowercase i too');
  ok(speak('Whisper', "I'm fine") === "I'm fine" && speak('Chat', "(ooc I'm here)") === "(ooc I'm here)" && speak('Emote', 'I moo') === 'I moo' && speak('Chat', '/drone off') === '/drone off', '...never a whisper, an out-of-character line, an emote or a command');

  // ── 3. switchin' kind ──
  toBot.length = 0; const e0 = emotes().length;
  ok(Dr.droneSwitch('pony').ok && Dr.droneNow().type === 'pony', 'Moo switches itself to a pony drone, on shift');
  ok(worn('Suit').Color[0] === T.pony.latex && worn('Suit').Property.Text === 'CUMDUMP' && /^CUMDUMP /.test(worn('ItemHead').Property.Text), '...the pony uniform on, stamp and all');
  ok(W.Player.Appearance.filter((it) => it.Asset.Group.Name === 'ItemHead').length === 1 && !worn('Cloth'), '...one mask, and its own clothes still off');
  ok(emotes().slice(e0).some((t) => /pony trainer drone/.test(t)), '...and it says so: a pony trainer drone now');
  ok(lastBot() && lastBot().kind === 'pony' && lastBot().since === Dr.droneNow().since, '...the farm told, same shift');
  ok(!Dr.droneSwitch('pony').ok && !Dr.droneSwitch('teapot').ok, 'not to what it is already, nor a kind nobody knows');
  cmds.find((c) => c.Tag === 'drone').Action('switch kennel');
  ok(Dr.droneNow().type === 'kennel' && worn('Suit').Color[0] === T.kennel.latex, '/drone switch kennel works too');

  // ── 4. takin' its own name back ──
  W.Player.Nickname = 'Moo-moo'; Dr.droneState().nickAt = 0; await wait(1150);
  ok(W.Player.Nickname === 'Moo-moo' && !Dr.droneNow().x.number && said(/took your own name back/), 'an ordinary shift: it changes its name back, and the program lets go of it');

  // ── 5. the extras, off and on ──
  ok(Dr.droneSetExtras({ unit: true, stamp: 'PROPERTY' }).ok && /^PROPERTY /.test(worn('ItemHead').Property.Text) && worn('Suit').Property.Text === 'PROPERTY', 'a new stamp, on shift: its mask and catsuit say PROPERTY now');
  ok(!Dr.droneNow().x.kneel && pose().includes('BaseLower'), '...kneelin\' switched off: it stands');
  ok(Dr.droneOff().ok && !Dr.droneNow(), 'clocked out');
  ok(speak('Chat', "I'm free") === "I'm free", 'off shift: it talks like itself');

  // ── 6. hardcore ──
  reset(); prefs.droneX = { number: true, kneel: true };
  Dr.droneOn('labour', true, 1);
  ok(Dr.droneNow().hard && W.Player.Nickname === uname, 'a hardcore shift, its number for a name');
  ok(!Dr.droneSetExtras({ number: true }).ok && Dr.droneNow().x.kneel, 'hardcore: nothin\' comes off');
  ok(Dr.droneSetExtras({ number: true, kneel: true, free: true }).ok && Dr.droneNow().x.free, '...but it can add more (free use)');
  ok(!Dr.droneSwitch('sex').ok && Dr.droneNow().type === 'labour', 'hardcore: it can\'t switch itself');
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'kind', kind: 'sex', by: 'Stranger' });
  ok(Dr.droneNow().type === 'labour', '...nor can a stranger');
  const e1 = emotes().length;
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'kind', kind: 'sex', by: 'Keeper' });
  ok(Dr.droneNow().type === 'sex' && emotes().slice(e1).some((t) => /Keeper/.test(t)) && said(/Keeper has made you a sex drone/), 'its keyholder reassigns it through the farm: a sex drone now, and it thanks them by name');
  W.Player.Nickname = 'Moo-moo'; Dr.droneState().nickAt = 0; const e2 = emotes().length; await wait(1150);
  ok(W.Player.Nickname === uname && emotes().slice(e2).some((t) => /not this unit's name|Correction|Name rejected|does not answer to that|Incorrect designation|is overwritten|not on file|says only its number/.test(t)), 'hardcore: it takes its name back, and the program puts the number back on it');
  // (Dec 28, seen live: "is now known as Unit 65" and "Name rejected" every 15 s) somethin' else keeps puttin' the old name back
  { let backs = 0; for (let i = 0; i < 5; i++) { W.Player.Nickname = 'Moo-moo'; Dr.droneState().nickAt = 0; await wait(1150); if (W.Player.Nickname === uname) backs++; }
    ok(backs <= 3 && W.Player.Nickname === 'Moo-moo' && said(/stops fightin' it/) && !Dr.droneState().nick, 'somethin\' else keeps puttin\' its name back: after a few tries the program stops fightin\' it, and says so (' + backs + ' put back)'); }
  Dr.droneSafe();
  ok(!Dr.droneNow() && W.Player.Nickname === 'Moo-moo', 'the safeword: off shift, its own name back');

  // ── 7. a name it can't change ──
  reset(); nickLock = true; prefs.droneX = { number: true };
  Dr.droneOn('labour');
  ok(W.Player.Nickname === 'Moo-moo' && said(/your owner keeps it/) && !Dr.droneState().nick, 'its owner keeps its name: left be, and told why');
  Dr.droneOff(); nickLock = false;

  // ── 8. the nugget's jar ──
  reset(); prefs.droneX = { denied: true }; recSet = 0;
  Dr.droneOn('nugget');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: true });
  ok(worn('ItemDevices') && worn('ItemDevices').Asset.Name === 'GlassJar' && recSet > 0, 'a nugget that never picked: the glass jar, set through the game\'s own setter');
  ok(rec().gz === 1 && rec().s === 1 && rec().g === 2 && rec().k === 1 && rec().yt === 0, '...tube in, elbows strapped, held at the edge (denied on shift), a low hum, no liquid yet');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'fill' }); await wait(1150);
  ok(rec().yt === 1 && rec().k === 4, 'a load goes in: the jar\'s liquid rises and its hum goes up hard');
  skew += 4 * 60000; await wait(1150);
  ok(rec().yt === 1 && rec().k === 2, 'a few minutes on: the hum eases, the liquid stays');
  skew += 7 * 60000; await wait(1150);
  ok(rec().yt === 0 && rec().k === 1 && rec().g === 2, 'ten minutes on: drained, a low hum, still denied');
  skew += 13000; const e3 = emotes().length;
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'say', key: 'case.drip', now: true });
  const drip = emotes().slice(e3).join(' ');
  ok(/jar|tube|glass/i.test(drip), 'in the jar it says the jar\'s own lines');
  // another display, on display
  ok(Dr.droneSetDisplay('small').ok && worn('ItemDevices').Asset.Name === 'SmallDisplayCase' && Dr.droneState().cased, 'it picks the small display case: swapped where it stands');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: false });
  ok(!worn('ItemDevices'), 'off its post: out');
  jarMissing = true; Dr.droneSetDisplay('jar');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: true });
  ok(worn('ItemDevices') && worn('ItemDevices').Asset.Name === 'SmallDisplayCase', 'a game without the jar: the next display instead');
  jarMissing = false;
  // switchin' a nugget to another kind: out of its display, limbs back
  const e4 = sent.length;
  ok(Dr.droneSwitch('labour').ok && !worn('ItemDevices') && Dr.droneNow().type === 'labour', 'a nugget switched to a labour drone: out of its display');
  ok(sent.slice(e4).some(([e, d]) => e === 'ChatRoomChat' && d.Dictionary && d.Dictionary.type === 'nug' && d.Dictionary.on === false), '...and the room told it\'s whole again');
  Dr.droneOff();

  // ── 9. the card ──
  const P = { droneOk: true, droneX: { free: true, stamp: 'BREED ME' }, droneDisplay: 'small' };
  const set = []; const pc = { prefs: P, setPref: (k, v) => { set.push([k, v]); P[k] = v; }, setUi: () => {}, s: {}, ui: {} };
  const card = W.document.createElement('div'); Dr.droneCards(pc).forEach((c) => c && card.appendChild(c));
  ok(/Your shift, your way/.test(card.textContent) && /Free use/.test(card.textContent) && /BREED ME/.test(card.textContent) && /Glass jar/.test(card.textContent), 'the card: the extras, the stamps and the displays');
  out(fails ? fails + ' FAILED' : 'ALL OK');
  try { fs.unlinkSync(entry); fs.unlinkSync(tmp); } catch (e) { /* fine */ }
  process.exit(fails ? 1 : 0);
})();
