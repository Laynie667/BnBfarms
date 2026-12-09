// Dec 8: THE FARM'S DRONES, the shared part (shared/drone.js). Laynie: "a hypnotically controlled work force", "the
// drone type depends on the "drone visor"", "pony trainer drones are different than milking drones", "need lips on the
// latex mask", "The nugget needs the limb teleporter", "collar cuffs would be better than the arm binder", "Mistress
// boots yes, and I think the heavy corset, no garters", "color the latex in different colors, per type".
//   • which kind a drone visor makes: the visor maker's pick, the crafted name, the mask's text, then its look
//   • the unit number, how deep the program has them, the mask glowin' with spiral eyes
//   • the uniforms: every kind, the nugget with and without Echo's limb device, the latex in the kind's own colour
//   • the drones' own lines: every kind, every job, no round brackets, no clinical words, every %var filled
//   • a visor code made before drones came in reads the same
const path = require('path'), os = require('os');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const esbuild = require('esbuild'), tmp = path.join(os.tmpdir(), 'fh-drones-' + process.pid + '.cjs'), entry = path.join(os.tmpdir(), 'fh-drones-entry-' + process.pid + '.js');
  const src = (f) => JSON.stringify(path.join(__dirname, '../shared/' + f).replace(/\\/g, '/'));
  require('fs').writeFileSync(entry, 'export * from ' + src('drone.js') + ';\nexport { normTuning, tuningCode } from ' + src('visor.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent' });
  const M = require(tmp);
  const mask = (rec, extra) => Object.assign({ Asset: { Name: 'DroneMask', Group: { Name: 'ItemHead' } }, Property: { TypeRecord: rec || {} } }, extra || {});

  // 1. the kinds
  ok(M.DRONE_KINDS.join() === 'labour,pony,kennel,sex,breeding,milking,nugget', '1 seven kinds: ' + M.DRONE_KINDS.join(', '));
  ok(M.DRONE_KINDS.every((k) => { const T = M.DRONE_TYPES[k]; return T.label && T.word && /^#[0-9A-F]{6}$/i.test(T.latex) && /^#[0-9A-F]{6}$/i.test(T.trim) && /^#[0-9A-F]{6}$/i.test(T.eyes) && T.post.length && T.blurb; }), '1 ...each with a name, a mask word, its latex and glow, a post and a blurb');
  ok(new Set(M.DRONE_KINDS.map((k) => M.DRONE_TYPES[k].latex)).size === 7 && new Set(M.DRONE_KINDS.map((k) => M.DRONE_TYPES[k].trim)).size === 7, '1 ...every kind its own latex and its own glow');
  ok(M.DRONE_VISOR.join() === ',mask,' + M.DRONE_KINDS.join(), '1 the visor maker\'s choices: not a drone visor, the kind off the mask, or a kind');

  // 2. which kind a visor makes
  ok(M.droneOf({ Asset: { Name: 'FuturisticVisor', Group: { Name: 'ItemHead' } } }, null, 500) === null, '2 any old visor, not made for drones: not a drone');
  ok(M.droneOf({ Asset: { Name: 'FuturisticVisor', Group: { Name: 'ItemHead' } } }, { drone: 'pony' }, 500).type === 'pony', '2 a farm visor made for pony trainers: a pony trainer drone');
  ok(M.droneOf({ Asset: { Name: 'FuturisticVisor', Group: { Name: 'ItemHead' } } }, { drone: 'mask' }, 500).type === 'labour', '2 ...made "read off the mask" on somethin\' that isn\'t one: chores');
  ok(M.droneOf(mask({ p: 3 }, { Craft: { Name: 'Kennel Unit' } }), null, 500).type === 'kennel', '2 a smooth mask crafted "Kennel Unit": kennel trainer (the name beats the look)');
  ok(M.droneOf(mask({ p: 5 }, { Property: { TypeRecord: { p: 5 }, Text: 'DAIRY 07' } }), null, 500).type === 'milking', '2 its text says DAIRY: milkin\'');
  ok(M.droneOf(mask({ p: 5 }, { Property: { TypeRecord: { p: 5 }, Text: 'PONY 12' } }), null, 500).unit === '12', '2 ...the number on it is the unit');
  ok(M.droneOf(mask({ p: 1 }), null, 1234).unit === '34', '2 no number anywhere: the last two of their member number');
  ok(M.droneOf(mask({ p: 4, Text: 'BREED' }), null, 500).type === 'labour', '2 text only counts with the text pattern on (the game only draws it then)');
  ok(M.kindOfLook({ p: 14, h: 2, s: 0 }) === 'nugget' && M.kindOfLook({ p: 14, h: 1, s: 0 }) !== 'nugget', '2 the look: a padlock with the total hood and blind lenses is a nugget, not without the hood');
  ok(M.kindOfLook({ p: 11 }) === 'sex' && M.kindOfLook({ m: 2 }) === 'sex' && M.kindOfLook({ p: 9 }) === 'breeding' && M.kindOfLook({ p: 3 }) === 'milking' && M.kindOfLook({ p: 6 }) === 'labour', '2 ...hearts or an open mouth sex, circles breedin\', a hexagon milkin\', anythin\' else chores');
  ok(M.kindIn('a stud for the herd') === 'breeding' && M.kindIn('Pupper trainer') === 'kennel' && M.kindIn('Show pony') === 'pony' && M.kindIn('udder unit') === 'milking', '2 words: stud breeds, a pupper\'s the kennel, a pony the track, udders the dairy');

  // 3. depth and the runnin' mask
  ok([0, 9, 10, 29, 30, 59, 60, 300].map((m) => M.droneDepth(m * 60000)).join('') === '00112233', '3 deeper the longer they\'re under: 0 under 10 min, then 10, 30, 60');
  const run = M.maskRunning({ m: 5, e: 1, g: 0, p: 5 });
  ok(run.g === 3 && run.e === 2 && run.m === 5 && run.p === 5, '3 on shift the mask glows all over with spiral eyes, the rest of it theirs');

  // 4. the uniforms
  const names = (k, has) => M.uniformPieces(k, '04', has).map((p) => p.Group + ':' + p.Name);
  for (const k of M.DRONE_KINDS) {
    const u = M.uniformPieces(k, '04'), g = u.map((p) => p.Group);
    ok(new Set(g).size === g.length && u.some((p) => p.mask && p.Name === 'DroneMask' && p.locked), '4 ' + k + ': one piece a spot, and the smooth mask, locked');
  }
  ok(M.DRONE_KINDS.filter((k) => k !== 'nugget').every((k) => ['Gloves:LatexElbowGloves', 'Corset:HeavyLatexCorset', 'Shoes:MistressBoots'].every((x) => names(k).includes(x))), '4 latex gloves, the heavy corset and mistress boots on every kind with arms and legs');
  ok(M.uniformPieces('pony', '04').find((p) => p.Group === 'Corset').Property.TypeRecord.typed === 0, '4 ...the corset in its plain cut ("Straps" is the garters: no garters)');
  ok(names('sex').includes('ItemArms:CollarCuffs') && !names('sex').some((n) => /Armbinder/.test(n)), '4 the sex drone: collar cuffs, no armbinder');
  ok(names('pony').includes('ItemHandheld:Crop') && names('kennel').includes('ItemHandheld:HeartCrop'), '4 the trainers carry a crop (the kennel\'s a heart one)');
  const nug = M.uniformPieces('nugget', '04'), dev = nug.find((p) => p.Name === M.ECHO_LIMBS);
  ok(dev && dev.Group === 'ItemAddon' && dev.locked && dev.Property.TypeRecord.a === 0 && dev.Property.TypeRecord.l === 0, '4 the nugget: Echo\'s limb device, bare rings');
  ok(!nug.some((p) => ['ItemLegs', 'ItemFeet', 'ItemBoots', 'ItemHands', 'Gloves', 'Shoes', 'ItemArms'].includes(p.Group)), '4 ...nothin\' where its arms and legs were (no gloves or boots hangin\' in the air)');
  const nug2 = names('nugget', (g, n) => n !== M.ECHO_LIMBS);
  ok(!nug2.some((n) => n.includes(M.ECHO_LIMBS)) && ['ItemArms:FuturisticArmbinder', 'ItemLegs:SeamlessLegBinder', 'ItemHands:FuturisticMittens'].every((x) => nug2.includes(x)), '4 a game without Echo\'s mod: an armbinder, a leg binder and mittens instead (collar cuffs pose the arms where they show)');
  // step 4: the teleporter goes on first
  ok(names('nugget')[0] === 'ItemAddon:' + M.ECHO_LIMBS, '4 the nugget\'s uniform puts Echo\'s device on first');
  const saved = [{ Group: 'Suit', Name: 'Catsuit' }, { Group: 'ItemAddon', Name: 'SomethingElse' }, { Group: 'ItemLegs', Name: 'SeamlessLegBinder' }, { Group: 'Shoes', Name: 'MistressBoots' }, { Group: 'ItemHead', Name: 'DroneMask' }];
  const tf = M.teleporterFirst(saved, () => true);
  ok(tf[0].Name === M.ECHO_LIMBS && tf[0].Group === 'ItemAddon' && tf.length === 3 && tf.some((p) => p.Name === 'Catsuit') && tf.some((p) => p.Name === 'DroneMask'), '4 a saved nugget look: the teleporter first, the other addon, leg binder and boots taken off, the rest kept');
  const mine = { Group: 'ItemAddon', Name: M.ECHO_LIMBS, Color: ['#123456'], Property: { TypeRecord: { a: 0, l: 0, h: 0 } } };
  ok(M.teleporterFirst([{ Group: 'Suit', Name: 'Catsuit' }, mine], () => true)[0] === mine, '4 ...their own teleporter, coloured their way, is the one kept');
  ok(M.teleporterFirst(saved, () => false).length === saved.length, '4 ...a game without Echo\'s mod: the saved look as it is');
  // step 4: no limbs, in every Companion's drawing
  ok(M.NUGGET_POSE === 'BackElbowTouch' && M.NUGGET_CASE === 'DisplayCase' && M.NUGGET_HIP > 500 && M.NUGGET_HIP < 700, '4 the nugget: elbows folded behind it, the display case, cut at the tops of the thighs (' + M.NUGGET_HIP + ')');
  ok(['ArmsLeft', 'ArmsRight', 'HandsLeft', 'Gloves', 'ItemArms', 'ItemHands', 'ItemFeet', 'ItemBoots', 'Shoes', 'SocksLeft'].every((g) => M.nuggetDrops(g, 'Base')), '4 ...its arm, hand, glove, boot and sock layers are dropped');
  ok(M.nuggetDrops('Cloth', 'Sleeves') && M.nuggetDrops('Suit', 'ArmLeft') && !M.nuggetDrops('Suit', 'Base') && !M.nuggetDrops('ItemDevices', 'Glass'), '4 ...and sleeves on whatever it wears; the suit\'s body stays, and so does the case');
  const cut = M.nuggetMasks('Suit');
  ok(Array.isArray(cut) && cut[0].join() === [0, M.NUGGET_HIP, 500, 1000 - M.NUGGET_HIP].join(), '4 ...everything else is cut off below the hips');
  ok(['ItemDevices', 'ItemAddon', 'HairFront', 'HairBack', 'TailStraps', 'Wings', 'Eyes', 'Mouth', 'ItemHead', 'Mask', 'Height'].every((g) => M.nuggetMasks(g) === null), '4 ...never the case, the teleporter, hair, tail, wings or face');
  // step 4: the new lines
  const L4 = [['milking', ['seed.go', 'seed.start', 'seed.beat', 'seed.done', 'seed.lost']], ['sex', ['use.bottle']], ['nugget', ['case.in', 'case.out', 'case.drip', 'case.jar', 'case.stranger', 'case.creature', 'case.took', 'case.full']]];
  for (const [kind, ks] of L4) for (const key of ks) {
    const l = M.droneLine(kind, key, 2, { n: 'Nug', u: 'Unit 04', t: 'the stallion', m: '450 mL', k: '12' });
    ok(l && !/%[a-z]/.test(l) && !/[()]/.test(l), '4 ' + kind + ' ' + key + ': ' + l);
  }
  ok(/12/.test(M.droneLine('nugget', 'case.jar', 1, { u: 'Unit 04', t: 'Rook', m: '300 mL', k: '12' })) && /12/.test(M.droneLine('milking', 'seed.done', 1, { u: 'Unit 01', t: 'Rook', m: '300 mL', k: '12' })), '4 the jar lines say which jar');
  const suit = M.uniformPieces('milking', '07').find((p) => p.Group === 'Suit');
  ok(suit.Property.Text === 'DAIRY' && suit.Property.Text2 === '#07', '4 the catsuit says DAIRY and #07, not PRISONER');
  const mk = M.uniformPieces('pony', '04').find((p) => p.mask);
  ok(mk.Property.Text === 'PONY 04' && mk.Property.TypeRecord.p === 5 && mk.Property.TypeRecord.m === 5, '4 the mask: PONY 04 across it, sculpted lips');
  ok(M.uniformPieces('sex', '04').find((p) => p.mask).Property.TypeRecord.m === 1 && M.uniformPieces('nugget', '04').find((p) => p.mask).Property.TypeRecord.s === 0, '4 ...an onahole on the sex drone; the nugget\'s lenses blind');
  ok(M.DRONE_KINDS.every((k) => M.uniformPieces(k, '04').find((p) => p.mask).Property.TypeRecord.h === 0), '4 every mask the plain mask, not the hood: their hair shows');
  ok(new Set(M.DRONE_KINDS.map((k) => M.DRONE_TYPES[k].eyes + M.uniformPieces(k, '04').find((p) => p.mask).Property.TypeRecord.e)).size === 7, '4 ...and every kind its own eyes, by colour or shape');
  ok(M.uniformPieces('labour', '04').filter((p) => p.latex).map((p) => p.Group).sort().join() === 'Gloves,ItemHead,Shoes,Suit,SuitLower', '4 in the kind\'s own latex: catsuit, gloves, boots and mask');

  // 5. colours: the kind's latex and glow, the first layer of a colour decides, shine and chains left be
  const lay = (Name, ColorIndex, x) => Object.assign({ Name, ColorIndex, AllowColorize: true }, x || {});
  const A = { ColorableLayerCount: 5, Layer: [lay('Base', 0), lay('Shine', 1), lay('BaseHelm', 0, { CopyLayerColor: 'Base' }), lay('Barcode', 2), lay('EyeRegular', 3), lay('EyeConcave', 0, { CopyLayerColor: 'Base' }), lay('MouthOnahole', 4)] };
  const T = M.DRONE_TYPES.sex, c1 = M.droneColour(A, 'sex', true);
  ok(c1[0] === T.latex && c1[1] === 'Default' && c1[2] === T.trim && c1[3] === T.eyes && c1[4] === T.trim, '5 the mask: pink latex, shine as the game draws it, the text and lips glowin\' violet, the eyes cyan');
  ok(M.droneColour(A, 'sex', false)[0] === M.DRONE_BASE, '5 ...a piece not in the kind\'s latex is black');
  const B = { ColorableLayerCount: 2, Layer: [lay('Base', 0), lay('EyeSpiral', 0)] };
  ok(M.droneColour(B, 'pony', true)[0] === M.DRONE_TYPES.pony.latex, '5 a later layer sharin\' a colour doesn\'t take it over (the whole mask went the glow colour once)');
  const E = { ColorableLayerCount: 3, Layer: [lay('臂环', 0), lay('手链', 1), lay('Cross锚', 2)] };
  ok(M.droneColour(E, 'nugget', false).join() === [M.DRONE_TYPES.nugget.trim, 'Default', 'Default'].join(), '5 Echo\'s device: the rings glow gold, the chains and anchors stay metal');
  ok(M.droneColour({ ColorableLayerCount: 0, Layer: [] }, 'labour', true) === 'Default', '5 a piece with nothin\' to colour: as it comes');

  // 6. the lines
  const CLIN = /\b(lactat\w*|mammar\w*|ejaculat\w*|genital\w*|vagina\w*|penis(es)?|semen|anus|rectum|testicles?)\b/i;
  const all = [];
  const walk = (o, where) => { if (Array.isArray(o)) o.forEach((x, i) => (typeof x === 'string' ? all.push([where, x]) : walk(x, where + '.' + i))); else if (o && typeof o === 'object') for (const k in o) walk(o[k], where + '.' + k); };
  walk(M.DRONE_LINES, 'lines');
  ok(all.length > 150, '6 plenty of lines: ' + all.length);
  const bad = all.filter(([, l]) => /[()]/.test(l) || CLIN.test(l) || /%[^nutkzcamfr]/.test(l));   // (%c a cue, %a the pupil's animal: trainers, Dec 8 step 2; %m milk: step 3; %f its kind, %r its rank: batch 3)
  ok(!bad.length, '6 no round brackets, no clinical words, only the farm\'s own %-names' + (bad.length ? ': ' + bad.slice(0, 3).map((b) => b[0] + ' ' + b[1]).join(' | ') : ''));
  ok(M.DRONE_KINDS.every((k) => M.DRONE_LINES[k] && M.DRONE_LINES[k].on && M.DRONE_LINES[k].on.length >= 3 && [0, 1, 2, 3].every((d) => M.droneLine(k, 'idle', d, { n: 'Moo', u: 'Unit 04' }))), '6 every kind takes them over in its own words, and idles at every depth');
  for (const key of ['trough.go', 'trough.fill', 'trough.done', 'escort.go', 'escort.take', 'escort.drop', 'patrol.go', 'patrol.report', 'post', 'off']) {
    const l = M.droneLine('labour', key, 1, { n: 'Moo', u: 'Unit 04', t: 'Daisy', k: '2', z: 'the pasture' });
    ok(l && !/%[a-z]/.test(l), '6 ' + key + ': ' + l);
  }
  ok(M.droneLine('pony', 'trough.go', 0, { u: 'Unit 09' }).includes('Unit 09'), '6 a job line any kind can say, from the chore drones\' book');
  const seen = new Set(), recent = new Set(); for (let i = 0; i < 4; i++) seen.add(M.droneLine('labour', 'on', 0, {}, recent));
  ok(seen.size === 4, '6 no line twice in a row while there\'s a fresh one');

  // 7. the visor maker: old codes unchanged
  const old = { sessions: ['a'], spiral: 'hearts' };
  const before = M.tuningCode(M.normTuning(old)), withOff = M.tuningCode(M.normTuning(Object.assign({}, old, { drone: '' })));
  ok(before === withOff, '7 a visor code made before drones came in reads the same (' + before + ')');
  ok(M.tuningCode(M.normTuning(Object.assign({}, old, { drone: 'pony' }))) !== before && M.normTuning({ drone: 'pony' }).drone === 'pony' && !M.normTuning({ drone: 'wizard' }).drone, '7 a drone visor gets its own code; a kind nobody knows is dropped');

  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
