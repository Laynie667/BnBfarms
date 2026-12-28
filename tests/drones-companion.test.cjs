// THE DRONE PROGRAM ON THE DRONE'S OWN COMPUTER (Dec 8, extension/src/drone.js). Laynie: "if it is placed by a keyholder,
// it starts as soon as its on", "a recap could be nice, but opt in and off by default", the hardcore option, the safeword
// always; and the uniforms she picked in the studio (latex gloves, Mistress boots, the heavy corset without garters, lips
// on the mask, each kind its own colours and eyes, the nugget in Echo's limb device or an armbinder and binders without it; step 4: the case and the limb cut).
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

  // ── a little game: asset groups, assets with colour layers, and the appearance bundle round trip ──
  const BODY = new Set(['HairBack', 'BodyUpper', 'BodyLower', 'Eyes']);
  W.AssetGroupGet = (fam, g) => (g ? { Name: g, Category: /^Item/.test(g) ? 'Item' : 'Appearance', Clothing: !/^Item/.test(g) && !BODY.has(g) } : null);
  let echoHere = false;
  const layers = (n) => (n === 'DroneMask'
    ? [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Shine', ColorIndex: 1 }, { Name: 'Text', ColorIndex: 2 }, { Name: 'EyeRegular', ColorIndex: 3 }, { Name: 'MouthOnahole', ColorIndex: 4 }, { Name: 'EyeConcave', ColorIndex: 0 }]
    : n === ECHO ? [{ Name: '臂环', ColorIndex: 0 }, { Name: '链', ColorIndex: 1 }]
    : [{ Name: 'Base', ColorIndex: 0 }, { Name: 'Glow', ColorIndex: 1 }]).map((L) => Object.assign({ AllowColorize: true }, L));
  W.AssetGet = (fam, g, n) => {
    if (!g || !n) return null;
    if (n === ECHO && !echoHere) return null;
    const L = layers(n);
    return { Name: n, Group: W.AssetGroupGet(fam, g), Layer: L, ColorableLayerCount: Math.max(...L.map((x) => x.ColorIndex)) + 1, AllowLock: /^Item/.test(g) };
  };
  const copy = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  W.ServerAppearanceBundle = (App) => App.map((it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Color: copy(it.Color), Property: copy(it.Property), Craft: copy(it.Craft) }));
  W.ServerAppearanceLoadFromBundle = (C, fam, bundle) => { C.Appearance = bundle.map((b) => ({ Asset: W.AssetGet(fam, b.Group, b.Name), Color: copy(b.Color), Property: copy(b.Property), Craft: copy(b.Craft) })).filter((x) => x.Asset); };
  W.CharacterRefresh = () => {}; W.ChatRoomCharacterUpdate = () => {}; W.ChatRoomCharacterItemUpdate = () => {};
  const item = (g, n, extra) => Object.assign({ Asset: W.AssetGet('Female3DCG', g, n), Color: 'Default', Property: {} }, extra || {});
  const own = () => [item('HairBack', 'HairBack6'), item('BodyUpper', 'Normal'), item('Cloth', 'Shirt', { Color: '#FFFFFF' }), item('ClothLower', 'Jeans'), item('Shoes', 'Sneakers')];
  W.Player = { MemberNumber: 500, Name: 'Moo', Nickname: 'Moo-moo', AssetFamily: 'Female3DCG', Appearance: own(), Ownership: { MemberNumber: 700 }, Lovership: [{ MemberNumber: 701 }] };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 700, Name: 'Keeper' }, { MemberNumber: 701, Name: 'Lover' }, { MemberNumber: 999, Name: 'Stranger' }, { MemberNumber: BOT, Name: 'Farm' }];
  W.ChatRoomData = { Name: 'Barn' }; W.CurrentScreen = 'ChatRoom';
  const sent = [], chats = [], toBot = [], panel = [], cmds = [];
  W.ServerSend = (ev, d) => sent.push([ev, copy(d)]);
  W.CommandCombine = (list) => cmds.push(...list);
  const handlers = []; W.ChatRoomRegisterMessageHandler = (h) => handlers.push(h);

  // ── the drone module, bundled ──
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-drone-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-drone-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/drone.js') + ';\nexport * as Shared from ' + src('shared/drone.js') + ';\nexport * as Tag from ' + src('shared/usetag.js') + ';\nexport * as Cut from ' + src('extension/src/nuggetcut.js') + ';\n');
  W.PoseSetActive = (C, pose) => { C.ActivePose = [pose]; };
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.101.0"' } });
  const Dr = require(tmp), S = Dr.Shared, Tag = Dr.Tag, T = S.DRONE_TYPES;
  const prefs = {}; const hooks = {}; let botHere = true;
  Dr.initDrone({ toBot: (t, m) => toBot.push([t, copy(m)]), toChat: (t) => chats.push(t), add: (t) => panel.push(t), prefs: () => prefs, botHere: () => botHere,
    mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } }, props: () => [221397] });
  const Cut = Dr.Cut, cutHooks = {};   // (the limb cut, started as index.js does: step 4)
  Cut.initNuggetCut({ hookFunction: (name, pri, fn) => { cutHooks[name] = fn; } }, () => !!(Dr.droneNow() && Dr.droneNow().type === 'nugget'));
  const said = (re) => chats.some((x) => re.test(x));
  const emotes = () => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Emote');
  const worn = (g) => W.Player.Appearance.find((it) => it.Asset.Group.Name === g) || null;
  const hud = () => W.document.getElementById('fhc-drone-hud');
  const handler = handlers.find((x) => /drone program/.test(x.Description));
  const synced = (by, g, n) => hooks.ChatRoomSyncItem([{ Source: by, Item: { Target: 500, Group: g, Name: n } }], () => {});
  const putMask = (rec, craft) => { W.Player.Appearance.push(item('ItemHead', 'DroneMask', { Property: { TypeRecord: Object.assign({ h: 0, m: 0, e: 1, p: 3, g: 0, s: 1 }, rec || {}) }, Craft: craft })); };
  const takeMask = () => { W.Player.Appearance = W.Player.Appearance.filter((it) => it.Asset.Name !== 'DroneMask'); };
  const reset = () => { W.Player.Appearance = own(); Dr.check(); chats.length = 0; };

  ok(handler && handler.Priority === 330 && cmds.some((c) => c.Tag === 'drone') && hooks.ChatRoomSyncItem && hooks.ChatRoomSafewordRevert && hooks.ChatRoomSafewordRelease,
    'set up: the chat handler at 330, /drone, who put what on you, and the game\'s own safeword');
  Dr.check();   // (first look: nothin' on)

  // ── 1. drone duty off: a drone visor is only a mask ──
  synced(700, 'ItemHead', 'DroneMask'); putMask(); Dr.check();
  ok(!Dr.droneNow() && said(/haven't switched on drone duty/), 'drone duty off (the default): even a keyholder\'s drone visor is only a mask, and they\'re told so');
  ok(Dr.droneOn('labour').ok === false && /switch on drone duty/.test(Dr.droneOn('labour').why), '...and the Clock in button says to switch it on first');
  takeMask(); Dr.check();

  // ── 2. a stranger's visor: only a mask ──
  prefs.droneOk = true; chats.length = 0;
  synced(999, 'ItemHead', 'DroneMask'); putMask(); Dr.check();
  ok(!Dr.droneNow() && said(/Stranger put a drone visor on you\. Only you and your keyholders/), 'drone duty on, a stranger\'s drone visor: only a mask, and they\'re told who put it on');
  takeMask(); Dr.check();

  // ── 3. their owner's visor starts it the moment it's on ──
  prefs.droneRecap = true; chats.length = 0; toBot.length = 0;
  const before = emotes().length;
  synced(700, 'ItemHead', 'DroneMask'); putMask({ p: 3, e: 1, g: 0 }, { Name: 'Dairy Unit 07' }); Dr.check();
  let now = Dr.droneNow();
  ok(now && now.type === 'milking' && now.unit === '07' && now.how === 'keys' && !now.hard, 'their owner puts it on: on shift at once, the kind and unit from the crafted name (Dairy Unit 07: a milking drone, unit 07)');
  ok(worn('Suit') && worn('Suit').Asset.Name === 'LatexCatsuit' && worn('Gloves').Asset.Name === 'LatexElbowGloves' && worn('Shoes').Asset.Name === 'MistressBoots' && worn('Corset').Asset.Name === 'HeavyLatexCorset' && !worn('Cloth') && !worn('ClothLower'),
    '...their clothes off, the uniform on: latex catsuit, elbow gloves, Mistress boots, the heavy corset');
  ok(worn('Corset').Property.TypeRecord && worn('Corset').Property.TypeRecord.typed === 0 && worn('Suit').Property.Text === 'DAIRY' && worn('Suit').Property.Text2 === '#07', '...the corset without garters, and the catsuit says the kind\'s word and the unit, not PRISONER');
  ok(worn('Suit').Color[0] === T.milking.latex && worn('Suit').Color[1] === T.milking.trim && worn('ItemNeck').Color[0] === S.DRONE_BASE && worn('ItemNeck').Color[1] === T.milking.trim,
    '...the latex in the kind\'s colour with its glow in the trim; the collar black with the trim glowin\'');
  ok(W.Player.Appearance.filter((it) => it.Asset.Name === 'DroneMask').length === 1 && worn('ItemHead').Craft && worn('ItemHead').Craft.Name === 'Dairy Unit 07', '...their own drone visor stays, no second mask over it');
  const rec = worn('ItemHead').Property.TypeRecord;
  ok(rec.g === 3 && rec.e === 2, '...and their own smooth mask glows all over, with spiral eyes');
  ok(worn('HairBack') && worn('BodyUpper'), '...their hair and body untouched');
  const tagOf = (d) => Tag.readUseTag(d.Content);
  const mine = emotes().slice(before).filter(([, d]) => { const t = tagOf(d); return t && t.on === 500 && t.what === 'drone'; });
  ok(mine.length === 1 && !/[()]/.test(mine[0][1].Content.replace(/[⁠-⁯︀-️​-‏]/g, '')), 'the program says its first line out of their own mouth, as an emote tagged as theirs (no round brackets)');
  ok(toBot.some(([t, m]) => t === 'drone' && m.on === true && m.kind === 'milking' && m.unit === '07' && m.type === undefined), '...and tells the farm girl it\'s on shift');
  ok(said(/You're Unit 07 now, a milking drone/) && said(/your recap shows it after/) && said(/safeword always lets you go/), '...and tells them what\'s happenin\', the recap and the safeword');
  ok(hud() && /UNIT 07 · MILKING DRONE/.test(hud().textContent) && hud().querySelector('.x').style.display === '', 'the bar at the top: the unit, the kind, and Clock out');
  const hi = Dr.droneHello(); ok(hi && hi.type === 'milking' && hi.unit === '07' && hi.hard === false, 'hello to the farm says they\'re on shift');

  // ── 4. what stays off their screen ──
  const tagMe = Tag.useTag(500, [], 'drone'), tagHer = Tag.useTag(600, [], 'drone');
  const hidden = (data, msg) => handler.Callback(data, { MemberNumber: data.Sender }, msg);
  ok(hidden({ Type: 'Emote', Sender: 500, Content: '*Unit 07 hums.' + tagMe }, 'Moo-moo Unit 07 hums.' + tagMe) === true, 'their own drone line: hidden from them');
  ok(hidden({ Type: 'Emote', Sender: 600, Content: '*Unit 12 hums.' + tagHer }, 'Unit 12 hums.' + tagHer) === false, 'another drone\'s line: shows');
  ok(hidden({ Type: 'Chat', Sender: 999, Content: 'hi cow' }, 'hi cow') === false && hidden({ Type: 'Chat', Sender: 500, Content: 'i can talk' }, 'i can talk') === false, 'anybody\'s talk, and their own: shows');
  ok(hidden({ Type: 'Activity', Sender: 700, Content: 'ChatOther-ItemBreast-Grope', Dictionary: [{ SourceCharacter: 700 }, { TargetCharacter: 500 }] }, 'Keeper gropes Moo-moo.') === true, 'somebody else\'s hands on them: hidden');
  ok(hidden({ Type: 'Activity', Sender: 500, Content: 'ChatSelf-ItemHead-Nod', Dictionary: [{ SourceCharacter: 500 }, { TargetCharacter: 500 }] }, 'Moo-moo nods.') === false, '...their own: shows');
  ok(hidden({ Type: 'Hidden', Sender: BOT, Content: 'x' + tagMe }, 'x') === false, '...the farm\'s hidden messages are never touched');
  ok(Dr.droneHides('The farm girl milks Moo-moo.' + tagMe) === true && Dr.droneHides('The farm girl milks Bessie.' + tagHer) === false && Dr.droneHides('plain notice') === false, 'a farm line about their body (panel, roomline, beep): hidden; about somebody else, or untagged: shows');

  // ── 5. the farm girl's jobs, through their mouth ──
  skew += 13000; const b2 = emotes().length;
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'say', key: 'trough.go', vars: { k: 2 } });
  const job = emotes().slice(b2);
  ok(job.length === 1 && tagOf(job[0][1]) && tagOf(job[0][1]).on === 500, 'the farm girl sends a job: it comes out of their mouth, tagged');
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'say', key: 'trough.go' });
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'end', by: 'Stranger' });
  ok(emotes().length === b2 + 1 && Dr.droneNow(), '...a stranger can\'t make them talk, or end it');
  // (step 2: a trainer's lesson keeps its own time; its lines go out at once, not 12 s apart)
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'say', key: 'trough.go', vars: { k: 1 } });
  ok(emotes().length === b2 + 1, '...a line straight after waits its 12 seconds');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'say', key: 'trough.done', now: true });
  ok(emotes().length === b2 + 2, '...one the farm says can\'t wait (a trainer\'s cue) goes out at once');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'busy', on: true });
  ok(Dr.droneState().busy === true, '...busy on a job: no idle talk meanwhile');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'busy', on: false });
  toBot.length = 0; Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'ask' });
  ok(toBot.some(([t, m]) => t === 'drone' && m.on === true), '...the farm girl asks, they say they\'re on shift');

  // ── 6. clockin' out: the recap, the uniform off, their own things back ──
  toBot.length = 0; chats.length = 0; const b3 = emotes().length;
  ok(Dr.droneOff().ok, 'an ordinary shift: Clock out works');
  ok(!Dr.droneNow() && !hud() && emotes().length === b3 + 1, '...off shift, the bar gone, and a last line from the mask');
  ok(worn('Cloth') && worn('Cloth').Asset.Name === 'Shirt' && worn('ClothLower') && worn('Shoes').Asset.Name === 'Sneakers' && !worn('Suit') && !worn('Corset') && !worn('Gloves') && !worn('ItemNeck'), '...the uniform off and their own clothes back on');
  const r2 = worn('ItemHead') && worn('ItemHead').Property.TypeRecord;
  ok(r2 && r2.g === 0 && r2.e === 1, '...their own mask (still on: it\'s theirs) back as it was, no glow, its own eyes');
  ok(panel.length === 1 && /While you were Unit 07/.test(panel[0]) && /Unit 07 hums/.test(panel[0]) && /Keeper gropes Moo-moo/.test(panel[0]) && /milks Moo-moo/.test(panel[0]) && !panel[0].includes(tagMe),
    'the recap (switched on): what was kept off their screen, in their panel, without the hidden tags');
  ok(toBot.some(([t, m]) => t === 'drone' && m.on === false && m.why === 'exit'), '...and the farm girl hears they\'re off');
  Dr.check();
  ok(!Dr.droneNow(), 'the visor still on them after doesn\'t start it again till it\'s put on fresh');
  takeMask(); Dr.check();

  // ── 7. the recap's off by default ──
  prefs.droneRecap = false; panel.length = 0;
  synced(701, 'ItemHead', 'DroneMask'); putMask({ p: 7 }); Dr.check();
  ok(Dr.droneNow() && Dr.droneNow().type === 'sex', 'a lover counts as a keyholder too (and a fishnet mask makes a sex drone)');
  ok(handler.Callback({ Type: 'Emote', Sender: 500, Content: '*x' + tagMe }, {}, 'x' + tagMe) === true && Dr.droneNow().recap === 0, 'recap off: still hidden, nothin\' kept');
  Dr.droneOff();
  ok(panel.length === 0, '...and no recap after');
  takeMask(); reset();

  // ── 8. hardcore: a keyholder puts it on, and they've said keyholders get hardcore ──
  prefs.droneKeyHard = 2;
  synced(700, 'ItemHead', 'DroneMask'); putMask({ p: 2 }); Dr.check();
  now = Dr.droneNow();
  ok(now && now.hard && now.type === 'breeding' && Math.round(now.left / 60000) === 120, 'hardcore 2h picked: their owner\'s visor starts a 2 hour hardcore shift');
  const collar = worn('ItemNeck');
  ok(collar && collar.Property.LockedBy === 'HighSecurityPadlock' && ['700', '701', '221397', String(BOT)].every((k) => collar.Property.MemberNumberListKeys.split(',').includes(k)) && !collar.Property.MemberNumberListKeys.split(',').includes('500'),
    '...every lockable piece under the farm\'s high security padlock: the farm, the proprietors, their owner and lovers hold the keys, never themselves');
  ok(Dr.droneOff().ok === false && /hardcore: 120 minutes/.test(Dr.droneOff().why), '...no clockin\' out');
  chats.length = 0; Dr.droneCommand('off');
  ok(said(/Can't clock out: hardcore/), '...nor with /drone off');
  ok(hud().querySelector('.x').style.display === 'none' && /🔒 2h 00m LEFT/.test(hud().textContent), '...the bar hides Clock out and shows the time left');
  Dr.onDroneMsg({ type: 'droneRelease', from: 999 });
  ok(Dr.droneNow(), 'a stranger\'s release does nothin\'');
  sent.length = 0; Dr.onDroneMsg({ type: 'droneRelease', from: 700 });
  ok(!Dr.droneNow() && said(/You've been let go\. \(Keeper\)/), 'their owner lets them go');
  ok(sent.some(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Hidden' && d.Target === 700 && d.Dictionary.type === 'droneReleased'), '...and their owner\'s Companion hears they\'re comin\' back up');
  ok(!worn('ItemNeck') && !worn('Suit') && worn('Cloth'), '...the program opens its own padlocks: the uniform off, their clothes back');
  takeMask(); Dr.check();

  // ── 9. hardcore's time served (only online), and the self-put visor is never hardcore ──
  putMask({ p: 3 }); Dr.check();
  ok(Dr.droneNow() && Dr.droneNow().how === 'self' && !Dr.droneNow().hard, 'they put the visor on themselves: an ordinary shift, even with hardcore picked for keyholders');
  Dr.droneOff(); takeMask(); Dr.check();
  synced(221397, 'ItemHead', 'DroneMask'); putMask({ p: 3 }); Dr.check();
  ok(Dr.droneNow() && Dr.droneNow().hard, 'a proprietor\'s visor: hardcore');
  Dr.droneState().left = 400; chats.length = 0;
  await wait(1300);
  ok(!Dr.droneNow() && said(/Your hardcore shift's served/), '...time served (the tick counts it down): let go');
  takeMask(); Dr.check();

  // ── 10. the safeword: always, at once, lock or no lock ──
  synced(700, 'ItemHead', 'DroneMask'); putMask({ p: 3 }); Dr.check();
  ok(Dr.droneNow() && Dr.droneNow().hard, 'hardcore again');
  const b4 = emotes().length; chats.length = 0;
  hooks.ChatRoomSafewordRevert([], () => {});
  ok(!Dr.droneNow() && said(/Your safeword/) && emotes().length === b4 && worn('Cloth') && !worn('ItemNeck'), 'the game\'s safeword: let go at once, no last line from the mask, the uniform off');
  takeMask(); Dr.check();
  synced(700, 'ItemHead', 'DroneMask'); putMask({ p: 3 }); Dr.check();
  Dr.droneSafe();
  ok(!Dr.droneNow(), '/safeword (and safe, red) through the Companion: the same');
  takeMask(); Dr.check();

  // ── 11. the farm girl ends it ──
  prefs.droneKeyHard = 0;
  Dr.droneCommand('on pony');
  ok(Dr.droneNow() && Dr.droneNow().type === 'pony' && Dr.droneNow().how === 'button', '/drone on pony: clocked in as a pony trainer');
  ok(worn('ItemHandheld') && worn('ItemHandheld').Asset.Name === 'Crop', '...with its crop');
  const mask = worn('ItemHead');
  ok(mask && mask.Asset.Name === 'DroneMask' && mask.Property.TypeRecord.h === 0 && mask.Property.TypeRecord.m === 5 && mask.Property.TypeRecord.e === 5 && mask.Property.TypeRecord.p === 5 && /PONY/.test(mask.Property.Text),
    '...the uniform\'s own mask: hair showin\', lips, the pony\'s sculpted eyes, its word across it');
  ok(mask.Color[0] === T.pony.latex && mask.Color[1] === 'Default' && mask.Color[2] === T.pony.trim && mask.Color[3] === T.pony.eyes && mask.Color[4] === T.pony.trim, '...coloured: latex, the shine as drawn, the text in the trim, the eyes in the kind\'s eye colour, the lips glowin\'');
  ok(mask.Property.LockedBy !== 'HighSecurityPadlock', '...an ordinary shift locks nothin\'');
  await wait(1200);
  const m2 = worn('ItemHead').Property.TypeRecord;
  ok(m2.e === 5 && m2.g === 3, '...and the program leaves the uniform\'s mask be: its own eyes, never forced to spirals');
  chats.length = 0; Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'end', by: 'Laynie' });
  ok(!Dr.droneNow() && said(/You've been let go\. \(Laynie\)/) && !worn('ItemHead') && worn('Cloth'), 'the farm girl ends it (?drone release on the farm): let go, the uniform\'s mask off with the rest');

  // ── 12. a proprietor's saved uniform, from the farm ──
  const saved = W.LZString.compressToBase64(JSON.stringify({ v: 1, items: [{ Group: 'Suit', Name: 'LatexCatsuit', Color: ['#FF0000', '#00FF00'] }, { Group: 'ItemHead', Name: 'DroneMask', Color: 'Default', Property: { TypeRecord: { h: 1 } } }] }));
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'uniform', kind: 'pony', data: saved });
  ok(!W.localStorage.getItem('fhc-drone-uniforms@500') || !JSON.parse(W.localStorage.getItem('fhc-drone-uniforms@500')).pony, 'a stranger can\'t send a uniform');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'uniform', kind: 'pony', data: saved });
  ok(JSON.parse(W.localStorage.getItem('fhc-drone-uniforms@500')).pony === saved, 'the farm girl sends the proprietors\' pony uniform: kept on this computer, for this account');
  Dr.droneOn('pony');
  ok(worn('Suit').Color[0] === '#FF0000' && !worn('Gloves') && worn('ItemHead').Property.TypeRecord.h === 1, '...and the next pony shift wears it');
  Dr.droneOff(); takeMask(); reset();
  synced(700, 'ItemHead', 'DroneMask'); putMask({ p: 5 }, { Name: 'Pony Unit 03' }); Dr.check();
  ok(Dr.droneNow() && Dr.droneNow().type === 'pony' && W.Player.Appearance.filter((it) => it.Asset.Name === 'DroneMask').length === 1 && worn('ItemHead').Craft.Name === 'Pony Unit 03', '...over a drone visor of their own: the saved uniform\'s mask stays off');
  Dr.droneOff(); takeMask(); reset();
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'uniform', kind: 'pony', data: '' });
  ok(!JSON.parse(W.localStorage.getItem('fhc-drone-uniforms@500')).pony, '...and the farm can take it back (the starter again)');

  // ── 13. the nugget: Echo's limb device if the game has it, the collar cuffs and binders if not ──
  echoHere = false; Dr.droneOn('nugget');
  ok(worn('ItemArms') && worn('ItemArms').Asset.Name === 'FuturisticArmbinder' && worn('ItemLegs') && worn('ItemLegs').Asset.Name === 'SeamlessLegBinder' && worn('ItemHands') && worn('ItemHands').Asset.Name === 'FuturisticMittens' && !worn('ItemAddon'),
    'a nugget without Echo\'s add-on: an armbinder (step 4: the cuffs posed its forearms where they show), the leg binder, mittens');
  ok(worn('ItemHead').Property.TypeRecord.s === 0 && worn('ItemHead').Property.TypeRecord.e === 4 && worn('ItemHead').Property.TypeRecord.m === 1, '...its mask blind, dot-hole eyes, the open mouth');
  Dr.droneOff(); takeMask(); reset();
  echoHere = true; Dr.droneOn('nugget');
  const limbs = worn('ItemAddon');
  ok(limbs && limbs.Asset.Name === ECHO && limbs.Color[0] === T.nugget.trim && limbs.Color[1] === 'Default' && !worn('ItemLegs') && !worn('ItemBoots') && !worn('ItemFeet') && !worn('ItemHands') && !worn('Gloves') && !worn('Shoes') && !worn('ItemArms'),
    'with Echo\'s add-on: the limb teleporter (its rings glowin\', chains as drawn), and nothin\' on the limbs it takes away');
  const order = W.Player.Appearance.map((it) => it.Asset.Group.Name);
  ok(order.indexOf('ItemAddon') >= 0 && order.indexOf('ItemAddon') < order.indexOf('Suit') && order.indexOf('ItemAddon') < order.indexOf('ItemHead'), 'step 4: the teleporter goes on first, ahead of the rest of the uniform');
  // the case, when the farm says it's at its post
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'case', on: true });
  ok(!worn('ItemDevices'), 'a stranger can\'t shut it in a case');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: true });
  const cs = worn('ItemDevices');
  ok(cs && cs.Asset.Name === 'GlassJar' && cs.Color === 'Default' && cs.Property.TypeRecord && cs.Property.TypeRecord.gz === 1 && cs.Property.TypeRecord.s === 1 && worn('ItemAddon') && worn('ItemAddon').Asset.Name === ECHO && Dr.droneState().cased, 'the farm says it\'s at its post: the glass jar closes over it (step 5: the jar unless it picked a case), tube in, the teleporter still on underneath');
  ok(!(cs.Property && cs.Property.LockedBy), '...an ordinary shift locks nothin\'');
  const em0 = emotes().length;
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: false });
  ok(!worn('ItemDevices') && !Dr.droneState().cased && emotes().length > em0, 'off its post: out of the case, and it says so');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'case', on: true });
  ok(worn('ItemDevices'), 'back in the case');
  // its own pose, and the room told it's a nugget
  await wait(1800);
  ok(Array.isArray(W.Player.ActivePose) && W.Player.ActivePose.includes(S.NUGGET_POSE) && sent.some(([e, d]) => e === 'ChatRoomCharacterPoseUpdate' && d.Pose.includes(S.NUGGET_POSE)), 'its elbows folded together behind it, and the room shown the pose');
  ok(sent.some(([e, d]) => e === 'ChatRoomChat' && d.Dictionary && d.Dictionary.type === 'nug' && d.Dictionary.on === true), '...and the room\'s Companions told it\'s a nugget');
  Dr.droneOff();
  ok(!worn('ItemDevices') && !worn('ItemAddon') && W.Player.ActivePose.includes('BaseUpper') && sent.some(([e, d]) => e === 'ChatRoomChat' && d.Dictionary && d.Dictionary.type === 'nug' && d.Dictionary.on === false), 'clocked off: out of the case and the device, arms back at its sides, the room told');
  takeMask(); reset();

  // ── 13b. no limbs on anybody's screen (nuggetcut.js) ──
  const nugC = { MemberNumber: 777, Appearance: [] };
  ok(!Cut.nuggetOf(nugC), 'somebody nobody\'s said is a nugget: drawn as they are');
  Cut.onNugMsg({ from: 777, type: 'nug', on: true });
  ok(Cut.nuggetOf(nugC), 'their Companion says they\'re a nugget on shift: drawn without limbs here');
  ok(!Cut.nuggetOf({ MemberNumber: 777, Appearance: [{ Asset: { Name: ECHO, Group: { Name: 'ItemAddon' } } }] }), '...unless this game draws Echo\'s device on them: Echo\'s mod takes them');
  const lay = (g, n) => ({ Name: n, Asset: { Group: { Name: g } } });
  nugC.AppearanceLayers = [lay('BodyUpper', 'Base'), lay('ArmsLeft', 'Base'), lay('HandsRight', 'Base'), lay('Suit', 'Base'), lay('Cloth', 'Sleeves'), lay('Shoes', 'Base'), lay('HairFront', 'Base'), lay('ItemDevices', 'Glass')];
  let drawn = null;
  cutHooks.CommonDrawAppearanceBuild([nugC], (args) => { drawn = args[0].AppearanceLayers.map((L) => L.Asset.Group.Name + ':' + L.Name + (L.GroupAlpha ? '/cut' : '')); });
  ok(drawn && drawn.join() === 'BodyUpper:Base/cut,Suit:Base/cut,HairFront:Base,ItemDevices:Glass', 'drawn: no arms, hands, sleeves or shoes; the body and suit cut at the thighs; hair and the case whole (' + (drawn || []).join(' ') + ')');
  ok(nugC.AppearanceLayers.length === 8 && !nugC.AppearanceLayers[0].GroupAlpha, '...and their real layers are left as they were');
  Cut.onNugMsg({ from: 777, type: 'nug', on: false });
  ok(!Cut.nuggetOf(nugC), 'off shift: drawn whole again');
  Cut.onNugMsg({ from: 777, type: 'nug', on: true }); W.Player.MemberNumber = BOT;
  ok(!Cut.nuggetOf(nugC), 'the farm girl\'s own screen draws nobody cut');
  W.Player.MemberNumber = 500; Cut.onNugMsg({ from: 777, type: 'nug', on: false });

  // ── 14. the farm girl's own account never runs it, and Settings ──
  ok(Dr.droneHello() === undefined, 'off shift: hello says nothin\'');
  const cards = Dr.droneCards({ prefs, setPref: (k, v) => { prefs[k] = v; }, s: { proprietor: true }, ui: {}, setUi: () => {}, api: { save: () => {} } });
  const box = W.document.createElement('div'); for (const c of [].concat(cards)) if (c) box.appendChild(c);
  ok(/I'll work as a drone/.test(box.textContent) && /Recap after/.test(box.textContent) && /Hardcore 2h/.test(box.textContent) && /Clock in/.test(box.textContent) && /Nugget drone/.test(box.textContent) && /save it as a kind's/.test(box.textContent),
    'Settings › 🤖 Drone duty: the switch, the recap, hardcore for keyholders, Clock in, the kinds, and the proprietors\' save buttons');
  const cards2 = Dr.droneCards({ prefs, setPref: () => {}, s: { proprietor: false }, ui: {}, setUi: () => {} });
  const box2 = W.document.createElement('div'); for (const c of [].concat(cards2)) if (c) box2.appendChild(c);
  ok(!/save it as a kind's/.test(box2.textContent), '...the save buttons only for proprietors');
  // (step 3) what the drones may do to you, and callin' one
  const sentCmds = [];
  const cards3 = Dr.droneCards({ prefs, setPref: () => {}, s: { proprietor: false, droneLet: { milk: true, service: false, breed: true } }, ui: {}, setUi: () => {}, send: (c) => sentCmds.push(c) });
  const box3 = W.document.createElement('div'); for (const c of [].concat(cards3)) if (c) box3.appendChild(c);
  const pillsOf = [...box3.querySelectorAll('button')];
  const pillFor = (re) => pillsOf.find((b) => re.test(b.textContent));
  ok(/What the drones may do to you/.test(box3.textContent) && /✓ Milk me/.test(pillFor(/Milk me/).textContent) && !/✓/.test(pillFor(/See to me/).textContent) && /✓ Breed me/.test(pillFor(/Breed me/).textContent),
    'Drone duty shows what the drones may do to you unasked, ticked as the farm says');
  pillFor(/Milk me/).click(); pillFor(/See to me/).click(); pillFor(/Call a sex drone/).click();
  ok(sentCmds.join('|') === 'drone let milk off|drone let service on|drone call', '...a tap flips one through the farm girl, and Call a sex drone calls one: ' + sentCmds.join('|'));
  W.Player.MemberNumber = BOT; ok(Dr.droneOn('labour').ok === false, 'the farm girl\'s own account can\'t clock in');
  W.Player.MemberNumber = 500;

  // ── 14b. the uniform always comes off (Dec 26: a pig's report, "the drone gear not disappear when i clock out") ──
  reset(); prefs.droneOk = true;
  const BK = 'fhc-drone-backup@500';
  ok(Dr.droneOn('labour').ok && worn('Suit') && worn('ItemTorso') && worn('ItemHead'), 'clocked in: the uniform on, the farm\'s mask too');
  const dressed = W.ServerAppearanceBundle(W.Player.Appearance);
  // (the change-back copy saved with an older uniform still on it: a shift that never let go, then a fresh clock-in)
  const bk = JSON.parse(W.localStorage.getItem(BK)); bk.bundle = dressed.filter((b) => b.Group !== 'ItemHead'); bk.added = []; W.localStorage.setItem(BK, JSON.stringify(bk));
  ok(Dr.droneOff().ok && !worn('Suit') && !worn('Corset') && !worn('Gloves') && !worn('Shoes') && !worn('ItemTorso') && !worn('ItemArms') && !worn('ItemNeck') && !worn('ItemHead'),
    'a change-back copy saved with the uniform on: clockin\' out still takes every piece off, the mask too (never put back as "their own")');
  reset(); Dr.droneOn('labour'); W.localStorage.removeItem(BK); chats.length = 0;
  ok(Dr.droneOff().ok && !worn('Suit') && !worn('ItemTorso') && !worn('ItemArms') && !worn('ItemHead') && !worn('Corset'), 'no change-back copy on this computer at all: the uniform comes off all the same, by its look');
  ok(said(/your own clothes weren't saved on this computer/) && !said(/Your own clothes are back on/), '...and they\'re told their own clothes weren\'t saved, not that they\'re back');
  // (a shift lost on another computer: the uniform still on, no shift here)
  reset();
  W.ServerAppearanceLoadFromBundle(W.Player, 'Female3DCG', dressed.filter((b) => b.Group !== 'ItemHead').concat([{ Group: 'Cloth', Name: 'Shirt', Color: '#FFFFFF' }]));
  const left = Dr.uniformLeft();
  ok(!Dr.droneNow() && left >= 8, 'off shift with the uniform still on: the Drone duty page sees it (' + left + ' pieces)');
  ok(Dr.isUniformPiece({ Group: 'Shoes', Name: 'MistressBoots', Color: dressed.find((b) => b.Group === 'Shoes').Color }) && !Dr.isUniformPiece({ Group: 'Shoes', Name: 'MistressBoots', Color: 'Default' }) && !Dr.isUniformPiece({ Group: 'Shoes', Name: 'MistressBoots', Color: ['#000000', '#000000'] }),
    '...known by its look: the same boots in plain colours or their own aren\'t the uniform\'s');
  const box4 = W.document.createElement('div'); for (const c of [].concat(Dr.droneCards({ prefs, setPref: () => {}, s: { proprietor: false }, ui: {}, setUi: () => {}, send: () => {} }))) if (c) box4.appendChild(c);
  const offBtn = [...box4.querySelectorAll('button')].find((b) => /Take the drone uniform off/.test(b.textContent));
  chats.length = 0;
  ok(!!offBtn, '...a "Take the drone uniform off" button on it');
  if (offBtn) offBtn.click();
  ok(!worn('Suit') && !worn('ItemTorso') && !worn('Shoes') && worn('Cloth') && worn('Cloth').Asset.Name === 'Shirt' && Dr.uniformLeft() === 0, '...which takes it off, and leaves their own things');
  ok(said(/weren't on shift here, but you still had \d+ pieces of the drone uniform on/), '...and says so');
  ok(Dr.droneOff().ok === false && /not on shift/.test(Dr.droneOff().why), '...nothin\' left: just not on shift');
  // (locked: somebody else's lock stays; the program's own, off shift, is a hardcore shift's: a keyholder's, or the farm's)
  const lockB = (b, by, keys) => Object.assign({}, b, { Property: { LockedBy: 'HighSecurityPadlock', LockMemberNumber: by, MemberNumberListKeys: keys, Effect: ['Lock'] } });
  W.ServerAppearanceLoadFromBundle(W.Player, 'Female3DCG', dressed.filter((b) => b.Group !== 'ItemHead').map((b) => (b.Group === 'ItemArms' ? lockB(b, 700, '700') : b.Group === 'ItemNeck' ? lockB(b, 500, BOT + ',700') : b)));
  ok(Dr.droneOff().ok && worn('ItemArms') && worn('ItemNeck') && !worn('Suit') && !worn('ItemTorso'), '/drone off with locked pieces: the rest comes off, the locked stay (somebody else\'s, and the program\'s own)');
  Dr.onDroneMsg({ from: 999, type: 'drone', do: 'end', by: 'Stranger' });
  ok(worn('ItemNeck'), '...a stranger can\'t clock them out');
  Dr.onDroneMsg({ from: BOT, type: 'drone', do: 'end', by: 'Keeper' });
  ok(worn('ItemArms') && !worn('ItemNeck'), '...the farm clockin\' them out opens the program\'s own padlock, never somebody else\'s');
  // (Dec 28: a pig on a farm contract, stuck in it again with the button gone) drone duty switched off, colours written
  // another way, a piece from an older uniform, and their own clothes back from the change-back copy
  reset(); prefs.droneOk = false;
  const otherWay = (c) => (c == null || c === 'Default' ? c : (Array.isArray(c) ? c : [c]).map((x) => (x && x !== 'Default' ? String(x).toLowerCase() : 'Default')).concat(['Default']));
  W.ServerAppearanceLoadFromBundle(W.Player, 'Female3DCG', dressed.filter((b) => b.Group !== 'ItemHead').map((b) => Object.assign({}, b, { Color: otherWay(b.Color) })));
  ok(Dr.uniformLeft() >= 8, 'the uniform\'s colours written another way (a list, lower case, padded with Default): still the uniform (' + Dr.uniformLeft() + ')');
  const box5 = W.document.createElement('div'); for (const c of [].concat(Dr.droneCards({ prefs, setPref: () => {}, s: { proprietor: false }, ui: {}, setUi: () => {}, send: () => {} }))) if (c) box5.appendChild(c);
  const offBtn2 = [...box5.querySelectorAll('button')].find((b) => /Take the drone uniform off/.test(b.textContent));
  ok(!!offBtn2 && /Switch on "I'll work as a drone" first/.test(box5.textContent), 'drone duty switched off: the "Take the drone uniform off" button is there all the same');
  W.localStorage.setItem(BK, JSON.stringify({ at: Date.now(), bundle: [{ Group: 'Cloth', Name: 'Shirt', Color: '#FFFFFF' }], added: [] }));
  chats.length = 0; if (offBtn2) offBtn2.click();
  ok(!worn('Suit') && !worn('ItemTorso') && !worn('Shoes') && worn('Cloth') && worn('Cloth').Asset.Name === 'Shirt' && Dr.uniformLeft() === 0 && !W.localStorage.getItem(BK),
    '...which takes it off and puts their own clothes back from the change-back copy');
  ok(said(/drone uniform on\. (They're|It's) off now, and your own clothes are back on/), '...and says so');
  // (a piece the program put on from an older uniform, not in today's: remembered)
  reset(); prefs.droneOk = true;
  W.localStorage.setItem('fhc-drone-worn@500', JSON.stringify(['Hat|WitchHat1|["#ff00ff"]']));
  Dr.droneOn('labour'); Dr.droneOff();
  const remembered = JSON.parse(W.localStorage.getItem('fhc-drone-worn@500') || '[]');
  ok(remembered.length > 5 && remembered.includes('Hat|WitchHat1|["#ff00ff"]') && Dr.isUniformPiece({ Group: 'Hat', Name: 'WitchHat1', Color: '#FF00FF' }) && !Dr.isUniformPiece({ Group: 'Hat', Name: 'WitchHat1', Color: '#00FF00' }),
    'every piece a clock-in puts on is remembered, so one from an older uniform still counts as the uniform (' + remembered.length + ')');
  W.localStorage.removeItem('fhc-drone-worn@500');
  reset();

  // ── 15. the Companion's wiring (index.js) ──
  const idx = fs.readFileSync(path.join(__dirname, '../extension/src/index.js'), 'utf8');
  ok(/droneHides\(text\)/.test(idx) && /droneHides\(line\)/.test(idx) && /ServerAccountBeep[\s\S]{0,200}droneHides\(b\.Message\)/.test(idx), 'the Companion hides tagged farm lines about them: panel replies, notices, roomlines, the farm girl\'s beeps');
  ok(/safe\|safeword\|red\)\$\/i\.test\(text\)\) droneSafe\(\)/.test(idx) && /function droneDressed/.test(idx), '...a safeword command ends the shift, and no farm outfit or look goes on over the uniform');

  try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ }
  Date.now = realNow;
  out(fails ? 'FAILED: ' + fails : 'ALL OK');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
