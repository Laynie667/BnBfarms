/* WHAT'S IN THIS FILE (livestock.js)
   The Livestock panel (your own), tidied Nov 4 (Laynie: "is there a way we can clean it and the tabs up so it isnt as
   busy looking, but leaves access to all the same information?", then "thats so much cleaner"). Four tabs:
     🐄 Me: one card (purse, what's on you, the meters), then one-line rows that open where they sit, and quick buttons
     🥛 Body: milk, breedin', holdin', seed
     🪤 Play: traps, what's on you, the nest, keepsakes, potions, a dare, the proprietors' traps and seasons
     🎀 Ribbons: the purse, the store's shelves, feats
   The switches went to ⚙ Settings (settingspages.js), the guides too; the inbox is the Me tab's top row; 🆘 is in the
   header like before. Also the "Livestock" view staff and proprietors switch to for their own personal info.
*/
import { h, card, title, muted, btn, chip, bar, toggle, ml, meters, rows, quick, section, pairs } from "../dom.js";
import { safetyTab } from "./common.js";
import { storeParts } from "./store.js";
import { mePieces } from "./extras.js";
import { gearLore } from "../gearlore.js";
import { settingsAvailable, openSettings } from "../settings.js";
import { messRosyClear } from "../messes.js";   // (the rosy rear's switch, 🎓 Training)
import { tranceState, wakeMe } from "../trance.js";   // (🌀 Hypno: under now? and the Wake me button, Dec 28)
import { drawnBodyState, drawnBodySet, drawnBodyCup, drawnBodyPaste, drawnBodyFromStudio, drawnBodySeeOthers, drawnBodyBelly, drawnBodyUseFarm } from "../drawnbody.js";
// the body sizes: the farm's, with your holes from your Dispensary when it's runnin' (Nov 18: it counts what happens
// off the farm, so it's the fresher of the two): how open tonight, and trained when that's different
// (Nov 19) and your nipples from your Dispensary, which keeps them (Laynie: "I also dont see nipples as part of the body for
// stages in the companion"): how open, trained to stay, the toy in them, loads taken. Off the farm, the Dispensary's own
// holes and nipples are the Body rows.
function bodyNow(s) {
  let dh = null, dn = null; const D = window.FarmhandDispensary;
  try { dh = D && typeof D.holes === "function" ? D.holes() : null; } catch (e) { dh = null; }
  try { dn = D && typeof D.nipsInfo === "function" ? D.nipsInfo() : null; } catch (e) { dn = null; }
  const hole = (x) => ({ size: x.nowWord + " (" + x.now + "/20)", trained: x.now !== x.trained ? x.trainedWord : "" });
  const out = (s.body || []).length ? s.body.map((b) => { const x = dh && dh[b.part]; return x ? Object.assign({}, b, hole(x)) : b; })
    : Object.entries(dh || {}).map(([part, x]) => Object.assign({ part, label: x.label }, hole(x)));
  if (dn && typeof dn.word === "string") out.push({ part: "nipples", label: "Nipples", size: dn.word + (dn.open ? " (" + dn.open + "/3)" : ""),
    trained: dn.trained && dn.trained !== dn.open ? dn.trainedWord : "",
    note: [dn.toy ? "the " + dn.toy + " in them" + (dn.locked ? ", locked" : "") : "", dn.toward ? dn.toward + "% to " + (["", "open", "wide open", "gapin'"][Math.min(3, (dn.trained || 0) + 1)]) : "", dn.loads ? dn.loads + " load" + (dn.loads === 1 ? "" : "s") + " taken" : ""].filter(Boolean).join(" · ") });
  return out;
}

const pct = (a, b) => (b ? (100 * a) / b : 0);
const hoursLeft = (t) => Math.max(0, Math.ceil((t - Date.now()) / 3600000));
const minsLeft = (t) => Math.max(0, Math.ceil((t - Date.now()) / 60000));
// "2 d 6 h", "5 h", "40 m" till then
const till = (t) => { const m = minsLeft(t); return m >= 1440 ? Math.floor(m / 1440) + " d " + Math.floor((m % 1440) / 60) + " h" : m >= 60 ? Math.floor(m / 60) + " h" : m + " m"; };
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
// "1.8 / 2.4 L" or "320 / 600 mL"
const of = (a, b) => (b >= 1000 ? (a / 1000).toFixed(1) + " / " + (b / 1000).toFixed(1) + " L" : Math.round(a) + " / " + Math.round(b) + " mL");
const plain = (label) => String(label || "").replace(/^[^\p{L}\p{N}]+/u, "");   // "🌾 Food" → "Food", for the small meters
// to the ⚙ settings, on a page: the game's own settings when it has them, else the panel's ⚙ tab
export function goSettings(ctx, page) {
  if (settingsAvailable() && openSettings(page)) return;
  ctx.setUi({ setPage: page, setFind: "", goTab: "settings" });
}
const errCard = (s) => s.stateErr && card(title("Somethin' broke on the farm girl's end"), muted("Part of your panel didn't arrive. Tell the proprietors this line: " + s.stateErr));

// what has you right now, in plain lines, and the quiet button
export function happeningCard(ctx) {
  const s = ctx.s, hp = s.happening || [], quiet = s.quietUntil && s.quietUntil > Date.now();
  if (!hp.length && !s.onBooks) return null;
  return card(h("div", { class: "fhc-kv" }, title("What's happenin' to you"), quiet ? chip("quiet", "acc") : null), happening(ctx));
}
function happening(ctx) {
  const s = ctx.s, hp = s.happening || [], quiet = s.quietUntil && s.quietUntil > Date.now();
  return [hp.length ? hp.map((t) => h("div", { style: { margin: "3px 0" } }, t)) : muted("Nothin' has hold of you right now."),
    h("div", null, quiet ? btn("End the quiet", () => ctx.send("quiet off")) : btn("An hour's quiet", () => ctx.send("quiet 60")),
      muted(quiet ? "Nothin' new starts on you till it's over." : "Quiet: no new traps, urges, scents or teasin' for an hour. It doesn't stop what already has you; the safe word does."))];
}

/* ── 🏆 Trophies (Nov 18) ──
   Live ink the farm hands out the first time somethin' happens to you. A new one's offered once, at the top of the Me
   tab: Wear it or No thanks. Every one is kept in the 🏆 Trophies row, to put on or take off any time (trophies.js;
   shared/ink/ink.js trophyWear puts it in a free Farm Ink slot, or the one you pick when they're full). */
function wearTrophy(ctx, t, slot) {
  const r = ctx.api.trophyWear ? ctx.api.trophyWear(t, slot) : { ok: false, why: "this Companion can't" };
  if (r.ok) { ctx.api.trophyAnswered(t.id); ctx.hint(r.already ? "It's on you already." : "Your " + t.title + " is on, in " + r.name + ". The wardrobe's Layering button moves it; /ink sizes it."); ctx.setUi({ trophySwap: null, trophyAt: Date.now() }); }
  else if (r.full) ctx.setUi({ trophySwap: t.id, trophySlots: r.slots || [] });
  else ctx.hint("Couldn't put it on: " + r.why + ".");
}
function trophySwap(ctx, t) {
  if (ctx.ui.trophySwap !== t.id) return null;
  return h("div", { style: { margin: "4px 0" } }, muted("Your four Farm Ink slots are full. Put it on in place of:"),
    h("div", null, (ctx.ui.trophySlots || []).map((s) => btn(String(s.name).replace(/^Farm /, "") + ": " + (s.title || "empty"), () => wearTrophy(ctx, t, s.slot))),
      btn("Never mind", () => ctx.setUi({ trophySwap: null }))));
}
function trophyOffer(ctx) {
  const t = ctx.api.trophyNext ? ctx.api.trophyNext(ctx.s.trophies) : null; if (!t) return null;
  return card(title("🏆 A trophy for you: " + t.title),
    muted("For " + t.why + ". It's live ink that keeps the farm's count, on your skin under your clothes, for everybody with the Companion to see."),
    h("div", null, btn("Wear it", () => wearTrophy(ctx, t), true),
      btn("No thanks", () => { ctx.api.trophyAnswered(t.id); ctx.hint("It's kept in your 🏆 Trophies for whenever you want it."); ctx.setUi({ trophySwap: null, trophyAt: Date.now() }); })),
    trophySwap(ctx, t),
    muted("Either way it's yours for good: the 🏆 Trophies row puts it on or takes it off any time."));
}
function trophyList(ctx) {
  const list = ctx.s.trophies || [], worn = ctx.api.trophyWorn ? ctx.api.trophyWorn() : {};
  const offered = ctx.api.trophyNext ? ctx.api.trophyNext(list) : null;   // (its swap list shows on the offer, not twice)
  return [list.map((t) => [
      h("div", { class: "fhc-kv" }, h("span", null, t.title + " ", h("span", { class: "fhc-muted" }, "for " + t.why)),
        worn[t.id] ? btn("Take it off", () => { const r = ctx.api.trophyOff(t.id); ctx.hint(r.ok ? "Off. It's still yours: put it on again whenever you like." : "Couldn't: " + r.why + "."); ctx.setUi({ trophyAt: Date.now() }); })
                   : btn("Put it on", () => wearTrophy(ctx, t))),
      offered && offered.id === t.id ? null : trophySwap(ctx, t)]),
    muted("They go in your wardrobe's Farm Ink slots and keep the farm's count. The wardrobe's Layering button moves them; /ink sizes them.")];
}

/* ── 🔥 The farm's marks (Dec 25, #102 Sumire: a button behind each, not ?marks keep for all of them) ──
   What the traps' beasts seared into the hidden Farm Mark slots. Keep one for good (asked twice: then ?wash leaves it,
   and only a proprietor or your herd's owner takes it off), or wash the rest off. */
function farmMarks(ctx) {
  const list = ctx.s.farmMarks || [], sure = ctx.ui.markSure;
  return [list.map((m) => h("div", { class: "fhc-kv" },
      h("span", null, "The " + m.name + " ", h("span", { class: "fhc-muted" }, m.who + "'s")),
      m.keep ? chip("on for good")
        : sure === m.d ? h("span", null, btn("Yes, for good", () => { ctx.send("marks keep " + m.d); ctx.setUi({ markSure: null }); }), btn("No", () => ctx.setUi({ markSure: null })))
        : btn("Keep it for good", () => ctx.setUi({ markSure: m.d })))),
    list.some((m) => !m.keep) ? h("div", null, btn("🚿 Wash the rest off", () => ctx.send("wash"))) : null,
    muted("Kept for good, ?wash leaves it be; only a proprietor or your herd's owner can take it off after. The rest scrub off with a wash.")];
}

/* ── 🐄 Me ── */
function me(ctx) {
  const s = ctx.s, x = mePieces(ctx), now = Date.now();
  const quiet = s.quietUntil && s.quietUntil > now;
  const sub = [[s.tier, s.species].filter(Boolean).join(" "), s.herdLeader && s.herdLeader + "'s herd",
    s.contract && (s.contract.until ? "contract " + till(s.contract.until) : "contract for good")].filter(Boolean).join(" · ");
  const chips = (s.now || []).filter((n) => !n.until || n.until > now).map((n) => chip(n.icon + " " + n.text + (n.until ? " · " + till(n.until) : ""), /🚫|🪵|⛓️|🚧|🔥/.test(n.icon) ? "alert" : ""))
    .concat(x.chips.map((c) => chip(String(c.text ?? c), c.kind === "alert" ? "alert" : "")), quiet ? [chip("🤫 quiet · " + till(s.quietUntil))] : []);
  const sum = h("div", { class: "fhc-sum" },
    h("div", { class: "fhc-sum-top" }, h("span", { class: "fhc-nm" }, s.name), h("span", { class: "fhc-purse", title: "Your ribbons" }, "🎀 " + (s.ribbons || 0))),
    sub ? h("div", { class: "fhc-muted", style: { marginTop: "-6px" } }, sub) : null,
    chips.length ? h("div", { class: "fhc-chips", "aria-label": "Right now" }, chips) : null,
    meters([
      s.milk && { label: "Milk", right: String(s.milk.grade || ""), value: of(s.milk.ml, s.milk.cap), pct: pct(s.milk.ml, s.milk.cap) },
      s.quota && { label: "Quota", right: s.quota.streak ? "×" + s.quota.streak : "", value: of(s.quota.ml, s.quota.goal), pct: pct(s.quota.ml, s.quota.goal), kind: "good" },
      s.semen && { label: "Seed", value: of(s.semen.ml, s.semen.cap), pct: pct(s.semen.ml, s.semen.cap) },
      s.holding && s.holding.ml > 0 && { label: "Holding", value: ml(s.holding.ml), pct: pct(s.holding.ml, s.holding.cap), kind: "alert" },
      ...x.bars.map((b) => ({ label: plain(b.label), value: String(b.value ?? ""), pct: Number(b.pct) || 0, kind: b.kind === "good" || b.kind === "alert" ? b.kind : "" })),
    ]));
  // the inbox: how many arrived since they last opened it
  const fresh = ctx.feed.filter((m) => m.kind !== "mine" && m.at > (ctx.ui.inboxSeen || 0)).length;
  const F = ctx.s.feats, next = F && Array.isArray(F.tracks) ? F.tracks.filter((t) => t.next).map((t) => Object.assign({ p: pct(t.n - (t.prev || 0), t.next - (t.prev || 0)) }, t)).sort((a, b) => b.p - a.p)[0] : null;
  const hp = s.happening || [];
  const trophies = s.trophies || [], tWorn = trophies.length && ctx.api.trophyWorn ? Object.keys(ctx.api.trophyWorn()).length : 0;
  return [
    errCard(s),
    trophyOffer(ctx),
    sum,
    rows(ctx, "me", [
      { id: "inbox", label: "📬 Inbox", dot: fresh > 0, sum: fresh ? fresh + " new" : ctx.feed.length ? "nothin' new" : "empty",
        body: () => { ctx.ui.inboxSeen = Date.now(); return inbox(ctx); } },
      hp.length && { id: "now", label: "🌀 What's got you", sum: hp.length === 1 ? String(hp[0]).slice(0, 40) : hp.length + " things", body: () => happening(ctx) },
      (s.preg || s.eggs) && { id: "carry", label: "🍼 Carryin'",
        sum: [s.preg && s.preg.sires.join(" & ") + "'s, due in " + Math.max(0, Math.ceil((s.preg.due - now) / 86400000)) + " d", s.eggs && s.eggs.n + " eggs"].filter(Boolean).join(" · "),
        body: () => [
          s.preg && h("div", null, "Carryin' for " + s.preg.sires.join(" & ") + " · " + ((n) => n > 0 ? "due in " + n + (n === 1 ? " day" : " days") : "due any time now")(Math.ceil((s.preg.due - now) / 86400000))),
          s.eggs && h("div", null, "🥚 " + s.eggs.n + " eggs in you. ", h("span", { class: "fhc-muted" }, "?lay at the nest, or they come when they're due. "), btn("🥚 To the nest", () => ctx.send("nest"))),
          h("div", null, btn("Pedigree", () => ctx.send("pedigree")), btn("Eggs", () => ctx.send("eggs")), btn("Body tab ›", () => ctx.setUi({ goTab: "body" })))] },
      bodyNow(s).length && { id: "body", label: "📏 Body", sum: bodyNow(s).map((b) => b.size).slice(0, 3).join(" · "),
        body: () => [h("div", { class: "fhc-grid" }, bodyNow(s).map((b) => h("div", null, muted(b.label), h("div", { style: { fontWeight: 600 } }, b.size), b.trained ? muted("trained " + b.trained) : null, b.note ? muted(b.note) : null))),
          (s.body || []).length ? h("div", null, btn("Measure", () => ctx.send("measure"))) : null] },
      s.today && { id: "marks", label: "✍️ Today's marks", sum: "used " + s.today.tally + " · " + s.today.naughty + " naughty · praised " + s.today.praised,
        body: () => [pairs([["Used today", String(s.today.tally)], ["Naughty marks", String(s.today.naughty)], ["Praised", String(s.today.praised)], ["Degraded", s.today.degraded ? String(s.today.degraded) : null]]),
          h("div", null, btn("My tally", () => ctx.send("tally")))] },
      s.kept && { id: "kept", label: "🏷️ Kept by " + s.kept.by, sum: ((n) => n + (n === 1 ? " day" : " days") + " left")(Math.max(1, Math.ceil((s.kept.until - now) / 86400000))),
        body: () => [s.kept.tag ? muted("Your tag: " + s.kept.tag) : null, s.kept.name ? muted("This week you're called: " + s.kept.name) : null,
          (s.kept.milk || []).length ? muted("Milked at " + s.kept.milk.map((x) => x + ":00").join(" and ")) : null,
          h("div", null, btn("What that means", () => ctx.send("kept")), btn("End it", () => ctx.send("kept off")))] },
      s.roam && { id: "roam", label: "🧭 Roam", sum: s.roam.until ? "out till " + clock(s.roam.until) : s.roam.left + " pass" + (s.roam.left === 1 ? "" : "es"), body: () => roamBody(ctx) },
      next && { id: "feat", label: "🏅 Next feat", sum: next.name + " " + TIER[next.tier + 1] + " · " + Math.round(next.p) + "%",
        body: () => [bar(next.icon + " " + next.name + ": tier " + TIER[next.tier + 1], next.n + " of " + next.next + " " + next.unit, next.p, "acc"),
          muted("Perk: " + next.perk + ", " + next.desc), h("div", null, btn("All my feats ›", () => ctx.setUi({ goTab: "ribbons", open_rib: "feats" })))] },
      s.train && { id: "train", label: "🎓 Training", sum: s.train.path ? s.train.icon + " " + s.train.rankName : "not on a path", body: () => trainBody(ctx) },
      // (Dec 28: a player asked how to start a session, and Laynie: "hard to end a session too") start one, end one, here
      s.onBooks && { id: "hypno", label: "🌀 Hypno", sum: tranceState.session ? "under now" : (s.switches || {}).hypno ? "on" : "off", body: () => hypnoBody(ctx) },
      x.cards.length && { id: "extras", label: "🧩 Farm extras", sum: x.labels.slice(0, 2).join(" · "), body: () => x.cards },
      (s.farmMarks || []).length && { id: "farmmarks", label: "🔥 The farm's marks", sum: s.farmMarks.length + " on you" + (s.farmMarks.some((m) => m.keep) ? " · " + s.farmMarks.filter((m) => m.keep).length + " for good" : ""), body: () => farmMarks(ctx) },
      trophies.length && { id: "trophies", label: "🏆 Trophies", sum: trophies.length + " earned" + (tWorn ? " · " + tWorn + " on you" : ""), body: () => trophyList(ctx) },
    ]),
    quick(ctx, "me", [
      ["🚿 Wash", () => ctx.send("wash")],
      ["💉 Shots", () => ctx.send("myshots")],
      // ?drain with their own number: them and nobody else, staff or stock (15-commands.js drainSelf)
      ["🪣 Drain", () => ctx.send("drain " + ((window.Player && window.Player.MemberNumber) || "me"))],
    ], [
      ["📊 Stats", () => ctx.send("stats")], ["📐 Measure", () => ctx.send("measure")], ["📋 Record", () => ctx.send("record")],
      ["🌳 Pedigree", () => ctx.send("pedigree")], ["🔑 Keys", () => ctx.send("keys")], ["👗 Dress me", () => (ctx.api.dressMeButton ? ctx.api.dressMeButton() : ctx.send("dressme"))],   // (your own look, if one's ticked: looks.js)
      quiet ? ["🤫 End the quiet", () => ctx.send("quiet off")] : ["🤫 Quiet hour", () => ctx.send("quiet 60")],
    ]),
  ];
}
// 🌀 Hypno: under now (Wake me), on (take me under, how deep), or off (switch it on)
function hypnoBody(ctx) {
  if (tranceState.session) return [muted("You're under right now. Wake me brings you up at once; your safeword ends everything."),
    h("div", null, btn("🌅 Wake me", () => { wakeMe(); ctx.setUi({}); }), btn("My trance", () => ctx.send("trance")))];
  if (!(ctx.s.switches || {}).hypno) return [muted("Off. Switch it on and you can take yourself under any time, or your herd leader or a proprietor can, never deeper than you allow."),
    h("div", null, btn("🌀 Hypno on", () => ctx.send("hypno on")))];
  return [muted("On. Take yourself under now, or your herd leader or a proprietor can. How deep it may go:"),
    h("div", null, btn("🌀 Take me under now", () => ctx.send("hyp me")), btn("My trance", () => ctx.send("trance"))),
    h("div", null, btn("Fun", () => ctx.send("depth fun")), btn("Deep", () => ctx.send("depth deep")), btn("No human left", () => ctx.send("depth nhl")), btn("Hypno off", () => ctx.send("hypno off")))];
}
// the trainin' path (Dec 8, drones step 2: the bot's 11c-training.js, shared/training.js)
const STAGE = { hand: "by hand", habit: "habit", second: "second nature" };
function trainBody(ctx) {
  const t = ctx.s.train;
  if (!t.path) return [muted("Trainer drones teach the cues of a path: the pony trainer on the track, the kennel trainer pups and kitties, the milkin' drone the cows. You do each cue by hand at first; it turns into habit, and with ?hypno on, second nature."),
    h("div", null, (t.paths || []).map((p) => btn(p.icon + " " + p.label + (p.k === t.suggest ? " ✓" : ""), () => ctx.send("path " + p.k))))];
  return [
    h("div", { class: "fhc-kv" }, h("b", null, t.icon + " " + t.label + " path: " + t.rankName), h("span", { class: "fhc-muted" }, "rank " + (t.rank + 1) + " of 6 · " + t.lessons + " lesson" + (t.lessons === 1 ? "" : "s"))),
    t.by ? muted("Put on it by " + t.by + ".") : null,
    (t.cues || []).map((c) => bar(c.say, c.v + " · " + STAGE[c.stage], c.v, c.stage === "second" ? "good" : c.stage === "habit" ? "acc" : "")),
    t.next ? muted("Next, " + t.nextName + ": " + t.next + ".") : muted("That's the top of the path."),
    t.cap < 100 ? muted("Your cues stop at habit: second nature needs ?hypno on and conditioning tier 1.") : null,
    t.rest ? muted("Restin' from lessons till " + clock(t.rest) + ".") : null,
    h("div", null, btn("My path", () => ctx.send("path")), t.rest ? btn("Lessons back on", () => ctx.send("path ready")) : btn("Rest 2 hours", () => ctx.send("path rest 2")), btn("Off the path", () => ctx.send("path off"))),
    t.correct != null ? trainCorrections(ctx, t) : null,
  ];
}
// step 5 batch 2 (Dec 8): corrections, the chest tick-box, manners, animal speech, the rosy rear (bot 11g-train-correct.js)
const CORRECT = [["off", "Off", "A miss is just a miss."], ["gentle", "Gentle", "The drone's hand, on your rump or thighs."], ["firm", "Firm", "The crop, or the stock strap for cows, and a counted set when you fight a cue (three a day at most)."]];
function trainCorrections(ctx, t) {
  const pick = t.locked ? "off" : t.want || t.correct;
  return h("div", { style: { marginTop: "8px" } },
    h("div", { class: "fhc-kv" }, h("b", null, "Corrections"), h("span", { class: "fhc-muted" }, t.locked ? "off: your limits rule them out" : (CORRECT.find((c) => c[0] === pick) || CORRECT[1])[2])),
    t.locked ? null : h("div", null, CORRECT.map(([k, label]) => btn((pick === k ? "✓ " : "") + label, () => ctx.send("path corrections " + k), pick === k))),
    muted("Only in a lesson, never at random. The rear and thighs, never the face, head or neck. ?safe always stops a lesson."),
    t.correct !== "off" ? toggle("Chest and udders too", t.chestLocked ? "Your limits rule the chest out." : "A sloppy pose can earn " + (t.path === "cow" ? "a slap on the udders" : "a flick to the nipples") + " instead of the thigh, half the time.",
      !!t.chest && !t.chestLocked, () => { if (!t.chestLocked) ctx.send("path chest " + (t.chest ? "off" : "on")); }) : null,
    toggle("Show my rosy rear", "Each correction warms it, pink to red, and it fades over an hour. Everybody here with the Companion sees it. No welts.",
      !ctx.prefs.noRosy, () => { const off = !ctx.prefs.noRosy; ctx.setPref("noRosy", off); if (off) { try { messRosyClear(); } catch (e) { /* fine */ } } }),
    t.manners ? muted("Manners: kneel or greet your owner or a proprietor when they come in, and thank the drone after a correction. Kept " + t.kept + ", slipped " + t.slipped + "." + (t.owed ? " One's owed at your next lesson." : ""))
      : muted("Manners start at " + (t.mannersFrom || "the third rank") + ": kneel or greet your owner or a proprietor when they come in, and thank the drone after a correction."),
    toggle("Animal speech", t.speaks ? "On: what you say in the room on the farm comes out in your animal's sounds, a word or two leakin' through. Whispers stay as typed, and any line with a safeword in it goes out as typed."
      : "Once you're " + (t.speakAt || "at the top rank") + ", what you say in the room on the farm comes out in your animal's sounds. Whispers and safewords are never touched.",
      !!t.speech, () => ctx.send("path sounds " + (t.speech ? "off" : "on"))));
}
function roamBody(ctx) {
  const r = ctx.s.roam, span = r.mins === 30 ? "half an hour" : r.mins && r.mins !== 60 ? r.mins + " minutes" : "an hour";
  return [r.until ? muted("Roamin' now: back on the farm by " + clock(r.until) + ", or the farm girl whistles you home, wherever you are.")
                  : muted(r.left ? (span[0].toUpperCase() + span.slice(1)) + " off the farm each; the whole map is yours either way. " + (r.perm ? "Your contract keeps the door shut, so the Companion walks you out." : "Walk out the door and a pass starts.") + " Late back costs you." : "The farm gate's shut till you have a pass. The whole map is still yours to wander."),
    h("div", null, r.until ? btn("I'm back", () => ctx.send("roam back")) : r.left ? btn("Roam for " + span, () => ctx.send("roam start"), true) : null,
      r.until ? null : btn("Buy a pass · " + (r.price || 30) + " 🎀", () => ctx.send("buy roampass")))];
}

/* ── 🥛 Body ── */
function body(ctx) {
  const s = ctx.s, sw = s.switches || {}, g = s.gear || {}, onoff = (v) => (v === true ? "on" : v === false ? "off" : v);
  const steps = (lv) => h("div", { class: "fhc-steps" }, [1, 2, 3, 4].map((n) => h("div", { class: n <= lv ? "on" : "" })));
  const milk = s.milk ? section("🥛 Milk", "grade " + s.milk.grade,
    bar("In your udder", ml(s.milk.ml) + " of " + ml(s.milk.cap) + (s.milk.lastAt ? " · milked " + Math.round((Date.now() - s.milk.lastAt) / 60000) + " min ago" : ""), pct(s.milk.ml, s.milk.cap)),
    s.quota && bar("Today's quota", ml(s.quota.ml) + " of " + ml(s.quota.goal) + (s.quota.streak ? " · streak " + s.quota.streak : ""), pct(s.quota.ml, s.quota.goal), "good"),
    // what you're hooked up to right now, read off you by the farm
    g.milk ? [h("div", { class: "fhc-kv", style: { border: "none", padding: "0" } }, h("span", null, g.milk.name), h("span", { class: "fhc-muted" }, ["", "Gentle", "Steady", "Hard", "Max"][g.milk.level] + " · " + g.milk.ml + " mL a minute")), steps(g.milk.level),
      g.milk.kind === "echo" ? muted("The more worked up you are, the faster it draws.") : null]
      : muted("No pump on right now. A milk pump (the game's Lactation Pump), Echo's portable pump, the milk vendor or a milkin' stall all milk you."),
    g.machine && h("div", { class: "fhc-kv" }, h("span", null, "⚙️ " + g.machine.name), h("span", { class: "fhc-muted" }, g.machine.intensity < 0 ? "off" : "intensity " + g.machine.intensity)),
    g.funnel && h("div", { class: "fhc-kv" }, h("span", null, "Funnel gag"), h("span", { class: "fhc-muted" }, "fitted, and it counts as open")),
    s.stallUntil && h("div", { class: "fhc-kv" }, h("span", null, "Milkin' stall"), chip(minsLeft(s.stallUntil) + " min left", "acc")),
    s.dial && h("div", null, muted("The stall dial" + (s.milkCums ? " · milked till you came × " + s.milkCums : "")),
      h("div", null, [["gentle", "Gentle"], ["steady", "Steady"], ["hard", "Hard"], ["punishing", "Punishin'"]].map(([id, label]) =>
        h("button", { type: "button", class: "fhc-pill" + (s.dial === id ? " on" : ""), onclick: () => ctx.send("stalldial " + id) }, label))),
      muted({ gentle: "Slow and sweet. It leaves you a third.", steady: "It drains you to a quarter.", hard: "Fast and deep, down to an eighth, and sore teats after.", punishing: "Past empty. You'll be sensitive for an hour after." }[s.dial] || "")),
    h("div", null, btn("Quota", () => ctx.send("quota")), btn("Milk board", () => ctx.send("board"))))
    : section("🥛 Milk", null, muted("You're not makin' milk right now. Milkable is in ⚙ Settings › Farm switches."), h("div", null, btn("Farm switches", () => goSettings(ctx, "switches"))));
  const breed = section("🐂 Breedin'", [sw.fertile ? "fertile" : null, s.heatUntil ? "in heat " + hoursLeft(s.heatUntil) + " h" : null].filter(Boolean).join(" · "),
    pairs([["Breedable", onoff(sw.breedable)], ["Fertile", onoff(sw.fertile)], ["Jar breedin'", sw.jarok ? "asks first" : "never"], ["Free use", onoff(sw.freeuse)], ["Natural heat", onoff(sw.naturalheat)],
      ["Carryin'", s.preg ? s.preg.sires.join(" & ") + "'s, due in " + Math.max(0, Math.ceil((s.preg.due - Date.now()) / 86400000)) + " d" : null],
      ["Eggs in you", s.eggs ? s.eggs.n + " · lay at the nest" : null]]),
    h("div", null, btn("My tally", () => ctx.send("tally")), btn("Eggs", () => ctx.send("eggs")), btn("Pedigree", () => ctx.send("pedigree"))));
  const hold = s.holding && s.holding.cap ? section("🫙 Holdin'", Math.round(pct(s.holding.ml, s.holding.cap)) + "% full",
    bar("In you", ml(s.holding.ml) + " of " + ml(s.holding.cap), pct(s.holding.ml, s.holding.cap), "alert"),
    h("div", null, btn("🪣 Drain", () => ctx.send("drain " + ((window.Player && window.Player.MemberNumber) || "me"))), btn("🚿 Wash", () => ctx.send("wash")))) : null;
  const seed = s.semen ? section("💦 Seed", null, bar("Stored", ml(s.semen.ml) + " of " + ml(s.semen.cap), pct(s.semen.ml, s.semen.cap)))
    : section("💦 Seed", null, muted("You're not makin' seed. Want a turn as a stud? Futa's in ⚙ Settings › Farm switches."), h("div", null, btn("Farm switches", () => goSettings(ctx, "switches"))));
  return [milk, breed, hold, seed];
}

/* ── 🪤 Play ── */
// whole kinds of trap, each its own switch (the farm's 10y9q-trap-switches.js)
export function trapThemesCard(ctx) {
  const list = ctx.s.trapThemes || [];
  if (!list.length) return null;
  return card(title("Kinds of trap"), trapThemes(ctx));
}
function trapThemes(ctx) {
  const list = ctx.s.trapThemes || [];
  return [muted("Switch a whole kind off and not one of those traps springs for you, not even one a proprietor springs by hand. A trap that's two kinds is off if either is." + (ctx.s.trapCard ? "" : " (They only matter once your traps are on.)")),
    list.map((t) => toggle(t.icon + " " + t.label, t.desc, !!t.on, () => ctx.send("traps theme " + t.id + " " + (t.on ? "off" : "on"))))];
}
// the proprietors' Seasons card (the farm's 10y9m-seasons.js): any season's traps, any time of year
export function seasonsCard(ctx) {
  const b = seasons(ctx);
  return b ? card(title("🗓️ Seasons"), b) : null;
}
function seasons(ctx) {
  const sa = ctx.s.seasonsAdmin;
  if (!sa || !sa.rows || !sa.rows.length) return null;
  const at = (t) => new Date(t).toLocaleString([], t - Date.now() < 20 * 3600000 ? { hour: "2-digit", minute: "2-digit" } : { weekday: "short", hour: "2-digit", minute: "2-digit" });
  return [
    muted("Start any season's traps whenever you like: for a party, a special day, or just because. While one's on, about a third of what the plain trap tiles spring is from its pack, and the farm girl dresses for it. Anybody with their Seasonal packs switch off never gets them."),
    sa.rows.map((x) => h("div", { class: "fhc-kv" },
      h("span", null, x.icon + " " + x.label + " · " + (x.on ? (x.hand ? (x.open ? "on till you stop it" : "on till " + at(x.until)) : "on, its time of year") : x.dates)),
      h("span", null, x.on ? btn("Stop", () => ctx.send("seasons stop " + x.id))
        : [btn("2 hours", () => ctx.send("seasons start " + x.id + " 2h")), btn("Till I stop it", () => ctx.send("seasons start " + x.id + " on"))]))),
    h("div", null, btn("All of them, 2 hours", () => ctx.send("seasons start all 2h")), btn("Stop the ones I started", () => ctx.send("seasons stop")),
      btn(sa.costume ? "Her costume: on" : "Her costume: off", () => ctx.send("seasons costume " + (sa.costume ? "off" : "on"))), btn("The calendar", () => ctx.send("seasons"))),
    muted("Other lengths, or several at once: ?seasons start halloween 3d · ?seasons start halloween winter on")];
}
// (Dec 26, Laynie: "on super dice, need a easy way to open the challenge menu from the companion, in the play tab maybe.
// Then add a drop down of people you can challenge to a game") the Deed's super dice, from here: pick who, and its
// challenge screen opens with them picked
function superDice(ctx) {
  const D = window.FarmhandDeed;
  if (!D || typeof D.challenge !== "function" || typeof D.diceFolk !== "function")
    return [muted(D ? "Super dice needs a newer Deed: it updates by itself, or reload the page." : "Super dice is in the Farmhand's Deed: put it in from ⚙ Settings › 🧩 Add-ons and links."),
      !D && h("div", null, btn("🧩 Add-ons", () => goSettings(ctx, "addons")))];
  let folk = [];
  try { folk = D.diceFolk() || []; } catch (e) { /* the Deed's still startin' */ }
  const pick = h("select", { class: "fhc-sel", "aria-label": "Who to challenge" },
    folk.length ? folk.map((p) => h("option", { value: String(p.mn) }, (p.deed ? "✅ " : "") + p.name + " #" + p.mn + (p.deed ? "" : " (Deed not heard yet)")))
      : h("option", { value: "" }, "Nobody else in your room"));
  return [muted("Roll against somebody in your room: so many rounds, and you each set what the other pays for a round lost. Rolled out loud, each when you're ready. They need the Deed too."),
    h("div", null, pick, btn("🎲 Challenge them", () => { const mn = Number(pick.value); if (mn) D.challenge(mn); }), btn("Super dice", () => D.challenge())),
    muted("✅ = their Deed has answered. Somebody not heard yet is asked as you open this: open it again in a moment and they show.")];
}
function play(ctx) {
  const s = ctx.s, tc = s.trapCard, ad = s.trapAdmin, gear = s.farmGear || [], st = storeParts(ctx), themes = s.trapThemes || [];
  const traps = tc ? section("🪤 Traps" + (tc.rank ? " · " + tc.rank : ""), tc.total + " sprung" + (tc.nextRank ? " · next rank at " + tc.nextRank : ""),
      tc.kinds.length ? h("div", { class: "fhc-chips" }, tc.kinds.map((k) => chip(k.kind + " ×" + k.n))) : muted("Nothin's caught you yet. Give it time."),
      muted(tc.left + " kind" + (tc.left === 1 ? "" : "s") + " still to find" + (tc.eggs ? " · " + tc.eggs + " eggs laid" : "") + (tc.paused ? " · traps paused" : "") + (tc.eager ? " · eager (no waits)" : "") + (tc.danger ? " · Danger Draught in you" : "")),
      (tc.corr || tc.under) ? bar("Corruption", tc.corr + " of 100" + (tc.under ? " · gone under, depth " + tc.under : ""), tc.corr, "alert") : null,
      tc.hunt && muted("🔔 The hunt is on: get to " + tc.hunt.goal),
      tc.today && muted("🎯 Trap of the day: " + tc.today.icon + " " + tc.today.kind + ", " + tc.today.what + (tc.today.paid ? ". It's paid you its ribbon today." : ". Twice as likely today, and a ribbon the first time it has you.")),
      tc.rated && muted("Your ratings: 💖 " + tc.rated.loved + " · 👍 " + tc.rated.fine + " · 🙅 " + tc.rated.no + (tc.rateAsk ? "" : " · not askin' after each trap")),
      quick(ctx, "traps", [["Struggle", () => ctx.send("struggle")], ["What's out there", () => ctx.send("traps")]], [
        ["Switch traps off", () => ctx.send("traps off")],
        [tc.eager ? "Eager: on" : "Eager: off", () => ctx.send("traps eager " + (tc.eager ? "off" : "on"))],
        ["Lay (at the nest)", () => ctx.send("lay")], ["My brood book", () => ctx.send("brood")], ["My ratings", () => ctx.send("rate")],
        [tc.rateAsk === false ? "Ask how each was: off" : "Ask how each was: on", () => ctx.send("rate ask " + (tc.rateAsk === false ? "on" : "off"))]]))
    : section("🪤 Traps", "off", muted("The farm's traps are off for you, so you can walk right over them. Switch them on and every trap spot on the farm can spring for you."), h("div", null, btn("Switch traps on", () => ctx.send("traps on"))));
  const offKinds = themes.filter((t) => !t.on).length;
  return [
    errCard(s),
    traps,
    rows(ctx, "play", [
      { id: "gear", label: "⛓ On you right now", sum: gear.length ? gear.length + " piece" + (gear.length === 1 ? "" : "s") : "nothin'",
        body: () => [gear.length ? gear.map((g) => h("div", null, h("div", { class: "fhc-kv" }, h("b", null, g.name), h("span", { class: "fhc-muted" }, g.keep ? "till somebody else takes it off" : minsLeft(g.until) + " min")), muted(gearLore(g.name) || g.desc || "")))
          : muted("No farm gear on you."),
          !ctx.prefs.gear && muted("Trap gear only goes on for real with \"Farm can put real gear on me\" switched on (⚙ Settings › Gear and marks).")] },
      { id: "dice", label: "🎲 Super dice", sum: window.FarmhandDeed ? "challenge somebody" : "in the Deed", body: () => superDice(ctx) },
      themes.length && tc && { id: "kinds", label: "🧬 Kinds of trap", sum: offKinds ? offKinds + " off" : "all on", body: () => trapThemes(ctx) },
      st.now && { id: "fx", label: "🧪 In you right now", sum: (s.fx || []).length + " potion" + ((s.fx || []).length === 1 ? "" : "s"), body: () => st.now },
      st.dare && { id: "dare", label: s.dare.reckless ? "🎲 A reckless dare" : "🎲 Your dare", sum: minsLeft(s.dare.until) + " min left", body: () => st.dare },
      st.pen && { id: "pen", label: "🚧 Corralled", sum: minsLeft(s.penned.until) + " min", body: () => st.pen },
      s.sitting && { id: "nest", label: "🪺 Sittin' the nest", sum: s.sitting.n + " eggs", body: () => [muted(s.sitting.n + " eggs under you. They hatch in about " + Math.max(1, minsLeft(s.sitting.until)) + " min."), h("div", null, btn("Get up", () => ctx.send("sit up")))] },
      (s.holes && s.holes.length) && { id: "holes", label: "🕳 What you've taken", sum: s.holes.map((x) => x.rank).slice(0, 2).join(" · "),
        body: () => [s.holes.map((x) => h("div", { class: "fhc-kv" }, h("span", null, "Your " + x.hole + " · " + x.rank), h("span", { class: "fhc-muted" }, x.loads + " loads" + (x.knots ? " · " + x.knots + " knots" : "") + (x.next ? " · next at " + x.next : "")))),
          muted("Every step a hole is trained, you hold more for good and the traps pour more into it.")] },
      (s.album && s.album.length) && { id: "album", label: "📔 Keepsakes", sum: s.album.length + "",
        body: () => [s.album.map((e) => h("div", null, h("div", { class: "fhc-kv" }, h("b", null, e.i + " " + e.h), h("span", { class: "fhc-muted" }, new Date(e.t).toLocaleDateString())), muted(e.x))),
          muted("Only you can open this album.")] },
      s.onBooks && { id: "shots", label: "💉 Shots in you", sum: "?myshots", go: () => ctx.send("myshots") },
      ad && { id: "admin", label: "🛠 Proprietor: traps", sum: ad.subjects.length + " with traps on", body: () => trapAdmin(ctx) },
      ctx.s.seasonsAdmin && ctx.s.seasonsAdmin.rows && ctx.s.seasonsAdmin.rows.length && { id: "seasons", label: "🗓️ Seasons", sum: ctx.s.seasonsAdmin.rows.filter((x) => x.on).map((x) => x.icon).join(" ") || "none on", body: () => seasons(ctx) },
    ]),
  ];
}
function trapAdmin(ctx) {
  const ad = ctx.s.trapAdmin;
  return [
    ad.today && muted("🎯 Trap of the day: " + ad.today.icon + " " + ad.today.kind),
    ad.ratings && (ad.ratings.loved.length || ad.ratings.no.length) ? muted("💖 Most loved: " + (ad.ratings.loved.map((x) => x.icon + " " + x.kind + " (" + x.n + ")").join(", ") || "none yet") +
      " · 🙅 Most \"not for me\": " + (ad.ratings.no.map((x) => x.icon + " " + x.kind + " (" + x.n + ")").join(", ") || "none yet")) : null,
    ad.subjects.length ? ad.subjects.map((x) => h("div", { class: "fhc-kv" }, h("span", null, (x.here ? "● " : "") + x.name), h("span", { class: "fhc-muted" }, x.n + " sprung" + (x.paused ? " · paused" : ""))))
      : muted("Nobody's switched their traps on yet."),
    muted("Trap spots: " + (ad.spots.length ? ad.spots.join(", ") : "none yet (?spot set trap-<kind>)")),
    muted("Water: " + (ad.water.length ? ad.water.join(", ") : "none yet (?spot set pond)") + (ad.nest ? " · " + ad.nest + " eggs in the nest" : "") + (ad.pack ? " · pack at " + ad.pack : "")),
    ad.hunt && muted("🔔 Hunt on: finish at " + ad.hunt.goal + ", " + ad.hunt.done + " home"),
    h("div", null, btn("Kinds & spots", () => ctx.send("traps")), btn("Subjects", () => ctx.send("subject")), btn(ad.hunt ? "Stop the hunt" : "Start a hunt", () => ctx.send(ad.hunt ? "hunt stop" : "hunt start")),
      btn("Gather eggs", () => ctx.send("gather")), btn("Ratings", () => ctx.send("traps ratings")))];
}

/* ── 🎀 Ribbons ── */
// 🏅 FEATS (Nov 4): each track, how far along the next tier, and its perk (with a switch, if you'd rather it didn't work)
const TIER = ["–", "I", "II", "III", "IV", "V"];
function feats(ctx) {
  const F = ctx.s.feats;
  if (!F || !Array.isArray(F.tracks)) return [muted("Your feats show here once the farm girl's sent your panel. ?feats works from chat too.")];
  return [
    muted("Every track counts somethin' you do on the farm. Each new tier is a feat and grows that track's perk; perks stack and work on their own."),
    F.tracks.map((t) => h("div", { class: "fhc-box" },
      h("div", { class: "fhc-kv" }, h("b", null, t.icon + " " + t.name + " " + TIER[t.tier]), t.tier ? chip(t.perk + (t.off ? " (off)" : ""), t.off ? "" : "good") : null),
      t.next ? bar("Next: tier " + TIER[t.tier + 1], t.n + " of " + t.next + " " + t.unit, pct(t.n - (t.prev || 0), t.next - (t.prev || 0)), "acc") : muted("Every tier earned. " + t.n + " " + t.unit + "."),
      muted(t.tier ? t.perk + ": " + t.desc : "Perk: " + t.perk + ", " + t.desc),
      t.tier ? toggle("Use " + t.perk, "Switch it off and it stays earned.", !t.off, () => ctx.send("perks " + (t.off ? "on " : "off ") + t.key)) : null)),
  ];
}
function ribbons(ctx) {
  const s = ctx.s, st = storeParts(ctx), F = s.feats, tiers = F && Array.isArray(F.tracks) ? F.tracks.reduce((n, t) => n + (t.tier || 0), 0) : 0;
  const log = s.ribbonLog || [];
  return [
    h("div", { class: "fhc-sum" },
      h("div", { class: "fhc-sum-top" }, h("span", { class: "fhc-nm" }, "🎀 Your ribbons"), h("span", { class: "fhc-purse", style: { fontSize: "22px" } }, String(s.ribbons || 0))),
      s.quotaGrace ? h("div", null, chip("quota grace × " + s.quotaGrace, "good")) : null,
      st.vat,
      muted("Earn 'em: your milk quota, a full stall session, chores, glory shifts, dares, shows, best of the week, and staff who think you've been good.")),
    rows(ctx, "rib", [
      log.length && { id: "log", label: "📒 Where they came from", sum: (log[0].n > 0 ? "+" : "") + log[0].n + " " + log[0].why, body: () => st.logList },
      ...st.shelves.map((sh) => ({ id: sh.id, label: sh.label, sum: sh.n + " on the shelf", body: sh.body })),
      { id: "feats", label: "🏅 Feats", sum: F && Array.isArray(F.tracks) ? tiers + " tier" + (tiers === 1 ? "" : "s") + " earned" : "", body: () => feats(ctx) },
      F && F.titles && F.titles.length && { id: "titles", label: "🎖️ Titles", sum: String(F.titles.length), body: () => [muted(F.titles.join(" · "))] },
    ]),
    h("div", null, btn("This week's board", () => ctx.send("ribbons top"))),
  ];
}

export function inbox(ctx) {
  const f = ctx.ui.filter || "all";
  const items = ctx.feed.filter((x) => f === "all" || x.kind === f);
  return [
    h("div", null, [["all", "All"], ["notice", "From the farm"], ["reply", "Answers"], ["mine", "You asked"]].map(([id, label]) =>
      h("button", { type: "button", class: "fhc-pill" + (f === id ? " on" : ""), onclick: () => ctx.setUi({ filter: id }) }, label))),
    items.length ? items.slice().reverse().map((x) => h("div", { class: "fhc-card " + x.kind },
      h("span", { class: "fhc-time" }, new Date(x.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) +
        (x.kind === "notice" ? " · from the farm" : x.kind === "mine" ? " · you asked" : "")), x.text)) : muted("Nothin' here yet."),
  ];
}

// the farm switches you hold, flipped with the same commands you'd type (shown in ⚙ Settings: settingspages.js)
export const SWITCH_INFO = [
  ["hypno", "Hypno", "Conditioning's trance sessions can take you, in the farm's voice, never deeper than your ?depth (fun, deep or no human left). ?wake ends one"],
  ["teaseme", "Tease me", "The farm whispers you a tease 3 or 4 times an hour while you're here, about whatever's goin' on with you: full udders, a load still in you, a heat, a mess. ?teaseme steady or needy for more. Your herd leader can switch it for you too"],
  ["breedable", "Breedable", "You can be bred and filled"], ["fertile", "Fertile", "You can catch"],
  ["mpreg", "Mpreg", "A load in your ass can take too, no item needed (with Breedable and Fertile on)"],
  ["jarok", "Jar breedin'", "On: staff still ask every time · Off: never"], ["freeuse", "Free use", "Any stud may have you without askin'"],
  // Laynie, Nov 4: "also need the futa toggle, just in case a female wants to temporaily be a stud"
  ["futa", "Futa", "A cock of your own as well: cock and pussy both, milk and cum both. Be a stud for a while, and flip it back whenever you like"],
  ["milkable", "Milkable", "Make milk"],
  ["seedmilk", "Milk my seed", "The stall, the milkin' traps and ?collect take your seed as well as your milk. Off: they milk you up top and leave your cock and balls be"],
  ["naturalheat", "Natural heat", "Come into heat on your own every 7 days"],
  // Laynie, Nov 19: "I want to be the best baby factory wherever I go" (off till switched on)
  ["broodwomb", "Brood Womb", "Already carryin'? Every load that lands in you takes too, and adds to your litter, bigger and bigger, up to the farm's hyper sizes"], ["praise", "Praise", "Let staff's praise count"],
  // Laynie, Nov 7: "we can add a 'can be pinned toggle'. some players seem really frustrated with the mechanic" (off till switched on)
  ["stallgear", "Strapped into the stall", "A milkin' session puts the stall's pump on your teats and its Sybian or stand under you, and you stay in the stall till it's done. It all comes off after; your safeword lets you loose."],
  ["pinme", "Can be pinned", "Fill up past bursting, or grow too big, and you're stuck right where you stand till you're milked down, drained or given a reducer shot: twenty minutes at most, and your safeword frees you. Off: you just waddle"],
  ["degrade", "Degrade", "Let staff's degradin' count"], ["tally", "Tally marks", "Show your tally on ?who and the board"],
  ["potions", "Potions", "Staff and the wheel can give you potions, and others can gift you one (you're asked first). Your limits still rule some out"],
  ["dares", "Dares", "Staff and the wheel can hand you a dare to do in half an hour"],
  ["watersports", "Watersports", "Piss play can find you: the spray trap, a feeder crafted for it, and the scenes that have it. Off until you say so"],
  ["parasite", "Parasite", "Swallow at the glory stalls and, rarely, a pair of livin' lips seals over your mouth for 12 hours: it feeds you fertility, growth, hyper pregnancy and capacity serum and turns every load you swallow into more"],
  ["symbiote", "Symbiotes", "Livin' latex, milk moss or the nestling can bond to you. Each gives you somethin' for as long as it's fed: room to hold more, more milk, an easier catch. They grow into real clothes on you (latex, moss), and they spread: latex by a touch, moss in the milk, the nestling by a breedin', to others who switched this on. Your safeword sends it away"],
  ["traps", "Traps", "The farm's traps spring for you: step on a trap spot and it might dose, drain, breed, strip, pump or fill you with eggs, and the water's not safe either. Off: you walk right over them. Your limits and your safeword still rule"],
  ["ownoutfit", "Bring my own outfit", "Keep the look you came in when you sign a contract. Off: your first contract dresses you, once, in the farm's outfit for your kind, and nothin' changes it back after"],
  ["buildtraps", "Progressive restraints", "With traps on and \"Farm can put real gear on me\" on: every trap that lets you go leaves the next piece of an outfit that suits your kind and body (a wild trap two): collar first, hood last, and they stay and add up. You pick how it comes off. Your safeword takes it all off, and nothin' on your \"Gear the farm leaves off you\" list ever goes on"],
  ["eager", "Traps: no cooldown", "With traps on: no breather between traps and no wait for a trap to reset. Step off and back on and it springs again"],
  // Laynie, Nov 20: "add the toggles for it with a clear warning that the wild traps are more brutal, and not the kind for
  // the faint of heart, off by default for the hard ones" (all three off till switched on)
  ["wildtraps", "⚠️ Wild traps", "NOT FOR THE FAINT OF HEART. The farm's own hidden, movin' traps in the barn, the pasture and receivin': no warnin', no breather, the brutal strength, and a whole kit locked on you, ten to fifteen pieces, blind, deaf, gagged, bound and plugged, that stays on in every room till somebody ELSE takes it off. Your safeword still takes it all off. Off: a wild tile is an ordinary farm trap for you"],
  ["wildlimbs", "⚠️ Wild traps: take my limbs", "NOT FOR THE FAINT OF HEART. A wild kit can take your arms and legs off at glowin' rings, Echo's Limb Teleportation Device, and leave the rest of you chained up as a torso, milked and used, till somebody else takes it off. Needs Echo's clothing mod in your game"],
  ["wildlaced", "⚠️ Wild traps: laced kits", "NOT FOR THE FAINT OF HEART. A wild kit comes laced: heat, let-down, moo, sure-catch, haze, deep throat, denial, sedatives and more, dripped into you from the gear itself for as long as it's on. Your Dispensary gives them, or the farm girl on the farm, and its own switches and limits still rule"],
  ["bench", "Use bench", "Staff and the wheel can sentence you to time strapped over the use bench, where anybody can use you. Your safeword ends it at once"],
];
// some switches only work once another is on; say so instead of lettin' a click do nothin'
const NEEDS = { buildtraps: ["traps", "Turn Traps on first"], freeuse: ["breedable", "Turn Breedable on first"], wildlimbs: ["wildtraps", "Turn Wild traps on first"], wildlaced: ["wildtraps", "Turn Wild traps on first"] };
export function farmSwitches(ctx, list) {
  const sw = ctx.s.switches || {};
  return list.map(([cmd, label, desc]) => {
    const need = NEEDS[cmd];
    if (need && !sw[need[0]] && !sw[cmd]) return toggle(label, need[1] + " · " + desc, false, () => ctx.send(cmd + " on"));
    return toggle(label, desc, !!sw[cmd], () => ctx.send(cmd + " " + (sw[cmd] ? "off" : "on")));
  });
}
// a card that sends them to the ⚙ settings (the Guest and Staff panels' old Settings and Toggles tabs point there)
export function panelPrefsOrLink(ctx) {
  return card(title("Your switches, this panel, your settings file and the full guides"),
    muted(settingsAvailable() ? "They're in the game's own settings: Preferences → Extensions → Farmhand Companion. The ⚙ at the top of this panel opens them." : "They're behind the ⚙ at the top of this panel."),
    btn("Open the settings", () => goSettings(ctx, "switches"), true));
}
// The drawn body, from the outfit studio: breasts past the game's biggest, your belly, and what you wear fitted to them.
// Off until you switch it on. Everyone with the Companion sees it (drawnbody.js shares the settings with the room).
// It's drawn with the farm's look, which the farm girl hands out, plus your own cup and belly; a studio of your own
// can replace the farm's look with yours. (⚙ Settings › Body and look.)
export function drawnBodyCard(ctx) {
  const st = drawnBodyState(), say = (t) => ctx.hint(t);
  const code = h("textarea", { class: "fhc-in", rows: 2, placeholder: "…or paste the code from the studio's Copy for the Companion button" });
  return card(title("Drawn body (outfit studio)"),
    toggle("Show my drawn body", "Breasts from DD to R in your own skin, your belly, and what you wear fitted to them, on your character. Everyone here with the Companion sees it; people without it see the game's own picture of you. Off takes it away.",
      st.on, () => { drawnBodySet(!st.on, say); ctx.setPref("drawnBody", !st.on); }),
    h("div", { class: "fhc-kv", style: { marginTop: "6px" } }, muted("Cup"),
      h("select", { class: "fhc-sel", onchange: (e) => { const v = e.target.value; drawnBodyCup(v === "auto" ? "auto" : Number(v), say); ctx.setPref("drawnBodyCup", v); } },
        [h("option", { value: "auto", selected: !st.cupSet }, "Follow the farm" + (st.farmCup ? " (" + (st.cups[st.farmCup] || "?") + " now)" : ""))].concat(
          st.cups.map((c, i) => (i < 6 ? null : h("option", { value: String(i), selected: st.cupSet && i === st.cup }, c)))))),
    st.on && st.cup >= 6 && st.chest && st.chest !== "XLarge" ? muted("Your chest is set to " + st.chest + " in the wardrobe. Set it to the biggest for the drawn breasts to show.") : null,
    h("div", { class: "fhc-kv", style: { marginTop: "6px" } }, muted("Belly"),
      h("select", { class: "fhc-sel", onchange: (e) => { drawnBodyBelly(e.target.value, say); ctx.setPref("drawnBodyBelly", e.target.value); } },
        [["farm", "Follow the farm" + (st.farmBelly ? " (showing now)" : " (flat now)")], ["on", "Always"], ["off", "Never"]].concat(st.fromStudio ? [["studio", "As my studio has it"]] : [])
          .map(([v, label]) => h("option", { value: v, selected: st.bellyMode === v }, label)))),
    muted("Following the farm, your cup is the size the farm has grown your udder to, and your belly shows and grows as you fill up, carry eggs or get bred."),
    muted(st.fromStudio ? "Using your own studio settings." : st.fromFarm ? "Using the farm's look, with your own cup and belly." : "The farm's look comes from the farm girl once you're in her room; plain settings till then."),
    st.fromStudio ? btn("Use the farm's look instead", () => { drawnBodyUseFarm(say); ctx.setPref("drawnBodyAt", Date.now()); }) : null,
    h("div", { style: { marginTop: "8px" } }, muted("Got an outfit studio of your own? Bring its settings over:")),
    h("div", { style: { marginTop: "4px" } }, btn("Get my studio's settings", () => { drawnBodyFromStudio(say).then((ok) => { if (ok) ctx.setPref("drawnBodyAt", Date.now()); }); }, true)),
    muted("Works while the studio is running on this computer: it takes what you last saved there (Save the breasts, Save all the fits)."),
    h("div", { style: { marginTop: "6px" } }, code),
    btn("Put in the pasted code", () => { if (drawnBodyPaste(code.value, say)) ctx.setPref("drawnBodyAt", Date.now()); }),
    toggle("See other people's drawn bodies", "Draw other Companion users the way their studio settings say" + (st.othersHere ? " (" + st.othersHere + " here now)" : "") + ". Off: everybody else is the game's own picture on your screen.",
      st.seeOthers, () => { drawnBodySeeOthers(!st.seeOthers, say); ctx.setPref("drawnBodySee", !st.seeOthers); }));
}
// every switch the farm's add-ons offer (glory stalls, barn life, breeding week, fences…), in one place
export function extraSwitches(ctx) {
  const list = [];
  for (const m of Object.values(ctx.s.mods || {})) for (const c of (m.cards || []).filter((c) => c && !c.staff)) for (const t of (c.toggles || [])) list.push([m.label, t]);
  if (!list.length) return null;
  return card(title("🧩 Farm extras"), muted("The farm's add-ons. Each one is off until you switch it on."),
    list.map(([label, t]) => toggle(String(t.label), (t.desc ? String(t.desc) + " " : "") + "(" + label + ")", !!t.on, () => ctx.send(String(t.cmd)))));
}

export const LIVESTOCK_TABS = [
  { id: "me", label: "🐄 Me", render: me },
  { id: "body", label: "🥛 Body", render: body },
  { id: "play", label: "🪤 Play", render: play },
  { id: "ribbons", label: "🎀 Ribbons", render: ribbons },
  { id: "safety", label: "🆘 Safety", render: safetyTab, offRow: true },   // (the 🆘 button in the header opens it)
];
