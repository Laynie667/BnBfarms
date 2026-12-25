/* WHAT'S IN THIS FILE (views/getlinks.js)
   THE FARM'S OWN, TO HAND ON (Dec 23; Laynie: "we can add the repo links for the dispensary, companion, and the
   launchers too - for easy copy and pasting, and maybe some succint instructions for installing the launcher per system
   from the repo"). On Settings › 🧩 Add-ons and links: each link in a box you can select, a Copy button, an Open
   button, and a few lines on how to put it in. The BC Client's steps follow its own README ("Running it"), and the
   computer you're on comes first; the other two fold away.
*/
import { h, card, title, muted, btn } from "../dom.js";
import { VERSION } from "../version.js";

const W = window;
const RAW = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/";
export const LINKS = {
  companion: RAW + "farmhand-companion.user.js",
  dispensary: RAW + "farmhand-dispensary.user.js",
  deed: RAW + "farmhand-deed.user.js",
  farm: "https://github.com/Laynie667/BnBfarms#install",
  client: "https://github.com/Laynie667/bc-client/releases/latest",
  clientRepo: "https://github.com/Laynie667/bc-client",
  // (Dec 23, Laynie: "a screen shotted guide of how to set up a account, or multiple accounts in the launcher, as well as
  // how to add addons, or set them by account")
  clientGuide: "https://github.com/Laynie667/bc-client/blob/main/docs/GUIDE.md",
};

function copyText(t) {
  try { const c = W.navigator.clipboard; if (c && typeof c.writeText === "function") return c.writeText(t).then(() => true, () => false); } catch (e) { /* below */ }
  return Promise.resolve(false);
}
// one link: the address (a tap selects all of it), Copy, and Open
function linkRow(label, url, note) {
  const box = h("input", { class: "fhc-in fhc-link", type: "text", readonly: true, value: url, "aria-label": label + " link",
    style: { width: "100%", fontFamily: "monospace", fontSize: "12px" }, onfocus: (e) => e.target.select(), onclick: (e) => e.target.select() });
  const copy = btn("Copy", () => copyText(url).then((done) => {
    if (!done) { try { box.focus(); box.select(); } catch (e) { /* fine */ } }
    copy.textContent = done ? "Copied ✔" : "Selected: copy it";
    setTimeout(() => { copy.textContent = "Copy"; }, 2500);
  }));
  return h("div", { style: { margin: "10px 0" } },
    h("b", null, label), note ? muted(note) : null,
    h("div", { style: { display: "flex", gap: "6px", alignItems: "center", marginTop: "4px" } },
      h("div", { style: { flex: "1", minWidth: "0" } }, box), copy,
      h("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: "fhc-pill" }, "Open")));
}

// which computer this is, as well as a page can tell
export function systemOf(nav) {
  const n = nav || W.navigator || {}, ua = String(n.userAgent || ""), pf = String((n.userAgentData && n.userAgentData.platform) || n.platform || "");
  if (/android/i.test(ua)) return "phone";
  if (/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && Number(n.maxTouchPoints) > 1)) return "phone";   // (an iPad askin' for the desktop site says Macintosh, but it's touch)
  if (/mac/i.test(pf) || /Macintosh|Mac OS X/.test(ua)) return "mac";
  if (/win/i.test(pf) || /Windows|win32|win64/i.test(ua)) return "windows";
  if (/linux|x11|cros/i.test(pf + " " + ua)) return "linux";
  return "";
}

const STEPS = {
  windows: ["🪟 Windows", [
    "Download BC-Client-Setup-….exe to install it, or BC-Client-…-portable.exe to run it without installin'.",
    "The first time, Windows says \"Windows protected your PC\": click More info, then Run anyway.",
  ]],
  mac: ["🍎 Mac", [
    "An M1 or newer: the mac-arm64 files. An older Intel Mac: mac-x64. (Apple menu › About This Mac says which.)",
    "The .dmg: open it and drag BC Client into Applications. The .pkg is a setup wizard that does the same.",
    "The first time you open it, macOS says it can't check it: System Settings › Privacy & Security, scroll down, Open Anyway.",
    "After each update it asks once for your Mac's password, so it can read its saved sign-ins: type it, then Always Allow.",
  ]],
  linux: ["🐧 Linux", [
    "Ubuntu, Debian, Mint: the .deb. Double-click it, or: sudo apt install ./BC-Client-….deb",
    "Fedora, openSUSE: the .rpm: sudo dnf install ./BC-Client-….rpm",
    "Anythin' else: the AppImage. Make it executable and run it. Not on Ubuntu 24 or newer: use the .deb there.",
  ]],
};
const stepList = (key) => h("ol", { style: { margin: "4px 0 6px", paddingLeft: "20px" } }, STEPS[key][1].map((s) => h("li", { style: { margin: "2px 0" } }, s)));

export function linkCards() {
  const sys = systemOf(), disp = W.FarmhandDispensary && typeof W.FarmhandDispensary.version === "string" ? W.FarmhandDispensary.version : "";
  const deed = W.FarmhandDeed && typeof W.FarmhandDeed.version === "string" ? W.FarmhandDeed.version : "";
  const inClient = !!W.__bccAgent;
  const others = Object.keys(STEPS).filter((k) => k !== sys);
  return [
    card(title("🌾 The farm's scripts"),
      muted("To pass on, or to put on another browser. In a browser they need Tampermonkey: open the link, press Install, and they keep themselves up to date. In the BC Client you don't need Tampermonkey: its add-on manager has them under B&B Farm."),
      linkRow("Farmhand Companion", LINKS.companion, "The 🌾 panel and everythin' on this page. You have v" + VERSION + "."),
      linkRow("The Farmhand's Dispensary", LINKS.dispensary, "Doses from crafted items anywhere in the club. " + (disp ? "You have v" + disp + "." : "Not in this browser.")),
      linkRow("The Farmhand's Deed", LINKS.deed, "Rules, punishments, keyholders and contracts, the farm's own (/deed). The 🧩 Add-ons card above puts it in with one click; this is for Tampermonkey or another browser. " + (deed ? "You have v" + deed + "." : "Not in this browser.")),
      linkRow("The farm's page", LINKS.farm, "Every farm script, and the whole install guide.")),
    card(title("🖥 BC Client (the desktop launcher)"),
      muted("Bondage Club in its own window, for Windows, Mac and Linux: several accounts at once, add-ons without Tampermonkey, and a game that doesn't slow down when it's hidden. It loads the real game from the club's own site." + (inClient ? " You're playin' in it right now." : "")),
      linkRow("Download (the newest)", LINKS.client, "Pick the file for your computer from the list at the bottom of that page."),
      linkRow("How to set it up", LINKS.clientGuide, "Step by step, with pictures: your accounts (one or several), add-ons from its list or your own, and which account uses which."),
      linkRow("Its page and source", LINKS.clientRepo, null),
      muted("It isn't signed with a paid certificate, so your computer asks once whether you trust it."),
      sys === "phone" ? muted("📱 Not for phones yet: on a phone, play in the browser with the Companion.") : null,
      sys && STEPS[sys] ? h("div", { class: "fhc-steps", "data-sys": sys }, h("b", null, STEPS[sys][0] + " (this computer)"), stepList(sys)) : null,
      h("details", { class: "fhc-steps-more", open: sys && STEPS[sys] ? null : true },
        h("summary", { style: { cursor: "pointer", margin: "4px 0" } }, sys && STEPS[sys] ? "Other computers" : "Windows, Mac and Linux"),
        others.map((k) => h("div", { class: "fhc-steps", "data-sys": k }, h("b", null, STEPS[k][0]), stepList(k))))),
  ];
}
