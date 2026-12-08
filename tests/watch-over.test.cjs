// Dec 8: WATCHIN' OVER SOMEONE, on your own screen (extension/src/watchover.js). Laynie for Alexia: "hear no evil",
// "speak no evil", "see no evil should also have the option to get no messages about it at all", "the her people list
// is a good idea"; and "cum leaking too, it needs to catch that as well". Nothin' changes for anybody else.
const path = require('path'), os = require('os'), fs = require('fs');
const { JSDOM } = require('jsdom');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const page = new JSDOM('<!doctype html><html><head></head><body><div id="TextAreaChatLog"></div></body></html>', { url: 'https://www.bondageprojects.elementfx.com/R134/BondageClub/' });
  const W = page.window;
  global.window = W; global.document = W.document;
  const ALEXIA = 232922, LAYNIE = 221397, REX = 600, JANE = 700, BOT = 260239;
  W.Player = { MemberNumber: ALEXIA, Name: 'Alexia' };
  W.ChatRoomCharacter = [W.Player, { MemberNumber: LAYNIE, Name: 'Laynie' }, { MemberNumber: REX, Name: 'Rex' }, { MemberNumber: JANE, Name: 'Jane' }, { MemberNumber: BOT, Name: 'Farmhand' }];
  const log = W.document.getElementById('TextAreaChatLog');
  W.ChatRoomSendLocal = (html) => { const d = W.document.createElement('div'); d.className = 'ChatMessage ChatMessageLocalMessage'; d.innerHTML = html; log.appendChild(d); };
  let handler = null; W.ChatRoomRegisterMessageHandler = (h) => { handler = h; };

  const esbuild = require('esbuild'), tmp = path.join(os.tmpdir(), 'fh-watch-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../extension/src/watchover.js')], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent', define: { __FARMHAND_VERSION__: '"0.99.0"' } });
  const Wo = require(tmp);
  const U = (() => { const src = fs.readFileSync(path.join(__dirname, '../shared/usetag.js'), 'utf8').replace(/^export /gm, ''); return new Function(src + '; return {useTag,readUseTag,hasUseTag,stripUseTag};')(); })();
  const prefs = {};
  Wo.watchInit({ prefs: () => prefs }); Wo.watchHook();
  const tagged = (text, on, by, what) => text + U.useTag(on, by, what);
  const act = (src, tgt, group, name) => ({ Type: 'Activity', Sender: src, Content: 'ChatOther-' + group + '-' + name, Dictionary: [{ SourceCharacter: src }, { TargetCharacter: tgt }, { Tag: 'FocusAssetGroup', FocusGroupName: group }, { ActivityName: name }] });
  const folds = () => [...log.querySelectorAll('.fhc-wo-fold')];

  // ── nobody watched over: nothin' changes, the tag just comes off ──
  ok(handler && handler.Priority > 310 && handler.Priority < 500, 'it steps in after the game\'s hearin\' distances and before a line\'s drawn (priority ' + (handler && handler.Priority) + ')');
  ok(Wo.farmLine(tagged('Rex breeds Laynie.', LAYNIE, [REX], 'bred')) === 'Rex breeds Laynie.' && handler.Callback(act(REX, LAYNIE, 'ItemVulva', 'Penetrate'), {}, 'x') === false, 'watchin\' over nobody: every line shows (a farm line just loses its invisible tag)');

  prefs.woWho = LAYNIE;
  ok(Wo.farmLine(tagged('Rex breeds Laynie.', LAYNIE, [REX], 'bred')) === 'Rex breeds Laynie.' && !Wo.seeOut(act(REX, LAYNIE, 'ItemVulva', 'Penetrate')), 'watchin\' over Laynie, every switch still off: everything shows');

  // ── hear no evil ──
  prefs.woHear = true;
  ok(Wo.farmLine(tagged('Rex breeds Laynie deep.', LAYNIE, [REX], 'bred')) === null, 'hear no evil: the farm\'s line about Rex breedin\' her is kept off your screen');
  ok(Wo.farmLine(tagged('Laynie\'s pussy can\'t hold it: Rex\'s seed dribbles down her thighs.', LAYNIE, [REX], 'leak')) === null, '...the seed leakin\' back out of her too');
  ok(Wo.farmLine(tagged('Laynie rests a hand on her swellin\' belly.', LAYNIE, [REX], 'carry')) === null && Wo.farmLine(tagged('Laynie delivers a calf.', LAYNIE, [REX], 'birth')) === null, '...carryin\' his, and the birth');
  ok(Wo.farmLine(tagged('Alexia breeds Laynie.', LAYNIE, [ALEXIA], 'bred')) === 'Alexia breeds Laynie.', 'you with her: it shows');
  ok(Wo.farmLine(tagged('Moo gets bred by Rex.', 500, [REX], 'bred')) === 'Moo gets bred by Rex.', 'somebody else entirely: it shows');
  ok(Wo.farmLine(tagged('The tentacles fill Laynie.', LAYNIE, [BOT], 'trap')) === null && Wo.farmLine(tagged('A beast\'s seed takes in Laynie.', LAYNIE, [], 'caught')) === null, 'the farm\'s own traps and beasts on her: kept off too');
  ok(Wo.farmLine(tagged('The milkers hum on Laynie.', LAYNIE, [], 'milk')) !== null, '...but the milkin\' machine always shows');
  prefs.woNoFarm = true;
  ok(Wo.farmLine(tagged('The tentacles fill Laynie.', LAYNIE, [BOT], 'trap')) !== null && Wo.farmLine(tagged('Rex breeds Laynie.', LAYNIE, [REX], 'bred')) === null, '"traps and beasts too" off: those show, other folks still don\'t');
  prefs.woNoFarm = false;

  // ── their people ──
  prefs.woPeople = [JANE];
  ok(Wo.farmLine(tagged('Jane breeds Laynie.', LAYNIE, [JANE], 'bred')) !== null && Wo.farmLine(tagged('Jane and Rex both fill Laynie.', LAYNIE, [JANE, REX], 'bred')) === null, 'her people show; somebody else in on it with them doesn\'t');

  // ── speak no evil ──
  prefs.woHear = false; prefs.woSpeak = true;
  ok(Wo.farmLine(tagged('Rex\'s calf is really showin\' on Laynie now.', LAYNIE, [REX], 'carry')) === 'somebody\'s calf is really showin\' on Laynie now.', 'speak no evil: "somebody" where the sire\'s name was');
  ok(Wo.farmLine('🍼 Laynie just delivered a calf, sired by Rex. Milk\'s comin\' in strong now!') === '🍼 Laynie just delivered a calf, sired by somebody. Milk\'s comin\' in strong now!', '...never "sired by" anybody, even untagged');
  ok(Wo.farmLine('Moo just delivered a calf, sired by Rex.') === 'Moo just delivered a calf, sired by Rex.', '...somebody else\'s sire is still named');
  prefs.woSpeak = false; prefs.woHear = true;

  // ── see no evil ──
  prefs.woSee = true;
  ok(Wo.seeOut(act(REX, LAYNIE, 'ItemVulva', 'Penetrate')) && Wo.seeOut(act(REX, LAYNIE, 'ItemMouth', 'Kiss')), 'see no evil: Rex\'s hands (or more) on her, kept off');
  ok(Wo.seeOut(act(LAYNIE, REX, 'ItemPenis', 'Suck')), '...hers on him too');
  ok(!Wo.seeOut(act(ALEXIA, LAYNIE, 'ItemVulva', 'Penetrate')) && !Wo.seeOut(act(JANE, LAYNIE, 'ItemVulva', 'Penetrate')), '...but never you, nor her people');
  ok(!Wo.seeOut(act(REX, LAYNIE, 'ItemArms', 'Caress')) && !Wo.seeOut(act(REX, 500, 'ItemVulva', 'Penetrate')), 'the bedroom stuff only: an arm stroked still shows, and so does anybody else\'s');
  prefs.woSeeAll = true;
  ok(Wo.seeOut(act(REX, LAYNIE, 'ItemArms', 'Caress')), '"Anything done to them": that too');
  prefs.woSeeAll = false;
  const action = { Type: 'Action', Sender: REX, Content: 'ActionUse', Dictionary: [{ SourceCharacter: REX }, { Tag: 'DestinationCharacter', MemberNumber: LAYNIE, Text: 'Laynie' }, { Tag: 'FocusAssetGroup', FocusGroupName: 'ItemVulva' }, { Tag: 'NextAsset', AssetName: 'VibratingDildo' }] };
  ok(Wo.seeOut(action), 'Rex puttin\' a toy in her: kept off');
  ok(Wo.seeOut({ Type: 'Emote', Sender: REX, Content: '*bends Laynie over the rail and fucks her' }) && !Wo.seeOut({ Type: 'Chat', Sender: REX, Content: 'mornin\' Laynie!' }), 'Rex typin\' it out: kept off; sayin\' hello: shows');
  ok(Wo.seeOut({ Type: 'Emote', Sender: LAYNIE, Content: '*moans as Rex fills her' }) && !Wo.seeOut({ Type: 'Emote', Sender: LAYNIE, Content: '*moans for Alexia' }), 'her own line about Rex in her: kept off; about you: shows');

  // ── the little grey line, or nothin' ──
  log.innerHTML = '';
  ok(handler.Callback(act(REX, LAYNIE, 'ItemVulva', 'Penetrate'), {}, 'Rex fucks Laynie.') === true && folds().length === 1 && /a line kept off your screen/.test(folds()[0].textContent), 'kept off: the game never draws it, a little grey line instead');
  handler.Callback({ Type: 'Emote', Sender: BOT, Content: tagged('*Rex\'s seed runs down Laynie\'s thighs.', LAYNIE, [REX], 'leak') }, {}, 'x');
  ok(folds().length === 1 && /2 lines kept off your screen/.test(folds()[0].textContent), '...one after another: the same grey line counts them');
  ok(handler.Callback({ Type: 'Chat', Sender: JANE, Content: 'hi all' }, {}, 'hi all') === false, 'anythin\' else goes through untouched');
  const shown = handler.Callback({ Type: 'Emote', Sender: BOT, Content: tagged('*Alexia breeds Laynie.', LAYNIE, [ALEXIA], 'bred') }, {}, tagged('Alexia breeds Laynie.', LAYNIE, [ALEXIA], 'bred'));
  ok(shown && shown.msg === 'Alexia breeds Laynie.', 'a tagged line that shows: drawn without its tag');
  prefs.woShow = 'none'; log.innerHTML = '';
  ok(handler.Callback(act(REX, LAYNIE, 'ItemVulva', 'Penetrate'), {}, 'x') === true && folds().length === 0, '"Nothin\' at all": no sign there was anythin\'');
  prefs.woShow = '';

  // ── beeps, messes, the belly ──
  const beep = { MemberNumber: BOT, BeepType: '', Message: tagged('🍼 Guess what, sugar: Laynie caught from Rex!', LAYNIE, [REX], 'caught') };
  ok(Wo.watchBeep(beep) === false, 'a beep from the farm about Rex knockin\' her up: never pops up');
  const b2 = { MemberNumber: BOT, BeepType: '', Message: tagged('🍼 Laynie caught from Alexia!', LAYNIE, [ALEXIA], 'caught') };
  ok(Wo.watchBeep(b2) === true && b2.Message === '🍼 Laynie caught from Alexia!' && Wo.watchBeep({ MemberNumber: JANE, Message: 'hey' }) === true, '...yours shows (tag gone), and nobody else\'s beeps are touched');
  ok(!Wo.woNoMess(LAYNIE) && !Wo.woFlatBelly(LAYNIE), 'messes and belly: as they are, till you say');
  prefs.woNoMess = true; prefs.woFlatBelly = true;
  ok(Wo.woNoMess(LAYNIE) && Wo.woFlatBelly(LAYNIE) && !Wo.woNoMess(REX), 'no messes on her, her belly as before she caught (only hers)');
  prefs.woWho = ALEXIA;
  ok(!Wo.woWho() && Wo.farmLine(tagged('Rex breeds Alexia.', ALEXIA, [REX], 'bred')) !== null, 'never yourself');
  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
