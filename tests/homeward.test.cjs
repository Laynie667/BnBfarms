// THE FARM GIRL'S WHISTLE, IN THE COMPANION (Nov 23). Laynie: "It might be worth building the farm girls summon into the
// companion itself, so summoning cattle back doesnt rely on bc plus or being friends", then yes to: 30 seconds' warnin',
// pulled from anywhere past leashes and locked doors, BC+'s summon kept as a backup, permanent contracts roamin' half an
// hour a pass, and their farm outfit back on when they're home (that part is the bot's: roam-companion.test.cjs).
const path = require('path'), os = require('os');
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
(async () => {
  const esbuild = require('esbuild'), tmp = path.join(os.tmpdir(), 'fh-home-' + process.pid + '.cjs');
  await esbuild.build({ entryPoints: [path.join(__dirname, '../extension/src/homeward.js')], bundle: true, format: 'cjs', outfile: tmp, logLevel: 'silent' });
  const ls = {}, said = [], pops = [], moves = [], hooks = {};
  let joinAnswer = null;
  global.window = {
    localStorage: { getItem(k) { return k in ls ? ls[k] : null; }, setItem(k, v) { ls[k] = String(v); }, removeItem(k) { delete ls[k]; } },
    Player: { MemberNumber: 500 }, CurrentScreen: 'ChatRoom', ChatRoomData: { Name: 'B&B Farm' },
    ServerShowBeep: (t) => pops.push(t),
    ServerPlayerIsInChatRoom: () => window.CurrentScreen === 'ChatRoom',
    ChatRoomLeave: () => { moves.push('leave'); window.CurrentScreen = 'MainHall'; window.ChatRoomData = null; },
    ChatSearchStart: async (space) => { moves.push('search ' + space); window.CurrentScreen = 'ChatSearch'; },
    ServerRoomJoin: async (name) => { moves.push('join ' + name); if (joinAnswer) return { error: { message: joinAnswer } }; window.CurrentScreen = 'ChatRoom'; window.ChatRoomData = { Name: name }; return { value: name, error: null }; },
    ServerSend: () => {},
  };
  const H = require(tmp);
  const mod = { hookFunction: (name, pr, f) => { hooks[name] = f; } };
  H.initHomeward(mod, { botMn: 260239, say: (t) => said.push(t), warnS: 1 });
  const all = () => said.concat(pops).join(' | ');
  const room = (name) => { window.CurrentScreen = 'ChatRoom'; window.ChatRoomData = { Name: name }; };
  const now = () => Date.now();
  const state = (ro, extra) => Object.assign({ roam: Object.assign({ left: 1, of: 1, until: 0, price: 30, safe: false, mins: 60, perm: false, ends: 0, room: 'B&B Farm', space: 'X', by: [260239, 900] }, ro) }, extra || {});

  // on the farm: the rules are kept here, and nothin' happens
  room('B&B Farm'); H.homeKeep(state({ left: 0 })); H.homeTick();
  ok(H.homeState().h && H.homeState().h.room === 'B&B Farm' && !H.homeState().countdown, 'on the farm the bot\'s roam rules are kept on this computer, and nothin\'s whistled');
  // a pass runnin', off the farm: notes at 10 and 2 minutes, then the whistle
  H.homeKeep(state({ until: now() + 9 * 60000 })); room('Somewhere Else'); said.length = 0; H.homeTick();
  ok(/9 minutes left on your roam pass/.test(all()), 'off the farm with 9 minutes left: a note, from the Companion itself');
  H.homeTick(); ok(said.length === 1, '...once');
  let h = H.homeState().h; h.until = now() + 90000; ls['fhc-home@500'] = JSON.stringify(h); H.homeTick();
  ok(/2 minutes, sugar/.test(all()), '...and at 2 minutes');
  h = H.homeState().h; h.until = now() - 1000; ls['fhc-home@500'] = JSON.stringify(h); said.length = 0; moves.length = 0; H.homeTick();
  ok(H.homeState().countdown && /Your roam's over.*back on the farm in 1 seconds/.test(all()), 'the pass runs out: the whistle, with its warnin\'');
  await wait(1500);
  ok(moves.join(',') === 'leave,search X,join B&B Farm' && window.ChatRoomData.Name === 'B&B Farm', 'then home: out of that room (leash or locked door, it\'s a forced move), the room search, and into the farm');
  ok(H.homeState().h.local && H.homeState().h.local.late === true, '...late back: the farm girl hears so when they\'re home');
  // back home: the bot's state comes; the late return goes to her books
  H.homeKeep(state({ left: 0 })); const l = H.homeLocalPass();
  ok(l && l.late === true && !H.homeLocalPass(), 'home: the late return is handed to the farm girl, once');
  // holdin' a pass, logged in somewhere else: one starts by itself, as she'd start it
  room('Somewhere Else'); H.homeKeep(state({ left: 2 })); said.length = 0; H.homeTick();
  h = H.homeState().h;
  ok(h.left === 1 && h.until > now() + 55 * 60000 && h.local && h.local.started && /a roam pass spent/.test(all()), 'off the farm holdin\' passes: one\'s spent, an hour, and they\'re told (' + h.left + ' left)');
  room('B&B Farm'); H.homeKeep(state({ left: 2 })); const l2 = H.homeLocalPass();
  ok(l2 && l2.started === true, '...and when they\'re home it goes to her books');
  // off the farm with no pass at all: the whistle
  room('Somewhere Else'); H.homeKeep(state({ left: 0 })); H.homeReset(); said.length = 0; H.homeTick();
  ok(/without a roam pass/.test(all()) && H.homeState().countdown, 'off the farm with no pass: the whistle');
  // back on the farm inside the 30 seconds: called off
  room('B&B Farm'); H.homeTick(); ok(!H.homeState().countdown, '...back on the farm before it blows: called off');
  // a summon beep: from the farm girl or staff, home; from anybody else, nothin'
  room('Somewhere Else'); H.homeKeep(state({ left: 0, until: now() + 30 * 60000 })); H.homeReset(); said.length = 0;
  ok(!H.homeBeep({ MemberNumber: 777, Message: 'summon · come here' }) && !H.homeState().countdown, 'a summon from a stranger: nothin\'');
  ok(H.homeBeep({ MemberNumber: 900, Message: 'summon · Back to the farm.' }) && H.homeState().countdown && /summoned home/.test(all()), 'a summon from staff, mid-pass: the whistle, pass or no pass');
  H.homeReset();
  ok(hooks.ServerAccountBeep && hooks.ChatRoomSafewordRevert, 'it hears the game\'s beeps and the game\'s own safeword');
  // a safeword: nobody whistles them home
  H.homeSafe(); said.length = 0; H.homeTick();
  ok(!H.homeState().countdown && !said.length, 'after a safeword: no whistle');
  ok(!H.homeBeep({ MemberNumber: 260239, Message: 'summon · home' }), '...not even a summon');
  // the contract's over: forgotten
  H.homeKeep(state({ left: 0 }, { contract: { until: now() - 1000 } })); H.homeTick();
  ok(!H.homeState().h, 'the contract\'s over: the rules are forgotten, nobody\'s whistled');
  // no summonable contract at all: nothin' kept
  H.homeKeep(state({})); H.homeKeep({}); ok(!H.homeState().h, 'the bot says there\'s no summonable contract: nothin\'s kept');
  // a full farm: tried again
  room('Somewhere Else'); H.homeKeep(state({ left: 0 })); H.homeReset(); joinAnswer = 'RoomFull'; said.length = 0;
  await H.walkHome(H.homeState().h);
  ok(/The farm's full right now/.test(all()) && H.homeState().retryAt > now(), 'the farm\'s full: they\'re told, and it\'s tried again shortly');
  joinAnswer = null;
  // a permanent contract's half hour: the door's shut (BC+), so the Companion walks them out
  room('B&B Farm'); H.homeReset(); H.homeKeep(state({ left: 1, perm: true, mins: 30 })); moves.length = 0;
  H.homeWantOut(); H.homeKeep(state({ left: 0, perm: true, mins: 30, until: now() + 30 * 60000 })); await wait(300);
  ok(moves.join(',') === 'leave,search X' && /walks you out to the gate/.test(all()), 'a permanent contract asks to roam: the Companion walks them out the door BC+ keeps shut');
  // busy in the wardrobe: it waits for them
  window.CurrentScreen = 'Appearance'; window.ChatRoomData = null; H.homeKeep(state({ left: 0 })); H.homeReset(); said.length = 0; H.homeTick();
  ok(!H.homeState().countdown, 'busy in the wardrobe: it waits for them to finish');

  // ── Dec 8: the farm girl's away, and a proprietor stands in (Laynie: "If I or Alexia are on, the proprietors, our
  // companions execute the summoning instead") ──
  const props = { props: [221397, 232922], by: [260239, 900, 221397, 232922] };
  room('B&B Farm'); window.ChatRoomCharacter = [{ MemberNumber: 500 }]; H.homeReset();
  H.homeKeep(state(Object.assign({ left: 1 }, props)));
  ok(H.homeGate(false) === 'open' && !H.homeHeld(), 'the farm girl\'s away and no proprietor\'s on the farm: the gate\'s open');
  window.ChatRoomCharacter = [{ MemberNumber: 500 }, { MemberNumber: 232922 }];
  ok(H.homeHeld() && H.homeGate(false) === 'start', 'Alexia\'s on the farm: she holds the gate, and a pass is what opens it');
  said.length = 0;
  ok(H.homeStartHere() && H.homeState().h.left === 0 && H.homeState().h.until > now() + 55 * 60000 && /a proprietor's holdin' the gate/.test(all()), '...walkin\' out starts the pass right here, an hour, and they\'re told');
  ok(H.homeGate(false) === 'open', '...and the gate\'s open for them while it runs');
  let hh = H.homeState().h; hh.until = now() - 1000; ls['fhc-home@500'] = JSON.stringify(hh); H.homeTick();
  ok(H.homeGate(false) === 'shut' && !H.homeState().h.spentFor, 'back on the farm, the pass used up, none left: the gate\'s shut (and the next trip can start a pass of its own)');
  // a pass from a proprietor: only from one of them, and it costs nothin' on the farm girl's books
  ok(!H.homeBeep({ MemberNumber: 777, MemberName: 'Stranger', Message: 'farm-pass · Stranger gave you a roam pass.' }) && H.homeState().h.left === 0, 'a "pass" from anybody else: nothin\'');
  said.length = 0;
  ok(H.homeBeep({ MemberNumber: 221397, MemberName: 'Laynie', Message: 'farm-pass · Laynie gave you a roam pass.' }) && H.homeState().h.left === 1 && /Laynie gave you a roam pass/.test(all()), 'Laynie gives a pass: it\'s theirs, and they\'re told');
  H.homeStartHere();
  ok(H.homeState().h.local && H.homeState().h.local.gift === 221397, '...used, the farm girl hears it was a gift (it costs them nothin\')');
  const passes = [H.homeLocalPass(), H.homeLocalPass(), H.homeLocalPass()];
  ok(passes[0] && passes[0].started && !passes[0].gift && passes[1] && passes[1].gift === 221397 && !passes[2], 'two passes spent while she was away: both go to her books, oldest first, once each');
  H.homeKeep(state(Object.assign({ left: 0 }, props)));
  // her state comes back with a given pass unused: it stays theirs
  H.homeBeep({ MemberNumber: 232922, MemberName: 'Alexia', Message: 'farm-pass · Alexia gave you a roam pass.' });
  H.homeKeep(state(Object.assign({ left: 2 }, props)));
  ok(H.homeState().h.left === 3, 'a pass given while she was away and not used yet stays on top of her count');
  // ── the farm shut (nobody on it): never pulled out of where they are ──
  let search = []; window.ServerRoomSearch = async (q, o) => { moves.push('find ' + q + ' ' + o.Space + (o.FullRooms ? ' full' : '')); return { value: search, error: null }; };
  room('Somewhere Else'); H.homeKeep({}); H.homeKeep(state(Object.assign({ left: 0 }, props))); H.homeReset(); said.length = 0; pops.length = 0; moves.length = 0;
  H.homeTick(); await wait(50);
  ok(moves.join(',') === 'find B&B Farm X full' && !H.homeState().countdown && /The farm's shut right now/.test(all()), 'the farm\'s not there: no whistle, nobody pulled out of their room, they\'re told it\'s shut');
  said.length = 0; H.homeTick(); await wait(50); H.homeTick();
  ok(!H.homeState().countdown && !said.length && moves.length === 1, '...and left be for a while (no askin\' every five seconds)');
  hh = H.homeState().h; hh.closedUntil = now() - 1; ls['fhc-home@500'] = JSON.stringify(hh);
  search = [{ Name: 'B&B Farm' }]; moves.length = 0; H.homeTick(); await wait(50); H.homeTick();
  ok(H.homeState().countdown && /without a roam pass/.test(all()), 'open again: the whistle as ever');
  await wait(1500);
  ok(moves.join(',') === 'find B&B Farm X full,find B&B Farm X full,leave,search X,join B&B Farm', '...it looks once more before it pulls them out, then home');
  // the room went between the look and the join: no farm to go to, and they're told so
  room('Somewhere Else'); H.homeKeep(state(Object.assign({ left: 0 }, props))); H.homeReset(); search = []; said.length = 0; moves.length = 0;
  delete window.ServerRoomSearch; joinAnswer = 'CannotFindRoom';
  window.CurrentScreen = 'MainHall'; window.ChatRoomData = null;
  await H.walkHome(H.homeState().h);
  ok(H.homeState().h.closedUntil > now() && /The farm's shut/.test(all()), 'the join says there\'s no such room: the farm\'s shut, and it waits');
  joinAnswer = null;

  // ── Dec 25 (YunFag: "i use roam to go out 30 min, but the farm keep pull me back after 30 seconds") ──
  // out the exit holdin' a pass, the farm girl here: she's asked, and its clock starts here too, so no whistle and no second pass
  room('B&B Farm'); H.homeKeep({}); H.homeKeep(state({ left: 1, perm: true, mins: 30 })); H.homeReset(); said.length = 0; pops.length = 0;
  ok(H.homeBotStart() && H.homeState().h.left === 0 && H.homeState().h.until > now() + 29 * 60000 && !H.homeState().h.local, 'out the exit with a pass: its half hour starts here too (hers goes on the books, not a second one)');
  room('Somewhere Else'); window.ServerRoomSearch = async () => ({ value: [{ Name: 'B&B Farm' }], error: null }); H.homeTick(); await wait(50); H.homeTick();
  ok(!H.homeState().countdown && !H.homeState().h.local && !/whistle/.test(all()), '...off the farm: no whistle, and no pass of its own');
  ok(!H.homeBotStart(), '...and only once');
  // a computer whose clock is off from hers: her times are moved onto it
  ok(H.clockOff(60000) === 0 && H.clockOff(-4 * 60000) === 0 && H.clockOff(3 * 3600000 + 20000) === 3 * 3600000 && H.clockOff(-16 * 3600000 - 40000) === -16 * 3600000 - 60000, 'a clock off by a few minutes is left be; hours off are counted, to the minute');
  const AHEAD = 8 * 3600000;   // this clock eight hours ahead of hers
  H.homeKeep({}); H.homeKeep(state({ left: 0, perm: true, mins: 30, until: now() - AHEAD + 30 * 60000 }), AHEAD); H.homeReset(); said.length = 0;
  ok(Math.abs(H.homeState().h.until - (now() + 30 * 60000)) < 61000, 'her pass, eight hours behind on this clock: moved onto it (still half an hour)');
  H.homeTick(); await wait(50); H.homeTick();
  ok(!H.homeState().countdown, '...so nobody\'s whistled home the moment they step out');
  ok(H.homeGate(true, { left: 0, until: now() - AHEAD + 30 * 60000 }, AHEAD) === 'open' && H.homeGate(true, { left: 0, until: now() - AHEAD + 30 * 60000 }) === 'shut', '...and the farm gate reads it the same way');
  hh = H.homeState().h; hh.local = { at: now(), started: true }; ls['fhc-home@500'] = JSON.stringify(hh);
  const back = H.homeLocalPass();
  ok(back && Math.abs(back.at - (now() - AHEAD)) < 61000, '...and a pass kept here goes back to her on her clock');
  // (Dec 25) the club's own cell or asylum has them (a Deed order): the whistle waits
  room('Somewhere Else'); H.homeKeep({}); H.homeKeep(state({ left: 0 })); H.homeReset(); said.length = 0; pops.length = 0;
  window.LogValue = (n, g) => (n === 'Locked' && g === 'Cell' ? Date.now() + 600000 : 0);
  H.homeTick(); await wait(50); H.homeTick();
  ok(H.clubHolds() && !H.homeState().countdown, 'locked in the club\'s cell: no whistle till it lets go');
  delete window.LogValue;
  out(fails ? 'FAIL ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
