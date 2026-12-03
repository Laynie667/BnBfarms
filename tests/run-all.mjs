// npm test → builds, then runs every *.test.cjs in this folder, several at a time (TEST_JOBS, or half the PC's threads,
// 4 to 10).
// Each test prints "what I checked -> result". Any line showin' "false" counts as a failure.
// A file that fails while the others are runnin' is run again on its own: a few tests lean on real timers, and under
// load they can miss by a beat (Nov 3). Only a file that fails on its own too is a real failure.
//   node tests/run-all.mjs            build, then everything
//   node tests/run-all.mjs --no-build everything, as built
//   node tests/run-all.mjs nursery    just the files with "nursery" in the name
// THE SLOW ONES FIRST (Dec 2): how long each file took is kept in tests/out/timings.json (not in git), and the next run
// starts the slowest first, so the run doesn't end on one long file runnin' alone. A new file counts as slow.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { cpus } from "node:os";

const args = process.argv.slice(2), only = args.filter((a) => !a.startsWith("--"));
if (!args.includes("--no-build")) execFileSync("node", ["build.mjs"], { stdio: "ignore" });
const TIMINGS = "tests/out/timings.json";
let took = {}; try { took = JSON.parse(readFileSync(TIMINGS, "utf8")) || {}; } catch (e) { took = {}; }
const guess = (f) => (typeof took[f] === "number" ? took[f] : 1e9);
const files = readdirSync("tests").filter((f) => f.endsWith(".test.cjs") && (!only.length || only.some((o) => f.includes(o)))).sort().sort((a, b) => guess(b) - guess(a));
// (most files spend their time waitin' on the farm's own timers, not workin': up to ten at once on a big enough PC)
const AT_ONCE = Number(process.env.TEST_JOBS || Math.max(4, Math.min(10, Math.floor(cpus().length / 2))));

function run(f) {
  return new Promise((done) => {
    const at = Date.now(), p = spawn("node", ["tests/" + f]); let out = "", err = "";
    const t = setTimeout(() => p.kill(), 600000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => {
      clearTimeout(t);
      const lines = out.split("\n").filter((l) => l.includes("->"));
      const bad = lines.filter((l) => /(^|\s)false(\s|$)/.test(l));
      done({ f, lines, bad, crashed: code !== 0 && !bad.length, err, ms: Date.now() - at });
    });
  });
}
const started = Date.now(), results = [];
let next = 0;
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < files.length) { const f = files[next++]; results.push(await run(f)); process.stdout.write("."); } }));
process.stdout.write("\n");
// how long each took, under the same load, for next time's order
for (const r of results) took[r.f] = r.ms;
try { mkdirSync("tests/out", { recursive: true }); writeFileSync(TIMINGS, JSON.stringify(took, null, 1)); } catch (e) { /* only the order next time */ }
const slowest = results.slice().sort((a, b) => b.ms - a.ms).slice(0, 5).map((r) => r.f.replace(/\.test\.cjs$/, "") + " " + Math.round(r.ms / 1000) + "s");
// anything that failed under load, again on its own
let flaky = 0; const shaky = [];   // which ones, and the check that missed: worth fixin' for good
for (const r of results.filter((r) => r.bad.length || r.crashed)) {
  const again = await run(r.f);
  if (!again.bad.length && !again.crashed) { flaky++; shaky.push(r.f + (r.bad[0] ? ": " + r.bad[0].slice(0, 90) : " (crashed)")); r.bad = []; r.crashed = false; }
  else Object.assign(r, again);
}
let problems = 0;
for (const r of results.sort((a, b) => a.f.localeCompare(b.f))) {
  if (!r.bad.length && !r.crashed) continue;
  process.stdout.write("\n▶ " + r.f + "\n");
  for (const l of r.bad) { problems++; process.stdout.write("  ❌ " + l.slice(0, 200) + "\n"); }
  if (r.crashed) { problems++; process.stdout.write("  ❌ crashed:\n" + r.err.slice(0, 800) + "\n"); }
}
const checks = results.reduce((n, r) => n + r.lines.length, 0), mins = ((Date.now() - started) / 60000).toFixed(1);
console.log("\n" + files.length + " files, " + checks + " checks, " + mins + " min" + (flaky ? " (" + flaky + " passed on a second, solo run)" : ""));
console.log("  slowest: " + slowest.join(", "));
for (const x of shaky) console.log("  ~ " + x);
console.log(problems ? problems + " problem(s) found." : "✅ Everything passed.");
process.exit(problems ? 1 : 0);
