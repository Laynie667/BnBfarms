/* WHAT'S IN THIS FILE (staff.js)
   The Staff panel, tidied Nov 4 like the Livestock one (Laynie: "tidying like that would be good across all panels"):
   🗂 Office (safeword calls, look somebody up, what you looked up) · 📝 Queue · 🐑 Herd · 📜 Contracts, and under ⋯:
   🏚 Barn · ⏱ Shift (your duty and pasture too) · 🗺 Zones · 📒 Log (whoever may read it). On call and the ECHS card
   went to ⚙ Settings › Staff tools (settingspages.js), the guides to ⚙ Settings › Guides.
*/
import { h, card, title, muted, btn, chip, toggle, rows, ml } from "../dom.js";
import { seasonsCard } from "./livestock.js";
import { DURATIONS } from "../../../shared/bcplus.js";
import { summonReady } from "../addons.js";
import { shift, zones } from "./staffdata.js";
import { logTab } from "./log.js";
import { BOT_MEMBER } from "../config.js";

// the most recent answer from the bot, shown under the forms so staff needn't flip to the Inbox
export function latest(ctx) {
  const r = ctx.feed.filter((x) => x.kind === "reply").slice(-1)[0];
  return r ? card(title("Latest answer"), h("div", { class: "fhc-card" }, r.text)) : null;
}
const field = (label, input) => h("label", { class: "fhc-label" }, label, input);
const input = (ph, key, ctx) => h("input", { class: "fhc-in", placeholder: ph, value: ctx.ui[key] || "", oninput: (e) => ctx.setUi({ [key]: e.target.value }, true) });
const select = (key, opts, ctx) => h("select", { class: "fhc-sel", onchange: (e) => ctx.setUi({ [key]: e.target.value }, true) },
  opts.map(([v, l]) => h("option", { value: v, selected: (ctx.ui[key] || opts[0][0]) === v ? "selected" : null }, l)));

// you on the job: your roles and keys, on duty or out to pasture (the top of the Shift tab)
function duty(ctx) {
  const s = ctx.s;
  return h("div", { class: "fhc-sum" },
    h("div", { class: "fhc-sum-top" }, h("span", { class: "fhc-nm" }, s.name), h("span", { class: "fhc-purse" }, s.onDuty ? "● on duty" : "out to pasture")),
    h("div", { class: "fhc-chips" }, (s.roles || []).map((r) => chip(r.toLowerCase())), (s.keys || []).map((k) => chip(k + " key")),
      s.onCall && chip("on call", "alert"), s.herdLeader && chip("herd: " + s.herdLeader)),
    h("div", { class: "fhc-kv", style: { border: "none", padding: "0" } }, muted(s.onDuty ? "Silver and gold keys out." : "Bronze key only. Your Livestock panel is yours."),
      s.pastureLock ? chip("kept out by " + s.pastureLock, "alert")
        : btn(s.onDuty ? "Go to pasture" : "Back on duty", () => ctx.send(s.onDuty ? "pasture" : "onduty"), !s.onDuty)),
    muted("Pasture puts your silver and gold keys away, makes you livestock for the visit, and takes you off call (mandated staff stay summonable). It doesn't lock you out. Only a ?turnout from your herd leader does that."));
}
function shiftTab(ctx) {
  return [duty(ctx), shift(ctx), h("div", null, ["record", "myherd", "keys"].map((c) => btn(c === "myherd" ? "My herd" : c[0].toUpperCase() + c.slice(1), () => ctx.send(c)))), latest(ctx)];
}
// their numbers in short (Dec 25, Laynie: "their stat readouts/quota's"): what ?stats and ?quota say, on the row
function herdStats(x) {
  const s = x.stats || {}, q = x.quota, d = x.drone, line = (t) => h("div", { class: "fhc-muted" }, t);
  return h("div", { style: { margin: "4px 0" } },
    s.milk != null ? line("🍼 Milk: " + ml(s.milk) + " of " + ml(s.milkCap || 0) + (s.grade ? " · grade " + s.grade : "")) : null,
    s.cum != null ? line("💦 Cum: " + ml(s.cum) + " of " + ml(s.cumCap || 0)) : null,
    q ? line("📋 Quota today: " + ml(q.got) + " of " + ml(q.of) + (q.got >= q.of ? " ✓" : "") + " · streak " + q.streak + (q.marks ? " · naughty marks " + q.marks : "")) : null,
    d ? line("🤖 " + d.unit + (d.quota ? " · quota " + d.quota + (d.behind ? " (behind)" : "") : "")) : null,
    s.belly ? line("🤰 Belly: " + s.belly) : null,
    line("🎀 Ribbons: " + (s.ribbons || 0)));
}
// 🐑 who's here: one line each (milk, heat, carryin', their quota), opens to their numbers and buttons
function herd(ctx) {
  const f = ctx.ui.herdF || "all", list = (ctx.s.herd || []).filter((x) =>
    f === "all" || (f === "mine" && x.mine) || (f === "milk" && x.milk !== null && x.milk >= 75) || (f === "heat" && x.heat));
  const act = (c, x) => () => ctx.send(c + " " + x.mn);
  return [
    h("div", null, [["all", "On the map"], ["mine", "My herd"], ["milk", "Needs milkin'"], ["heat", "In heat"]].map(([id, l]) =>
      h("button", { type: "button", class: "fhc-pill" + (f === id ? " on" : ""), onclick: () => ctx.setUi({ herdF: id }) }, l))),
    list.length ? rows(ctx, "herd", list.map((x) => ({ id: "h" + x.mn,
      label: (x.mine ? "★ " : "") + x.name, dot: x.milk !== null && x.milk >= 75,
      sum: [x.role, x.where, x.milk !== null ? x.milk + "%" : null, x.quota ? "📋 " + Math.min(100, Math.round(100 * x.quota.got / Math.max(1, x.quota.of))) + "%" : null,
        x.drone && x.drone.quota ? "🤖 " + x.drone.quota : null, x.heat ? "🔥" : null, x.preg ? "🍼" : null, x.denied ? "capped" : null].filter(Boolean).join(" · "),
      body: () => [
        x.milk !== null ? h("div", { class: "fhc-bar-track" }, h("div", { class: "fhc-bar-fill" + (x.milk >= 75 ? " fhc-fill-alert" : ""), style: { width: Math.min(100, x.milk) + "%" } })) : null,
        h("div", { class: "fhc-chips" }, x.mine && chip("my herd", "acc"), x.heat && chip("in heat", "alert"), x.preg && chip("carryin'", "good"),
          x.denied && chip("teats capped", "alert"), x.milk !== null && chip(x.milk + "% full"), x.drone && x.drone.behind && chip("behind on quota", "alert")),
        herdStats(x),
        h("div", null, btn("Record", act("record", x), true), btn("Stats", act("stats", x)), btn("Quota", act("quota", x)), btn("Milk", act("milk", x)), btn("Drain", act("drain", x)),
          btn("🚿 Wash", act("wash", x)), btn("Edge", act("edge", x)), btn("Summon to me", act("summon", x)),
          x.mine && (x.reins ? btn("🐴 Let go", act("reins off", x)) : btn("🐴 Reins", act("reins", x))))] }))) : muted("Nobody matches right now."),
  ];
}

const LOOKUPS = ["record", "milk", "drain", "inspect", "vet", "quota", "stats", "keys", "size", "pedigree"];
// (Dec 8, Laynie: "if the bot is down for whatever reason, If I or Alexia are on, the proprietors, our companions execute
// the summoning instead") A PROPRIETOR STANDIN' IN: the farm girl's away. Each one on a summonin' contract has their own
// Companion keepin' their time and whistlin' them home; while you're on the farm it holds the gate for you. Here: who
// they are, a whistle home, and a pass to give (index.js standBeep).
function standInCard(ctx) {
  const a = ctx.api, si = a && a.standIn ? a.standIn() : null;
  if (!si || !si.away || !si.roster.length) return null;
  const out = si.roster.filter((x) => !x.here);
  return card(title("🧭 Standin' in for the farm girl"),
    muted(si.onFarm ? "She's away, so while you're on the farm you hold the gate for her: anybody on a summonin' contract needs a roam pass to walk out, and their own Companion keeps their time and whistles them home. Passes spent while she's away go on her books when she's back."
      : "She's away. Step onto the farm and you hold the gate for her. The whistle works from anywhere."),
    rows(ctx, "standin", si.roster.map((x) => ({ id: "si" + x.mn, label: x.name,
      sum: [x.here ? "on the farm" : "not on the farm", x.left + " pass" + (x.left === 1 ? "" : "es"), x.perm ? "permanent" : null].filter(Boolean).join(" · "),
      body: () => h("div", null,
        !x.here ? btn("🧭 Whistle home", () => { a.standBeep(x.mn, "home"); ctx.setUi({ ["siw" + x.mn]: Date.now() }); }, true) : null,
        btn("🎟 Give a pass", () => { a.standBeep(x.mn, "pass"); ctx.setUi({ ["sip" + x.mn]: Date.now() }); }),
        ctx.ui["siw" + x.mn] ? muted("Whistled. Their Companion gives them 30 seconds, then walks them home.") : null,
        ctx.ui["sip" + x.mn] ? muted("A pass sent. It's theirs till they use it, and costs them nothin'.") : null) }))),
    out.length > 1 ? h("div", { style: { marginTop: "6px" } }, btn("🧭 Whistle everybody home (" + out.length + ")", () => { for (const x of out) a.standBeep(x.mn, "home"); ctx.setUi({ siAll: Date.now() }); })) : null,
    ctx.ui.siAll ? muted("Whistled everybody who isn't on the farm.") : null);
}
// safeword calls sit at the top of the Office till someone says they're handled
function safeCards(ctx) {
  const recent = ctx.feed.filter((x) => x.kind === "notice" && /SAFEWORD/.test(x.text) && Date.now() - x.at < 60 * 60000 && !ctx.ui["done" + x.at]);
  return recent.map((x) => h("div", { class: "fhc-box alert" }, h("b", null, x.text),
    muted("Everything's paused and on-call staff were summoned. Nothin' has been released. Check on them first, then decide."),
    h("div", { style: { marginTop: "8px" } },
      btn("I'm goin' to them", () => ctx.send("where"), true),
      btn("All okay, close it", () => ctx.setUi({ ["done" + x.at]: true })))));
}
function office(ctx) {
  const docs = ctx.docs.slice().reverse();
  const sel = docs.find((d) => d.id === ctx.ui.doc) || docs[0];
  // look somebody up: a name (then a button), or the whole thing typed ("vet Bessie") and Enter
  const who = () => String(ctx.ui.look || "").trim();
  const look = (c) => () => (who() ? ctx.send(c + " " + who()) : ctx.hint("Type who first, in the Look somebody up box."));
  const typed = () => { const v = who(); if (!v) return; ctx.send(LOOKUPS.includes(v.split(/\s+/)[0].toLowerCase()) && /\s/.test(v) ? v : "record " + v); ctx.setUi({ look: "" }); };
  return [
    safeCards(ctx),
    standInCard(ctx),
    h("div", { class: "fhc-sec" },
      h("div", { class: "fhc-sh" }, "Look somebody up"),
      h("input", { class: "fhc-in", placeholder: "Bessie, or a member number", "aria-label": "Look somebody up", value: ctx.ui.look || "", oninput: (e) => ctx.setUi({ look: e.target.value }, true),
        onkeydown: (e) => { if (e.key === "Enter") typed(); } }),
      h("div", null, LOOKUPS.slice(0, 6).map((c) => btn(c[0].toUpperCase() + c.slice(1), look(c), c === "record"))),
      muted("What you look up lands here, not in the chat. Stats, keys, size and pedigree work too: type ?stats Bessie in the box at the bottom.")),
    docs.length ? h("div", { class: "fhc-split" },
      h("div", { class: "fhc-docs" }, docs.map((d) => h("button", { type: "button", class: "fhc-doc" + (sel && d.id === sel.id ? " on" : ""), onclick: () => ctx.setUi({ doc: d.id }) },
        h("b", null, d.who), h("div", { class: "fhc-muted" }, d.kind + " · " + new Date(d.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))))),
      sel && h("div", { class: "fhc-box", style: { flex: "1", minWidth: "0" } }, h("div", { class: "fhc-card" }, sel.text),
        h("div", { style: { marginTop: "8px" } }, btn("Refresh", () => ctx.send(sel.kind + " " + sel.about)), btn("Close", () => ctx.closeDoc(sel.id)))))
      : card(title("Nothin' on the desk"), muted("Try ?vet, ?record or ?stats with somebody's name.")),
  ];
}

// the Deed's "when" pieces, as the farm types them
const WHEN_DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WHEN_STATES = [["bound", "arms bound"], ["legs", "legs bound"], ["gagged", "gagged"], ["blind", "blindfolded"], ["deaf", "hearin' muffled"], ["kneeling", "kneelin'"],
  ["collared", "collared"], ["leashed", "leashed"], ["naked", "naked"], ["chaste", "in chastity"], ["tranced", "in a trance"], ["denied", "denied"], ["shift", "on a shift"]];
const WHEN_KEYS = () => ["ctAny", "ctRoom", "ctNames", "ctNamesMode", "ctFarm", "ctMap", "ctMembers", "ctMembersMode", "ctRole", "ctRoleMode", "ctPeople", "ctPMin", "ctPMax",
  "ctFrom", "ctTo", "ctArMin", "ctArMax", "ctOnly"].concat(WHEN_DAYS.map((d) => "ctDay" + d), WHEN_STATES.map(([k]) => "ctS" + k));
function contracts(ctx) {
  // read the boxes when the button's pressed, not when the tab was drawn
  const tpl = () => (ctx.ui.ctTpl || "deep").trim(), who = () => (ctx.ui.ctWho || "").trim(), dur = () => ctx.ui.ctDur || "1w";
  // WHEN THE RULES APPLY (Jan 2, 2027, Laynie: "i love the idea of being able to set variables of when rules apply or dont, when
  // certain conditions are met, certain people are there, for certain rooms, etc."): the Deed's own conditions, from the
  // boxes (nothing filled in: always). They're typed for the farm as "when room=private time=20:00-06:00 …" (10b2-deed-contracts.js).
  const q = (v) => /\s/.test(v) ? "\"" + v.replace(/"/g, "") + "\"" : v;
  const when = () => {
    const u = ctx.ui, p = [];
    if (u.ctRoom) p.push("room=" + u.ctRoom);
    if ((u.ctNames || "").trim()) p.push((u.ctNamesMode === "notin" ? "notnames=" : "names=") + q(u.ctNames.trim()));
    if (u.ctFarm) p.push("farm=" + u.ctFarm);
    if (u.ctMap) p.push("map=" + u.ctMap);
    if ((u.ctMembers || "").trim()) p.push((u.ctMembersMode === "absent" ? "without=" : "with=") + u.ctMembers.trim().replace(/[\s,]+/g, ","));
    if (u.ctRole) p.push((u.ctRoleMode === "absent" ? "norole=" : "role=") + u.ctRole);
    if (u.ctPeople === "alone") p.push("alone=yes");
    else if (u.ctPeople === "others") p.push("alone=no");
    else if (u.ctPeople === "count" && (u.ctPMin || u.ctPMax)) p.push("people=" + (u.ctPMin || "0") + (u.ctPMax ? "-" + u.ctPMax : "+"));
    if (u.ctFrom && u.ctTo) p.push("time=" + u.ctFrom + "-" + u.ctTo);
    const days = WHEN_DAYS.filter((d) => u["ctDay" + d]);
    if (days.length && days.length < 7) p.push("days=" + days.join(","));
    for (const [k] of WHEN_STATES) if (u["ctS" + k] === "yes" || u["ctS" + k] === "no") p.push(k + "=" + u["ctS" + k]);
    if (u.ctArMin || u.ctArMax) p.push("arousal=" + (u.ctArMin || "0") + (u.ctArMax ? "-" + u.ctArMax : "+"));
    if (p.length > 1 && u.ctAny === "any") p.push("any=yes");
    if (p.length && (u.ctOnly || "").trim()) p.push("only=" + u.ctOnly.trim().replace(/[\s,]+/g, ","));
    return p.length ? " when " + p.join(" ") : "";
  };
  const sel = (key, opts, loud) => h("select", { class: "fhc-sel", onchange: (e) => ctx.setUi({ [key]: e.target.value }, !loud) }, opts.map(([v, l]) => h("option", { value: v, selected: (ctx.ui[key] || "") === v ? "selected" : null }, l)));
  const timeIn = (key) => h("input", { class: "fhc-in", type: "time", value: ctx.ui[key] || "", style: { width: "110px" }, oninput: (e) => ctx.setUi({ [key]: e.target.value }, true) });
  const numIn = (key, ph, max) => h("input", { class: "fhc-in", type: "number", min: "0", max: String(max), placeholder: ph, value: ctx.ui[key] || "", style: { width: "70px" }, oninput: (e) => ctx.setUi({ [key]: e.target.value }, true) });
  const row = (...kids) => h("div", { class: "fhc-row", style: { padding: "0", border: "none", flexWrap: "wrap", gap: "4px" } }, ...kids);
  const tick = (key, label) => h("label", { style: { marginRight: "8px", whiteSpace: "nowrap" } }, h("input", { type: "checkbox", checked: !!ctx.ui[key], onchange: (e) => ctx.setUi({ [key]: e.target.checked }, true) }), " " + label);
  const whenCard = h("details", { style: { margin: "6px 0" }, open: ctx.ui.ctWhenOpen ? "open" : null, ontoggle: (e) => ctx.setUi({ ctWhenOpen: e.target.open }, true) },
    h("summary", null, "When the rules apply (leave it all empty for always)"),
    muted("Their Deed holds the rules only then; the rest of the time they sleep. It needs their Deed at 0.35.0 or newer, and them here in the room."),
    field("It holds", sel("ctAny", [["all", "when all of these are so"], ["any", "when any one of these is so"]])),
    field("Rooms", sel("ctRoom", [["", "Any room"], ["public", "Public rooms only"], ["private", "Private rooms only"]])),
    field("Room names", row(sel("ctNamesMode", [["in", "Only in"], ["notin", "Not in"]]),
      h("input", { class: "fhc-in", value: ctx.ui.ctNames || "", placeholder: "farm, barn (part of the name)", oninput: (e) => ctx.setUi({ ctNames: e.target.value }, true) }))),
    field("The farm's room", sel("ctFarm", [["", "No matter"], ["in", "Only in the farm's room (where I am)"], ["out", "Anywhere but the farm's room"]])),
    field("Map rooms", sel("ctMap", [["", "No matter"], ["yes", "Only in map rooms"], ["no", "Only in rooms without a map"]])),
    field("Who's there", row(sel("ctMembersMode", [["present", "While one of these is there"], ["absent", "While none of these is there"]]),
      h("input", { class: "fhc-in", value: ctx.ui.ctMembers || "", placeholder: "member numbers", oninput: (e) => ctx.setUi({ ctMembers: e.target.value }, true) }))),
    field("Somebody this close to them", row(sel("ctRoleMode", [["present", "While somebody this close is there"], ["absent", "While nobody this close is there"]]),
      sel("ctRole", [["", "Anybody"], ["owner", "Owner"], ["key", "Keyholder"], ["lover", "Lover"], ["mistress", "Mistress"], ["white", "Whitelist"], ["friend", "Friend"]]))),
    field("How many others", row(sel("ctPeople", [["", "No matter"], ["alone", "Only while they're alone (I don't count)"], ["others", "Only while somebody else is there"], ["count", "So many others:"]], true),
      ctx.ui.ctPeople === "count" ? [" at least", numIn("ctPMin", "0", 50), " at most", numIn("ctPMax", "any", 50)] : null)),
    field("Time of day (their clock)", row("from", timeIn("ctFrom"), "to", timeIn("ctTo"))),
    field("Days", row(WHEN_DAYS.map((d) => tick("ctDay" + d, d[0].toUpperCase() + d.slice(1))))),
    field("While they're…", h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: "2px 8px" } },
      WHEN_STATES.map(([k, label]) => h("label", { class: "fhc-label", style: { margin: "0" } }, label,
        sel("ctS" + k, [["", "no matter"], ["yes", "while they are"], ["no", "while they're not"]]))))),
    field("Their arousal (0 to 100)", row("from", numIn("ctArMin", "0", 100), "to", numIn("ctArMax", "100", 100))),
    field("Only these rules (empty: all of them)", h("input", { class: "fhc-in", value: ctx.ui.ctOnly || "", placeholder: "pet.speech, pet.hearing", oninput: (e) => ctx.setUi({ ctOnly: e.target.value }, true) })),
    h("div", null, btn("Clear the when", () => ctx.setUi(Object.fromEntries(WHEN_KEYS().map((k) => [k, ""]))))));
  // another contract? (the farm's 10y9t-renewals.js): a day before a timed one ends I ask them; a yes lands here
  const rn = ctx.s.renewals || [], hrs = (t) => Math.max(1, Math.round((t - Date.now()) / 3600000)) + " h";
  const renewCard = rn.length ? card(title("📜 Renewals"), muted("A day before a timed contract ends, the farm asks if they'd like another, or one step deeper. Offer it gives them what they said yes to, the same length (they need to be in the room)."),
    rn.map((r) => h("div", { class: "fhc-kv" },
      h("span", null, h("b", null, r.name), " · \"" + r.title + "\"" + (r.dur ? " (" + r.dur + ")" : "") + " · " + (r.ended ? "ended" : "ends in " + hrs(r.until))),
      r.said === "yes" && !r.offered ? (r.here && ctx.s.herdmaster ? btn(r.deeper ? "Offer it deeper (" + r.deeper + ")" : "Offer it", () => ctx.send("renew offer " + r.mn), true) : chip((r.deeper ? "said yes, deeper" : "said yes") + (r.here ? "" : " · not here"), "acc"))
        : chip(r.offered ? "offered again" : r.said === "no" ? "said no" : "asked", r.said === "no" ? "" : "acc"))),
    h("div", null, btn("All renewals", () => ctx.send("renew")))) : null;
  return [
    renewCard,
    card(title("Offer a farm contract"), muted("They read it in their own Deed and only sign if they want it. Offered again, it takes the old offer's place. Herdmasters and proprietors can offer."),
      field("Contract", h("input", { class: "fhc-in", value: ctx.ui.ctTpl || "deep", placeholder: "fun, deep, nhl, or one of yours", oninput: (e) => ctx.setUi({ ctTpl: e.target.value }, true) })),
      field("For (name or member number, here in the room)", input("Bessie", "ctWho", ctx)),
      field("How long", select("ctDur", DURATIONS.map((d) => [d.key, d.label]), ctx)),
      muted("No farm contract touches their orgasms. Denial is a switch in their Deed: their keyholders flip it from their page (Orders, Arousal), and the farm's conditioning can switch it on for a while."),
      whenCard,
      h("div", null, btn("Preview", () => ctx.send("contract show " + tpl() + (who() ? " " + who() : "") + when())),
        btn("Offer it", () => who() ? ctx.send("contract offer " + tpl() + " " + who() + " " + dur() + when()) : ctx.hint("Type who it's for first, in the For box."), true))),
    card(title("In force"), btn("List farm contracts", () => ctx.send("contract list")),
      field("Somebody's contracts", input("Bessie", "ctLook", ctx)),
      h("div", null, btn("Look up", () => ctx.ui.ctLook ? ctx.send("contract check " + ctx.ui.ctLook) : ctx.hint("Type whose contracts first.")),
        btn("Release", () => ctx.ui.ctLook ? ctx.send("contract release " + ctx.ui.ctLook) : ctx.hint("Type whose contract to release first.")),
        // (Dec 29) an offer not signed yet, taken back
        btn("Take offer back", () => ctx.ui.ctLook ? ctx.send("contract withdraw " + ctx.ui.ctLook) : ctx.hint("Type whose offer to take back first.")))),
    latest(ctx),
  ];
}

function barn(ctx) {
  const who = () => (ctx.ui.barnWho || "").trim();
  const act = (c) => () => (who() ? ctx.send(c + " " + who()) : ctx.hint("Type who first, in the Who box."));
  return [
    card(title("Barn work"), field("Who", input("Bessie", "barnWho", ctx)),
      h("div", null, ["milk", "collect", "drain", "edge", "denial", "ruin", "inspect", "vet", "quota"].map((c) => btn(c[0].toUpperCase() + c.slice(1), act(c))))),
    card(title("Jars"), btn("The jar shelf", () => ctx.send("jars")),
      muted("To breed somebody from a jar: ?inseminate <who> <jar> [hole]. They always get asked first, and anyone with jar breedin' off can't be."),
      h("div", null, btn("Breed from a jar…", () => ctx.fillBox("inseminate " + (who() ? who() + " " : ""))))),
    card(title("Herd"), h("div", null, ["myherd", "herdcall", "herdsummon", "roster", "stock", "queue"].map((c) => btn(c, () => ctx.send(c)))),
      h("div", null, btn("Summon to me", act("summon")), btn("Claim", act("claim")), btn("Turn out", act("turnout")), btn("Let up", act("letup")))),
    seasonsCard(ctx),
    latest(ctx),
  ];
}

// applications waitin' for a yes or no, and how the bot's messages are doin'
function queue(ctx) {
  const apps = ctx.s.apps || [], m = ctx.s.mail;
  const role = (a) => (ctx.ui["role" + a.mn] || (a.staffTrack ? "farmhand" : "livestock"));
  return [
    card(h("div", { class: "fhc-kv" }, title("Applications"), chip(apps.length + " waitin'", apps.length ? "alert" : null)),
      apps.length ? apps.map((a) => h("div", { class: "fhc-box", style: { margin: "6px 0" } },
        h("div", { class: "fhc-kv" }, h("b", null, a.n + ". " + a.name), h("span", { class: "fhc-muted" }, new Date(a.at).toLocaleDateString())),
        muted(a.sum + (a.staffTrack ? " · wants to be staff" : "")),
        h("label", { class: "fhc-label" }, "Approve as", h("select", { class: "fhc-sel", onchange: (e) => ctx.setUi({ ["role" + a.mn]: e.target.value }, true) },
          ["livestock", "guest", "luxury", "gloryhole", "farmhand", "mandated", "herdmaster"].map((r) => h("option", { value: r, selected: role(a) === r ? "selected" : null }, r)))),
        h("div", null, btn("Read it", () => ctx.send("app " + a.n)), btn("Approve", () => ctx.send("approve " + a.mn + " " + role(a)), true), btn("Deny", () => ctx.send("deny " + a.mn)))))
        : muted("Nobody's waitin'. New ones beep you as well as showin' here.")),
    m && card(title("The bot's messages"),
      h("div", { class: "fhc-kv" }, h("span", null, "Waitin' to send"), h("b", null, String(m.sending))),
      h("div", { class: "fhc-kv" }, h("span", null, "People with messages held (away or unreachable)"), h("b", null, String(m.held))),
      h("div", { class: "fhc-kv" }, h("span", null, "Online and beep-able (friends both ways)"), h("b", null, m.beepable === null ? "checkin'…" : String(m.beepable))),
      muted("Held messages turn into one short summary when that person's back.")),
    latest(ctx),
  ];
}

// on call only works if your summon rule lets the bot pull you
function summonCheck() {
  const r = summonReady(BOT_MEMBER);
  if (r === null) return muted("BCX isn't loaded here. The Deed does it too: Rule book › \"Come when called\", with the farm girl (" + BOT_MEMBER + ") among those who may call you.");
  return h("div", { class: "fhc-kv" }, h("span", null, "Summon rule"), chip(r.ok ? "ready" : r.why, r.ok ? "good" : "alert"));
}
// ⚙ Settings › Staff tools: on call (settingspages.js)
export function workCard(ctx) {
  const s = ctx.s, sw = s.switches || {};
  return card(title("⏱ On call"), muted("Most staff leave this off. Mandated farmhands are always on call."),
    s.mandated ? h("div", { class: "fhc-kv" }, h("span", null, "On call"), chip("always (mandated)", "alert"))
      : toggle("On call", "Let the office summon you from anywhere: your Deed's \"Come when called\" or BCX's summon rule, with the farm girl allowed", !!sw.forced, () => ctx.send("forced")),
    s.onCall && summonCheck());
}

export const STAFF_TABS = [
  { id: "office", label: "🗂 Office", render: office, badge: (ctx) => ctx.docs.length },
  { id: "queue", label: "📝 Queue", render: queue, badge: (ctx) => (ctx.s.apps || []).length },
  { id: "herd", label: "🐑 Herd", render: herd },
  { id: "contracts", label: "📜 Contracts", render: contracts },
  { id: "barn", label: "🏚 Barn", render: barn },
  { id: "shift", label: "⏱ Shift", render: shiftTab },
  { id: "zones", label: "🗺 Zones", render: zones },   // (on the panel, not in ⚙: drawin' a zone needs the map in view)
  { id: "log", label: "📒 Log", render: logTab, show: (ctx) => !!ctx.s.logReader },   // the record (chatlog.js), for whoever may read it (221397)
];
