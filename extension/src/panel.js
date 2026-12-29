/* WHAT'S IN THIS FILE (panel.js)
   The panel itself: the 🌾 button (drag it, pin it), the panel (drag it), the panel switch
   (Livestock/Guest, Staff, Dashboard), the safety bar, tabs, banners for questions, the latest answer
   on every tab, and your own settings.
*/
// The farm panel: a 🌾 button that opens a panel with a view for each hat you wear
// (Livestock or Guest, Staff, Dashboard), tabs inside each, and a command box.
import { HISTORY_MAX, PREFS_KEY } from "./config.js";
import { prefLocked, LOCKED_NOTE } from "./hardlock.js";
import { CSS, THEME } from "./styles.js";
import { h, btn, chip } from "./dom.js";

// "12m" or "2h 5m" till then
const left = (t) => { const m = Math.max(0, Math.ceil((t - Date.now()) / 60000)); return m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : m + "m"; };
import { LIVESTOCK_TABS } from "./views/livestock.js";
import { GUEST_TABS } from "./views/guest.js";
import { STAFF_TABS } from "./views/staff.js";
import { DASHBOARD_TABS } from "./views/dashboard.js";
import { withExtras } from "./views/extras.js";
import { NURSERY_TABS } from "./views/nursery.js";
import { settingsAvailable, openSettings } from "./settings.js";
import { bcplusCanOpen, openBcplus } from "./addons.js";
import { settingsView } from "./views/settingspages.js";
import { LS, onAccount } from "./acct.js";   // each account its own (Nov 24)

const VIEWS = {
  guest: { label: "Guest", tabs: GUEST_TABS },
  livestock: { label: "Livestock", tabs: LIVESTOCK_TABS, extrasInside: true },   // (its add-on cards are a row on the Me tab)
  staff: { label: "Staff", tabs: STAFF_TABS },
  dashboard: { label: "Dashboard", tabs: DASHBOARD_TABS },
  nursery: { label: "🧸 Nursery", tabs: NURSERY_TABS, keepRow: true },   // only for people on the nursery list (views/nursery.js); its own look
};

function loadPrefs() { try { return JSON.parse(LS.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; } }
function savePrefs(p) { try { LS.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* private window: fine */ } }

export class Panel {
  constructor(onCommand, api) {
    this.onCommand = onCommand;
    this.api = api || {};
    this.outfit = null;
    this.unread = 0;
    this.welcome = {};
    this.s = { name: "", onBooks: false };
    this.feed = []; this.docs = []; this.asks = []; this.choose = null;
    this.ui = {};
    this.prefs = loadPrefs();
    if (this.prefs.chatToo === undefined) this.prefs.chatToo = true;   // farm messages show in chat too, unless they switch it off
    // (each account its own toggles, Nov 24: read again when somebody logs in, and again for a different account)
    onAccount(() => { this.prefs = loadPrefs(); if (this.prefs.chatToo === undefined) this.prefs.chatToo = true; try { this.renderSoon(); } catch (e) { /* not drawn yet */ } });
    this.status = "…";
    const doc = window.document;

    const style = doc.createElement("style");
    style.textContent = CSS + ":root{" + Object.entries(THEME).map(([k, v]) => "--fh-" + k + ":" + v).join(";") + "}";
    doc.head.appendChild(style);

    this.btn = h("button", { id: "fhc-btn", type: "button", title: "B&B Farm", "aria-label": "B&B Farm panel" }, "🌾");
    this.btn.style.touchAction = "none";
    this.btn.addEventListener("pointerdown", (e) => this.dragButton(e));
    this.btn.addEventListener("click", () => { if (!this.btnDragged) this.toggle(); this.btnDragged = false; });
    this.el = h("div", { id: "fhc-panel", role: "dialog", "aria-label": "B&B Farm" });
    this.el.addEventListener("keydown", (e) => e.stopPropagation());   // keep BC from treatin' panel typin' as game keys
    // On a phone (Laynie, Oct 22): "any time the chat or room updates, the add on jumps back to the top while I am trying
    // to scroll". A message arrivin' redrew the panel mid-swipe. Now a redraw that comes from outside (the farm's news,
    // the clocks) waits while they're scrollin' or typin' in one of the panel's boxes, then catches up. Their own taps
    // still redraw at once.
    this.quietUntil = 0; this.pending = false;
    const busy = () => { this.quietUntil = Date.now() + 900; this.later(); };
    for (const ev of ["touchmove", "wheel", "scroll"]) this.el.addEventListener(ev, busy, { passive: true, capture: true });
    this.el.addEventListener("focusout", () => setTimeout(() => this.later(), 300));   // (after the tap that blurred it has landed)
    // ...and "it zooms in when I select text boxes": a phone zooms to a box whose text is small. Our boxes are 16px on a
    // phone now (styles.js), and while one of ours has the focus the page is told not to zoom; that's lifted again after.
    const vp = () => doc.querySelector('meta[name="viewport"]');
    let vpWas = null;
    doc.addEventListener("focusin", (e) => {
      const t = e.target; if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || !t.closest || !t.closest("#fhc-panel,#fhc-settings")) return;
      let m = vp(); if (!m){ m = doc.createElement("meta"); m.name = "viewport"; m.content = "width=device-width, initial-scale=1"; doc.head.appendChild(m); }
      if (vpWas === null) vpWas = m.getAttribute("content") || "";
      if (!/maximum-scale/.test(vpWas)) m.setAttribute("content", (vpWas ? vpWas + ", " : "") + "maximum-scale=1");
    });
    doc.addEventListener("focusout", (e) => {
      const t = e.target; if (vpWas === null || !t || !t.closest || !t.closest("#fhc-panel,#fhc-settings")) return;
      const m = vp(); if (m) m.setAttribute("content", vpWas); vpWas = null;
    });
    // what changes is redrawn in here; the command box below is built once and never touched again, so a message
    // arrivin' never steals focus, pops a phone's keyboard back up, or zooms the screen
    this.top = h("div", { class: "fhc-top" });
    this.form = h("form", { class: "fhc-form", onsubmit: (e) => { e.preventDefault(); const i = this.form.querySelector("#fhc-input"); if (i.value.trim()) this.ask(i.value.trim(), true); i.value = ""; } },
      h("label", { class: "fhc-grow", style: { display: "flex" } }, h("span", { class: "fhc-sr" }, "Ask the farm girl"),
        h("input", { id: "fhc-input", class: "fhc-in", placeholder: "Ask the farm girl… (stats, size, help me)", autocomplete: "off" })),
      h("button", { type: "submit", class: "fhc-b fhc-b-acc", style: { margin: "0" } }, "Send"));
    // drag the corner to resize (mouse or finger)
    this.grip = h("div", { class: "fhc-grip", title: "Drag to resize", "aria-hidden": "true" });
    this.grip.addEventListener("pointerdown", (e) => this.resize(e));
    this.el.append(this.top, this.form, this.grip);
    doc.body.appendChild(this.btn);
    doc.body.appendChild(this.el);
    this.placeButton();
    this.render();
  }

  /* ── the 🌾 button: drag it anywhere (mouse or finger), pin it to keep it put ── */
  placeButton() {
    const p = this.prefs.btnPos;
    if (p) Object.assign(this.btn.style, { left: this.clampX(p.x, 46) + "px", top: this.clampY(p.y, 46) + "px", right: "auto", bottom: "auto" });
    else Object.assign(this.btn.style, { left: "", top: "", right: "12px", bottom: "12px" });
  }
  clampX(x, w) { return Math.max(0, Math.min(window.innerWidth - w, x)); }
  clampY(y, hgt) { return Math.max(0, Math.min(window.innerHeight - hgt, y)); }
  dragButton(e) {
    if (this.prefs.btnPinned) return;
    const r = this.btn.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, x0 = e.clientX, y0 = e.clientY;
    let moving = false;
    const move = (ev) => {
      if (!moving && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;   // a tap is a tap, not a drag
      moving = true; this.btnDragged = true;
      Object.assign(this.btn.style, { left: this.clampX(ev.clientX - dx, 46) + "px", top: this.clampY(ev.clientY - dy, 46) + "px", right: "auto", bottom: "auto" });
    };
    const up = () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      if (!moving) return;
      const b = this.btn.getBoundingClientRect();
      this.prefs.btnPos = { x: Math.round(b.left), y: Math.round(b.top) }; savePrefs(this.prefs);
      if (this.el.classList.contains("open") && !this.prefs.pos) this.placePanel();
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }
  // the panel opens beside the button (unless you've dragged the panel somewhere yourself)
  placePanel() {
    this.el.classList.toggle("full", !!this.prefs.full);
    const sz = this.prefs.size;
    if (sz) Object.assign(this.el.style, { width: Math.min(sz.w, window.innerWidth - 8) + "px", height: Math.min(sz.h, window.innerHeight - 8) + "px" });
    else Object.assign(this.el.style, { width: "", height: "" });
    if (this.prefs.pos) { Object.assign(this.el.style, { left: this.clampX(this.prefs.pos.x, 120) + "px", top: this.clampY(this.prefs.pos.y, 60) + "px", right: "auto", bottom: "auto" }); return; }
    if (!this.prefs.btnPos) { Object.assign(this.el.style, { left: "", top: "", right: "12px", bottom: "66px" }); return; }
    const b = this.btn.getBoundingClientRect(), r0 = this.el.getBoundingClientRect();
    const pw = r0.width || Math.min(440, window.innerWidth - 24), ph = r0.height || Math.min(640, window.innerHeight * 0.78);
    const left = this.clampX(b.left + 46 - pw, pw);
    const top = b.top - ph - 8 >= 0 ? b.top - ph - 8 : this.clampY(b.bottom + 8, ph);
    Object.assign(this.el.style, { left: left + "px", top: top + "px", right: "auto", bottom: "auto" });
  }
  resetPlaces() { delete this.prefs.btnPos; delete this.prefs.pos; delete this.prefs.size; delete this.prefs.full; savePrefs(this.prefs); this.placeButton(); this.placePanel(); this.render(); }

  /* ── what the rest of the Companion calls ── */
  setStatus(text) { this.status = text; const s = this.el.querySelector("#fhc-status"); if (s) s.textContent = text; }
  // a setting saved from somewhere other than the panel (the trance sounds' "let it play?" box, hypsound.js)
  setPrefNow(k, v) { this.prefs[k] = v; savePrefs(this.prefs); try { this.renderSoon(); } catch (e) { /* not drawn yet */ } }
  setWelcome(w) { this.welcome = w || {}; this.renderSoon(); }
  setState(s) { this.s = s || this.s; this.renderSoon(); }
  add(text, kind = "reply") {
    this.feed.push({ text: String(text), kind, at: Date.now() });
    // the newest answer shows on whatever tab you're on, so a button never looks like it did nothin'
    if (kind !== "mine") this.fresh = { text: String(text), kind };
    while (this.feed.length > HISTORY_MAX) this.feed.shift();
    if (kind !== "mine") this.ping();
    if (kind === "mine") this.render(); else this.renderSoon();
  }
  addDoc(d) {
    this.docs = this.docs.filter((x) => !(x.about === d.about && x.kind === d.kind));   // a fresh lookup replaces the old one
    this.docs.push(Object.assign({ id: "d" + Date.now() + Math.random().toString(36).slice(2, 6), at: Date.now() }, d));
    this.ui.doc = this.docs[this.docs.length - 1].id;
    if (this.view() === "staff") this.ui.tab_staff = "office";
    this.ping(); this.renderSoon();
  }
  addAsk(a) { this.asks = this.asks.filter((x) => Date.now() - x.at < 10 * 60000).concat([Object.assign({ at: Date.now() }, a)]); this.ping(true); this.renderSoon(); }
  setChoose(c) { this.choose = c; this.ping(true); this.renderSoon(); }
  setOutfit(o) { this.outfit = o; this.ping(true); this.renderSoon(); }
  // typed: they wrote it (or picked one of the bot's offered answers), so it may be an answer to a question the bot
  // asked; anything else is a button or a switch, and the bot is told so
  ask(cmd, typed) { this.add(cmd, "mine"); this.onCommand(cmd, !!typed); }

  toggle(open = !this.el.classList.contains("open")) {
    if (open) this.placePanel();
    this.el.classList.toggle("open", open);
    if (open) { this.unread = 0; this.btn.removeAttribute("data-unread"); }
    clearInterval(this.clock);
    if (open) this.clock = setInterval(() => { if ((this.s.now || []).some((x) => x.until)) this.renderSoon(); }, 30000);   // the right-now clocks tick down
  }
  show(visible) { this.btn.style.display = visible ? "" : "none"; if (!visible) this.toggle(false); }

  /* ── inside ── */
  ping(important) {
    if (this.el.classList.contains("open")) return;
    this.unread++; this.btn.setAttribute("data-unread", String(this.unread));
    if (this.prefs.popopen || important) { if (this.prefs.popopen) this.toggle(true); }
    if (this.prefs.chime) this.chime();
  }
  chime() {
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const a = new A(), o = a.createOscillator(), g = a.createGain();
      o.frequency.value = 660; g.gain.value = 0.05; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.15);
    } catch (e) { /* no sound: fine */ }
  }
  views() {
    const s = this.s, v = [s.onBooks ? "livestock" : "guest"];
    if (s.staff) v.push("staff");
    if (s.proprietor) v.push("dashboard");
    if (s.nursery && s.nursery.role) v.push("nursery");
    return v;
  }
  view() { const v = this.views(); return v.includes(this.prefs.view) ? this.prefs.view : v[v.length > 1 && this.s.staff ? 1 : 0]; }
  ctx() {
    return {
      s: this.s, welcome: this.welcome, feed: this.feed, docs: this.docs, ui: this.ui, prefs: this.prefs, api: this.api,
      send: (cmd) => this.ask(cmd),
      // a button that can't do anything yet says why, instead of quietly doin' nothin'
      hint: (msg) => this.add("👉 " + msg, "notice"),
      fillBox: (text) => { this.add("👉 Finish it in the box at the bottom, then press Send: ?" + text + "…", "notice"); const i = this.form.querySelector("#fhc-input"); if (i) { i.value = text; if (!touchScreen()) i.focus(); } },
      setUi: (patch, quiet) => { Object.assign(this.ui, patch); if (!quiet) this.render(); },
      setPref: (k, v) => { if (prefLocked(k)) { this.add(LOCKED_NOTE, "notice"); this.render(); return; } this.prefs[k] = v; savePrefs(this.prefs); this.render(); },   // (hardcore: hardlock.js)
      closeDoc: (id) => { this.docs = this.docs.filter((d) => d.id !== id); this.render(); },
      resetPlaces: () => { this.resetPlaces(); this.add("👉 The 🌾 button and panel are back in the corner, at their usual size.", "notice"); },
    };
  }
  // somebody's in the middle of somethin' in here: swipin', or typin' in a box a redraw would replace
  busy() {
    if (Date.now() < this.quietUntil) return true;
    const a = window.document.activeElement;
    return !!(a && this.top && this.top.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  }
  later() { clearTimeout(this.laterT); if (this.pending) this.laterT = setTimeout(() => { if (!this.pending) return; if (this.busy()) return this.later(); this.render(); }, 350); }
  renderSoon() { if (this.busy()) { this.pending = true; this.later(); return; } this.render(); }
  // the tabs this view shows: + "Farm extras" when an add-on has somethin' (not on the Livestock panel: there it's a row
  // on Me); a tab with show() only when it says so (the Log tab); and ⚙ Settings in the panel where the game has no
  // settings page of its own
  tabsFor(view, ctx) {
    const V = VIEWS[view];
    const tabs = (view === "guest" || view === "nursery" || V.extrasInside ? V.tabs : withExtras(V.tabs, view, ctx)).filter((t) => !t.show || t.show(ctx));
    if (!settingsAvailable() && !tabs.some((t) => t.id === "settings"))
      tabs.push({ id: "settings", label: "⚙ Settings", offRow: true, render: (c) => settingsView(c, c.ui.setPage || "switches", (p) => c.setUi({ setPage: p })) });
    return tabs;
  }
  // ⚙: the game's own settings page (Preferences → Extensions → Farmhand Companion), or the panel's own where there's none
  goSettings(page) {
    if (settingsAvailable() && openSettings(page || "switches")) return;
    this.ui["tab_" + this.view()] = "settings"; if (page) this.ui.setPage = page; this.ui.setFind = ""; this.render();
  }
  render() {
    this.pending = false;
    const ctx = this.ctx(), view = this.view();
    const tabs = this.tabsFor(view, ctx);
    const tabKey = "tab_" + view;
    // a button inside a tab can send them to another tab (Me's "Body tab ›", "All my feats ›", a settings link)
    if (this.ui.goTab) { this.ui[tabKey] = this.ui.goTab; delete this.ui.goTab; }
    const tab = tabs.find((t) => t.id === this.ui[tabKey]) || tabs[0];
    const scroll = this.el.querySelector(".fhc-body"), keep = scroll ? scroll.scrollTop : 0;
    const nav0 = this.el.querySelector("nav.fhc-tabs"), navKeep = nav0 ? nav0.scrollLeft : 0;
    this.el.classList.toggle("compact", !!this.prefs.compact);
    const full = !!this.prefs.full;
    // the tidy look (Nov 4): the tabs fit the width as one strip, four at most; more than that, the rest are under ⋯ at
    // its end. (The 🧸 Nursery keeps its own row: "the nursery still plugs in like it does now".)
    const onRow = tabs.filter((t) => !t.offRow), seg = !VIEWS[view].keepRow;
    const front = seg && onRow.length > 4 ? onRow.slice(0, 4) : onRow, rest = onRow.filter((t) => !front.includes(t));
    const badge = (t) => (t.badge ? t.badge(ctx) : 0);
    const tabBtn = (t) => { const n = badge(t);
      return h("button", { type: "button", class: seg ? (t === tab ? "on" : "") : "fhc-pill" + (t === tab ? " on" : ""), "aria-current": t === tab ? "page" : null,
        onclick: () => { this.ui[tabKey] = t.id; this.ui.tabsMore = false; this.render(); } }, t.label + (n ? " · " + n : "")); };
    const inRest = rest.includes(tab), moreOpen = !!this.ui.tabsMore;
    const moreBtn = rest.length ? h("button", { type: "button", class: "fhc-seg-more" + (inRest ? " on" : ""), "aria-label": "More tabs", "aria-expanded": moreOpen ? "true" : "false",
      title: rest.map((t) => t.label).join(" · "), onclick: () => { this.ui.tabsMore = !moreOpen; this.render(); } },
      (inRest ? String(tab.label).split(" ")[0] + " " : "") + "⋯", rest.some((t) => badge(t)) && !inRest ? h("span", { class: "fhc-dot" }) : null) : null;
    const ib = (label, icon, fn, cls) => h("button", { type: "button", class: "fhc-ib" + (cls ? " " + cls : ""), title: label, "aria-label": label, onclick: fn }, icon);
    // (filtered: replaceChildren writes a false as the word "false", which showed under the header for anybody with only
    // one panel, ever since v0.2.0)
    this.top.replaceChildren(...[
      h("div", { class: "fhc-head", style: { touchAction: "none", gap: "4px" }, onpointerdown: (e) => this.drag(e) },
        h("div", { class: "fhc-grow", style: { minWidth: "0" } }, h("div", { class: "fhc-title" }, "🌾 B&B Farm"), h("div", { id: "fhc-status", class: "fhc-muted" }, this.status)),
        // (Nov 19) BC+'s own window, when BC+ is loaded: its profile button stopped workin' for Laynie
        bcplusCanOpen() ? ib("Open BC+", "BC+", () => { if (!openBcplus()) this.setStatus("BC+ wouldn't open: try /bcp menu"); }, "fhc-ib-text") : null,
        ib("Settings", "⚙", () => this.goSettings()),
        ib(full ? "Back to a panel" : "Full screen", full ? "🗗" : "⛶", () => { this.prefs.full = !full; savePrefs(this.prefs); this.placePanel(); this.render(); }),
        // only 🆘 keeps a red edge
        ib("Safety", "🆘", () => this.goSafety(), "sos"),
        ib("Close the panel", "✕", () => this.toggle(false))),
      this.views().length > 1 && h("div", { class: "fhc-row" }, h("span", { class: "fhc-grow fhc-muted" }, "Panel"),
        this.views().map((v) => h("button", { type: "button", class: "fhc-pill" + (v === view ? " on" : ""), onclick: () => { this.prefs.view = v; savePrefs(this.prefs); this.render(); } }, VIEWS[v].label))),
      // Safe word, I'm stuck and Call staff live in the Safety tab (Guest and Livestock panels; staff reach it from Livestock)
      seg ? h("nav", { class: "fhc-seg" + (rest.length ? " more" : ""), "aria-label": "Panel sections" }, front.map(tabBtn), moreBtn)
          : h("nav", { class: "fhc-row fhc-tabs", "aria-label": "Panel sections" }, tabs.filter((t) => !t.offRow || t === tab).map(tabBtn)),
      seg && rest.length && moreOpen ? h("div", { class: "fhc-menu fhc-tabmenu", role: "menu", "aria-label": "More tabs" }, rest.map((t) => { const n = badge(t);
        return h("button", { type: "button", role: "menuitem", class: "fhc-b" + (t === tab ? " on" : ""), onclick: () => { this.ui[tabKey] = t.id; this.ui.tabsMore = false; this.render(); } }, t.label + (n ? " · " + n : "")); }) ) : null,
      h("div", { class: "fhc-body" },
        // a tab off the strip (Safety, Settings, the Inbox on some panels) has a way back
        seg && tab.offRow ? h("button", { type: "button", class: "fhc-back", onclick: () => { this.ui[tabKey] = onRow[0].id; this.render(); } }, "‹ Back to " + onRow[0].label) : null,
        this.banners(), safeRender(tab, ctx))].filter(Boolean));
    // the same tab keeps its place when it's redrawn; another tab starts at its top
    const here = view + ":" + tab.id, body = this.el.querySelector(".fhc-body");
    if (body) body.scrollTop = here === this.lastTab ? keep : 0;
    this.lastTab = here;
    const nav = this.el.querySelector("nav.fhc-tabs");
    if (nav) { nav.scrollLeft = navKeep; const on = nav.querySelector(".fhc-pill.on");
      if (on && (on.offsetLeft < nav.scrollLeft || on.offsetLeft + on.offsetWidth > nav.scrollLeft + nav.clientWidth)) nav.scrollLeft = Math.max(0, on.offsetLeft - 12); }
  }
  // 🆘: the Safety tab, from whichever panel they're on (staff go to it in their Livestock panel)
  goSafety() {
    let view = this.view();
    if (!VIEWS[view].tabs.some((t) => t.id === "safety")) { const alt = this.views().find((v) => VIEWS[v].tabs.some((t) => t.id === "safety")); if (alt) { view = alt; this.prefs.view = alt; savePrefs(this.prefs); } }
    this.ui["tab_" + view] = "safety"; this.render();
  }
  // questions waitin' on you, on every tab
  banners() {
    const out = [];
    const view = this.view(), tabNow = this.ui["tab_" + view] || (this.tabsFor(view, this.ctx())[0] || {}).id;
    // (the Livestock Me tab has these in its own card, and its inbox as a row)
    const meCard = view === "livestock" && tabNow === "me", inboxOpen = tabNow === "inbox" || (meCard && this.ui.open_me === "inbox");
    // RIGHT NOW: everything with a clock on it (heat, the bench, the stall, potions, a dare…), on every tab
    const now = (this.s.now || []).filter((x) => !x.until || x.until > Date.now());
    if (now.length && !meCard) out.push(h("div", { class: "fhc-row", style: { flexWrap: "wrap", gap: "4px", margin: "0 0 6px" }, "aria-label": "Right now" },
      now.map((x) => chip(x.icon + " " + x.text + (x.until ? " · " + left(x.until) : ""), /🚫|🪵|⛓️|🚧|🔥/.test(x.icon) ? "alert" : "acc"))));
    // somebody's on the use bench: tap to use them
    for (const b of (this.s.benchHere || [])) out.push(h("div", { class: "fhc-box" },
      h("div", null, h("b", null, "🪵 " + b.name + " is on the use bench"), h("span", { class: "fhc-muted" }, " · used " + b.uses + " time" + (b.uses === 1 ? "" : "s"))),
      h("div", { style: { marginTop: "6px" } }, (b.holes || []).map((hole) =>
        btn({ mouth: "Use their mouth", vulva: "Use their pussy", butt: "Use their ass" }[hole], () => this.ask("use " + b.mn + " " + ({ mouth: "mouth", vulva: "pussy", butt: "ass" }[hole])), true))),
      h("div", { class: "fhc-muted" }, "Get within a couple of steps of the bench first.")));
    if (this.fresh && !inboxOpen) out.push(h("div", { class: "fhc-box", style: { borderColor: this.fresh.kind === "notice" ? "var(--fh-good)" : "var(--fh-accent)" } },
      h("div", { class: "fhc-kv", style: { borderBottom: "none", padding: "0" } },
        h("span", { class: "fhc-muted" }, this.fresh.kind === "notice" ? "From the farm" : "Answer"),
        h("button", { type: "button", class: "fhc-pill", "aria-label": "Dismiss", onclick: () => { this.fresh = null; this.render(); } }, "✕")),
      h("div", { class: "fhc-card" + (this.fresh.kind === "notice" ? " notice" : ""), style: { maxHeight: "180px", overflowY: "auto" } }, this.fresh.text)));
    const o = this.outfit;
    // (pieces this game doesn't have, an add-on's that isn't loaded: said before they say yes, Dec 3)
    const need = o && this.api.outfitNeeds ? this.api.outfitNeeds(o.data) : null;
    if (o) out.push(h("div", { class: "fhc-box ask" },
      h("b", null, "👗 " + (o.why ? o.why + ": " : "") + "put on your " + o.label + "?"),
      o.desc ? h("div", { class: "fhc-card", style: { whiteSpace: "pre-wrap", margin: "6px 0" } }, o.desc) : null,
      h("div", { class: "fhc-muted" }, "Your own clothes are kept so you can change back. Body and hair aren't touched, and nothin' already locked on you moves." +
        (o.keys.length ? " Any locked pieces get high security padlocks the farm's keyholders can open." : "")),
      need && need.need ? h("div", { class: "fhc-muted" }, need.need + " piece" + (need.need === 1 ? "" : "s") + " in it need" + (need.need === 1 ? "s" : "") +
        " an add-on your game hasn't got loaded, so your own clothes stay in " + (need.need === 1 ? "that spot" : "those spots") + ". ",
        need.needSce ? h("a", { href: this.api.sceInstall, target: "_blank", rel: "noopener noreferrer" }, (need.needSce === need.need ? "They're" : need.needSce + " are") + " SCE's: get SCE") : null) : null,
      h("div", { style: { marginTop: "8px" } },
        btn("Yes, dress me", () => { this.outfit = null; this.api.wear && this.api.wear(o); this.render(); }, true),
        btn("Not now", () => { this.outfit = null; this.api.decline && this.api.decline(o); this.render(); }))));
    if (this.choose) out.push(h("div", { class: "fhc-box ask" }, h("div", { style: { whiteSpace: "pre-wrap" } }, this.choose.text),
      h("div", { style: { marginTop: "8px" } }, (this.choose.choices || []).map((c) => btn(c, () => { this.choose = null; this.ask(c, true); }, true)))));
    // the farm is waitin' to hear somethin' from them: the words on a button, past any gag or speech rule (Say it)
    for (const w of (this.s.wants || [])) out.push(h("div", { class: "fhc-box ask" },
      h("b", null, (w.icon || "🗣️") + " " + w.label),
      w.say ? h("div", { class: "fhc-muted" }, "“" + w.say + "”") : null,
      h("div", { style: { marginTop: "8px" } },
        w.say ? btn("Say it", () => { this.api.say && this.api.say(w.say); }, true) : btn(w.cmd.split(" ")[0] === "beg" ? "Beg" : "Do it", () => this.ask(w.cmd, true), true)),
      h("div", { class: "fhc-muted" }, "Straight to the farm, past any gag or speech rule.")));
    // how was that trap? (the farm's 10y9o-trap-ratings.js): "Not for me" only ever makes it rarer for you, never stops it
    const rt = this.s.rateTrap;
    if (rt && rt.until > Date.now() && this.rated !== rt.kind + ":" + rt.until) {
      const rate = (v) => { this.rated = rt.kind + ":" + rt.until; this.ask("rate " + rt.kind + " " + v, true); this.render(); };
      out.push(h("div", { class: "fhc-box ask" },
        h("div", { class: "fhc-kv", style: { borderBottom: "none", padding: "0" } }, h("b", null, rt.icon + " How " + (/(es|[^aisu]s)$/.test(String(rt.kind || "")) ? "were" : "was") + " the " + rt.kind + "?"),
          h("button", { type: "button", class: "fhc-pill", "aria-label": "Dismiss", onclick: () => { this.rated = rt.kind + ":" + rt.until; this.render(); } }, "✕")),
        h("div", { style: { marginTop: "6px" } }, btn("💖 Loved it", () => rate("loved"), true), btn("👍 Fine", () => rate("fine")), btn("🙅 Not for me", () => rate("no"))),
        h("div", { class: "fhc-muted" }, "Loved it: finds you a bit more often. Not for me: less often, but never not at all (?traps skip " + rt.kind + " does that).")));
    }
    // somebody's on your reins (the farm's 10y9s-reins.js): they follow a step behind you; let go here
    const rm = (this.s.reinsMine || []).filter((x) => x.until > Date.now());
    if (rm.length) out.push(h("div", { class: "fhc-box" },
      h("b", null, "🐴 On your reins: " + rm.map((x) => x.name).join(", ")),
      h("div", { class: "fhc-muted" }, "They follow a step behind you wherever you walk. Their safeword lets go too."),
      h("div", { style: { marginTop: "6px" } }, rm.map((x) => btn("Let go of " + x.name, () => this.ask("reins off " + x.mn, true))))));
    for (const a of this.asks) out.push(h("div", { class: "fhc-box ask" }, h("div", null, a.text),
      h("div", { style: { marginTop: "8px" } },
        btn("Yes", () => { this.asks = this.asks.filter((x) => x !== a); this.ask("yes", true); }, true),
        btn("No", () => { this.asks = this.asks.filter((x) => x !== a); this.ask("no", true); }))));
    return out;
  }
  // drag the corner grip: the panel grows or shrinks from its top-left corner, and remembers the size
  resize(e) {
    e.preventDefault(); e.stopPropagation();
    const r = this.el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    // pin the top-left corner where it is, so only the size changes
    Object.assign(this.el.style, { left: r.left + "px", top: r.top + "px", right: "auto", bottom: "auto" });
    const move = (ev) => {
      const w = Math.max(300, Math.min(window.innerWidth - r.left - 4, r.width + ev.clientX - x0));
      const hh = Math.max(300, Math.min(window.innerHeight - r.top - 4, r.height + ev.clientY - y0));
      Object.assign(this.el.style, { width: w + "px", height: hh + "px" });
    };
    const up = () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      const b = this.el.getBoundingClientRect();
      this.prefs.size = { w: Math.round(b.width), h: Math.round(b.height) }; this.prefs.pos = { x: Math.round(b.left), y: Math.round(b.top) }; savePrefs(this.prefs);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }
  drag(e) {
    if (e.target.closest("button") || this.prefs.full) return;
    const r = this.el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    // pointer events: a mouse and a finger both drag it
    const move = (ev) => Object.assign(this.el.style, { left: this.clampX(ev.clientX - dx, 120) + "px", top: this.clampY(ev.clientY - dy, 60) + "px", right: "auto", bottom: "auto" });
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      const b = this.el.getBoundingClientRect(); this.prefs.pos = { x: Math.round(b.left), y: Math.round(b.top) }; savePrefs(this.prefs); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }
}

// a phone or tablet (no mouse): don't put the cursor in a box by itself, it pops the keyboard and zooms
function touchScreen() { try { return window.matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } }

// one broken tab mustn't take the whole panel down
function safeRender(tab, ctx) {
  try { return tab.render(ctx); }
  catch (e) { console.warn("[Farmhand Companion]", e); return h("div", { class: "fhc-box alert" }, "This tab hit a snag. The rest of the panel still works."); }
}
