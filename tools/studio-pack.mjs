// node tools/studio-pack.mjs        makes dist/studio/: the studio as a pack the BC Client downloads (Dec 30, Laynie: "could
// we maybe package my studio's as "add-ons" the launcher could download and update from the farmhand repo?", for anyone
// who turns it on). build.mjs runs it too.
//
// What goes in: only files git keeps (so nothing that's only on this computer can slip in: the map layouts know where
// every trap is, the trance library is hers, the reference pictures and the game copy aren't ours to share), and of
// those, only what the three studios need:
//   studio/server.mjs, studio/trance-routes.mjs, studio/map/routes.mjs + map.css, studio/web/*, studio/fits/* (the farm's
//   own fits, used till a player saves their own)
//   studio/map/map-studio.js   the map studio, built here (a pack never builds anything)
//   studio/web/belly-drawing.js   the Companion's belly drawing, cut from extension/src/belly.js as the studio serves it
//   shared/*.js                the trance files the editor loads, and what they load
//   vendor/bcmodsdk.js         the game's mod kit (MIT, its licence beside it)
// What never goes in: the publishing tool (tools/publish-visor.mjs: putting the visor list on GitHub stays hers), the
// map layouts, the trance library, anything git doesn't keep.
// manifest.json lists every file with its sha256; the client checks each one before it runs anything.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, posix } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist", "studio");
const tracked = new Set(execFileSync("git", ["ls-files", "studio", "shared"], { cwd: ROOT, encoding: "utf8" }).split("\n").map((s) => s.trim()).filter(Boolean));
const NEVER = /(^|\/)(maps|trance|catalogue|game-cache|_refs|_stamps)\/|(^|\/)local\.json$|publish-visor/;

const files = new Map();   // path in the pack -> content (Buffer or string)
function take(rel) {
  if (!tracked.has(rel)) throw new Error(rel + " isn't kept by git, so it can't go in the pack");
  if (NEVER.test(rel)) throw new Error(rel + " must never go in the pack");
  // (the fits as git has them: what the sliders save on this computer stays out of releases, so out of the pack too)
  files.set(rel, rel.startsWith("studio/fits/") ? execFileSync("git", ["show", "HEAD:" + rel], { cwd: ROOT, maxBuffer: 1 << 24 }) : readFileSync(join(ROOT, rel)));
}
for (const f of ["studio/server.mjs", "studio/trance-routes.mjs", "studio/map/routes.mjs", "studio/map/map.css"]) take(f);
for (const f of tracked) if (/^studio\/web\/[^/]+$/.test(f) || /^studio\/fits\/[^/]+\.json$/.test(f)) take(f);

// the shared files: what the trance editor asks for (/__shared/<name>.js), and whatever those import
const want = ["trance-script.js", "trance-starter.js", "visor.js"];
for (let i = 0; i < want.length; i++) {
  const rel = "shared/" + want[i]; take(rel);
  for (const m of String(files.get(rel)).matchAll(/(?:from|import)\s*\(?\s*["']\.\/([a-z0-9-]+\.js)["']/g)) if (!want.includes(m[1])) want.push(m[1]);
}

// the map studio, built (as studio/map/routes.mjs builds it, without the source map)
const esbuild = await import("esbuild");
const built = await esbuild.build({ entryPoints: [join(ROOT, "studio/map/src/main.tsx")], bundle: true, write: false, format: "iife", target: "es2020",
  jsx: "automatic", jsxImportSource: "preact", logLevel: "silent", absWorkingDir: ROOT, legalComments: "inline" });
files.set("studio/map/map-studio.js", "// The B&B map studio, built from studio/map/src by tools/studio-pack.mjs. Preact (MIT) is inside.\n" + built.outputFiles[0].text);

// the belly drawing, exactly as studio/server.mjs serves it from extension/src/belly.js
{
  const src = readFileSync(join(ROOT, "extension/src/belly.js"), "utf8"), a = src.indexOf("// >>> belly drawing"), b = src.indexOf("// <<< belly drawing");
  if (a < 0 || b < 0) throw new Error("the belly drawing block isn't marked in extension/src/belly.js");
  files.set("studio/web/belly-drawing.js", "(() => {\n" + src.slice(a, b) + "\nwindow.FarmBelly = { SIZES, bellyCanvas, bellyPlace, bellyPose, skinPatch, skinGate, FALLBACK };\n})();\n");
}

// the mod kit, for an add-on the studio loads that doesn't bring its own (SCE)
{
  const kit = join(ROOT, "node_modules/bondage-club-mod-sdk");
  files.set("vendor/bcmodsdk.js", readFileSync(join(kit, "dist/bcmodsdk.js")));
  files.set("vendor/bcmodsdk-LICENSE.txt", "bondage-club-mod-sdk " + JSON.parse(readFileSync(join(kit, "package.json"), "utf8")).version + ", by Jomshir98\n\n" + readFileSync(join(kit, "LICENSE"), "utf8"));
}

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
files.set("README.txt", [
  "The B&B Farm studio, as a pack for the BC Client (made by tools/studio-pack.mjs; don't edit it here).",
  "The outfit studio, the map studio and the trance editor. The client downloads this folder, checks every file against",
  "manifest.json, and runs studio/server.mjs on this computer only, fenced: it reads only its own folder and its data",
  "folder, writes only the data folder (FARM_STUDIO_DATA), and can't start other programs.",
  "",
].join("\n"));

// write it: the old pack goes, the new one comes, and the manifest last
const list = [...files.keys()].sort();
const entries = {}, whole = createHash("sha256");
// Text goes in with plain line ends (\n), the way git keeps it (.gitattributes: text=auto eol=lf): a file saved on
// Windows with \r\n would otherwise be fingerprinted one way here and served another way by GitHub, and the client
// would turn the whole pack down. (Text = no zero byte in its first 8000, git's own test.)
const isText = (b) => !b.subarray(0, 8000).includes(0);
for (const rel of list) {
  let buf = Buffer.isBuffer(files.get(rel)) ? files.get(rel) : Buffer.from(files.get(rel), "utf8");
  if (isText(buf) && buf.includes("\r\n")) buf = Buffer.from(buf.toString("latin1").replace(/\r\n/g, "\n"), "latin1");
  files.set(rel, buf);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  entries[rel] = { sha256, size: buf.length };
  whole.update(rel + "\0" + sha256 + "\n");
}
const manifest = { name: "B&B Farm studio", version: pkg.versions.studio, hash: whole.digest("hex").slice(0, 16),
  run: "studio/server.mjs", pages: { outfit: "/", map: "/map", trance: "/trance" }, files: entries };
const text = JSON.stringify(manifest, null, 1) + "\n";
const was = existsSync(join(OUT, "manifest.json")) ? readFileSync(join(OUT, "manifest.json"), "utf8") : "";
if (was === text && list.every((rel) => existsSync(join(OUT, rel)))) { if (!process.env.QUIET) console.log("studio pack: unchanged (" + list.length + " files)"); process.exit(0); }
rmSync(OUT, { recursive: true, force: true });
for (const rel of list) { const f = join(OUT, ...rel.split(posix.sep)); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, files.get(rel)); }
writeFileSync(join(OUT, "manifest.json"), text);
const kb = Math.round(Object.values(entries).reduce((n, e) => n + e.size, 0) / 1024);
console.log("studio pack " + manifest.version + " (" + manifest.hash + "): " + list.length + " files, " + kb + " KB in dist/studio/");
export { };
