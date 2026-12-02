// SUBMISSIONS, the Companion's side (Dec 1, extension/src/submit.js, views/submit.js, the Dashboard's 📬 Submissions).
// Laynie: "a way for my users to submit outfit designs, crafts and the like to the bot for review, or to improve the traps
// and wild traps", and "should go by me first".
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  const G = (name, item) => ({ Name: name, Category: item ? 'Item' : 'Appearance', Clothing: !item && !/^Body/.test(name), Family: 'Female3DCG' });   // (the body's never clothes)
  const A = (name, group, item, desc, arch) => ({ Name: name, Description: desc || name, Group: G(group, item), Archetype: arch });
  const armbinder = A('LeatherArmbinder', 'ItemArms', true, 'Leather Armbinder', 'typed');
  W.Player = { MemberNumber: 500, Name: 'Moo', AssetFamily: 'Female3DCG', Appearance: [
    { Asset: A('MuzzleGag', 'ItemMouth', true, 'Muzzle Gag'), Color: '#222222', Craft: { Name: 'Moo Muzzle', Description: 'A soft muzzle (sneaky).' }, Property: {} },
    { Asset: armbinder, Color: ['#111111', 'Default'], Property: { TypeRecord: { typed: 1 } } },
    { Asset: A('LeatherCollar', 'ItemNeck', true), Craft: { Name: 'Stall Collar', Description: 'BnB Farm gear. Thick leather.' }, Property: {} },
    { Asset: A('Shirt1', 'Cloth', false), Property: {} },
    { Asset: A('BodyUpper', 'BodyUpper', false), Property: {} } ],
    Crafting: [null, { Name: 'Hana\'s Bridle', Description: 'Polished leather.', Item: 'HarnessPonyBits', Color: '#7a4a2a,#000000' }, { Name: 'Silk Dress', Item: 'ChineseDress1' }, { Name: 'Farm Thing', Description: 'BnB Farm gear. no', Item: 'HarnessPonyBits' }] };
  W.Asset = [A('HarnessPonyBits', 'ItemMouth', true, 'Pony Bits'), A('ChineseDress1', 'Cloth', false), armbinder];
  W.ExtendedItemGetData = (a) => (a && a.Name === 'LeatherArmbinder' ? { archetype: 'typed', options: [{ Name: 'None' }, { Name: 'WrapStrap' }] } : null);
  W.AssetGroupGet = (fam, name) => { const it = W.Player.Appearance.find((x) => x.Asset.Group.Name === name); return it ? it.Asset.Group : null; };
  W.ServerBundledItemFromAppearanceItem = (it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Color: it.Color, Craft: it.Craft, Property: it.Property || {} });
  W.LZString = { compressToBase64: (s) => 'LZ:' + s.length };
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-subs-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-subs-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../extension/src/', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('submit.js') + ';\nexport { submitPage } from ' + src('views/submit.js') + ';\nexport { DASHBOARD_TABS } from ' + src('views/dashboard.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.94.0"' } });
  const S = require(tmp);

  // ── what's worn, as a wild trap kit ──
  const kit = S.outfitKit();
  ok(kit.length === 2 && kit[0].slot === 'gag' && kit[0].label === 'Moo Muzzle' && kit[0].color === '#222222' && kit[1].slot === 'arms' && kit[1].opt === 'WrapStrap' && kit[1].label === 'Leather Armbinder',
    'the restraints worn, each as a piece of a wild trap kit: its slot, its crafted name (or the game\'s), its colour, how it\'s set');
  ok(!kit.some((p) => p.label === 'Stall Collar') && !kit.some((p) => /Shirt/.test(p.items[0])), '...never the farm\'s own gear, never clothes');
  const crafts = S.myCrafts();
  ok(crafts.length === 1 && crafts[0].name === 'Hana\'s Bridle' && crafts[0].slot === 'gag' && crafts[0].color === '#7a4a2a' && crafts[0].i === 1, 'their crafts the farm could put on somebody (not a dress, not the farm\'s own)');
  // ── the message ──
  const mo = S.submission('outfit', { title: 'Milkmaid\'s Undoing', credit: true, want: 'wild:barn', note: 'for the barn' });
  ok(mo.kind === 'outfit' && mo.credit && /^LZ:\d+$/.test(mo.x.data) && mo.x.items === 4 && mo.x.kit.length === 2 && mo.x.want === 'wild:barn', 'an outfit: what they wear (clothes and restraints, no body), and the kit');
  ok(S.submission('craft', { craft: 1 }).x.item === 'HarnessPonyBits' && S.submission('craft', {}).why, 'a craft: the one they picked (and nothin\' without a pick)');
  ok(S.submission('trap', { title: 'Swing', catches: 'A rope.', lines: 'short\n%n swings up into the rafters.' }).x.lines.length === 1 && S.submission('trap', { catches: 'x' }).why, 'a trap idea: needs a name and what it does');
  ok(S.submission('lines', { pool: 'milking', lines: '%n moans (loud).\n\nok' }).x.lines[0] === '%n moans loud.' && S.submission('lines', { lines: '' }).why, 'lines: one to a line, no round brackets');

  // ── the page ──
  const sentMsgs = [], hints = [], said = []; const ui = {};
  const ctx = { ui, s: { subsMine: [{ id: 3, kind: 'trap', title: 'The Hayloft Swing', status: 'yes', use: 'to be built', reply: 'Love it' }], fbMine: [{ id: 41, kind: 'bug', text: 'The stall never let me go.', status: 'done', note: 'Fixed!' }] },
    setUi: (o) => Object.assign(ui, o), hint: (t) => hints.push(t), api: { submit: (m) => { sentMsgs.push(m); return true; } }, send: (c) => said.push(c) };
  const render = () => { W.document.body.innerHTML = ''; for (const c of S.submitPage(ctx).filter(Boolean)) W.document.body.appendChild(c); return W.document.body; };
  // (Dec 2, Laynie: "a feedback tab in the companions extension menu with the fields, and breif explanation of what
  // suggestions, and ideas, crafts, and that can be submittied")
  let b = render();
  ok(/Feedback and submissions/.test(b.textContent) && /suggestion box/.test(b.textContent) && /nothin's used till a proprietor says yes/.test(b.textContent) &&
    ['An idea', 'A bug', 'Feedback', 'An outfit', 'A craft', 'A trap idea', 'Lines'].every((l) => [...b.querySelectorAll('button')].some((x) => x.textContent.includes(l))), '📬 Feedback and submissions: what goes where, and every kind to pick');
  ok(/Somethin' you'd like the farm to have or do/.test(b.textContent), '...it opens on an idea, with a line on what that\'s for');
  ok(/The Hayloft Swing/.test(b.textContent) && /accepted/.test(b.textContent) && /Love it/.test(b.textContent) && /The stall never let me go/.test(b.textContent) && /Fixed!/.test(b.textContent), '...and everything they\'ve sent, and what became of it');
  ui.sbText = 'A hayride\non Sundays'; [...b.querySelectorAll('button')].find((x) => /Send it/.test(x.textContent)).click();
  ok(said.pop() === 'suggest A hayride on Sundays' && !ui.sbText, 'an idea: into the suggestion box (as ?suggest would)');
  ui.sbKind = 'bug'; b = render(); ui.sbText = 'no'; [...b.querySelectorAll('button')].find((x) => /Send it/.test(x.textContent)).click();
  ok(!said.length && /tell the farm a bit more/.test(hints.pop() || ''), 'a bug with nothin\' to it: not sent, said why');
  ui.sbKind = 'outfit'; b = render();
  ok(/Moo Muzzle, Leather Armbinder/.test(b.textContent) && /Dress yourself in it/.test(b.textContent), 'an outfit shows the kit it\'d make');
  ui.sbTitle = 'Milkmaid\'s Undoing'; ui.sbWant = 'wild:pasture'; ui.sbCredit = true;
  [...b.querySelectorAll('button')].find((x) => /Send it/.test(x.textContent)).click();
  ok(sentMsgs.length === 1 && sentMsgs[0].kind === 'outfit' && sentMsgs[0].x.want === 'wild:pasture' && sentMsgs[0].credit && !ui.sbTitle, 'Send it: off to the farm girl, and the form clears');
  ui.sbKind = 'lines'; b = render();
  [...b.querySelectorAll('button')].find((x) => /Send it/.test(x.textContent)).click();
  ok(sentMsgs.length === 1 && /Not sent: write at least one line/.test(hints.pop() || ''), 'nothin\' to send: said why, nothin\' sent');
  ui.sbKind = 'craft'; ui.sbCraft = '1'; b = render();
  ok(/Hana's Bridle \(HarnessPonyBits\)/.test(b.textContent), 'a craft: picked from theirs');

  // ── the Dashboard ──
  const tab = S.DASHBOARD_TABS.find((t) => t.id === 'submissions'), cmds = [];
  const dctx = { ui: {}, s: { subs: [
    { id: 7, t: Date.now(), name: 'Moo', mn: 500, kind: 'outfit', title: 'Milkmaid\'s Undoing', credit: true, note: 'for the barn', status: 'open', reply: '', use: '', sum: '6 pieces · as a wild kit: Moo Muzzle', want: 'wild:barn', kit: 2 },
    { id: 8, t: Date.now(), name: 'Hana', mn: 600, kind: 'lines', title: '2 lines', credit: false, note: '', status: 'open', reply: '', use: '', sum: 'for the milkin\' stalls: …', want: 'milking', kit: 0 },
    { id: 9, t: Date.now(), name: 'Hana', mn: 600, kind: 'craft', title: 'Bridle', credit: false, note: '', status: 'yes', reply: '', use: 'wild trap gear (gag)', sum: '…', want: '', kit: 0 }], subPools: ['trap:any', 'milking', 'trap:tentacle'] },
    setUi: (o) => Object.assign(dctx.ui, o), send: (c) => cmds.push(c), hint: () => {}, api: { subWear: (id) => { cmds.push('wear ' + id); return true; } } };
  const draw = () => { W.document.body.innerHTML = ''; for (const c of tab.render(dctx).flat().filter(Boolean)) W.document.body.appendChild(c); return W.document.body; };
  b = draw();
  ok(tab.badge(dctx) === 2 && /Milkmaid's Undoing/.test(b.textContent) && /They'd like their name on it/.test(b.textContent) && !/Bridle/.test(b.textContent), 'the Dashboard\'s 📬 Submissions: what\'s waitin\' (2), with their note and whether they want credit');
  const card7 = [...b.querySelectorAll('.fhc-card')].find((c) => /Milkmaid/.test(c.textContent)) || b;
  [...b.querySelectorAll('button')].find((x) => /Try it on/.test(x.textContent)).click();
  [...b.querySelectorAll('button')].find((x) => /^Accept$/.test(x.textContent)).click();
  ok(cmds.includes('wear 7') && cmds.includes('submit yes 7 wild:barn'), 'Try it on, then Accept: into the barn\'s wild traps, as they asked: ' + cmds.join(' · '));
  dctx.ui.sbFilter = 'yes'; b = draw();
  [...b.querySelectorAll('button')].find((x) => /Take it out of use/.test(x.textContent)).click();
  ok(cmds.includes('submit off 9'), 'in use: taken back out with one button');
  void card7;
  out(fails ? 'FAIL ' + fails : 'ALL OK'); try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
