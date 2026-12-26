// OTHER ADD-ONS' WINDOWS STAY ON TOP (Dec 25, Laynie: with Freya's Better Maps' floating chat, "with the visors videos,
// the floating chat gets hidden behind the video"). The farm's screens over the room sit just above the game's room; any
// other add-on's window floatin' over one is lifted above it while it's up, and put back after. Never lifted: the farm's
// own, the game's canvas and room layer, see-through layers, anythin' as big as the room, a mere button.
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  const esbuild = require('esbuild'), tmp = path.join(os.tmpdir(), 'fh-lift-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../extension/src/lift.js')], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent' });
  const L = require(tmp);
  // (jsdom lays nothin' out: where each thing is, stood in for)
  const box = (id, style, r, parent) => { const e = W.document.createElement('div'); e.id = id; e.setAttribute('style', style); e.getBoundingClientRect = () => ({ left: r[0], top: r[1], right: r[0] + r[2], bottom: r[1] + r[3], width: r[2], height: r[3] }); (parent || W.document.body).appendChild(e); return e; };
  const canvas = W.document.createElement('canvas'); canvas.id = 'MainCanvas'; canvas.getBoundingClientRect = () => ({ left: 0, top: 0, right: 2000, bottom: 1000, width: 2000, height: 1000 }); W.document.body.appendChild(canvas);
  const wrap = box('chat-room-wrapper', 'position:fixed', [0, 0, 2000, 1000]);
  const chat = box('chat-room-div', 'position:static', [1000, 0, 1000, 1000], wrap);
  const floatChat = box('bm-float-chat', 'position:fixed;background:#222', [100, 500, 400, 300]);
  const highMenu = box('some-menu', 'position:fixed;z-index:500', [600, 100, 200, 200]);
  const layer = box('full-layer', 'position:fixed;z-index:5', [0, 0, 1000, 1000]);
  const glass = box('glass', 'position:fixed;pointer-events:none', [50, 50, 300, 300]);
  const btn = box('tiny-btn', 'position:fixed', [10, 10, 20, 20]);
  const mine = box('fhc-panel', 'position:fixed', [700, 600, 250, 300]);
  const offside = box('elsewhere', 'position:fixed', [1200, 100, 300, 300]);
  const visor = box('fhc-visor', 'position:fixed;z-index:' + L.ROOM_Z, [0, 0, 1000, 1000]);
  ok(L.ROOM_Z > 10 && L.ROOM_Z < 80, 'the farm\'s screens sit above the game\'s room (10) and under its reconnect screen (80) and toasts (100): ' + L.ROOM_Z);
  const cov = L.coveredBy(visor).map((e) => e.id);
  ok(cov.join() === 'bm-float-chat', 'over the visor: only another add-on\'s floatin\' window counts as covered (' + cov.join() + ')');
  L.keepAbove(visor);
  ok(floatChat.style.zIndex === String(L.ROOM_Z + 1), '...and it\'s lifted above the visor (Better Maps\' floatin\' chat)');
  ok(highMenu.style.zIndex === '500' && layer.style.zIndex === '5' && !glass.style.zIndex && !btn.style.zIndex && !mine.style.zIndex && !offside.style.zIndex && !chat.style.zIndex && !wrap.style.zIndex,
    '...nothin\' else touched: a window already above, a room-sized layer, a see-through one, a button, the farm\'s own panel, one off to the side, the game\'s chat');
  chat.setAttribute('style', 'position:fixed'); chat.getBoundingClientRect = () => ({ left: 600, top: 650, right: 950, bottom: 950, width: 350, height: 300 });
  L.liftState.sweep();
  ok(chat.style.zIndex === String(L.ROOM_Z + 1), 'the game\'s own chat, made to float over the room by an add-on: lifted too');
  visor.remove(); L.liftState.sweep();
  ok(floatChat.style.zIndex === '' && chat.style.zIndex === '' && !L.liftState.lifted.size, 'the visor taken off: everythin\' back how it was');

  out(fails ? 'FAIL ' + fails : 'ALL OK'); try { fs.unlinkSync(tmp); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
