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
  // (Dec 2, "add the ones you recommend, and then the fallbacks for tube sites embedded player")
  const PX = 'https://pixeldrain.com/api/file/AbCd1234', YT = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1';
  const more = V.normTuning(Object.assign({}, T0, { theater: true, films: [PX, YT, 'https://xhamster.com/embed/xhMyXQN', 'https://xhamster.com/xembed.php?video=xhMyXQN', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'https://www.pornhub.com/view_video.php?viewkey=ph123abc', 'https://evil.example/embed/x', 'javascript:alert(1)'] }));
  ok(more.films.join() === [PX, YT, 'https://xhamster.com/embed/xhMyXQN'].join(), 'a Pixeldrain file and the tube sites\' own players count as films; only their exact player addresses, nothin\' else');
  const EM = [
    ['https://www.pornhub.com/view_video.php?viewkey=6A03b1b411e54&t=30', 'https://www.pornhub.com/embed/6a03b1b411e54'],
    ['https://de.pornhub.com/embed/ph5f1c2d3e4a5b6', 'https://www.pornhub.com/embed/ph5f1c2d3e4a5b6'],
    ['https://xhamster.com/videos/some-long-title-here-xhMyXQN', 'https://xhamster.com/embed/xhMyXQN'],
    ['https://xhamster.desi/videos/old-one-8246787?x=1', 'https://xhamster.com/embed/8246787'],
    ['https://www.xvideos.com/video.ucephif14da/sfw-straight/0/a_title', 'https://www.xvideos.com/embedframe/ucephif14da'],
    ['https://www.xvideos.com/video12345678/a_title', 'https://www.xvideos.com/embedframe/12345678'],
    ['https://spankbang.com/8abcd/video/a+title', 'https://spankbang.com/8abcd/embed/'],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s', YT], ['https://youtu.be/dQw4w9WgXcQ', YT], ['https://youtube.com/shorts/dQw4w9WgXcQ', YT],
    ['https://vimeo.com/76979871', 'https://player.vimeo.com/video/76979871?autoplay=1'],
    ['https://vimeo.com/76979871/ab12cd34ef', 'https://player.vimeo.com/video/76979871?autoplay=1&h=ab12cd34ef']
  ];
  const emBad = EM.filter(([a, b]) => { const e = V.embedOf(a); return !e || e.url !== b || !V.isFilm(e.url); });
  ok(!emBad.length, 'each tube site\'s page link made into its own player\'s address' + (emBad.length ? ' (wrong: ' + emBad.map((x) => x[0]).join(' ') + ')' : ''));
  ok(!V.embedOf('https://x.example/film.mp4') && !V.embedOf('https://www.pornhub.com/') && !V.embedOf('https://vimeo.com/channels/staffpicks'), '...and nothin\' else taken for one');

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
    Object.defineProperty(win.HTMLMediaElement.prototype, 'duration', { get() { return this._d == null ? NaN : this._d; }, configurable: true });
    // (Chrome's count of the sound it's made of a film: some, unless a check says none)
    Object.defineProperty(win.HTMLMediaElement.prototype, 'webkitAudioDecodedByteCount', { get() { return this._abytes == null ? 4096 : this._abytes; }, configurable: true });
  };
  playable(W);
  const cd = Object.getOwnPropertyDescriptor(W.HTMLIFrameElement.prototype, 'contentDocument');
  Object.defineProperty(W.HTMLIFrameElement.prototype, 'contentDocument', { configurable: true, get() { const d = cd.get.call(this); if (d && d.defaultView) playable(d.defaultView); return d; } });
  const sent = [], chats = [], toBot = [], cmds = [];
  W.Player = { MemberNumber: 500, Name: 'Moo', Appearance: [], ActivePose: [], ArousalSettings: { Progress: 10 }, AudioSettings: { Volume: 0 }, IsPlayer: () => true, Canvas: { width: 500, height: 1000 } };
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
  ok(film() && film().getAttribute('src') === F1 && !film().muted && Math.abs(film().volume - 0.8) < 0.01 && !film().loop, 'on: the first film plays, with its sound, at a film\'s own loudness (80%), even with the game\'s own volume turned right down (Dec 2)');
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
  prefs.filmVol = 40; await wait(4100);
  ok(Math.abs(film().volume - 0.4) < 0.01, 'how loud films play, set to 40% on the Gear and marks page: the film playin\' follows');
  delete prefs.filmVol;
  // ── its own controls (Dec 25, Laynie: "pause and play, drag to skip? more support for picture in picture modes?") ──
  const bar = () => el().querySelector('.bar'), pp = () => bar().querySelector('.pp'), sk = () => bar().querySelector('.sk'), tm = () => bar().querySelector('.tm');
  const FV = film().ownerDocument.defaultView, fire = (k) => film().dispatchEvent(new FV.Event(k));
  // (Dec 27) a wide film on a wide room fills it (no bars at the sides); on a square room it shows whole
  { const fr = frame(), dim = (o, k, v) => Object.defineProperty(o, k, { configurable: true, get: () => v });
    dim(film(), 'videoWidth', 1920); dim(film(), 'videoHeight', 1080); dim(fr, 'clientWidth', 1600); dim(fr, 'clientHeight', 800); fire('loadedmetadata');
    const wide = film().style.objectFit;
    dim(fr, 'clientWidth', 800); fire('loadedmetadata');
    ok(wide === 'cover' && film().style.objectFit === 'contain', 'a wide film on a wide room fills it, no bars at the sides; on a square room it shows whole (Laynie, Dec 27)', [wide, film().style.objectFit]);
    dim(fr, 'clientWidth', 1600); fire('loadedmetadata'); }
  film()._d = 600; film().currentTime = 30; fire('timeupdate');
  ok(bar() && pp() && sk() && bar().querySelector('.fs') && bar().querySelector('.pip') && tm().textContent === '0:30 / 10:00' && Number(sk().max) === 600 && Number(sk().value) === 30, 'a film straight from its file gets a player: \u23ef, how far in (0:30 / 10:00), a bar to drag, fill the screen, pop it out');
  pp().click();
  ok(film().paused && Vis.visorState.filmHeld && pp().textContent === '\u25b6', '\u23f8: held');
  await wait(4100);
  ok(film().paused, '...and it stays held (never started again by itself)');
  pp().click();
  ok(!film().paused && !Vis.visorState.filmHeld && pp().textContent === '\u23f8', '\u25b6: on it goes');
  film().dispatchEvent(new FV.MouseEvent('click', { bubbles: true }));
  ok(film().paused && Vis.visorState.filmHeld, 'a click on the film holds it too');
  film().dispatchEvent(new FV.MouseEvent('click', { bubbles: true }));
  ok(!film().paused, '...and another lets it go on');
  sk().value = '120'; sk().dispatchEvent(new W.Event('input', { bubbles: true }));
  ok(tm().textContent === '2:00 / 10:00' && film().currentTime === 30, 'dragged: the time follows the drag');
  sk().dispatchEvent(new W.Event('change', { bubbles: true }));
  ok(film().currentTime === 120, '...let go: skipped there');
  film()._paused = true; fire('pause');
  ok(Vis.visorState.filmHeld && pp().textContent === '\u25b6', 'paused from the little floatin\' window\'s own button: held the same');
  film()._paused = false; fire('play');
  ok(!Vis.visorState.filmHeld, '...played from it: on it goes');
  chats.length = 0; bar().querySelector('.pip').click();
  ok(chats.some((t) => /pops films out its own way/.test(t)), 'a browser the farm can\'t ask for a pop-out (Firefox): how to use its own');
  let pipAsked = 0; FV.HTMLVideoElement.prototype.requestPictureInPicture = function () { pipAsked++; return Promise.resolve({}); };
  bar().querySelector('.pip').click();
  ok(pipAsked === 1, '\u29c9: popped out into its own little window');
  fire('enterpictureinpicture');
  ok(bar().querySelector('.pip').classList.contains('on'), '...and the \u29c9 shows it is');
  W.CurrentScreen = 'Wardrobe'; await wait(4100);
  ok(!film().paused, 'popped out, off the room screen: it plays on');
  fire('leavepictureinpicture'); await wait(4100);
  ok(film().paused && !Vis.visorState.filmHeld, '...back in, off the room screen: it waits (not held)');
  W.CurrentScreen = 'ChatRoom';
  delete FV.HTMLVideoElement.prototype.requestPictureInPicture;
  let full = 0; el().requestFullscreen = () => { full++; return Promise.resolve(); };
  bar().querySelector('.fs').click();
  film().dispatchEvent(new FV.MouseEvent('dblclick', { bubbles: true }));
  ok(full === 2, '\u26f6 (or a double click on the film): the screen filled with it');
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
  Vis.onVisorMsg({ type: 'visorFilm', from: 300, code, i: 1, t: 61, p: 1 });
  ok(film().paused && Vis.visorState.filmHeld && Math.abs(film().currentTime - 61) < 0.01, 'the leader holds the film: so are they, at the very spot');
  Vis.onVisorMsg({ type: 'visorFilm', from: 300, code, i: 1, t: 61 });
  ok(!film().paused && !Vis.visorState.filmHeld, '...and lets it go on: so do they');
  sent.length = 0; pp().click();
  const heldMsg = room('visorFilm').pop();
  ok(film().paused && heldMsg && heldMsg.go === 1 && heldMsg.p === 1 && heldMsg.i === 1, 'they hold it: everybody wearin\' it here is held too');
  pp().click(); sent.length = 0;
  sk().value = '200'; sk().dispatchEvent(new W.Event('change', { bubbles: true }));
  const skipMsg = room('visorFilm').pop();
  ok(film().currentTime === 200 && skipMsg && skipMsg.go === 1 && skipMsg.t === 200 && !skipMsg.p, '...and they skip: everybody skips with them');
  Vis.onVisorMsg({ type: 'visorFilm', from: 700, code, i: 1, t: 250, go: 1, p: 1 });
  ok(film().paused && Math.abs(film().currentTime - 250) < 0.01, 'anybody in the herd holds it or skips: they go with it');
  Vis.onVisorMsg({ type: 'visorFilm', from: 700, code, i: 1, t: 250, go: 1 });
  ok(!film().paused, '...and lets it go on');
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

  // ── a tube site's own player (Dec 2) ──
  const T2 = { sessions: ['For Visors'], need: 0, words: [], theater: true, films: [F1, YT, F2] };
  const code2 = wear(T2); await wait(300);
  Vis.onVisorMsg({ type: 'visorState', from: 700, on: 1, code: code2, crafter: 221397, d: 10 });
  const nxt = () => el().querySelector('button.nxt'), emb = () => el().querySelector('iframe.embed');
  ok(nxt() && nxt().style.display !== 'none' && film().getAttribute('src') === F1 && !emb(), 'three films: the ⏭ is there, and the first film plays');
  sent.length = 0; nxt().click();
  const sb = emb() ? emb().getAttribute('sandbox') : '';
  ok(emb() && emb().getAttribute('src') === YT && /allow-scripts/.test(sb) && !/allow-top-navigation|allow-popups|allow-forms/.test(sb) && /autoplay/.test(emb().getAttribute('allow')), '⏭: the YouTube film, in YouTube\'s own player, fenced in (no windows, never takin\' the game\'s page anywhere)');
  ok(frame().style.visibility === 'hidden' && !film().hasAttribute('src') && el().querySelector('button.snd').style.display === 'none', '...the film frame emptied and hidden, the 🔊 stepped aside (the player has its own)');
  ok(el().querySelector('.bar').style.display === 'none', '...and the film\'s controls too (the tube player has its own)');
  const go = room('visorFilm').pop();
  ok(go && go.i === 1 && go.go === 1 && go.code === code2, '...and everybody wearin\' it here is moved on too');
  sent.length = 0; await wait(4300);
  const told2 = room('visorFilm').pop();
  ok(told2 && told2.i === 1 && told2.t === 0, 'leadin\' on a tube player: only which film goes to the room');
  nxt().click();
  ok(!emb() && film().getAttribute('src') === F2 && frame().style.visibility === '' && el().querySelector('button.snd').style.display === '', '⏭ again: the player gone, the next film in the frame with its 🔊');
  Vis.onVisorMsg({ type: 'visorState', from: 300, on: 1, code: code2, crafter: 221397, d: 10 });
  Vis.onVisorMsg({ type: 'visorFilm', from: 700, code: code2, i: 0, t: 0, go: 1 });
  ok(film().getAttribute('src') === F1 && !emb(), 'somebody else in the herd presses ⏭: they move on too');
  Vis.onVisorMsg({ type: 'visorFilm', from: 700, code: code2, i: 2, t: 9 });
  ok(film().getAttribute('src') === F1, '...without the ⏭, only the leader\'s word counts');
  Vis.onVisorMsg({ type: 'visorFilm', from: 300, code: code2, i: 1, t: 50 });
  ok(emb() && emb().getAttribute('src') === YT, 'the leader is on the tube player: so are they');
  takeOff();
  ok(!el() && !W.document.querySelector('iframe.embed'), 'taken off: the player gone with it');
  delete Vis.visorState.rv[300]; delete Vis.visorState.rv[700];
  wear({ sessions: ['For Visors'], need: 0, words: [], theater: true, films: [F1] }); await wait(300);
  ok(el().querySelector('button.nxt').style.display === 'none', 'one film only: no ⏭');
  takeOff();

  // ── peekin' in on a film (Dec 29, Laynie: the peek window didn't show the videos the wearer was watchin') ──
  wear(T2); await wait(300);
  const S = Vis.visorState;
  Vis.onVisorMsg({ type: 'visorPeek', from: 700, on: 1 }); film().currentTime = 31.6; sent.length = 0; Vis.check();
  const pv1 = room('visorView').pop();
  ok(pv1 && pv1.to === 700 && Array.isArray(pv1.f) && pv1.f[0] === 0 && pv1.f[1] === 32 && pv1.f[2] === 0, 'somebody peeks in on a film: which film and how far in goes to them');
  film().currentTime = 36; S.viewKey[700].at -= 5000; sent.length = 0; Vis.check();
  ok(!room('visorView').length, '...only its clock moved: not every 4 s');
  S.viewKey[700].at -= 8000; Vis.check();
  const pv2 = room('visorView').pop();
  ok(pv2 && pv2.f[1] === 36, '...but every 12 s, to keep them in step');
  takeOff(); delete S.rv[700];
  Vis.onVisorMsg({ type: 'visorState', from: 300, on: 1, code: code2, crafter: 221397, d: 0 });
  Vis.openPeek(300);
  const pk = () => W.document.getElementById('fhc-peek');
  Vis.onVisorMsg({ type: 'visorView', from: 300, pic: '', l: '', d: 0, f: [0, 42, 0] });
  const pfr = pk() && pk().querySelector('iframe.film'), pdoc = pfr && pfr.contentDocument, pf = pdoc && pdoc.querySelector('video');
  ok(pf && pf.getAttribute('src') === F1 && pf.muted, 'peekin\' in on somebody\'s film: it plays in the little window too, silent');
  // (Jan 1, Laynie: still no film on a peek: Bunny turns away a film asked for by the game's page)
  const pmeta = pdoc && pdoc.querySelector('meta[name="referrer"]');
  ok(pmeta && pmeta.getAttribute('content') === 'no-referrer' && !pk().querySelector('video.film'), '...in its own frame that says nothin\' of the game\'s page, like the wearer\'s');
  await wait(150);
  ok(pk().querySelector('canvas').style.display === 'none', '...a theater with no trance over it: just the film, as they see it');
  Vis.onVisorMsg({ type: 'visorView', from: 300, pic: '', l: '', d: 0, f: [1, 0, 0] });
  const tb = pk().querySelector('.tube');
  ok(!pk().querySelector('video.film') && tb && /YouTube film \(2 of 3\)/.test(tb.textContent) && !pk().querySelector('iframe'), '...a tube site\'s film: named, its player not loaded unasked');
  ok(pf.getAttribute('src') === null, '...and the film before it let go of');
  tb.querySelector('button').click();
  const tf = pk().querySelector('iframe.film');
  ok(tf && tf.getAttribute('src') === YT && /allow-scripts/.test(tf.getAttribute('sandbox')) && !/allow-popups|allow-top-navigation/.test(tf.getAttribute('sandbox')), '..."Watch it here" loads it, fenced in like the visor\'s own');
  Vis.onVisorMsg({ type: 'visorView', from: 300, pic: '', l: '', d: 0, f: 0 });
  ok(!pk().querySelector('.film'), 'no film on: gone from the window');
  Vis.closePeek(); delete S.rv[300];

  // ── no sound comin' through (Dec 2: a friend of Laynie's in Belgium got an archive.org film's picture and no sound) ──
  const IAO = 'https://archive.org/download/oldfilm/Old%20Film%20%28DVD%29.mp4', IAD = 'https://archive.org/download/oldfilm/Old%20Film%20%28DVD%29.ia.mp4';
  const fetchS = W.fetch, metaAsked = [];
  W.fetch = async (u, o) => {
    if (u === 'https://archive.org/metadata/oldfilm') { metaAsked.push(o || {}); return { ok: true, json: async () => ({ files: [
      { name: 'Old Film (DVD).mp4', format: 'MPEG4', source: 'original', height: '720' },
      { name: 'Old Film (DVD)_512kb.mp4', format: '512Kb MPEG4', source: 'derivative', height: '240', original: 'Old Film (DVD).mp4' },
      { name: 'Old Film (DVD).ia.mp4', format: 'h.264 IA', source: 'derivative', height: '720', original: 'Old Film (DVD).mp4' }] }) }; }
    return fetchS(u, o);
  };
  wear({ sessions: ['For Visors'], need: 0, words: [], theater: true, films: [IAO, F2] }); await wait(300);
  film()._abytes = 0; film().currentTime = 12; chats.length = 0;
  await wait(4300);
  ok(film().getAttribute('src') === IAO && !metaAsked.length, '...not judged the moment it starts (joined mid-way, a film\'s made no sound yet)');
  film().currentTime = 16; await wait(4000);
  ok(film().getAttribute('src') === IAD && Math.abs(film().currentTime - 16) < 0.5 && metaAsked.length === 1 && metaAsked[0].credentials === 'omit', 'an archive.org film playin\' with no sound comin\' through: archive.org\'s own copy of it (sound every browser plays) takes over, at the same moment');
  ok(chats.some((t) => /archive\.org's own copy/.test(t)), '...and they\'re told why');
  film()._abytes = 4096; ended(); ended();
  ok(film().getAttribute('src') === IAD, '...and it stays the one played, next time round too');
  takeOff(); W.fetch = fetchS;
  wear({ sessions: ['For Visors'], need: 0, words: [], theater: true, films: [F1] }); await wait(300);
  film()._abytes = 0; film().currentTime = 9; chats.length = 0;
  await wait(4300); film().currentTime = 13; await wait(4000);
  ok(film().getAttribute('src') === F1 && chats.filter((t) => /No sound is comin' through/.test(t)).length === 1, 'any other film with no sound comin\' through: said once, and the picture goes on');
  takeOff();

  // ── one switch for all of it (Dec 2, Laynie: "a quick toggle that fully enables the settings the visor needs") ──
  const RP = { noVisor: true, noEyes: true, tranceSound: false, filmVol: 0 }, setK = [];
  const setP = (k, v) => { setK.push(k); if (v === undefined) delete RP[k]; else RP[k] = v; };
  W.localStorage.setItem('fhc-visor-mute@500', '1');
  Vis.visorReady(true, RP, setP, (k) => k === 'noTrance');
  ok(Vis.visorReadyOn() && RP.noVisor === false && RP.noEyes === false && RP.tranceSound === true && RP.tranceSoundAsked === true && RP.filmVol === 80 && W.localStorage.getItem('fhc-visor-mute@500') === null && !setK.includes('noTrance'),
    'Ready for visors and films: every visor switch on, trance sounds on with no askin\', a film\'s sound unmuted and loud enough; what hardcore holds left be');
  RP.noAfter = true;   // (one switched off by hand since)
  Vis.visorReady(false, RP, setP, () => false);
  ok(!Vis.visorReadyOn() && RP.noVisor === true && RP.noEyes === true && RP.tranceSound === false && !('tranceSoundAsked' in RP) && RP.filmVol === 0 && RP.noAfter === true && W.localStorage.getItem('fhc-visor-mute@500') === '1',
    '...off: how they had it, back (and what they changed since, left as they set it)');
  W.localStorage.removeItem('fhc-visor-mute@500');
  ok(Vis.autoplayWord() === null, 'a browser that says nothin\' of startin\' a film\'s sound: nothin\' said');
  W.navigator.getAutoplayPolicy = () => 'allowed-muted';
  ok(/Allow Audio and Video/.test(Vis.autoplayWord() || ''), '...Firefox holdin\' a film\'s sound back: how to let it through');
  W.navigator.getAutoplayPolicy = () => 'allowed';
  ok(Vis.autoplayWord() === '', '...and once it lets it through: nothin\' to do');
  delete W.navigator.getAutoplayPolicy;

  // ── with the trance over it ──
  wear({ sessions: ['For Visors'], need: 1, words: ['good cow'], theater: true, theaterFx: true, films: [F1] });
  await wait(300);
  ok(film() && el().querySelector('canvas.spin') && !el().querySelector('img.pic'), 'the crafter kept the trance: the film under the spiral, no pictures over it');
  for (let i = 0; i < 30 && !Tr.tranceState.session; i++) await wait(250);
  ok(!!Tr.tranceState.session, '...and its sessions run over the film');
  Vis.setVisorHold(() => true); chats.length = 0;
  el().querySelector('.bar .pp').click();
  ok(!film().paused && !Vis.visorState.filmHeld && chats.some((t) => /locked on: the film plays on/.test(t)), 'locked on (a drone\'s shift): it can\'t be held, the film plays on');
  Vis.setVisorHold(null);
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
  ok(/Bunny Stream page, made into its film \(720p\)/.test(cards[0].textContent) && /not a film/.test(cards[0].textContent), '...and the maker says what it did with each link');
  // RedGIFs, Pixeldrain and archive.org (Dec 2): each looked up on its own site and made into its film; a tube site's
  // page made into its own player
  const looked = [];
  W.fetch = async (u, o) => {
    looked.push([u, o || {}]);
    const js = (j, st) => ({ ok: !st, status: st || 200, json: async () => j });
    // (RedGIFs' oEmbed, as it answered Dec 2: its own lookup wants a pass only redgifs.com may send)
    if (u === 'https://api.redgifs.com/v1/oembed?url=' + encodeURIComponent('https://www.redgifs.com/watch/tiredicyjunebug')) return js({ type: 'video', provider_name: 'RedGIFs', thumbnail_url: 'https://media.redgifs.com/TiredIcyJunebug-poster.jpg' });
    if (u === 'https://api.redgifs.com/v1/oembed?url=' + encodeURIComponent('https://www.redgifs.com/watch/gonegone')) return js({ error: { code: 'NotFound' } }, 404);
    if (u === 'https://pixeldrain.com/api/file/AbCd1234/info') return js({ mime_type: 'video/mp4', name: 'x.mp4' });
    if (u === 'https://pixeldrain.com/api/file/Zip99999/info') return js({ mime_type: 'application/zip' });
    if (u === 'https://archive.org/metadata/BigBuckBunny_124') return js({ files: [{ name: 'Content/big_buck_bunny_720p_surround.avi', source: 'original', height: '720' }, { name: 'Content/big_buck_bunny_720p_surround.mp4', format: 'h.264', source: 'derivative', height: '360' }, { name: 'Content/big buck (bunny) 720.mp4', format: 'MPEG4', source: 'original', height: '720' }, { name: 'Content/big buck (bunny) 720.ia.mp4', format: 'h.264 IA', source: 'derivative', height: '720', original: 'Content/big buck (bunny) 720.mp4' }, { name: 'Content/big_buck_bunny_720p_surround.ogv', source: 'derivative', height: '300' }] });
    return fetch0(u, o);
  };
  const box2 = cards[0].querySelector('textarea[placeholder*="film\'s own link"]');
  box2.value = 'https://www.redgifs.com/watch/TiredIcyJunebug\nhttps://pixeldrain.com/u/AbCd1234\nhttps://archive.org/details/BigBuckBunny_124\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://redgifs.com/watch/gonegone\nhttps://pixeldrain.com/u/Zip99999';
  box2.dispatchEvent(new W.Event('change'));
  toBot.length = 0; [...cards[0].querySelectorAll('button')].find((b) => /Make the visor/.test(b.textContent)).click();
  for (let i = 0; i < 20 && !toBot.some((x) => x[0] === 'visorKeep'); i++) await wait(50);
  const made2 = toBot.filter((x) => x[0] === 'visorKeep').map((x) => x[1]).pop();
  const IA = 'https://archive.org/download/BigBuckBunny_124/Content/big%20buck%20%28bunny%29%20720.ia.mp4';
  ok(made2 && made2.t.films.join() === ['https://media.redgifs.com/TiredIcyJunebug.mp4', PX, IA, YT].join() && V.codeOk(made2.code, made2.t), 'RedGIFs, Pixeldrain and archive.org pages made into their films (archive.org\'s own copy first, as every browser plays its sound; the sharpest; its name made safe), YouTube into its player; the gone and the not-a-film left out');
  const asks = looked.filter(([u]) => /redgifs|pixeldrain|archive/.test(u));
  ok(asks.length === 5 && asks.every(([, o]) => o.credentials === 'omit' && !(o.headers && Object.keys(o.headers).length)), '...each asked plainly (no pass, nothin\' a page from elsewhere isn\'t allowed to send), and none of them told who\'s askin\'');
  const txt = cards[0].textContent;
  ok(/RedGIFs clip, made into its film/.test(txt) && /Pixeldrain file, made into its film/.test(txt) && /archive\.org item, made into its film \(archive\.org's own copy/.test(txt) && /YouTube's own player/.test(txt) && /RedGIFs clip that's gone/.test(txt) && /application\/zip/.test(txt), '...and the maker says what it did with each');
  W.fetch = fetch0;

  out(fails ? 'FAIL ' + fails : 'ALL OK'); try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
