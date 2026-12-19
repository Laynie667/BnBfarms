// THE GAME'S R135 (Dec 17, 2026): the map sits centred in its own pane, and that pane drags 500 to 1500 wide. Before,
// the grid started from the left whatever the width. The Companion's staff tags over the herd (M, H, B, X, T) worked out
// where a cow stands the old way, so on a widened map they landed off her. Now they follow the game:
//   • R134: the old place, as it always was
//   • R135 at the usual width: the very same place (centred is the old place when the pane is 1000 wide)
//   • R135 dragged wide: a tile left of centre is where the game draws her
//   • past the pane's own edge (dragged narrow): no tag at all
const path = require('path'), os = require('os'), fs = require('fs');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const drawn = [];
  const W = {
    __FARMHAND_TEST__: true,
    Player: { MemberNumber: 221397, MapData: { Pos: { X: 10, Y: 10 } } },
    ChatRoomCharacter: [],
    ChatRoomMapViewPerceptionRange: 6,
    ChatRoomMapViewIsActive: () => true,
    ChatRoomMapViewCharacterIsVisible: () => true,
    DrawText: (t, x, y) => drawn.push([t, x, y]),
    addEventListener() {}, removeEventListener() {},
    document: { addEventListener() {}, visibilityState: 'visible', hidden: false },
  };
  global.window = W; global.document = W.document;
  const cow = { MemberNumber: 500, Name: 'Moo', MapData: { Pos: { X: 12, Y: 10 } } };
  W.ChatRoomCharacter = [W.Player, cow];

  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-mapmk-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-mapmk-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('extension/src/cues.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.0.0"' } });
  const realEvery = global.setInterval; global.setInterval = () => 0;   // (the cue timers: not wanted here)
  const Cu = require(tmp);
  const panel = { prefs: {}, s: { staff: true, herd: [{ mn: 500, milk: 90, heat: true }] } };
  Cu.initCues({ toBot: () => {}, panel, local: () => {} });
  global.setInterval = realEvery;

  const R = 6, tile = 1000 / (R * 2 + 1);
  const firstX = (ver, width, X) => { W.GameVersion = ver; W.ChatRoomMapViewSplitPosition = width; cow.MapData.Pos.X = X; drawn.length = 0; Cu.drawMarkers(); const m = drawn.find((d) => d[0] === 'M'); return m ? m[1] : null; };
  const near = (a, b) => a != null && Math.abs(a - b) < 0.01;

  // two tiles right of you
  const old = (2 + R) * tile + tile * 0.2;
  ok(near(firstX('R134', 1000, 12), old), 'R134: the tag sits where it always did');
  ok(near(firstX('R135', 1000, 12), old), 'R135 at the usual width: the very same place');
  ok(near(firstX('R135', 1500, 12), 2 * tile + (1500 - tile) / 2 + tile * 0.2), 'R135 dragged wide: two tiles right of the centred tile, where the game draws her');
  ok(!near(firstX('R135', 1500, 12), old), '...and not the old place, off to the left of her');
  ok(near(firstX('R135Alpha1', 1500, 12), 2 * tile + (1500 - tile) / 2 + tile * 0.2), 'an R135 alpha counts as R135');
  // nine tiles right: on a wide pane she's still on the map and tagged; dragged narrow she's past its edge
  ok(firstX('R135', 1500, 19) !== null, 'nine tiles right on a wide pane: still on the map, still tagged');
  ok(firstX('R135', 500, 14) === null, 'dragged narrow: a cow past the pane\'s edge gets no tag');
  ok(Cu.mapWidth() === 500 && Cu.mapCentred() === true, 'the pane width and the game\'s centring are read off the game');
  W.ChatRoomMapViewSplitPosition = undefined; W.GameVersion = 'R134';
  ok(Cu.mapWidth() === 1000 && Cu.mapCentred() === false, 'no width from the game: 1000, the old way');

  try { fs.unlinkSync(entry); fs.unlinkSync(tmp); } catch (e) { /* fine */ }
  out(fails ? fails + ' FAILED' : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
