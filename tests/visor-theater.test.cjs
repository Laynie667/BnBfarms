// THE VISOR'S THEATER (Dec 2). Laynie: "can the visor support a mp4s audio? if it can also support longer videos, we could
// add a theater mode that takes afvantage of the visors herd mechanic", then "a crafter would build a visor, and select a
// theater mode, and set the link to the mp4. The theater mode should play the videos audio"; a showing isn't a session
// ("its not technically hypnosis"); and the trance over it, "up to the crafter". Then: "that sounds perfect".
const path = require('path'), os = require('os'), fs = require('fs'), { pathToFileURL } = require('url');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// (the maker's make is async now: an error in it would otherwise pass unseen)
process.on('unhandledRejection', (e) => { fails++; out('an error nobody caught -> false', e && e.stack ? e.stack.split('\n').slice(0, 4).join(' / ') : String(e)); });
(async () => {
  // ── the tuning ──
  const V = await import(pathToFileURL(path.join(__dirname, '../shared/visor.js')).href);
  const T0 = { sessions: ['For Visors'], need: 2, words: ['good cow'] };
  ok(V.tuningCode(Object.assign({}, T0, { theater: false, films: [], theaterFx: false })) === V.tuningCode(T0), 'a visor made before the theater keeps its very code');
  const F1 = 'https://x.example/films/one.mp4', F2 = 'https://x.example/two.webm?dl=1';
  const th = V.normTuning(Object.assign({}, T0, { theater: true, films: [F1, 'https://x.example/pic.gif', 'https://x.example/page.html', F2] }));
  ok(th.theater === true && th.films.join() === F1 + ',' + F2 && !('theaterFx' in th), 'a theater visor: only links straight to a film (an .mp4 or .webm), no pictures, no pages');
  ok(th.need === 0, '...and with no trance over it, no sessions to count: it comes off any time (a showing isn\'t hypnosis)');
  const fx = V.normTuning(Object.assign({}, T0, { theater: true, theaterFx: true, films: [F1] }));
  ok(fx.theaterFx === true && fx.need === 2, 'the crafter keeps the trance goin\' over the film: its sessions count as ever');
  const none = V.normTuning(Object.assign({}, T0, { theater: true, films: ['https://x.example/a.gif'] }));
  ok(!('theater' in none) && none.need === 2, 'a theater with no film in it: an ordinary visor');

  // ── a game page ──
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/webp;base64,AAAA';
  W.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); };
  // (jsdom plays no video: play, pause and where it's at, stood in for; in the film's own frame too, a window of its own)
  let blockSound = false;
  const playable = (win) => {
    if (win.__playable) return; win.__playable = true;
    win.HTMLMediaElement.prototype.play = function () { if (blockSound && !this.muted) return Promise.reject(new Error('NotAllowedError')); this._paused = false; return Promise.resolve(); };
    win.HTMLMediaElement.prototype.pause = function () { this._paused = true; };
    win.HTMLMediaElement.prototype.load = function () {};
    Object.defineProperty(win.HTMLMediaElement.prototype, 'currentTime', { get() { return this._t || 0; }, set(v) { this._t = v; }, configurable: true });
    Object.defineProperty(win.HTMLMediaElement.prototype, 'paused', { get() { return this._paused !== false; }, configurable: true });
  };
  playable(W);
  const cd = Object.getOwnPropertyDescriptor(W.HTMLIFrameElement.prototype, 'contentDocument');
  Object.defineProperty(W.HTMLIFrameElement.prototype, 'contentDocument', { configurable: true, get() { const d = cd.get.call(this); if (d && d.defaultView) playable(d.defaultView); return d; } });
  const sent = [], chats = [], toBot = [], cmds = [];
  W.Player = { MemberNumber: 500, Name: 'Moo', Appearance: [], ActivePose: [], ArousalSettings: { Progress: 10 }, AudioSettings: { Volume: 0.6 }, IsPlayer: () => true, Canvas: { width: 500, height: 1000 } };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: 221397, Name: 'Laynie' }, { MemberNumber: 300, Name: 'Bess' }, { MemberNumber: 700, Name: 'Keeper' }];
  W.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  W.ServerPlayerIsInChatRoom = () => true; W.CurrentScreen = 'ChatRoom'; W.ChatRoomData = { Name: 'B&B Farm' };
  W.CommandCombine = (list) => cmds.push(...list); W.ChatRoomRegisterMessageHandler = () => {};
  const LIB = "=== induction: In\npace: 1s\n\nHear my voice, {name}.\n\n=== wake: Up\npace: 1s\n\nUp you come.\n\n=== session: For Visors\nvisor: yes\nlevel: deep\ninduction: any\nwake: any\n";
  W.fetch = async (u) => (/library\.txt$/.test(u) ? { ok: true, text: async () => LIB } : /sets\.json$/.test(u) ? { ok: true, json: async () => ({}) } : { ok: false });
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-vth-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-vth-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../extension/src/', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('trance.js') + ';\nexport * as Vis from ' + src('visor.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.95.0"' } });
  const Tr = require(tmp), Vis = Tr.Vis;
  const prefs = {};
  const c = { toBot: (t, m) => toBot.push([t, JSON.parse(JSON.stringify(m))]), toChat: (t) => chats.push(t), prefs: () => prefs, botHere: () => true, mod: { hookFunction: () => {} } };
  Tr.initTrance(Object.assign({}, c, { arouse: () => {}, lead: () => {} }));
  Vis.initVisor(c);
  await Vis.publicList(true);
  // (the film plays in a frame of its own that never says which site it's on: Bunny Stream refuses its films to other sites)
  const el = () => W.document.getElementById('fhc-visor'), frame = () => el() && el().querySelector('iframe.film'), film = () => Vis.visorState.filmV;
  const ended = () => film().dispatchEvent(new (film().ownerDocument.defaultView.Event)('ended'));
  const wear = (t) => { const code = V.tuningCode(t); W.Player.Appearance = [{ Asset: { Name: 'HypnoticVisor', Group: { Name: 'ItemHead' } }, Craft: { Name: 'Movie Visor', Description: V.descLine(code, t), MemberNumber: 221397 } }];
    Vis.check(); Vis.onVisorMsg({ type: 'visorTune', from: 221397, code, t }); return code; };
  const takeOff = () => { W.Player.Appearance = []; Vis.check(); };
  const room = (type) => sent.filter(([e, d]) => e === 'ChatRoomChat' && d.Type === 'Hidden' && d.Dictionary && d.Dictionary.type === type).map(([, d]) => Object.assign({ to: d.Target }, d.Dictionary));

  // ── a theater visor, just the film ──
  const T = { sessions: ['For Visors'], need: 0, words: [], theater: true, films: [F1, F2] };
  const code = wear(T);
  await wait(300);
  ok(film() && film().getAttribute('src') === F1 && !film().muted && Math.abs(film().volume - 0.6) < 0.01 && !film().loop, 'on: the first film plays, with its sound, at the game\'s own volume');
  const fdoc = frame() && frame().contentDocument, ref = fdoc && fdoc.querySelector('meta[name=referrer]');
  ok(ref && ref.getAttribute('content') === 'no-referrer' && film().ownerDocument === fdoc, '...in a frame of its own that never says which site it\'s playin\' on (Bunny Stream turns its films away from other sites)');
  ok(!el().querySelector('canvas.spin') && !el().querySelector('img.pic') && !el().querySelector('canvas.body') && el().querySelector('button.icon') && el().querySelector('button.snd'), '...nothin\' else: no spiral, no pictures, no body; the 👁 to take it off, and the sound button');
  await wait(5800);
  ok(!Tr.tranceState.session, '...and no session ever starts (a showing isn\'t hypnosis)');
  // the sound button
  el().querySelector('button.snd').click();
  ok(film().muted && W.localStorage.getItem('fhc-visor-mute@500') === '1' && el().querySelector('button.snd').textContent === '🔇', 'the 🔇: muted, and remembered');
  el().querySelector('button.snd').click();
  ok(!film().muted && el().querySelector('button.snd').textContent === '🔊', '...and back on');
  // one ends: the next
  ended();
  ok(film().getAttribute('src') === F2, 'a film ends: the next one');
  ended();
  ok(film().getAttribute('src') === F1 && film().currentTime === 0, '...and round again from the first');
  // the herd: somebody else in the room wearin' this very visor leads (the lower number), and keeps everybody in step
  Vis.onVisorMsg({ type: 'visorState', from: 300, on: 1, code, crafter: 221397, d: 10 });
  Vis.onVisorMsg({ type: 'visorFilm', from: 300, code, i: 1, t: 42 });
  ok(film().getAttribute('src') === F2 && Math.abs(film().currentTime - 42.3) < 0.01, 'the herd\'s leader is on the second film, 42 seconds in: so are they');
  film().currentTime = 43.2; Vis.onVisorMsg({ type: 'visorFilm', from: 300, code, i: 1, t: 43 });
  ok(Math.abs(film().currentTime - 43.2) < 0.01, '...a moment off: left be');
  Vis.onVisorMsg({ type: 'visorFilm', from: 300, code, i: 1, t: 60 });
  ok(Math.abs(film().currentTime - 60.3) < 0.01, '...drifted off: pulled back in step');
  Vis.onVisorMsg({ type: 'visorFilm', from: 700, code, i: 0, t: 5 });
  ok(film().getAttribute('src') === F2, '...only the leader\'s word counts');
  // they lead (the only one): they tell the room
  delete Vis.visorState.rv[300]; Vis.onVisorMsg({ type: 'visorState', from: 700, on: 1, code, crafter: 221397, d: 10 });
  sent.length = 0; await wait(4300);
  const told = room('visorFilm').pop();
  ok(told && told.code === code && told.i === 1 && typeof told.t === 'number', 'leadin\' the herd: where the film is goes to the room every few seconds');
  takeOff();
  ok(!el(), 'taken off: gone, film and all');
  // a browser that won't start the sound by itself
  blockSound = true; W.localStorage.removeItem('fhc-visor-mute@500');
  wear(T); await wait(300);
  ok(film() && film().muted && /click for sound/.test(el().querySelector('button.snd').title), 'a browser that won\'t start the sound: the film plays silent, and the button says click for sound');
  blockSound = false; el().querySelector('button.snd').click();
  ok(!film().muted, '...one click and it\'s on');
  takeOff();

  // ── with the trance over it ──
  wear({ sessions: ['For Visors'], need: 1, words: ['good cow'], theater: true, theaterFx: true, films: [F1] });
  await wait(300);
  ok(film() && el().querySelector('canvas.spin') && !el().querySelector('img.pic'), 'the crafter kept the trance: the film under the spiral, no pictures over it');
  for (let i = 0; i < 30 && !Tr.tranceState.session; i++) await wait(250);
  ok(!!Tr.tranceState.session, '...and its sessions run over the film');
  takeOff();

  // ── the visor maker ──
  const cards = Vis.visorMakerCards({ setUi: () => {} }); W.document.body.appendChild(cards[0]);
  const th1 = [...cards[0].querySelectorAll('label')].find((l) => /Theater/.test(l.textContent));
  ok(!!th1, 'the Visor maker has the theater');
  th1.querySelector('input').click();
  // a Bunny Stream player page (Laynie's, Dec 2): the film's own file is inside it, the best one it has
  const BUNNY = 'https://iframe.mediadelivery.net/play/149154/73912f20-9907-46e2-a844-a9c097092128', asked = [];
  const fetch0 = W.fetch;
  W.fetch = async (u, o) => { if (/mediadelivery/.test(u)) { asked.push(o || {}); return { ok: true, text: async () => '<video src="//vz-e097dd9c-65d.b-cdn.net/73912f20-9907-46e2-a844-a9c097092128/play_480p.mp4"></video><a href="//vz-e097dd9c-65d.b-cdn.net/73912f20-9907-46e2-a844-a9c097092128/play_720p.mp4">' }; } return fetch0(u, o); };
  const box = cards[0].querySelector('textarea[placeholder*="film\'s own link"]'); box.value = F1 + '\n' + 'https://x.example/x.gif\n' + BUNNY; box.dispatchEvent(new W.Event('change'));
  toBot.length = 0; [...cards[0].querySelectorAll('button')].find((b) => /Make the visor/.test(b.textContent)).click();
  for (let i = 0; i < 20 && !toBot.some((x) => x[0] === 'visorKeep'); i++) await wait(50);
  const made = toBot.filter((x) => x[0] === 'visorKeep').map((x) => x[1]).pop();
  const BF = 'https://vz-e097dd9c-65d.b-cdn.net/73912f20-9907-46e2-a844-a9c097092128/play_720p.mp4';
  ok(made && made.t.theater === true && made.t.films.join() === F1 + ',' + BF && made.t.need === 0 && V.codeOk(made.code, made.t), 'Make the visor: a theater, its films (the Bunny Stream page made into its 720p film; the picture left out), the line to paste (' + (made && made.code) + ')');
  ok(asked.length === 1 && asked[0].referrerPolicy === 'no-referrer', '...the Bunny page asked for without sayin\' where from');
  ok(/Bunny Stream page, made into its film \(720p\)/.test(cards[0].textContent) && /a picture, not a film/.test(cards[0].textContent), '...and the maker says what it did with each link');
  W.fetch = fetch0;

  out(fails ? 'FAIL ' + fails : 'ALL OK'); try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
