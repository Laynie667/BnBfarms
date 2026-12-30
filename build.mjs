// npm run build  → makes dist/farmhand-bot.user.js and dist/farmhand-companion.user.js
// npm run watch  → same, and rebuilds every time you save a file
import * as esbuild from "esbuild";
import { readFileSync, readdirSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { resolve, basename } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));

// THE DRAWING'S FINGERPRINT (Nov 23, #44): the Companion saves fitted pieces in each player's browser, stamped with this.
// It's taken from the drawing code itself, so any change to how a piece is fitted (or how the fits are saved) throws the
// old ones away and they're fitted fresh, and a Companion update that doesn't touch the drawing keeps them.
const DRAWING_FILES = ["studio/web/body-engine.js", "studio/web/breasts-drawing.js", "studio/web/cock-drawing.js", "studio/web/fit-store.js", "extension/src/belly.js"];
const drawingHash = createHash("sha1").update(DRAWING_FILES.map((f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n")).join("\n\u0000\n")).digest("hex").slice(0, 12);

// The bot lives in bot/src/parts/, in folders by topic (core, farm, traps …), one piece per file. They're pieces of
// one big function, so they're joined back together in FILE-NAME order (00-open.js … 18-boot.js), whatever folder
// each is in, before bundling. Two files can't share a name.
const PARTS_DIR = "bot/src/parts";
const partFiles = () => {
  const files = readdirSync(PARTS_DIR, { recursive: true }).map((f) => f.replace(/\\/g, "/")).filter((f) => f.endsWith(".js"))
    .sort((a, b) => (basename(a) < basename(b) ? -1 : basename(a) > basename(b) ? 1 : 0));
  const twice = files.filter((f, i) => files.findIndex((g) => basename(g) === basename(f)) !== i);
  if (twice.length) throw new Error("two bot parts with the same name: " + twice.join(", "));
  return files;
};
const botParts = {
  name: "bot-parts",
  setup(build) {
    build.onResolve({ filter: /^farmhand-bot-parts$/ }, () => ({ path: "farmhand-bot-parts", namespace: "bot-parts" }));
    build.onLoad({ filter: /.*/, namespace: "bot-parts" }, () => {
      const files = partFiles();
      return {
        contents: files.map((f) => readFileSync(PARTS_DIR + "/" + f, "utf8")).join(""),
        resolveDir: resolve("bot/src"),
        watchFiles: files.map((f) => resolve(PARTS_DIR, f)),
        watchDirs: [...new Set(files.map((f) => resolve(PARTS_DIR, f, "..")))],   // (a new file in a folder rebuilds too)
        loader: "js",
      };
    });
  },
};

const targets = [
  { name: "bot",       entry: "farmhand-bot-parts",     header: "bot/header.txt",       out: "dist/farmhand-bot.user.js",       version: pkg.versions.bot, plugins: [botParts] },
  { name: "companion", entry: "extension/src/index.js", header: "extension/header.txt", out: "dist/farmhand-companion.user.js", version: pkg.versions.companion },
  // The Farmhand's Dispensary: doses from crafted items, anywhere in the club; stands on its own, works with the farm
  { name: "dispensary", entry: "dispensary/src/index.js", header: "dispensary/header.txt", out: "dist/farmhand-dispensary.user.js", version: pkg.versions.dispensary },
  // The Farmhand's Deed (Dec 24): the farm's own rules, contracts and key ring, in TypeScript with Preact (deed/tsconfig.json)
  { name: "deed", entry: "deed/src/index.ts", header: "deed/header.txt", out: "dist/farmhand-deed.user.js", version: pkg.versions.deed,
    extra: { jsx: "automatic", jsxImportSource: "preact", tsconfig: "deed/tsconfig.json" } },
  // the Farm Watcher: a stand-alone diagnostics recorder for a player's game (not part of the bot)
  { name: "watcher",   entry: "watcher/index.js",       header: "watcher/header.txt",   out: "dist/farm-watcher.user.js",       version: pkg.versions.watcher },
];

// Add-ons: every folder in addons/ with an addon.json becomes dist/farmhand-<name>.user.js
// (separate scripts that run on the bot's computer and plug into the bot; folders starting with _ are shared code)
const addonHeader = readFileSync("addons/_lib/header.txt", "utf8");
for (const dir of readdirSync("addons", { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name.startsWith("_") || !existsSync("addons/" + dir.name + "/addon.json")) continue;
  const meta = JSON.parse(readFileSync("addons/" + dir.name + "/addon.json", "utf8"));
  targets.push({ name: "add-on " + dir.name, entry: "addons/" + dir.name + "/index.js", out: "dist/farmhand-" + dir.name + ".user.js", version: meta.version, private: !!meta.private,
    // the part tells the bot the version in its addon.json (Nov 4: they'd said 1.0.0 for months while the release bumped
    // the file; the Dashboard's Bot parts tab shows this one)
    define: { __ADDON_VERSION__: JSON.stringify(meta.version) },
    // a private add-on (addons/private-*) never auto-updates from GitHub: it isn't there
    headerText: (meta.private ? addonHeader.replace(/^\/\/ @(updateURL|downloadURL|homepageURL).*\r?\n/gm, "") : addonHeader)
      .replace("{{LABEL}}", meta.label).replace("{{DESCRIPTION}}", meta.description || "") });
}

mkdirSync("dist", { recursive: true });
const watch = process.argv.includes("--watch");

for (const t of targets) {
  // auto-updates: Tampermonkey checks the same file on GitHub and updates when the version goes up
  const header = (t.headerText || readFileSync(t.header, "utf8")).replace("{{VERSION}}", t.version).replace(/{{FILE}}/g, basename(t.out));
  const options = {
    entryPoints: [t.entry],
    bundle: true,
    format: "iife",
    target: "es2020",
    charset: "ascii",   // emoji and accents written as \u escapes: the scripts read right whatever encoding the browser guesses at install
    legalComments: "none",
    banner: { js: header },
    define: Object.assign({ __FARMHAND_VERSION__: JSON.stringify(t.version), __COMPANION_VERSION__: JSON.stringify(pkg.versions.companion), __DRAWING_HASH__: JSON.stringify(drawingHash) }, t.define || {}),   // (the bot knows which Companion came out with it)
    outfile: t.out,
    plugins: t.plugins || [],
    logLevel: "info",
    ...(t.extra || {}),
  };
  if (watch) await (await esbuild.context(options)).watch();
  else await esbuild.build(options);
}
// the newest of each script, for "a newer one's out" (Dec 2, Laynie: "update nudge, yes"): the Companion and the bot read
// this from GitHub every few hours, since Tampermonkey only looks about once a day. A private add-on is never in it.
const newest = {};
for (const t of targets) if (!t.private) newest[basename(t.out)] = t.version;
const versionsJson = JSON.stringify(newest, null, 1) + "\n";
if (!existsSync("dist/versions.json") || readFileSync("dist/versions.json", "utf8") !== versionsJson) writeFileSync("dist/versions.json", versionsJson);
// (Dec 30) the studio as a pack for the BC Client: dist/studio/ (tools/studio-pack.mjs)
if (!watch) execFileSync(process.execPath, ["tools/studio-pack.mjs"], { stdio: "inherit", env: { ...process.env, QUIET: "1" } });
const addonCount = targets.filter((t) => t.name.startsWith("add-on ")).length;
if (!watch) console.log("✅ Built bot v" + pkg.versions.bot + ", companion v" + pkg.versions.companion + ", watcher v" + pkg.versions.watcher + ", dispensary v" + pkg.versions.dispensary + ", deed v" + pkg.versions.deed +
  (addonCount ? " and " + addonCount + " add-on(s)" : "") + " into dist/");
