// ADD-ONS IN ONE CLICK (Dec 23; Dec 25 the Deed in BC+'s place). Laynie, Dec 23: "BC plus was removed from FUSAM loader,
// so it might be helpful to maybe build something that installs BC plus and the other addons as a clickable button in the
// farmhand companion"; Dec 25: "let's swap the bc plus install for the deeds install, and links". Settings › 🧩 Add-ons and
// links: Install fetches The Farmhand's Deed fresh from the farm's repo and puts it on the page (only if it's the Deed's own
// file), and it loads by itself every time after; never twice, never from a stored address, even with the farm part off.
// A browser that had BC+ from here: taken off its list, said once.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { if (!c) fails++; out(m + " -> " + !!c); };
const src = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");
const SRC = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-deed.user.js";
const DEED = "// ==UserScript==\n// @name         BnB Farm \u2014 The Farmhand's Deed\n// ==/UserScript==\nwindow.FarmhandDeed = Object.freeze({ version: \"0.15.0\" });\n";
// the farm's repo, as this test's pretend internet: "deed" the Deed's file, "html" some other page, else a 404
const net = (kind, asked) => async (url) => { asked && asked.push(String(url));
  if (String(url).startsWith(SRC) && kind === "deed") return { ok: true, status: 200, text: async () => DEED };
  if (String(url).startsWith(SRC) && kind === "html") return { ok: true, status: 200, text: async () => "<html>Rate limited</html>" };
  return { ok: false, status: 404 }; };

async function boot(o) {
  o = o || {};
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "dangerously", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, sent = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.console.log = () => {};
  w.CurrentScreen = "ChatRoom";
  w.Player = { MemberNumber: 500, Name: "Moo", Appearance: [] };
  w.ChatRoomCharacter = [w.Player, { MemberNumber: 260239 }];
  w.ServerSend = (ev, d) => sent.push([ev, d]);
  w.ChatRoomMessage = () => {}; w.ChatRoomSendLocal = () => {}; w.CommandCombine = () => {};
  o.asked = []; w.fetch = net(o.net || "deed", o.asked);
  if (o.want) w.localStorage.setItem("fhc-addons", JSON.stringify(o.want));
  if (o.off) w.localStorage.setItem("fhc-prefs@500", JSON.stringify({ off: true }));
  if (o.have) w.FarmhandDeed = Object.freeze({ version: o.have });
  if (o.ua) Object.defineProperty(w.navigator, "userAgent", { value: o.ua, configurable: true });
  if (o.touch) Object.defineProperty(w.navigator, "maxTouchPoints", { value: o.touch, configurable: true });
  const copied = [];
  if (!o.noClip) Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (t) => { copied.push(t); } }, configurable: true });
  if (o.disp) w.FarmhandDispensary = { version: o.disp };
  if (o.client) w.__bccAgent = Object.freeze({});
  w.eval(src);
  return { w, D: w.document, sent, copied, asked: o.asked, o };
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
  const [A, B, C, Dd, E, F, H, I, J, K] = await Promise.all([
    boot({ ua: WIN }), boot({ want: ["deed"], net: "none" }), boot({ want: ["deed"], have: "0.14.0" }), boot({ want: ["deed"], net: "html" }),
    boot({ want: ["deed"], off: true }), boot({ want: ["https://evil.example/x.js", "evil"] }),
    boot({ ua: MAC, disp: "0.32.0", client: true }), boot({ ua: IPHONE, noClip: true }), boot({ ua: MAC, touch: 5 }), boot({ want: ["bcplus"] }),
  ]);
  await wait(6000);

  // ── nothin' wanted: nothin' loaded; the page and the Install button ──
  ok(ours(A.w).length === 0 && !A.asked.some((u) => u.startsWith(SRC)), "nothin' installed: nothin' fetched, nothin' put on the page");
  ok(await openPage(A.w), "Settings has a 🧩 Add-ons and links page");
  let t = text(A.w);
  ok(/The Farmhand's Deed · the farm's own rules and contracts/.test(t) && /not installed/.test(t), "...the Deed listed, not installed");
  ok(/takes BC\+'s place here/.test(t) && /BC\+ isn't offered here since Dec 25/.test(t) && !/Install BC\+/.test(t), "...in BC+'s place: no BC+ to install");
  ok(/Tampermonkey would update to/.test(t), "...and plainly where it comes from");
  ok(/DOGS and Littlish Club/.test(t) && /took the files down/.test(t), "...and why Zoi's two aren't offered");
  button(A.w, /^Install The Farmhand's Deed$/).click(); await wait(80);
  let tags = ours(A.w);
  ok(A.asked.some((u) => u.startsWith(SRC)), "Install: fetched fresh from the farm's own repo");
  ok(tags.length === 1 && tags[0].dataset.fhcAddon === "deed" && /The Farmhand's Deed/.test(tags[0].textContent) && tags[0].parentNode === A.D.head, "...put on the page as the script's text (GitHub serves it as plain text), in the head");
  ok(A.w.FarmhandDeed && A.w.FarmhandDeed.version === "0.15.0", "...and it runs: the Deed's here");
  ok(A.w.localStorage.getItem("fhc-addons") === '["deed"]', "...remembered on this computer, for every account on it");
  t = text(A.w);
  ok(/on · v0\.15\.0/.test(t) && button(A.w, /^Take it out$/), "loaded: on, with its version, and a way to take it out");
  ok(!button(A.w, /^Install The Farmhand's Deed$/), "...no Install button once it's on");
  button(A.w, /^Take it out$/).click(); await wait(50);
  ok(A.w.localStorage.getItem("fhc-addons") === "[]", "Take it out: not remembered any more");
  ok(/gone after your next reload/.test(text(A.w)), "...and it says it's gone after a reload (a page can't let go of a script it's run)");

  // ── wanted, but GitHub can't be reached ──
  ok(ours(B.w).length === 0 && B.asked.some((u) => u.startsWith(SRC)), "wanted on this computer: it's fetched by itself after the page opens (here GitHub can't be reached: nothin' on the page)");
  await openPage(B.w);
  t = text(B.w);
  ok(/didn't load/.test(t) && /couldn't reach raw\.githubusercontent\.com/.test(t) && button(B.w, /^Try again$/), "...the page says it didn't load and why, with Try again");
  const nav = [...B.D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Setup check/.test(b.textContent));
  nav.click(); await wait(50);
  ok(/The Farmhand's Deed didn't load: Settings › 🧩 Add-ons and links says why/.test(text(B.w)), "the setup check says the Deed didn't load, and where to look");
  [...B.D.querySelectorAll("#fhc-panel .fhc-set-nav button")].find((b) => /Add-ons/.test(b.textContent)).click(); await wait(50);
  B.w.fetch = net("deed", B.asked);
  button(B.w, /^Try again$/).click(); await wait(80);
  ok(ours(B.w).length === 1 && B.w.FarmhandDeed, "Try again, GitHub back: it's on");

  // ── never twice; only the Deed's own file ──
  ok(ours(C.w).length === 0 && !C.asked.some((u) => u.startsWith(SRC)), "the Deed already here (Tampermonkey, or the BC Client): not fetched, not loaded a second time");
  await openPage(C.w);
  ok(/already here · v0\.14\.0/.test(text(C.w)), "...and the page says it's already here");
  ok(ours(Dd.w).length === 0 && !Dd.w.FarmhandDeed, "GitHub hands back some other page: it isn't run");

  // ── the farm part off: still loads (the player's own pick) ──
  ok(ours(E.w).length === 1, "with the Companion's farm part switched off, a wanted add-on still loads");

  // ── only from the list ──
  ok(ours(F.w).length === 0 && !F.asked.some((u) => /evil|deed/.test(u)) && F.D.querySelectorAll("script[src]").length === 0, "a stored web address (or an unknown name) loads nothin': only the list in the Companion");

  // ── BC+ from here before: taken off, said once ──
  ok(K.w.localStorage.getItem("fhc-addons") === "[]" && ours(K.w).length === 0 && !K.D.querySelector("script[src*='seles84']"), "a browser that had BC+ from here: taken off its list, nothin' loaded");
  await openPage(K.w);
  ok(/BC\+ isn't put in from here any more: The Farmhand's Deed takes its place/.test(text(K.w)) && /stops loadin' from your next reload/.test(text(K.w)), "...the page says so, once");
  button(K.w, /^Got it$/).click(); await wait(50);
  ok(!/isn't put in from here any more/.test(text(K.w)), "...Got it: gone");

  // ── the farm's links and the BC Client's (Dec 23: "the repo links for the dispensary, companion, and the launchers too
  // - for easy copy and pasting, and maybe some succint instructions for installing the launcher per system") ──
  {
    const RAW = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/";
    const vals = [...A.D.querySelectorAll("#fhc-panel input.fhc-link")].map((i) => i.value);
    ok(JSON.stringify(vals) === JSON.stringify([RAW + "farmhand-companion.user.js", RAW + "farmhand-dispensary.user.js", RAW + "farmhand-deed.user.js", "https://github.com/Laynie667/BnBfarms#install",
      "https://github.com/Laynie667/bc-client/releases/latest", "https://github.com/Laynie667/bc-client/blob/main/docs/GUIDE.md", "https://github.com/Laynie667/bc-client"]),
      "links: the Companion, the Dispensary, the Deed (Dec 25), the farm's page, the BC Client's newest download, its picture guide and its page (" + vals.length + ")");
    ok(/How to set it up/.test(text(A.w)) && /Step by step, with pictures/.test(text(A.w)), "...the guide says what it shows");
    ok([...A.D.querySelectorAll("#fhc-panel input.fhc-link")].every((i) => i.readOnly), "...each in a box you can select but not change");
    const copies = [...A.D.querySelectorAll("#fhc-panel button")].filter((b) => b.textContent.trim() === "Copy");
    ok(copies.length === 7, "...each with Copy");
    copies[4].click(); await wait(30);
    ok(A.copied[0] === "https://github.com/Laynie667/bc-client/releases/latest" && copies[4].textContent === "Copied ✔", "Copy: the link goes to the clipboard, and it says so");
    const opens = [...A.D.querySelectorAll("#fhc-panel a.fhc-pill")].filter((a) => a.textContent === "Open");
    ok(opens.length === 7 && opens.every((a) => a.target === "_blank" && /noopener/.test(a.rel)), "...and Open, in a new tab");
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
    ok(/No Farmhand's Deed here: the farm's rules and contracts run on it\. Settings › 🧩 Add-ons and links puts it in with one click\./.test(text(G.w)), "setup check without the Deed: says where to get it");
  }

  // ── the source ──
  const mod = fs.readFileSync(path.join(__dirname, "../extension/src/addonload.js"), "utf8");
  ok(!/LS\.getItem\(KEY\)[^;]*src|\.src = (?!a\.src)/.test(mod), "the script's address only ever comes from the list");
  const all = fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8");
  ok(all.includes(SRC) && !/seles84\.github\.io/.test(all) && !/furryzoi\.github\.io/i.test(all), "built in: the Deed's address, and no BC+ or dead ones");

  out(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
