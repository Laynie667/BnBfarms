// THE SETUP CHECK AND "A NEWER ONE'S OUT" (Dec 2). Laynie: "setup check, yes. update nudge, yes", after her friend in
// Belgium couldn't hear a film: one list of what on a player's own end stops the farm workin', and a click to update
// as soon as GitHub has a newer one (Tampermonkey only looks about once a day).
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };

(async () => {
  // ── the build: a list of the newest of each script, never the private one ──
  const vj = JSON.parse(fs.readFileSync(path.join(__dirname, "../dist/versions.json"), "utf8"));
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "../package.json"), "utf8"));
  ok(vj["farmhand-companion.user.js"] === pkg.versions.companion && vj["farmhand-dispensary.user.js"] === pkg.versions.dispensary && vj["farmhand-bot.user.js"] === pkg.versions.bot,
    "dist/versions.json: the newest Companion, Dispensary and bot");
  ok(!Object.keys(vj).some((k) => /private/.test(k)), "...and never the private add-on");

  // ── the Companion ──
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.__FARMHAND_TEST__ = true;
  w.console.warn = () => {}; w.console.log = () => {};
  w.CurrentScreen = "ChatRoom";
  w.Player = { MemberNumber: 500, Name: "Moo", Appearance: [], AudioSettings: { Volume: 0 } };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: 260239 }];
  w.ServerSend = (ev, d) => sent.push([ev, d]);
  w.ChatRoomMessage = () => {};
  w.ChatRoomSendLocal = (html) => local.push(String(html));
  w.CommandCombine = () => {};
  let latest = { "farmhand-companion.user.js": "99.0.0", "farmhand-dispensary.user.js": "1.0.0" }, asked = [];
  w.fetch = async (u, o) => { asked.push([u, o || {}]); if (/versions\.json/.test(u)) return { ok: true, json: async () => latest }; return { ok: false, status: 404 }; };
  w.eval(fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8"));
  await wait(2500);
  const D = w.document, bot = (d) => w.ChatRoomMessage({ Sender: 260239, Type: "Hidden", Content: "FarmhandMsg", Dictionary: { v: 2, ...d } });
  const toBot = (type) => sent.filter((s) => s[1] && s[1].Content === "FarmhandMsg" && s[1].Target === 260239 && s[1].Dictionary.type === type).map((s) => s[1].Dictionary);
  const U = w.__farmUpdates;
  ok(!!U, "the Companion looks for newer ones");

  await U.round();
  const vAsk = asked.find(([u]) => /versions\.json/.test(u));
  ok(vAsk && /^https:\/\/raw\.githubusercontent\.com\/Laynie667\/BnBfarms\/main\/dist\/versions\.json/.test(vAsk[0]) && vAsk[1].credentials === "omit", "a plain read of the public versions file on GitHub, no cookies");
  const nudge = local.find((h) => /A newer one's out/.test(h));
  ok(nudge && /href="https:\/\/raw\.githubusercontent\.com\/Laynie667\/BnBfarms\/main\/dist\/farmhand-companion\.user\.js"/.test(nudge) && /99\.0\.0/.test(nudge) && /you have/.test(nudge),
    "an older Companion: said in chat, with a click that takes the new one straight to Tampermonkey");
  ok(!/Dispensary/.test(nudge), "...and nothin' about a Dispensary that isn't here");
  local.length = 0; await U.round();
  ok(!local.some((h) => /A newer one's out/.test(h)), "...said once for each new version, not every few hours");
  latest = Object.assign({}, latest, { "farmhand-companion.user.js": "99.0.1" }); await U.round();
  ok(local.some((h) => /99\.0\.1/.test(h)), "...and again when there's a newer one still");

  // the setup check, on Settings
  w.document.querySelector('#fhc-panel button[aria-label="Settings"]').click(); await wait(50);
  const navBtn = [...D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Setup check/.test(b.textContent));
  ok(!!navBtn, "Settings has a 🩺 Setup check page");
  if (navBtn) navBtn.click(); await wait(50);
  const page = D.getElementById("fhc-panel").textContent;
  ok(/The game's sound is off/.test(page), "...the game's sound off: said, with where to turn it up (trance sounds follow it)");
  ok(/Farmhand Companion [\d.]+: 99\.0\.1 is out/.test(page) && [...D.querySelectorAll("#fhc-panel a")].some((a) => /farmhand-companion\.user\.js$/.test(a.href)), "...an old Companion, with the click to update");
  ok(/No Farmhand's Dispensary in this browser/.test(page), "...no Dispensary: said what it's for");
  ok(/No LSCG/.test(page), "...no LSCG: the farm's own trance");
  ok(/Check for updates now/.test(page), "...and a button to look at GitHub again now");
  ok(/Last checked GitHub at \d/.test(page), "...and when it last looked (a check that finds nothin' new still shows it ran)");

  // a proprietor asks from afar (?setup)
  sent.length = 0; local.length = 0;
  bot({ type: "setupAsk", id: "abc", by: "Laynie" }); await wait(200);
  const ans = toBot("setupAns")[0];
  ok(ans && ans.id === "abc" && Array.isArray(ans.lines) && ans.lines.some((l) => /^⚠ The game's sound is off/.test(l)), "asked by the farm girl for a proprietor: the list goes back, marked ✔ ⚠ •");
  ok(ans && Object.keys(ans).filter((k) => !/^(v|type|id|lines)$/.test(k)).length === 0, "...and nothin' but the list");
  ok(local.some((h) => /Laynie looked at your setup check/.test(h)), "...and they're told who looked");
  sent.length = 0;
  w.ChatRoomMessage({ Sender: 777, Type: "Hidden", Content: "FarmhandMsg", Dictionary: { v: 2, type: "setupAsk", id: "x", by: "Sneak" } }); await wait(200);
  ok(!toBot("setupAns").length, "somebody else's Companion askin': ignored");

  out(fails ? "\n❌ " + fails + " failed" : "\n✅ all good"); process.exit(fails ? 1 : 0);
})();
