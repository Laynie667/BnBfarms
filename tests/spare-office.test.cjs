// THE FARM GIRL'S RELOG ON OPERA GX (Dec 8). Laynie: "make sure the bots relog is more robust for the Opera GX browser",
// then "usually, when i come home and she is down, her tab is on BC's login page". Her own records: three times in a week
// the line went, the watchdog reloaded ten minutes on, and the farm stayed shut 4 to 9 hours.
//   • the game puts the cursor in the name box when its login page loads; that's nobody typin' (login-refused.test.cjs)
//   • the watchdog asks for the game's page before it reloads: a reload that can't reach it lands on the browser's own
//     error page, where no script runs
//   • one office, held from the start: a second copy (a spare tab) never logs in while the first holds it, and takes
//     over when it goes quiet
const fs = require('fs'), path = require('path');
const realTimeout = setTimeout, wait = ms => new Promise(r => realTimeout(r, ms));
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
let fails = 0; const ok = (c, msg) => { out(msg + ' -> ' + (c ? 'true' : 'false')); if (!c) fails++; };
const BOOKS = JSON.stringify({ v: 4, people: { "221397": { mn: 221397, name: "Laynie", roles: ["PROPRIETOR"], species: "cow", onDuty: true, herds: [], tempKeys: [], cover: [] } }, applications: [], archive: {}, log: [], stuckLog: [], spots: {} });

function boot(store, opts) {
  const sent = [], handlers = {}, winL = {}, docL = {}, c = { logins: 0, reloads: 0, fetches: 0 };
  global.GM_getValue = (k, d) => k in store ? store[k] : d; global.GM_setValue = (k, v) => store[k] = v; global.GM_registerMenuCommand = () => {};
  const fields = { InputName: { id: 'InputName', value: '' }, InputPassword: { id: 'InputPassword', value: '' } };
  const doc = { body: { appendChild() {} }, createElement() { return { style: {}, addEventListener() {} }; }, addEventListener(t, f) { (docL[t] = docL[t] || []).push(f); },
    getElementById(id) { return fields[id] || null; }, visibilityState: 'visible', activeElement: fields.InputName };   // (the game's login page: the cursor's in the name box)
  const W = { document: doc, addEventListener(t, f) { (winL[t] = winL[t] || []).push(f); }, location: { href: 'https://game.example/R134/BondageClub/', reload() { c.reloads++; for (const f of winL.pagehide || []) f(); } },
    alert() {}, prompt() {}, navigator: { onLine: true },
    ServerSend: (ev, d) => sent.push([ev, d]), ServerSocket: { connected: true, active: true, on: (e, f) => handlers[e] = f, off() {}, connect() {} }, ServerIsConnected: true,
    LoginDoLogin: () => { c.logins++; }, Player: {}, CurrentScreen: 'Login', Commands: [] };
  if (opts && opts.fetch) W.fetch = (...a) => { c.fetches++; return opts.fetch(...a); };
  global.unsafeWindow = W; global.window = W; global.Blob = class {}; global.URL = { createObjectURL() {} };
  global.console = { ...console, log: () => {}, warn: () => {} };
  W.__FARMHAND_TEST__ = true; eval(fs.readFileSync(path.join(__dirname, '../dist/farmhand-bot.user.js'), 'utf8'));
  return { W, store, sent, handlers, c, winL };
}
const lockOf = (store) => { try { return JSON.parse(store.bnb_office_lock); } catch (e) { return null; } };

(async () => {
  // 1. a spare tab: another copy holds the office. It never logs in (it would knock the first one off the account)
  const shared = { bnb_ledger_v1: BOOKS, bnb_user: 'farmbot', bnb_pass: 'pw', bnb_login_bad: '', bnb_login_bad_fix: '0.48.1', bnb_office_lock: JSON.stringify({ id: 'first-tab', at: Date.now() }) };
  let b = boot(shared);
  await wait(3500);
  b.W.__heartbeat(); b.W.__st().lastLoginAttempt = 0; b.W.__heartbeat();
  ok(b.c.logins === 0 && b.W.__st().dormant === 'copy', 'a spare tab stands by while the first one holds the office, and never logs in');
  ok(lockOf(shared).id === 'first-tab', '...and leaves the office to it');
  // 2. the first one goes quiet (a crash, Opera puttin' it to sleep, an error page): 45 seconds on, the spare runs the farm
  shared.bnb_office_lock = JSON.stringify({ id: 'first-tab', at: Date.now() - 50000 });
  b.W.__st().lastLoginAttempt = 0; b.W.__heartbeat();
  ok(!b.W.__st().dormant && lockOf(shared).id !== 'first-tab', 'the first tab\'s hold goes stale: the spare takes the office');
  ok(b.c.logins === 1, '...and logs in, with the cursor sat in the name box (the game puts it there: nobody\'s typin\')');
  // 3. in charge but logged out (mid-reconnect): it keeps its hold, so no spare jumps in every time the line goes
  const mine = lockOf(shared).id;
  shared.bnb_office_lock = JSON.stringify({ id: mine, at: Date.now() - 40000 });
  b.W.__st().lastLoginAttempt = Date.now(); b.W.__heartbeat();
  ok(lockOf(shared).id === mine && Date.now() - lockOf(shared).at < 5000, 'logged out and reconnectin\', the copy in charge keeps its hold fresh');
  // 4. the page goin' away lets the office go at once (the reloaded page, or the spare, has it straight away)
  for (const f of b.winL.pagehide || []) f();
  ok(!lockOf(shared), 'a page that\'s leavin\' lets go of the office');
  // 5. somebody's own account in this browser: it never holds the office
  const own = { bnb_ledger_v1: BOOKS, bnb_user: 'farmbot', bnb_pass: 'pw', bnb_login_bad_fix: '0.48.1' };
  b = boot(own); await wait(3500);
  b.W.__heartbeat();
  const heldFirst = !!lockOf(own);
  b.W.Player = { MemberNumber: 221397 }; b.W.__heartbeat();
  ok(heldFirst && !lockOf(own) && b.W.__st().dormant === 'account', 'logged in as somebody else: lets go of the office');

  // 6. the watchdog looks before it reloads
  let pageUp = false;
  const solo = { bnb_ledger_v1: BOOKS, bnb_user: 'farmbot', bnb_pass: 'pw', bnb_login_bad_fix: '0.48.1' };
  b = boot(solo, { fetch: (url, o) => pageUp ? Promise.resolve({ status: 200, ok: true, url }) : Promise.reject(new TypeError('Failed to fetch')) });
  await wait(3500);
  const st = b.W.__st();
  st.lastHealthy = Date.now() - 11 * 60000; st.reloading = 0; st.pageLookAt = 0; let r0 = b.c.reloads, f0 = b.c.fetches;
  b.W.__watchdog(); await wait(3500);
  ok(b.c.fetches === f0 + 1 && b.c.reloads === r0 && !st.reloading, 'ten minutes out of sorts but the game\'s page won\'t answer: no reload onto the browser\'s error page');
  b.W.__watchdog(); await wait(300);
  ok(b.c.fetches === f0 + 1, '...it looks once a minute, not every heartbeat');
  pageUp = true; st.pageLookAt = Date.now() - 60000;
  b.W.__watchdog(); await wait(3500);
  ok(b.c.reloads === r0 + 1, 'the page answers again: now it reloads');
  ok(!lockOf(solo), '...lettin\' go of the office on the way');
  st.reloading = 0; st.pageLookAt = 0; b.W.navigator.onLine = false; f0 = b.c.fetches; r0 = b.c.reloads;
  b.W.__watchdog(); await wait(3500);
  ok(b.c.reloads === r0 && b.c.fetches === f0, 'the browser says it\'s offline: no reload, and no need to ask');
  out(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
