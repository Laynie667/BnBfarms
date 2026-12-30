// Dec 30: the studio as a pack for the BC Client (tools/studio-pack.mjs → dist/studio/). Laynie: "could we maybe package
// my studio's as "add-ons" the launcher could download and update from the farmhand repo?", for anyone who turns it on.
// Checked here: the pack holds only what it should (never a map layout, the trance library or the publishing tool), every
// file matches the manifest, and the packed studio runs the way the client runs it: fenced (Node's permission model: it
// reads only its own folder, the data folder and the game copy, writes only the data folder, starts no other program),
// with everything it saves landing in the data folder and nothing in the pack changing.
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), http = require("http");
const { execFileSync, spawn } = require("child_process");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const ROOT = path.join(__dirname, ".."), PACK = path.join(ROOT, "dist", "studio");

function ask(port, method, p, body, origin) {
  return new Promise((done) => {
    const headers = {}; if (origin) headers.Origin = origin;
    if (body != null) { headers["Content-Type"] = "text/plain"; headers["Content-Length"] = Buffer.byteLength(body); }
    const req = http.request({ host: "127.0.0.1", port, method, path: p, headers }, (res) => { let s = ""; res.on("data", (c) => (s += c)); res.on("end", () => done({ status: res.statusCode, text: s })); });
    req.on("error", (e) => done({ status: 0, text: String(e.message) }));
    if (body != null) req.write(body); req.end();
  });
}
const hashAll = () => { const o = {}; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else o[path.relative(PACK, f).split(path.sep).join("/")] = crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"); } }; walk(PACK); return o; };

(async () => {
  execFileSync(process.execPath, [path.join(ROOT, "tools/studio-pack.mjs")], { cwd: ROOT, env: { ...process.env, QUIET: "1" }, stdio: "pipe" });
  const M = JSON.parse(fs.readFileSync(path.join(PACK, "manifest.json"), "utf8"));
  const names = Object.keys(M.files);
  ok(M.version && /^[0-9a-f]{16}$/.test(M.hash) && M.run === "studio/server.mjs", "the manifest says its version, its fingerprint and what to run (" + M.version + ", " + names.length + " files)");
  const on = hashAll(); delete on["manifest.json"];
  ok(names.every((n) => on[n] === M.files[n].sha256) && Object.keys(on).length === names.length, "every file in the pack matches the manifest, and nothing's there it doesn't list");
  const crlf = names.filter((n) => { const b = fs.readFileSync(path.join(PACK, n)); return !b.subarray(0, 8000).includes(0) && b.includes("\r\n"); });
  ok(crlf.length === 0, "the pack's text has plain line ends, as git keeps it, so GitHub serves what the manifest says" + (crlf.length ? " (not: " + crlf.join(", ") + ")" : ""));
  ok(!names.some((n) => /(^|\/)(maps|trance|catalogue|game-cache|_refs|_stamps|backup|Backups)\/|local\.json|publish-visor|ledger|record-/i.test(n)), "no map layout, trance library, reference picture, game copy, backup or publishing tool in it");
  ok(["studio/server.mjs", "studio/map/map-studio.js", "studio/web/belly-drawing.js", "studio/web/studio.js", "studio/web/trance.html", "shared/visor.js", "vendor/bcmodsdk.js", "vendor/bcmodsdk-LICENSE.txt"].every((n) => names.includes(n)),
    "...and it has the three studios, the map studio built, the belly drawing, the trance files and the mod kit with its licence");
  ok(!names.some((n) => n.startsWith("studio/map/src/")) && !names.includes("extension/src/belly.js"), "it brings things made already: no map source to build, no Companion source");
  let git = ""; try { git = execFileSync("git", ["ls-files", "studio/maps", "studio/trance"], { cwd: ROOT, encoding: "utf8" }).trim(); } catch (e) { git = "?"; }
  ok(git === "", "(git keeps no layout or trance library either)");

  // ── run it as the client does ──
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bnb-pack-")), DATA = path.join(tmp, "data"), GAME = path.join(tmp, "game");
  fs.mkdirSync(DATA); fs.mkdirSync(path.join(GAME, "Scripts"), { recursive: true });
  fs.writeFileSync(path.join(GAME, "index.html"), "<html><head><title>Bondage Club</title></head><body><p>stand-in game</p></body></html>");
  fs.writeFileSync(path.join(GAME, "Scripts", "Drawing.js"), "// a stand-in game file\n");
  const port = 47000 + Math.floor(Math.random() * 900);
  const before = hashAll();
  const child = spawn(process.execPath, ["--permission", "--allow-fs-read=" + PACK, "--allow-fs-read=" + DATA, "--allow-fs-read=" + GAME, "--allow-fs-write=" + DATA,
    path.join(PACK, "studio", "server.mjs"), GAME, String(port)], { env: { ...process.env, FARM_STUDIO_DATA: DATA, FARM_STUDIO_MAPS: "" }, stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; child.stdout.on("data", (b) => (log += b)); child.stderr.on("data", (b) => (log += b));
  try {
    let up = false; for (let i = 0; i < 60 && !up; i++) { await new Promise((r) => setTimeout(r, 200)); up = (await ask(port, "GET", "/__studio/fits/nothing-here.json")).status === 200; }
    ok(up, "the packed studio starts, fenced " + (up ? "" : log.slice(-400)));
    const own = "http://localhost:" + port;
    const page = await ask(port, "GET", "/");
    ok(page.status === 200 && page.text.includes("/__studio/studio.js") && page.text.includes("stand-in game") && page.text.includes("B&B outfit studio"), "the outfit studio's page: the game's own, with the studio on top");
    const belly = await ask(port, "GET", "/__studio/belly-drawing.js");
    ok(belly.status === 200 && belly.text.includes("window.FarmBelly"), "the belly drawing comes from the pack");
    const map = await ask(port, "GET", "/map"), mapJs = await ask(port, "GET", "/__studio/map-studio.js");
    ok(map.status === 200 && map.text.includes("map-studio.js") && mapJs.status === 200 && mapJs.text.length > 20000 && mapJs.text === fs.readFileSync(path.join(PACK, "studio/map/map-studio.js"), "utf8"), "the map studio: its page, and the one built in the pack");
    const tr = await ask(port, "GET", "/trance"), sh = await ask(port, "GET", "/__shared/visor.js"), sh2 = await ask(port, "GET", "/__shared/drone.js");
    ok(tr.status === 200 && sh.status === 200 && sh2.status === 200, "the trance editor and the files it loads (and what they load)");
    ok(tr.text.includes("window.__studioPack = true"), "...told it's a pack, so pushing to the bot and the farm's visor list step aside");
    ok((await ask(port, "GET", "/__modsdk.js")).text.includes("bcModSdk"), "the mod kit");
    ok((await ask(port, "GET", "/Scripts/Drawing.js")).text.includes("stand-in"), "the game's own files");
    // fits: the farm's own till the player saves theirs, and theirs in the data folder
    const fitWas = fs.readFileSync(path.join(PACK, "studio/fits/belly.json"), "utf8");
    ok((await ask(port, "GET", "/__studio/fits/belly.json")).text === fitWas, "a fit nobody's saved yet: the farm's own");
    const saved = await ask(port, "POST", "/__studio/fits/belly.json", JSON.stringify({ test: 1 }), own);
    ok(saved.status === 200 && fs.readFileSync(path.join(DATA, "fits", "belly.json"), "utf8") === JSON.stringify({ test: 1 }), "a saved fit goes in the data folder");
    ok((await ask(port, "GET", "/__studio/fits/belly.json")).text === JSON.stringify({ test: 1 }), "...and is what's read after");
    ok((await ask(port, "POST", "/__studio/fits/belly.json", "{}", "https://example.com")).status === 403, "a web page can't save one");
    ok((await ask(port, "POST", "/__studio/fits/../../x.json", "{}", own)).status !== 200 && !fs.existsSync(path.join(tmp, "x.json")), "nor can a name climb out");
    // a layout, the trance library, the visor list, the map doc, a catalogue page, a preview: all in the data folder
    const L = JSON.stringify({ map: { tiles: [] }, farm: { spots: {} }, savedAt: "2026-12-30T00:00:00Z" });
    ok((await ask(port, "POST", "/__studio/maps/my-farm.json", L, own)).status === 200 && fs.existsSync(path.join(DATA, "maps", "my-farm.json")), "a map layout goes in the data folder");
    ok((await ask(port, "POST", "/__studio/trance/library.txt", "# mine\n", own)).status === 200 && fs.existsSync(path.join(DATA, "trance", "library.txt")), "the trance library goes in the data folder");
    const VLIB = "=== induction: In\n\nHi {name}.\n\n=== wake: Up\n\nUp.\n\n=== session: For Visors\nvisor: yes\nlevel: deep\ninduction: any\nwake: any\n";
    const vis = await ask(port, "POST", "/__studio/trance/publish-visor", VLIB, own);
    let vj = {}; try { vj = JSON.parse(vis.text); } catch (e) { vj = {}; }
    ok(vis.status === 200 && vj.sessions === 1 && !("github" in vj) && fs.existsSync(path.join(DATA, "trance", "public", "library.txt")), "Publish for visors writes the list into the data folder and never reaches GitHub from a pack (" + vis.status + " " + vis.text.slice(0, 80) + ")");
    ok((await ask(port, "POST", "/__studio/docs/farm-map-decoded.txt", "a plain map\n", own)).status === 200 && fs.existsSync(path.join(DATA, "docs", "farm-map-decoded.txt")), "the map doc goes in the data folder");
    ok((await ask(port, "POST", "/__studio/catalogue/page-1.png", "png", own)).status === 200 && fs.existsSync(path.join(DATA, "catalogue", "page-1.png")), "a catalogue page goes in the data folder");
    ok((await ask(port, "POST", "/__studio/preview/look-1.png", "data:image/png;base64,iVBORw0KGgo=", own)).status === 200 && fs.existsSync(path.join(DATA, "previews", "look-1.png")), "a preview goes in the data folder");
    ok((await ask(port, "GET", "/__studio/farm-now")).status === 404, "there's no bot's books to read in a pack");
    const after = hashAll();
    ok(JSON.stringify(after) === JSON.stringify(before), "nothing in the pack changed");
    ok(!/ERR_ACCESS_DENIED/.test(log), "and the fence never had to stop it " + (/ERR_ACCESS_DENIED/.test(log) ? log.slice(-300) : ""));
  } finally {
    child.kill();
    await new Promise((r) => setTimeout(r, 300));
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* fine */ }
  }
  out(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})().catch((e) => { out("crashed: " + (e && e.stack || e)); process.exit(1); });
