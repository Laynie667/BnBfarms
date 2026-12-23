// ADD-ONS IN ONE CLICK (Dec 23). Laynie: "BC plus was removed from FUSAM loader, so it might be helpful to maybe build
// something that installs BC plus and the other addons as a clickable button in the farmhand companion". Settings ›
// 🧩 Add-ons and links: Install puts BC+ on the page from its author's own site, fingerprinted to the copy the farm checked, and
// it loads by itself every time after; never twice, never from a stored address, even with the farm part switched off.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { if (!c) fails++; out(m + " -> " + !!c); };
const src = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");
const SRC = "https://seles84.github.io/bc-plus/bcplus.js";
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, "../shared/bcplus-rules.json"), "utf8"));

async function boot(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.console.log = () => {};
  w.CurrentScreen = "ChatRoom";
  w.Player = { MemberNumber: 500, Name: "Moo", Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: 260239 }];
  w.ServerSend = (ev, d) => sent.push([ev, d]);
  w.ChatRoomMessage = () => {}; w.ChatRoomSendLocal = () => {}; w.CommandCombine = () => {};
  w.fetch = async () => ({ ok: false, status: 404 });
  if (o.want) w.localStorage.setItem("fhc-addons", JSON.stringify(o.want));
  if (o.off) w.localStorage.setItem("fhc-prefs@500", JSON.stringify({ off: true }));
  if (o.bcp) w.BCPlus = { version: { major: 0, minor: 14, patch: 0 }, loaded: true };
  if (o.tag) { const s = w.document.createElement("script"); s.src = SRC + "?_=123"; w.document.head.appendChild(s); }
  if (o.ua) Object.defineProperty(w.navigator, "userAgent", { value: o.ua, configurable: true });
  if (o.touch) Object.defineProperty(w.navigator, "maxTouchPoints", { value: o.touch, configurable: true });
  const copied = [];
  if (!o.noClip) Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (t) => { copied.push(t); } }, configurable: true });
  if (o.disp) w.FarmhandDispensary = { version: o.disp };
  if (o.client) w.__bccAgent = Object.freeze({});
  w.eval(src);
  return { w, D: w.document, sent, copied };
}
const ours = (w) => [...w.document.querySelectorAll("script[data-fhc-addon]")];
async function openPage(w) {
  const D = w.document;
  D.getElementById("fhc-btn").click(); await wait(50);
  D.querySelector('#fhc-panel button[aria-label="Settings"]').click(); await wait(50);
  const nav = [...D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Add-ons/.test(b.textContent));
  if (nav) nav.click(); await wait(50);
  return !!nav;
}
const text = (w) => w.document.getElementById("fhc-panel").textContent;
const button = (w, re) => [...w.document.querySelectorAll("#fhc-panel button")].find((b) => re.test(b.textContent.trim()));

(async () => {
  // all nine start together: each waits out the 5 seconds before loadin'
  const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
  const [A, B, C, Dd, E, F, H, I, J] = await Promise.all([
    boot({ ua: WIN }), boot({ want: ["bcplus"] }), boot({ want: ["bcplus"], bcp: true }), boot({ want: ["bcplus"], tag: true }),
    boot({ want: ["bcplus"], off: true }), boot({ want: ["https://evil.example/x.js", "evil"] }),
    boot({ ua: MAC, disp: "0.32.0", client: true }), boot({ ua: IPHONE, noClip: true }), boot({ ua: MAC, touch: 5 }),
  ]);
  await wait(6000);

  // ── nothin' wanted: nothin' loaded; the page and the Install button ──
  ok(ours(A.w).length === 0, "nothin' installed: nothin' put on the page");
  ok(await openPage(A.w), "Settings has a 🧩 Add-ons and links page");
  let t = text(A.w);
  ok(/BC\+ · Bondage Club Plus/.test(t) && /not installed/.test(t), "...BC+ listed, not installed");
  ok(/dropped it on Dec 16, 2026/.test(t) && /contracts run on it/.test(t), "...sayin' FUSAM dropped it and that the farm's contracts need it");
  ok(/without names or member numbers/.test(t), "...and plainly what BC+ itself sends home");
  ok(/DOGS and Littlish Club/.test(t) && /took the files down/.test(t), "...and why Zoi's two aren't offered");
  button(A.w, /^Install BC\+$/).click(); await wait(50);
  let tags = ours(A.w);
  ok(tags.length === 1 && tags[0].src === SRC, "Install: BC+ goes on the page straight away, from its author's own site (" + (tags[0] && tags[0].src) + ")");
  ok(tags[0] && /^sha384-[A-Za-z0-9+/]{64}$/.test(tags[0].integrity) && tags[0].crossOrigin === "anonymous", "...fingerprinted to the copy the farm checked (" + (tags[0] && tags[0].integrity) + ")");
  ok(tags[0] && tags[0].parentNode === A.D.head, "...in the page's head, like its own installer");
  ok(A.w.localStorage.getItem("fhc-addons") === '["bcplus"]', "...and remembered on this computer, for every account on it");
  ok(/loadin'…/.test(text(A.w)), "...the page says it's loadin'");
  A.w.BCPlus = { version: { major: 0, minor: 14, patch: 0 }, loaded: true };
  tags[0].dispatchEvent(new A.w.Event("load")); await wait(50);
  t = text(A.w);
  ok(/on · v0\.14\.0/.test(t) && button(A.w, /^Take it out$/), "loaded: on, with its version, and a way to take it out");
  ok(!button(A.w, /^Install BC\+$/), "...no Install button once it's on");
  button(A.w, /^Take it out$/).click(); await wait(50);
  ok(A.w.localStorage.getItem("fhc-addons") === "[]", "Take it out: not remembered any more");
  ok(/gone after your next reload/.test(text(A.w)), "...and it says it's gone after a reload (a page can't let go of a script it's run)");

  // ── wanted: it loads by itself a few seconds in ──
  tags = ours(B.w);
  ok(tags.length === 1 && tags[0].src === SRC && tags[0].integrity === ours(A.w)[0].integrity, "wanted on this computer: it loads by itself after the page opens");
  tags[0].dispatchEvent(new B.w.Event("error")); await wait(50);
  ok(ours(B.w).length === 0, "...a file that didn't load (offline, blocked, or changed since it was checked) is taken off the page");
  await openPage(B.w);
  t = text(B.w);
  ok(/didn't load/.test(t) && /only loads the copy it checked \(v0\.14\.0\)/.test(t), "...the page says so, and why it might be");
  ok(button(B.w, /^Try again$/), "...with Try again");
  B.D.querySelector('#fhc-panel button[aria-label="Settings"]');
  const nav = [...B.D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Setup check/.test(b.textContent));
  nav.click(); await wait(50);
  ok(/BC\+ didn't load: Settings › 🧩 Add-ons and links says why/.test(text(B.w)), "the setup check says BC+ didn't load, and where to look");
  [...B.D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Add-ons/.test(b.textContent)).click(); await wait(50);
  button(B.w, /^Try again$/).click(); await wait(50);
  ok(ours(B.w).length === 1, "Try again: on the page again");

  // ── never twice ──
  ok(ours(C.w).length === 0, "BC+ already here (a userscript, or FUSAM if it comes back): not loaded a second time");
  await openPage(C.w);
  ok(/already here · v0\.14\.0/.test(text(C.w)), "...and the page says it's already here");
  ok(ours(Dd.w).length === 0, "BC+'s own installer's tag already on its way down: not loaded a second time");

  // ── the farm part off: still loads (the player's own pick) ──
  ok(ours(E.w).length === 1, "with the Companion's farm part switched off, a wanted add-on still loads");

  // ── only from the list ──
  ok(ours(F.w).length === 0 && F.D.querySelectorAll("script[src]").length === 0, "a stored web address (or an unknown name) loads nothin': only the list in the Companion");

  // ── the farm's links and the BC Client's (Dec 23: "the repo links for the dispensary, companion, and the launchers too
  // - for easy copy and pasting, and maybe some succint instructions for installing the launcher per system") ──
  {
    const RAW = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/";
    const vals = [...A.D.querySelectorAll("#fhc-panel input.fhc-link")].map((i) => i.value);
    ok(JSON.stringify(vals) === JSON.stringify([RAW + "farmhand-companion.user.js", RAW + "farmhand-dispensary.user.js", "https://github.com/Laynie667/BnBfarms#install",
      "https://github.com/Laynie667/bc-client/releases/latest", "https://github.com/Laynie667/bc-client/blob/main/docs/GUIDE.md", "https://github.com/Laynie667/bc-client"]),
      "links: the Companion, the Dispensary, the farm's page, the BC Client's newest download, its picture guide and its page (" + vals.length + ")");
    ok(/How to set it up/.test(text(A.w)) && /Step by step, with pictures/.test(text(A.w)), "...the guide says what it shows");
    ok([...A.D.querySelectorAll("#fhc-panel input.fhc-link")].every((i) => i.readOnly), "...each in a box you can select but not change");
    const copies = [...A.D.querySelectorAll("#fhc-panel button")].filter((b) => b.textContent.trim() === "Copy");
    ok(copies.length === 6, "...each with Copy");
    copies[3].click(); await wait(30);
    ok(A.copied[0] === "https://github.com/Laynie667/bc-client/releases/latest" && copies[3].textContent === "Copied ✔", "Copy: the link goes to the clipboard, and it says so");
    const opens = [...A.D.querySelectorAll("#fhc-panel a.fhc-pill")].filter((a) => a.textContent === "Open");
    ok(opens.length === 6 && opens.every((a) => a.target === "_blank" && /noopener/.test(a.rel)), "...and Open, in a new tab");
    t = text(A.w);
    ok(/You have v\d+\.\d+\.\d+\./.test(t) && /Not in this browser\./.test(t), "the Companion's version; no Dispensary here, said so");
    ok(/In the BC Client you don't need Tampermonkey/.test(t), "...and that the BC Client doesn't need Tampermonkey");
    const first = A.D.querySelector("#fhc-panel .fhc-steps");
    ok(first && first.dataset.sys === "windows" && /Windows \(this computer\)/.test(first.textContent) && /More info, then Run anyway/.test(first.textContent), "on Windows: Windows' steps first, with gettin' past its warning");
    const more = A.D.querySelector("#fhc-panel details.fhc-steps-more");
    ok(more && !more.open && [...more.querySelectorAll(".fhc-steps")].map((x) => x.dataset.sys).join() === "mac,linux", "...Mac and Linux folded under Other computers");

    await openPage(H.w);
    const hf = H.D.querySelector("#fhc-panel .fhc-steps"), ht = text(H.w);
    ok(hf && hf.dataset.sys === "mac" && /mac-arm64/.test(hf.textContent) && /Privacy & Security/.test(hf.textContent) && /Always Allow/.test(hf.textContent), "on a Mac: Mac's steps first (which file, Open Anyway, Always Allow)");
    ok(/You have v0\.32\.0\./.test(ht), "...a Dispensary here: its version");
    ok(/You're playin' in it right now/.test(ht), "...and in the BC Client, it says so");
    ok(/sudo apt install/.test(ht) && /sudo dnf install/.test(ht) && /Ubuntu 24 or newer: use the \.deb/.test(ht), "Linux's steps: the .deb, the .rpm, and the AppImage's catch");

    await openPage(I.w);
    ok(/Not for phones yet/.test(text(I.w)) && I.D.querySelector("#fhc-panel details.fhc-steps-more").open && I.D.querySelectorAll("#fhc-panel .fhc-steps-more .fhc-steps").length === 3, "on a phone: not for phones yet, and all three computers' steps open");
    const ic = [...I.D.querySelectorAll("#fhc-panel button")].find((b) => b.textContent.trim() === "Copy");
    ic.click(); await wait(30);
    ok(ic.textContent === "Selected: copy it", "no clipboard: the link is selected instead, to copy by hand");
    await openPage(J.w);
    ok(/Not for phones yet/.test(text(J.w)), "an iPad askin' for the desktop site (it says Macintosh, but it's touch): a phone");
  }

  // ── the setup check, with nothin' installed ──
  {
    const G = await boot(); await wait(2500);
    G.D.getElementById("fhc-btn").click(); await wait(50);
    G.D.querySelector('#fhc-panel button[aria-label="Settings"]').click(); await wait(50);
    [...G.D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Setup check/.test(b.textContent)).click(); await wait(50);
    ok(/No BC\+ here: the farm's contracts run on it\. FUSAM doesn't list it any more; Settings › 🧩 Add-ons and links puts it in with one click\./.test(text(G.w)), "setup check without BC+: says where to get it");
  }

  // ── the source ──
  const mod = fs.readFileSync(path.join(__dirname, "../extension/src/addonload.js"), "utf8");
  ok(new RegExp('version: "' + rules.bcplusVersion.replace(/\./g, "\\.") + '"').test(mod), "the BC+ it loads is the BC+ the farm's contracts were checked against (" + rules.bcplusVersion + ")");
  ok(!/LS\.getItem\(KEY\)[^;]*src|\.src = (?!a\.src)/.test(mod), "the script's address only ever comes from the list");
  const all = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");
  ok(/seles84\.github\.io\/bc-plus\/bcplus\.js/.test(all) && !/furryzoi\.github\.io/i.test(all), "built in: BC+'s address, and no dead ones");

  out(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
