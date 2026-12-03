// YOUR OWN LOOKS and SCE's clothes, your side (Dec 3; Laynie: a player "had to load into the outfit from their wardrobe, then
// had to use the dressme button to get the full outfit they want, with no way to save it", and on the Slime Clothing
// Extension: "any chance of compatibility for this? studio wise, and to save users outfits if they want to?"):
//   • a look keeps the lot, clothes and gear together, on your account (ExtensionSettings), up to three, named
//   • save over one, rename, delete; one ticked for Dress me
//   • wearin' one: unlocked, nothin' locked moves, the farm's change-back copy is left as it was
//   • a piece your game doesn't have (SCE not loaded): your own clothes stay in that spot, and you're told it's SCE's
//   • a proprietor can leave SCE's pieces out of a farm outfit; a top-up skips what your game can't put on
//   • a top-only strip takes SCE's second top too
const path = require('path'), os = require('os');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const esbuild = require('esbuild'), tmp = path.join(os.tmpdir(), 'fh-looks-' + process.pid + '.cjs'), entry = path.join(os.tmpdir(), 'fh-looks-entry-' + process.pid + '.js');
  const src = (f) => JSON.stringify(path.join(__dirname, '../extension/src/' + f).replace(/\\/g, '/'));
  require('fs').writeFileSync(entry, 'export * from ' + src('looks.js') + ';\nexport * from ' + src('outfits.js') + ';\nexport { stripMe } from ' + src('marks.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent' });
  const ls = {}, synced = [];
  let sceOn = true;
  const G = {};
  for (const g of ['Cloth', 'ClothLower', 'Shoes', 'Bra']) G[g] = { Name: g, Clothing: true, Category: 'Appearance' };
  for (const g of ['Cloth_SCE', 'ClothLower_SCE']) G[g] = { Name: g, Clothing: true, Category: 'Appearance', sce: true };
  for (const g of ['ItemNeck', 'ItemArms']) G[g] = { Name: g, Clothing: false, Category: 'Item' };
  G.HairFront = { Name: 'HairFront', Clothing: false, Category: 'Appearance' };
  const grp = (n) => (G[n] && (!G[n].sce || sceOn) ? G[n] : null);
  const asset = (g, n) => (grp(g) && (sceOn || !/^Slime/.test(n)) && !/^Echo/.test(n) ? { Name: n, Group: G[g], AllowLock: g === 'ItemNeck' || g === 'ItemArms' } : null);
  const item = (g, n, p) => ({ Asset: { Name: n, Group: G[g], AllowLock: g === 'ItemNeck' }, Property: p || {} });
  global.window = {
    localStorage: { getItem(k) { return k in ls ? ls[k] : null; }, setItem(k, v) { ls[k] = String(v); }, removeItem(k) { delete ls[k]; } },
    LZString: { compressToBase64: (t) => Buffer.from(t).toString('base64'), decompressFromBase64: (t) => Buffer.from(String(t), 'base64').toString() },
    AssetGroupGet: (f, n) => grp(n), AssetGet: (f, g, n) => asset(g, n),
    ServerBundledItemFromAppearanceItem: (it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Property: JSON.parse(JSON.stringify(it.Property || {})) }),
    ServerAppearanceBundle: (a) => a.map((it) => ({ Group: it.Asset.Group.Name, Name: it.Asset.Name, Property: JSON.parse(JSON.stringify(it.Property || {})) })),
    // (the game drops what it doesn't know, as it does)
    ServerAppearanceLoadFromBundle: (C, f, b) => { C.Appearance = b.filter((x) => asset(x.Group, x.Name)).map((x) => item(x.Group, x.Name, x.Property)); },
    ServerPlayerExtensionSettingsSync: (k) => synced.push(k),
    ChatRoomCharacterUpdate: () => {}, CurrentScreen: 'ChatRoom',
  };
  const M = require(tmp);
  const me = (list, ext) => { window.Player = { MemberNumber: 500, AssetFamily: 'Female3DCG', Appearance: list, ExtensionSettings: ext === null ? undefined : (ext || window.Player && window.Player.ExtensionSettings || {}) }; };
  const has = (g) => window.Player.Appearance.find((it) => it.Asset.Group.Name === g);
  // 1. saved on the account, named, up to three
  me([item('Cloth', 'TShirt1'), item('ItemNeck', 'LeatherCollar'), item('ItemArms', 'HempRope'), item('Cloth_SCE', 'SlimeBlazer'), item('HairFront', 'Hair1')], {});
  const s1 = M.lookSave('Sunday best');
  ok(s1.ok && s1.items === 4 && s1.name === 'Sunday best', '1 saved: clothes, gear and the SCE blazer in its second slot, never the hair');
  ok(synced.includes('FarmhandLooks') && typeof window.Player.ExtensionSettings.FarmhandLooks === 'string' && !Object.keys(ls).some((k) => /fhc-looks/.test(k)), '1 ...kept on their account, not in this browser');
  M.lookSave(''); M.lookSave('');
  ok(M.looksAll().looks.map((l) => l.name).join('|') === 'Sunday best|Look 2|Look 3', '1 ...unnamed ones get a name of their own');
  const s4 = M.lookSave('One too many');
  ok(!s4.ok && /3 looks/.test(s4.why), '1 ...a fourth: save over one or delete one first');
  ok(M.lookSave('Barn dance', 1).ok && M.looksAll().looks[1].name === 'Barn dance', '1 ...saved over the second, with its new name');
  ok(M.lookSave('', 2).ok && M.looksAll().looks[2].name === 'Look 3', '1 ...saved over with no name: it keeps its own');
  ok(M.lookRename(2, 'Chores').ok && M.looksAll().looks[2].name === 'Chores', '1 ...renamed');
  // 2. one ticked for Dress me; deletin' keeps the tick on the right one
  M.lookDress(1);
  ok(M.lookDressing() && M.lookDressing().name === 'Barn dance', '2 ticked for Dress me');
  M.lookDelete(0);
  ok(M.looksAll().looks.length === 2 && M.lookDressing() && M.lookDressing().name === 'Barn dance', '2 ...the one before it deleted: the tick stays on the same look');
  M.lookDress(0);
  ok(!M.lookDressing(), '2 ...ticked again: unticked');
  M.lookDelete(0); M.lookDelete(0); M.lookSave('Sunday best');
  // 3. wearin' it: their clothes swap, the gear goes on unlocked, locked gear stays, the change-back copy is untouched
  ls['fhc-outfit-backup@500'] = JSON.stringify({ at: 1, bundle: [{ Group: 'Cloth', Name: 'Hoodie' }], added: [] });
  me([item('Cloth', 'Hoodie'), item('ItemNeck', 'FarmCollar', { LockedBy: 'HighSecurityPadlock', Effect: ['Lock'] }), item('Shoes', 'Heels1'), item('HairFront', 'Hair1')]);
  const w = M.lookWear(0);
  ok(w.ok && has('Cloth').Asset.Name === 'TShirt1' && has('ItemArms').Asset.Name === 'HempRope' && has('Cloth_SCE').Asset.Name === 'SlimeBlazer', '3 worn: the shirt, the rope and the SCE blazer');
  ok(has('ItemNeck').Asset.Name === 'FarmCollar' && w.skipped === 1, '3 ...the farm collar locked on them stays');
  ok(!(has('ItemArms').Property || {}).LockedBy && w.locks === 0, '3 ...and nothin' + "'" + ' is padlocked: it' + "'" + 's theirs');
  ok(!has('Shoes') && !!has('HairFront'), '3 ...their other clothes come off; hair is never touched');
  ok(JSON.parse(ls['fhc-outfit-backup@500']).bundle[0].Name === 'Hoodie', "3 ...and the farm's change-back copy is just as it was");
  // 4. a game without SCE: its pieces can't go on, their own clothes stay in those spots, and they're told
  sceOn = false;
  window.LZString.compressToBase64 = (t) => Buffer.from(t).toString('base64');
  const dataSce = window.LZString.compressToBase64(JSON.stringify({ v: 1, items: [{ Group: 'Cloth', Name: 'SlimeKimono' }, { Group: 'ClothLower', Name: 'Jeans1' }, { Group: 'Cloth_SCE', Name: 'SlimeBlazer' }, { Group: 'Bra', Name: 'EchoBra' }] }));
  me([item('Cloth', 'Hoodie'), item('ClothLower', 'Skirt1'), item('Bra', 'Bra1')]);
  const w4 = M.wearOutfit(dataSce, []);
  ok(w4.ok && has('Cloth').Asset.Name === 'Hoodie' && has('ClothLower').Asset.Name === 'Jeans1' && has('Bra').Asset.Name === 'Bra1', "4 no SCE: the hoodie and bra stay in the kimono's and the unknown bra's spots; the jeans go on");
  ok(w4.need === 3 && w4.needSce === 2, '4 ...three pieces need an add-on, two of them SCE' + "'" + 's');
  const nd = M.outfitNeeds(dataSce);
  ok(nd.need === 3 && nd.needSce === 2, '4 ...and the offer can say so before they say yes');
  // 5. a top-up skips what this game can't put on
  me([item('Bra', 'Bra1')]);
  const t5 = M.topUpOutfit(dataSce, [260239], []);
  ok(t5.ok && t5.worn === 1 && has('ClothLower').Asset.Name === 'Jeans1' && !has('Cloth'), '5 a top-up: the jeans go on, the kimono it can' + "'" + 't is left be');
  // 6. a proprietor leaves SCE's pieces out of a farm outfit
  sceOn = true;
  window.SCE = { pieces: new Map([['Cloth/SlimeKimono', {}]]), slots: new Map([['Cloth_SCE', {}]]) };
  me([item('Cloth', 'SlimeKimono'), item('Cloth_SCE', 'TShirt1'), item('ClothLower', 'Jeans1'), item('ItemNeck', 'LeatherCollar')]);
  const c6 = M.captureOutfit({ skip: M.sceOwn }), it6 = JSON.parse(window.LZString.decompressFromBase64(c6.data)).items.map((i) => i.Name);
  ok(c6.left === 2 && c6.items === 2 && it6.join(',') === 'Jeans1,LeatherCollar', '6 "Keep SCE pieces" off: the kimono and the second slot are left out');
  ok(M.captureOutfit().items === 4, '6 ...on: all four');
  delete window.SCE;
  // 7. no account to keep it on: this browser, each account its own
  me([item('Cloth', 'TShirt1')], null);
  const s7 = M.lookSave('Away');
  ok(s7.ok && typeof ls['fhc-looks@500'] === 'string' && M.lookWhere() === 'browser', '7 no account settings: kept in this browser, under their own number');
  // 8. a top-only strip takes SCE's second top too, and leaves the bottoms
  me([item('Cloth', 'TShirt1'), item('Cloth_SCE', 'SlimeBlazer'), item('ClothLower', 'Jeans1'), item('ClothLower_SCE', 'SlimeHakama')]);
  delete ls['fhc-strip-backup@500'];
  const s8 = M.stripMe({ strip: true }, 'top');
  ok(s8.ok && !has('Cloth') && !has('Cloth_SCE') && has('ClothLower') && has('ClothLower_SCE'), '8 a top-only strip: both tops off, both bottoms stay');
  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
