// BC+'S MESSAGES AS PLAIN TEXT (Dec 24, plaintext.js). Before BC+ reads one of its hidden messages, or a "!bcp" whisper,
// the Companion swaps the angle brackets in every bit of text for look-alike marks, so whatever's sent only ever shows
// as words. Nothin' else in the room is touched. Also: the /farmmem diagnostics go into chat as text.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { if (!c) fails++; out(m + " -> " + !!c); };
const src = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");

async function boot(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, local = [], cmds = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.console.log = () => {};
  w.CurrentScreen = "ChatRoom";
  w.Player = { MemberNumber: 500, Name: "Moo", Appearance: [] };
  w.ChatRoomCharacter = [w.Player];
  w.ServerSend = () => {};
  w.ChatRoomMessage = () => {}; w.ChatRoomSendLocal = (c) => local.push(String(c)); w.CommandCombine = (list) => cmds.push(...list);
  w.fetch = async () => ({ ok: false, status: 404 });
  if (o.off) w.localStorage.setItem("fhc-prefs@500", JSON.stringify({ off: true }));
  w.eval(src);
  await wait(1600);   // the Companion starts once the game's ready (a 1 s check)
  // a stand-in for BC+: its own mod, listenin' at its highest priority (11), keepin' a copy of what it's handed
  const seen = [];
  const bcp = w.bcModSdk.registerMod({ name: "BC+", fullName: "BC+ stand-in", version: "0.14.0" });
  bcp.hookFunction("ChatRoomMessage", 11, (args, next) => { seen.push(JSON.parse(JSON.stringify(args[0]))); return next(args); });
  const send = (m) => { w.ChatRoomMessage(m); return seen[seen.length - 1]; };
  return { w, local, cmds, seen, send };
}
const angle = (v) => /[<>]/.test(JSON.stringify(v));

(async () => {
  const [A, B] = await Promise.all([boot(), boot({ off: true })]);

  for (const [X, tag] of [[A, ""], [B, " (farm part switched off)"]]) {
    const got = X.send({ Sender: 9, Type: "Hidden", Content: "BCP", Dictionary: { message: "ContractOffer",
      payload: { title: "<b>Moo</b> <3", terms: "a > b", author: 9, rules: { "x<y": { settings: { words: ["<i>", "ok"] } } } } } });
    ok(got && got.Dictionary.payload.title === "\u2039b\u203aMoo\u2039/b\u203a \u20393", "hidden BC+ message: the title reaches BC+ as words" + tag);
    ok(got && !angle(got), "...and no angle bracket left anywhere in it, names of things included" + tag);
    ok(got && got.Dictionary.payload.rules["x\u2039y"].settings.words[1] === "ok" && got.Dictionary.payload.author === 9, "...the rest just as it came" + tag);
  }

  let got = A.send({ Sender: 9, Type: "Whisper", Content: "!bcp lines 3 <i>moo</i>" });
  ok(got.Content === "!bcp lines 3 \u2039i\u203amoo\u2039/i\u203a", "a !bcp whisper reaches BC+ as words");
  got = A.send({ Sender: 9, Type: "Whisper", Content: "(!bcp gotoRoom <x>)" });
  ok(!angle(got), "...a gagged \"(!bcp\" one too");
  got = A.send({ Sender: 9, Type: "Whisper", Content: "hi <3" });
  ok(got.Content === "hi <3", "an ordinary whisper is left alone");
  got = A.send({ Sender: 9, Type: "Chat", Content: "<3 moo" });
  ok(got.Content === "<3 moo", "ordinary chat is left alone");
  got = A.send({ Sender: 9, Type: "Hidden", Content: "BCXMsg", Dictionary: { type: "hello", message: { x: "<b>" } } });
  ok(got.Dictionary.message.x === "<b>", "another add-on's hidden message is left alone");

  // deeper than any real BC+ message: that branch doesn't get through at all
  let deep = { s: "<b>" }; for (let i = 0; i < 40; i++) deep = { d: deep };
  got = A.send({ Sender: 9, Type: "Hidden", Content: "BCP", Dictionary: { message: "CategorySync", data: deep } });
  ok(got && !angle(got), "a message nested far too deep doesn't carry an angle bracket through");

  // /farmmem and /farmfits print as text
  const mem = A.cmds.find((c) => c.Tag === "farmmem"), fits = A.cmds.find((c) => c.Tag === "farmfits");
  ok(!!mem && !!fits, "the diagnostics commands are there");
  A.local.length = 0; try { mem.Action(""); } catch (e) { /* jsdom has no graphics card */ }
  const m = A.local[A.local.length - 1] || "";
  const d = A.w.document.createElement("div"); d.innerHTML = m;
  ok(/^<div/.test(m) && /Farmhand memory log/.test(d.textContent) && d.querySelectorAll("*").length === 1, "/farmmem: one line of text in chat, nothin' built from what's in it");
  A.local.length = 0; try { fits.Action(""); } catch (e) { /* fine */ }
  ok(/^<div/.test(A.local[A.local.length - 1] || ""), "/farmfits: as text too");

  out(fails ? "FAIL (" + fails + ")" : "ALL OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("ERROR", e && e.stack || e); process.exit(1); });
