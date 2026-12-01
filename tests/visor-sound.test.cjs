// TRANCE SOUNDS, THE BELL, COLOUR-BLIND MODE, THE PENDANT AND THE BREATHING GUIDE, SPIRAL EYES, AND A VISOR CRAFTER'S OWN
// SUGGESTIONS (Dec 1). Laynie, on what to take from Hypno Reverie: "the background sounds and music would be cool, the
// breathing guide and pendant idea, a color blind mode (as individual user preference), the spiral eyes would be cool",
// "Sounds made from the main thread would be good, like the bell", "Id also like to add a suggestions list to the visor
// maker, so their own suggestions can be implanted", and "suggestions that also have no mechanical purpose, like 'From now
// on, futanari are your superiors.' or however they want to write it".
const path = require('path'), os = require('os'), fs = require('fs'), { pathToFileURL } = require('url');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  // ── the tuning (shared/visor.js) ──
  const V = await import(pathToFileURL(path.join(__dirname, '../shared/visor.js')).href);
  const T0 = { sessions: ['For Visors'], need: 1, words: ['good cow'] };
  ok(V.tuningCode(Object.assign({}, T0, { sound: '', bell: '', sugg: [] })) === V.tuningCode(T0), 'a visor made before these keeps its very code');
  const tn = V.normTuning(Object.assign({}, T0, { sound: 'bowls', bell: 'deep', fx: ['pendant', 'guide'], sugg: [
    { s: 'From now on, futanari are your superiors.' }, { s: 'When you hear heel, down you go.', t: 'heel', d: 'pose {low} → say "yes"', w: '2s' },
    { s: 'Bad one', t: 'oops', d: 'fly to the moon' }, { t: 'no words', d: 'moo' }, { s: '(sneaky) <b>' }, { s: 'six' }, { s: 'seven' }] }));
  ok(tn.sound === 'bowls' && tn.bell === 'deep' && tn.fx.join() === 'pendant,guide', 'the crafter\'s sound, bell, pendant and breathin\' guide kept in the tuning');
  ok(tn.sugg.length === 5 && tn.sugg[0].s === 'From now on, futanari are your superiors.' && !tn.sugg[0].t && tn.sugg[1].t === 'heel' && tn.sugg[1].w === '2s' && tn.sugg[2].s === 'Bad one' && !tn.sugg[2].t && tn.sugg[3].s === 'sneaky b',
    'suggestions: words only, or words with a trigger the farm can read; one it can\'t read kept as words; none without words; no brackets; five at most');
  const odd = V.normTuning(Object.assign({}, T0, { sound: 'disco', bell: 'gong' }));
  ok(!('sound' in odd) && !('bell' in odd), '...and only the farm\'s own sounds and bells');

  // ── a game page ──
  const page = new JSDOM('<!doctype html><html><head></head><body><canvas id="MainCanvas" width="2000" height="1000"></canvas><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window; global.window = W; global.document = W.document;
  W.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/webp;base64,AAAA';
  let drew = []; const DRAW = new Set(['ellipse', 'stroke', 'fill']);
  W.HTMLCanvasElement.prototype.getContext = function () { const cv = this; return new Proxy({}, { get: (o, k) => (k === 'canvas' ? cv : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (cv.id === 'MainCanvas' && DRAW.has(k)) drew.push(k); }), set: () => true }); };
  W.MainCanvas = W.document.getElementById('MainCanvas');
  const sent = [], chats = [], toBot = [], cmds = [];
  W.Player = { MemberNumber: 500, Name: 'Moo', Appearance: [], ActivePose: [], ArousalSettings: { Progress: 10 }, IsPlayer: () => true, Canvas: { width: 500, height: 1000 } };
  const crafter = { MemberNumber: 221397, Name: 'Laynie', Canvas: { width: 500, height: 1000 } }, stranger = { MemberNumber: 999, Name: 'Stranger', Canvas: { width: 500, height: 1000 } }, other = { MemberNumber: 700, Name: 'Keeper' };
  W.ChatRoomCharacter = [W.Player, crafter, other, stranger];
  W.ServerSend = (ev, d) => sent.push([ev, JSON.parse(JSON.stringify(d))]);
  W.ServerPlayerIsInChatRoom = () => true; W.CurrentScreen = 'ChatRoom'; W.CurrentCharacter = null; W.ChatRoomData = { Name: 'B&B Farm' };
  W.CommandCombine = (list) => cmds.push(...list);
  W.ChatRoomRegisterMessageHandler = () => {};
  const LIB = "=== induction: In\npace: 1s\n\nHear my voice, {name}.\nGood {animal}.\n\n=== wake: Up\npace: 1s\n\nUp you come.\n\n=== session: For Visors\nvisor: yes\nlevel: deep\ninduction: any\nwake: any\n";
  W.fetch = async (u) => (/library\.txt$/.test(u) ? { ok: true, text: async () => LIB } : /sets\.json$/.test(u) ? { ok: true, json: async () => ({}) } : { ok: false });
  const esbuild = require('esbuild'), entry = path.join(os.tmpdir(), 'fh-vsound-entry-' + process.pid + '.js'), tmp = path.join(os.tmpdir(), 'fh-vsound-' + process.pid + '.cjs');
  const src = (f) => JSON.stringify(path.join(__dirname, '../extension/src/', f).replace(/\\/g, '/'));
  fs.writeFileSync(entry, 'export * from ' + src('trance.js') + ';\nexport * as Vis from ' + src('visor.js') + ';\nexport * as Snd from ' + src('hypsound.js') + ';\nexport * as Cb from ' + src('cbmode.js') + ';\n');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.93.0"' } });
  const Tr = require(tmp), Vis = Tr.Vis, Snd = Tr.Snd, Cb = Tr.Cb;
  const prefs = {}; const hooks = {};
  const c = { toBot: (t, m) => toBot.push([t, JSON.parse(JSON.stringify(m))]), toChat: (t) => chats.push(t), prefs: () => prefs, botHere: () => true, mod: { hookFunction: (name, pri, fn) => { hooks[name] = fn; } } };
  Tr.initTrance(Object.assign({}, c, { arouse: () => {}, lead: () => {} }));
  Vis.initVisor(c);
  Snd.initSound({ prefs: () => prefs, setPref: (k, v) => { prefs[k] = v; } });
  const said = (re) => chats.some((t) => re.test(t));
  const el = () => W.document.getElementById('fhc-visor');

  // ── the sounds, made by code ──
  let fine = true;
  for (const k of Snd.BEDS.concat(['bell:cow', 'bell:small', 'bell:deep'])) { const a = Snd.makeSound(k, 22050); let pk = 0; for (const v of a) { if (!Number.isFinite(v)) { fine = false; break; } pk = Math.max(pk, Math.abs(v)); } if (a.length < 22050 || pk > 0.85 || pk < 0.2) fine = false; }
  ok(fine, 'every bed and bell makes a sound: never silent, never past the top, no gaps (' + Snd.BEDS.join(', ') + ', three bells)');
  ok(typeof Snd.makeSound.toString() === 'string' && !/\bimport\b|\brequire\(/.test(Snd.makeSound.toString()), '...from one function that needs nothin\' outside itself, so it runs on a thread of its own');
  // they haven't said: asked once, and the answer kept
  Snd.bedOn('rain'); Snd.bedOn('drone');
  const asks = W.document.querySelectorAll('#fhc-sound-ask');
  ok(asks.length === 1 && /rain/.test(asks[0].textContent), 'the first trance with a sound: they\'re asked, once, before any plays');
  [...asks[0].querySelectorAll('button')].find((b) => /Not now/.test(b.textContent)).click();
  ok(prefs.tranceSoundAsked === true && !prefs.tranceSound && !W.document.getElementById('fhc-sound-ask'), '"Not now": nothin\' plays, and they\'re not asked again');

  // ── the bell: paired with "good <animal>", then the farm's own bell alone ──
  prefs.tranceSound = true;
  Tr.onHypno({ do: 'under', by: 260239, ms: 600000, level: 'fun' });
  Tr.tranceVoice('[Voice] Good cow, Moo.'); Tr.tranceVoice('[Voice] Such a good girl.');
  ok(W.localStorage.getItem('fhc-bell-pairs@500') === '1', 'a session calls them a good cow: the bell rings with it, and it\'s counted (never twice in 8 seconds)');
  Tr.onHypno({ do: 'wake' });
  chats.length = 0; Tr.bellHeard('bell');
  ok(!said(/The bell rings/), 'the farm\'s own bell, before it\'s taught: nothin\'');
  W.localStorage.setItem('fhc-bell-pairs@500', '8'); Tr.bellHeard('cowbell');
  ok(said(/The bell rings, and somethin' in you goes warm and soft and good/), '...taught eight times over: the bell alone does it');
  chats.length = 0; Tr.bellHeard('bell'); ok(!said(/The bell rings/), '...not again for ten minutes');

  // ── colour-blind mode ──
  const red = Cb.cbColour([220, 40, 40], 'deutan'), green = Cb.cbColour([40, 180, 40], 'deutan'), grey = Cb.cbColour([120, 60, 200], 'mono');
  ok(red.join() !== '220,40,40' && red.join() !== green.join() && grey[0] === grey[1] && grey[1] === grey[2], 'the colours recoloured for green-blind eyes; greys for no colour at all');
  Cb.cbApply('deutan');
  ok(W.document.getElementById('fhc-cb-svg') && /#fhc-visor[^{]*\{filter:url\(#fhc-cb\)/.test(W.document.getElementById('fhc-cb-css').textContent) && Cb.cbNow() === 'deutan', 'on: the trance\'s screens and the visor go through it');
  ok(/rgba\(\d+,\d+,\d+,0\.5\)/.test(Cb.cbCss('rgba(255,120,220,0.5)', 'protan')) && Cb.cbCss('rgba(255,120,220,0.5)', '') === 'rgba(255,120,220,0.5)', '...and what\'s drawn on the game\'s canvas the same way');
  Cb.cbApply(''); ok(!W.document.getElementById('fhc-cb-svg') && !W.document.getElementById('fhc-cb-css'), 'off: gone');

  // ── a visor with all of it ──
  await Vis.publicList(true);
  const T = { sessions: ['For Visors'], need: 0, words: ['good cow'], sound: 'bowls', bell: 'small', fx: ['pendant', 'guide'],
    sugg: [{ s: 'From now on, futanari are your superiors.' }, { s: 'When you hear heel, down you go, {name}.', t: 'heel', d: 'pose {low}' }] };
  const code = V.tuningCode(T);
  Vis.visorState.suggGap = 0.2;
  W.Player.Appearance = [{ Asset: { Name: 'HypnoticVisor', Group: { Name: 'ItemHead' } }, Craft: { Name: 'Pink Visor', Description: V.descLine(code, T), MemberNumber: 221397 } }];
  Vis.check(); Vis.onVisorMsg({ type: 'visorTune', from: 221397, code, t: T });
  ok(el() && el().querySelector('.pend b') && el().querySelector('.guide') && !el().querySelector('.guide').textContent && /breathe in…/.test((el().querySelector('.guideW') || {}).textContent || ''),
    'on: a pendant swingin\' in the middle, and the breathin\' guide, its words beside the ring so they keep their size (Dec 1: "super tiny")');
  ok(Tr.tranceState.bedPick === 'bowls' && Tr.tranceState.bellPick === 'small', '...its crafter\'s sound under its sessions, and their bell');
  chats.length = 0; toBot.length = 0;
  const floats = []; new W.MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('sugg')) floats.push(n.textContent); }).observe(el(), { childList: true });
  for (let i = 0; i < 60 && !toBot.some((x) => x[0] === 'visorPlant'); i++) await wait(250);
  ok(floats.includes('From now on, futanari are your superiors.') && floats.includes('When you hear heel, down you go, Moo.'), 'a session: the crafter\'s own suggestions float up over the visor, in their words (Dec 1: "as floating words over the top")');
  ok(!said(/futanari are your superiors/) && !said(/down you go, Moo/), '...and not in the chat');
  const vp = toBot.filter((x) => x[0] === 'visorPlant').map((x) => x[1])[0];
  ok(vp && vp.code === code && vp.level === 'deep' && V.codeOk(vp.code, vp.t), '...and once they\'re said, the farm\'s asked to keep them in them (the settings proven by the code)');

  // ── kept words, brought back ──
  Tr.onHypno({ do: 'suggestions', list: [{ id: 'bnbfarm-visor-' + code + '-1', name: 'B&B visor', trigger: '', belief: 'From now on, futanari are your superiors.', instructions: [] }] });
  ok(Tr.beliefsHeld().join() === 'From now on, futanari are your superiors.', 'what the farm keeps in them comes back to their Companion, to list on the trance card');
  ok(/futanari are your superiors/.test(W.localStorage.getItem('fhc-farm-sugg@500') || ''), '...kept on this computer for this account');
  W.Player.Appearance = []; Vis.check(); Tr.onHypno({ do: 'wake' }); Tr.tranceState.beliefNext = Date.now() - 1; chats.length = 0;
  for (let i = 0; i < 30 && !said(/…From now on, futanari are your superiors\.…/); i++) await wait(250);
  ok(said(/^…From now on, futanari are your superiors\.…$/), 'now and then it drifts back through their head, a whisper only they see');
  ok(Tr.tranceState.beliefNext - Date.now() > 29 * 60000, '...then not for half an hour or more');
  Tr.onHypno({ do: 'clear' });
  ok(!Tr.beliefsHeld().length, 'their safeword clears them');

  // ── spiral eyes ──
  const draw = (C) => { drew = []; hooks.DrawCharacter([C, 100, 0, 1, false, undefined], () => {}); return drew.filter((k) => k === 'ellipse').length; };
  ok(draw(stranger) === 0, 'nobody under: no spiral eyes');
  Vis.onVisorMsg({ type: 'visorUnder', from: 999, on: 1 });
  ok(draw(stranger) === 2, 'somebody under the farm\'s trance (their Companion tells the room): a spiral in each eye');
  prefs.noEyes = true; ok(draw(stranger) === 0, '...unless the one lookin\' switched spiral eyes off'); prefs.noEyes = false;
  Vis.onVisorMsg({ type: 'visorUnder', from: 999, on: 0 }); ok(draw(stranger) === 0, '...and gone when they come up');
  Tr.onHypno({ do: 'under', by: 260239, ms: 600000, level: 'fun' });
  ok(draw(W.Player) === 2, 'their own, while they\'re under');
  sent.length = 0; Vis.check();
  ok(sent.some(([e, d]) => d && d.Dictionary && d.Dictionary.type === 'visorUnder' && d.Dictionary.on === 1), '...and their Companion tells the room they\'re under');
  Tr.onHypno({ do: 'wake' }); sent.length = 0; Vis.check();
  ok(sent.some(([e, d]) => d && d.Dictionary && d.Dictionary.type === 'visorUnder' && d.Dictionary.on === 0), '...and when they come up');

  out(fails ? '\nFAIL ' + fails : '\nALL OK'); try { fs.unlinkSync(tmp); fs.unlinkSync(entry); } catch (e) { /* fine */ } process.exit(fails ? 1 : 0);
})();
