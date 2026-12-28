/* WHAT'S IN THIS FILE (settingspages.js)
   THE SETTINGS PAGES (Nov 4, Phase 3 of the plan; Laynie saw the mockups and said "the mock ups look alot better").
   Every switch the Companion has, on eight pages instead of one long Toggles tab:
     🐄 Farm switches · 🪞 Body and look · ⛓ Gear and marks · 💬 Messages · 🔒 Privacy and record · 📖 Guides ·
     🧰 Advanced · ℹ About
   and a "Find a setting" box that looks through all of them. They show in the game's own settings (Preferences →
   Extensions → Farmhand Companion, settings.js), or in the panel behind its ⚙ where the game has no such page.
   Nothing here changed what a switch does: they only moved.
*/
import { h, card, title, muted, btn, toggle, chip } from "../dom.js";
import { guidesTab } from "./common.js";
import { SWITCH_INFO, farmSwitches, trapThemesCard, drawnBodyCard, extraSwitches } from "./livestock.js";
import { drawnBodyState, drawnBodyBelly, drawnBodyRecheck } from "../drawnbody.js";
import { localSaveState, localSavePick, localSaveReconnect, localSaveNow, localSaveLoad } from "../localsave.js";
import { memlogText } from "../memlog.js";
import { VERSION } from "../version.js";
import { BOT_MEMBER } from "../config.js";
import { redrawRoom } from "../botscreen.js";
import { voice } from "./staffdata.js";
import { workCard } from "./staff.js";
import { lscgTodo, hangons, beliefsHeld } from "../trance.js";
import { visorMakerCards, visorHolds, visorReady, visorReadyOn, autoplayWord, READY_PREFS, FILM_VOL_DEFAULT } from "../visor.js";
import { prefLocked, HARD_PREFS } from "../hardlock.js";
import { BEDS, BED_NAMES, BELLS, BELL_NAMES, ring, bedOn, bedOff, bedNow, soundOn } from "../hypsound.js";
import { CB_MODES, CB_NAMES, CB_LONG } from "../cbmode.js";
import { submitPage } from "./submit.js";
import { droneCards } from "../drone.js";   // drone duty (Dec 8)
import { needsCards } from "./needs.js";
import { setupLines } from "../setup.js";
import { checkUpdates, updateState } from "../update.js";
import { addonCards } from "../addonload.js";   // other people's add-ons in one click (Dec 23)
import { linkCards } from "./getlinks.js";   // the farm's scripts and the BC Client, to copy and pass on (Dec 23)

// the farm switches by what they're about (the commands and words are SWITCH_INFO's, livestock.js)
const pick = (...ids) => ids.map((id) => SWITCH_INFO.find((x) => x[0] === id)).filter(Boolean);
const FARM_GROUPS = [
  ["🐂 Breedin'", ["breedable", "fertile", "futa", "mpreg", "freeuse", "naturalheat", "broodwomb"]],
  ["🥛 Milk", ["milkable", "seedmilk", "jarok", "pinme", "stallgear"]],
  ["🪤 Traps and play", ["traps", "eager", "buildtraps", "bench", "potions", "dares"]],
  // (Nov 20: the wild traps' three, off till switched on; each says plainly what it does first)
  ["⚠️ Wild traps: not for the faint of heart", ["wildtraps", "wildlimbs", "wildlaced"]],
  ["🪱 Things that latch on", ["parasite", "symbiote", "watersports"]],
];
// a switch the Companion keeps on this computer: on is on, or (flip) on unless it's been switched off
const pref = (ctx, key, label, desc, after) => toggle(label, desc, !!ctx.prefs[key], () => { ctx.setPref(key, !ctx.prefs[key]); if (after) after(); });
const prefNot = (ctx, key, label, desc) => toggle(label, desc, !ctx.prefs[key], () => { ctx.setPref(key, !ctx.prefs[key]); ctx.api.rehello && ctx.api.rehello(); });
const rehello = (ctx) => () => ctx.api.rehello && ctx.api.rehello();

// progressive restraints (Nov 26, Sera's idea; Laynie: how it comes off "toggleable"): how far along, and its three ways off
const BUILD_OFF = [["both", "Whichever comes first"], ["hour", "An hour after the last piece"], ["free", "Only when somebody else frees me"]];
function buildRow(ctx) {
  const s = ctx.s; if (!(s.switches || {}).buildtraps) return null;
  const mode = s.buildMode || "both", b = s.build;
  return h("div", { style: { marginTop: "6px" } },
    b ? muted("🔗 Your " + b.title + ": " + b.n + " of " + b.of + " pieces on" + (b.done ? ", the whole set." : ".")) : null,
    muted("Your progressive restraints come off:"),
    h("div", null, BUILD_OFF.map(([v, label]) => h("button", { type: "button", class: "fhc-pill" + (mode === v ? " on" : ""), onclick: () => ctx.send("traps build " + v) }, label))));
}
// the kinds of gear the farm leaves off you (Nov 26, Sera's ask: "a way to disable hoods, or certain types of restraints")
function gearNoCard(ctx) {
  const kinds = ctx.api.gearKinds ? ctx.api.gearKinds() : [], no = Array.isArray(ctx.prefs.gearNo) ? ctx.prefs.gearNo : [];
  if (!kinds.length) return null;
  const flip = (k) => { const now = Array.isArray(ctx.prefs.gearNo) ? ctx.prefs.gearNo : []; ctx.setPref("gearNo", now.includes(k) ? now.filter((x) => x !== k) : now.concat(k)); if (ctx.api.gearResync) ctx.api.gearResync(); };
  return card(title("🚫 Gear the farm leaves off you"),
    muted("Tick a kind and the farm never puts it on you: no trap, wild trap, kit, stall or progressive set (a set skips to its next piece). Anythin' of that kind on you now comes off."),
    h("div", null, kinds.map(([k, label]) => h("label", { style: { display: "block" } }, h("input", { type: "checkbox", checked: no.includes(k) || null, onchange: () => flip(k) }), " " + label))));
}
function farmPage(ctx) {
  const s = ctx.s;
  if (!s.onBooks) return [card(title("🐄 Farm switches"), muted("Once you're on the books, your milkin', breedin', trap and teasin' switches show up here."),
    btn("Apply to join", () => ctx.send("apply"), true))];
  return [
    muted("Saved by the farm girl, so they follow you to any computer. Your limits still win, and your safeword stops everything."),
    FARM_GROUPS.map(([head, ids]) => card(title(head), farmSwitches(ctx, pick(...ids)), ids.includes("buildtraps") ? buildRow(ctx) : null)),
    trapThemesCard(ctx),
    extraSwitches(ctx),
  ];
}

function bodyPage(ctx) {
  const s = ctx.s, brandAt = { hipL: "left hip", hipR: "right hip", thighL: "left thigh", thighR: "right thigh", mons: "low belly", tummy: "tummy", chestL: "left breast", chestR: "right breast", shoulderL: "left shoulder", shoulderR: "right shoulder" };
  return [
    drawnBodyCard(ctx),
    card(title("📏 Body shape"),
      pref(ctx, "shape", "Farm can change my body shape", "Your chest grows a size on your character for every two udder sizes the farm gives you (up to the game's biggest), and your hips widen with a growin' ass or a heavy belly. Everything you're wearin' is redrawn to fit. Your own shape is remembered and comes back when the growth goes, when you switch this off, and for an hour after your safeword.", rehello(ctx))),
    s.brand ? card(title("🔥 The farm's brand"),
      toggle("Show my farm brand", "The B&B logo the farm seared on you, on your " + (brandAt[s.brand.place] || "hip") + ". Off hides it on every screen (it's still on your record).",
        !ctx.prefs.brandOff, () => { ctx.setPref("brandOff", !ctx.prefs.brandOff); ctx.api.brandSync && ctx.api.brandSync(); })) : null,
    s.onBooks ? card(title("🐾 Your animal"), muted("How the farm sees you. It picks your farm outfit."),
      h("div", { style: { marginTop: "6px" } }, ["female", "male", "futa", "femboy", "nonbinary"].map((g) =>
        h("button", { type: "button", class: "fhc-pill" + (s.gender === g ? " on" : ""), onclick: () => ctx.send("gender " + g) }, g))),
      farmSwitches(ctx, pick("ownoutfit"))) : null,
    outfitsCard(ctx),
  ];
}

// 👗 OUTFITS (Dec 3; Laynie: a player "had to load into the outfit from their wardrobe, then had to use the dressme button
// to get the full outfit they want, with no way to save it"): Dress me, and their own looks (looks.js), clothes and gear
// together, up to three, one of them ticked for Dress me
function outfitsCard(ctx) {
  const a = ctx.api, ui = ctx.ui, o = a.looks ? a.looks() : { looks: [], dress: -1 }, max = a.looksMax || 3;
  const where = a.lookWhere ? a.lookWhere() : "account", name = String(ui.lookName || "").trim();
  const row = (l, i) => h("div", { class: "fhc-box", style: { padding: "8px", marginTop: "6px", borderColor: o.dress === i ? "var(--fh-good)" : "var(--fh-line)" } },
    h("div", { class: "fhc-kv", style: { borderBottom: "none", padding: "0" } }, h("b", null, l.name),
      chip(l.items + " piece" + (l.items === 1 ? "" : "s") + (o.dress === i ? " · Dress me" : ""), o.dress === i ? "good" : undefined)),
    h("div", { style: { marginTop: "6px" } },
      btn("Wear", () => { a.lookWear(i); ctx.setUi({}); }, true),
      btn(o.dress === i ? "Untick for Dress me" : "Tick for Dress me", () => { a.lookDress(i); ctx.setUi({}); }),
      btn(name ? "Save over it as " + name : "Save over it", () => { a.lookSave(name, i); ctx.setUi({ lookName: "", lookDel: null }); }),
      name ? btn("Rename to " + name, () => { a.lookRename(i, name); ctx.setUi({ lookName: "" }); }) : null,
      ui.lookDel === i ? btn("Sure? Delete it", () => { a.lookDelete(i); ctx.setUi({ lookDel: null }); }) : btn("Delete", () => ctx.setUi({ lookDel: i }))));
  return card(title("👗 Outfits"),
    muted("Dress me puts on " + (o.dress >= 0 ? "your look ticked for it" : "the outfit your record calls for (your species and gender)") +
      ", in case it's come off or been changed. While you're clocked in, it's your uniform."),
    btn("Dress me", () => (a.dressMeButton ? a.dressMeButton() : ctx.send("dressme")), true),
    a.hasBackup && a.hasBackup() ? h("div", null, muted("Your own clothes are kept on this computer."), btn("Change back into my own clothes", () => a.back && a.back())) : null,
    h("div", { class: "fhc-h", style: { marginTop: "12px" } }, "My looks"),
    muted("The game's wardrobe only keeps clothes. A look keeps the lot, clothes and gear together, add-on pieces too (SCE's, Echo's), " +
      "never your body or hair. " + (where === "account" ? "Kept on your account, so it follows you to any computer, and nobody else can see it." : "Kept in this browser: your game can't keep it on your account.") +
      " A look goes on unlocked, and nothin' locked on you moves. Under a contract, the farm's tack goes back on over it."),
    o.looks.map(row),
    h("label", { class: "fhc-label", style: { marginTop: "8px" } }, "Name (up to 30 letters)",
      h("input", { class: "fhc-in", maxlength: "30", value: ui.lookName || "", oninput: (e) => ctx.setUi({ lookName: e.target.value }, true) })),
    o.looks.length >= max ? muted("That's " + max + " looks kept. Save over one, or delete one, to keep another.")
      : btn("Save what I'm wearin'" + (name ? " as " + name : ""), () => { a.lookSave(name, -1); ctx.setUi({ lookName: "" }); }, true));
}

// the drawn belly, shown or not (Nov 18, Laynie: "the drawn belly, basically show/hide belly"): the same as Never and
// Follow the farm in the drawn body's Belly list (Body and look). Everybody with the Companion sees it the way you set it.
function bellyToggle(ctx) {
  const st = drawnBodyState(), on = st.bellyMode !== "off";
  return toggle("Show my drawn belly", "Your belly on your drawn body, showin' and growin' as the farm fills you, breeds you or packs you with eggs. Off keeps it flat, on every screen." + (st.on ? "" : " (It needs Show my drawn body on, in Body and look.)"),
    on, () => { const v = on ? "off" : "farm"; drawnBodyBelly(v, (t) => ctx.hint(t)); ctx.setPref("drawnBodyBelly", v); });
}

function gearPage(ctx) {
  return [
    gearNoCard(ctx),
    card(title("⛓ On your character"), muted("All of these are off until you switch them on. Your safeword takes everything off."),
      pref(ctx, "gear", "Farm can put real gear on me", "A trap that plugs, cups, clamps, chains, ropes or funnels you puts the real item on your character, and takes it off again when its time's up. Pull one off early and it goes back. Your safeword takes it all off. (The parasite doesn't need this: ?parasite on is its switch.)", rehello(ctx)),
      pref(ctx, "gearAside", "Traps can set my own things aside", "When a trap's gear needs a spot your own clothes or gear are in, they come off for the scene and go straight back on after, so you see what's done to you. Off, only your farm outfit's pieces step aside. Nothin' anybody else has locked on you is ever moved."),
      pref(ctx, "marks", "Farm can mark my body", "Loads leave the game's own splatters on your face, chest or tummy, wherever there's room, and farm words can be written on your body. ?wash takes them off."),
      pref(ctx, "ink", "Farm can ink me", "The farm's brand, your animal's brand and the corruption's words go in your wardrobe's Farm Brand and Farm Ink slots, on your skin under your clothes. Never over ink you picked yourself. A fresh brand heals from angry red to pale over three days. Take one off and it stays off. The marks a trap sears on (the pond's, the pack's, the boar's) go in slots of the farm's own instead, and ?wash scrubs them off unless they're on for good (?marks). Switch this off and the farm's ink comes off.", () => { ctx.api.inkSync && ctx.api.inkSync(); ctx.api.rehello && ctx.api.rehello(); }),
      bellyToggle(ctx),
      pref(ctx, "strip", "Farm can strip me", "When the farm says so, your clothes come off (locked pieces stay). A trap takes them too when its story does: every stitch for a line that strips you, your bottoms and whatever covers them when somethin' goes into you, your top when your udders or nipples get used (never with strippin' or nudity in your trap limits). They're kept on this computer: \"My clothes back on\" puts them back.", rehello(ctx)),
      ctx.api.keptClothes && ctx.api.keptClothes() ? h("div", null, btn("👗 My clothes back on", () => { ctx.api.dressMe(); if (ctx.setUi) ctx.setUi({}); })) : null,
      pref(ctx, "stir", "Farm can stir me up", "Traps, toys and scenes nudge your arousal meter up, and while the farm has you denied you're held at the edge instead of cummin'. A buzzin' toy you're wearin' follows a trap too: low while it teases, high when it breeds you, still while you're denied, then back how you had it. Your safeword still stops everything.", rehello(ctx))),
    // the farm's little cues on your own screen (cues.js); each one on unless you switch it off
    card(title("✨ On your screen"), muted("Only you see and hear these. Each is on unless you switch it off."),
      prefNot(ctx, "noLead", "Lead me instead of teleportin'", "When the farm moves you (feedin' time, the stocks, a summon), you walk there yourself, step by step"),
      prefNot(ctx, "noFace", "Farm can set my face", "Dazed when milk-drunk, flushed in heat, a trance stare… for a little while"),
      prefNot(ctx, "noSound", "Farm sounds", "The pump, the stall door, the feedin' bell. Only you hear them, at your game volume"),
      prefNot(ctx, "noTrance", "Trance look", "During a session: a haze at the edges of your screen, a slow spiral, soft rings, the farm's words driftin' up, names blurrin'. Nothin' ever flashes"),
      prefNot(ctx, "noSlow", "Carryin' slows me down", "The fuller you are (a pumped belly, a late litter, a clutch of eggs), the slower you walk on the map"),
      ctx.s.staff ? prefNot(ctx, "noMarkers", "Map markers (staff)", "Small badges over stock on your map: M needs milkin', H in heat, B expectin', X teats capped, T the farm's pull close to takin' them under") : null),
    visorReadyCard(ctx),
    tranceCard(ctx),
  ];
}
// (Dec 2, Laynie: "could we make a quick toggle that fully enables the settings the visor needs to do movies and theater
// mode?") one switch for all of it (visor.js keeps what they had, so off puts it back), what's left that only they can do,
// and how loud a visor's films play
function visorReadyCard(ctx) {
  const P = ctx.prefs, on = visorReadyOn(), fv = P.filmVol == null ? FILM_VOL_DEFAULT : Number(P.filmVol), t = lscgTodo();
  const flip = () => {
    visorReady(!on, ctx.prefs, (k, v) => ctx.setPref(k, v), prefLocked);
    ctx.api.rehello && ctx.api.rehello();
    if (ctx.setUi) ctx.setUi({});
  };
  const lines = [];
  if (on) {
    const held = Object.keys(READY_PREFS).filter((k) => !!P[k] !== READY_PREFS[k] && prefLocked(k)).map((k) => (HARD_PREFS[k] || [k])[0]);
    lines.push("✔ Farm visors, the trance look, visor afterimages, spiral eyes and visor lines in the room: on.");
    lines.push("✔ Trance sounds: on, so a visor's own sound and bell play.");
    lines.push("✔ Films: sound on, at " + fv + "%.");
    if (held.length) lines.push("🔒 Kept as they were while you're in hardcore: " + held.join(", ") + ".");
    const ap = autoplayWord();
    lines.push(ap ? "→ " + ap : "If a film ever starts silent with its 🔊 glowin', one click on it lets the sound in.");
    if (!t.ok && /LSCG settings/.test(t.text)) lines.push("→ For the trance under LSCG (its settings are its own, so only you can tick these): " + t.text);
  }
  return card(title("🎬 Visors and films"),
    toggle("Ready for visors and films", "One switch for everythin' a farm visor and its films need: farm visors, the trance look, afterimages, spiral eyes, visor lines in the room, trance sounds, and a film's sound on and loud enough. Off puts back how you had them.", on, flip),
    lines.length ? h("div", null, lines.map((l) => muted(l))) : null,
    h("div", null, muted("How loud a visor's films play (their own loudness, not the game's volume):"),
      [20, 40, 60, 80, 100].map((v) => h("button", { type: "button", class: "fhc-pill" + (fv === v ? " on" : ""), onclick: () => ctx.setPref("filmVol", v) }, v + "%"))));
}
// the farm's trance (trance.js, Nov 25): what your LSCG needs for it, the pose a trigger puts you in, the look and the beats
function tranceCard(ctx) {
  const t = lscgTodo(), vol = Number(ctx.prefs.farmBeatsVol) || 15;
  // part 3: what's holdin' on to you since your last session, and how long it has left (your safeword ends them all)
  const HANG = { mootalk: "moo talk", cowtalk: "no I, just this animal", yes: "every no a yes", edge: "kept at the edge", needy: "kept needy", fours: "down low",
    handsoff: "hands off yourself", hearing: "only the farm's voice", names: "names gone fuzzy", heel: "drawn to your herd leader" };
  const held = hangons().map((x) => HANG[x.effect] + " (" + Math.max(1, Math.round((x.until - Date.now()) / 60000)) + " min)").concat(visorHolds()).concat(beliefsHeld().map((b) => "“" + b + "”"));
  return card(title("🌀 The farm's trance"), muted(t.text),
    held.length ? muted("Holdin' on to you: " + held.join(", ") + ". Your safeword ends them.") : null,
    tranceWhen(ctx),
    ctx.s.onBooks ? h("div", null, muted("When a trigger puts you down low:"), btn("Kneelin'", () => ctx.send("lowpose kneel")), btn("All fours", () => ctx.send("lowpose fours"))) : null,
    pref(ctx, "calmLook", "Calm trance look", "The haze holds still, the spiral doesn't turn, no rings and no shudder when you cum."),
    prefNot(ctx, "noPull", "The farm's pull through the day", "With ?hypno on: now and then a breath of haze, a whisper in the farm's voice, a blurred line or a slow turn of spiral, and it builds. Triggers, sessions and milkin's feed it; time away drains it. Built all the way up, you drop under on your own and the farm takes you down. Never while a trap, a scene or ?quiet has you, or you're away from the keys."),
    prefNot(ctx, "noVisor", "Farm visors", "A crafted farm visor on you (its description says farm visor: #…) takes the room away: only one body, the crafter's pictures and words, and the farm's sessions one after another. A small icon in its corner takes it off (in the Dispensary's hardcore, only once its sessions are done). Your safeword always ends it. Off: a farm visor's just a visor."),
    prefNot(ctx, "noAfter", "Visor afterimages", "After a farm visor comes off (one whose crafter picked it), a faint spiral at the edges of your screen and the odd word driftin' by, for a while: minutes after a light session, hours after a deep one. Off: none, and one that's showin' goes."),
    prefNot(ctx, "noEyes", "Spiral eyes", "A slow spiral turnin' in the eyes of anybody under the farm's trance or a farm visor (yours too), on your screen. Off: none."),
    prefNot(ctx, "noVisorEmotes", "Visor lines in the room", "While a farm visor has you, now and then a line about you goes to the room as your own emote (your visor glowin', you swayin'), so people without the Companion see it too. Off: none."),
    prefNot(ctx, "noSlips", "Hijacked speech", "After a session, or with the farm's pull built up past 60: now and then what you say out loud gets taken. It comes out late, or wrong, or not at all, and you see what you meant to say. Commands, whispers, emotes and out-of-character lines always go through."),
    pref(ctx, "farmBeats", "Farm beats (headphones)", "Without LSCG's hypnosis: a soft binaural beat that follows the session, alpha down through theta to delta. With LSCG, its own beats switch decides."),
    ctx.prefs.farmBeats ? h("div", null, muted("How loud:"), [10, 15, 25, 40].map((v) => h("button", { type: "button", class: "fhc-pill" + (vol === v ? " on" : ""), onclick: () => ctx.setPref("farmBeatsVol", v) }, v + "%"))) : null,
    tranceSoundBits(ctx));
}
// (Dec 8, Laynie: "I think the hypno needs to be broken down into more toggles as well, I love having it on, but it tries
// to start up sessions way to often, and blurs messages to me and makes them hard to read in the middle of conversations")
// when the farm may come for you, and how much of the room it takes (trance.js, the bot's hypnoHold)
export const OFTEN = [["never", "Never by itself", "The farm never takes you down on its own. A trigger, a trap, your herd leader, a proprietor or ?hyp me still can."],
  ["rarely", "Rarely", "After any session, it leaves you be four to six hours before it comes for you by itself."],
  ["sometimes", "Sometimes", "Two to three hours between."],
  ["often", "Often", "Half an hour to an hour between, the way it's always been."]];
const clockOf = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
const mornin = () => { const d = new Date(); d.setHours(8, 0, 0, 0); if (d.getTime() <= Date.now() + 60 * 60000) d.setDate(d.getDate() + 1); return Math.min(d.getTime(), Date.now() + 24 * 3600000); };
function tranceWhen(ctx) {
  const P = ctx.prefs, now = Date.now(), snooze = Number(P.hypSnooze) || 0, often = OFTEN.some((o) => o[0] === P.hypOften) ? P.hypOften : "often";
  const pill = (on, label, set, tip) => h("button", { type: "button", class: "fhc-pill" + (on ? " on" : ""), title: tip || null, onclick: set }, label);
  const mode = P.hearMode === "faint" || P.hearMode === "off" ? P.hearMode : "blur";
  const clear = Array.isArray(P.hearClear) ? P.hearClear.map(Number).filter((x) => Number.isInteger(x) && x > 0) : [];
  const nameOf = (mn) => { const c = (window.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === mn); return c ? String(c.Nickname || c.Name) + " (" + mn + ")" : String(mn); };
  const addClear = () => {
    const raw = String(ctx.ui.hearAdd || "").trim(); if (!raw) return;
    let mn = parseInt(raw, 10);
    if (!(mn > 0)) { const c = (window.ChatRoomCharacter || []).find((x) => x && [x.Nickname, x.Name].some((n) => n && String(n).toLowerCase() === raw.toLowerCase())); mn = c ? c.MemberNumber : 0; }
    if (!(mn > 0)) { ctx.setUi({ hearAddBad: true }); return; }
    ctx.setPref("hearClear", Array.from(new Set(clear.concat(mn))).slice(0, 30)); ctx.setUi({ hearAdd: "", hearAddBad: false });
  };
  return h("div", { class: "fhc-box", style: { padding: "8px", marginTop: "6px" } },
    h("div", { class: "fhc-sh" }, "When the farm comes for you"),
    snooze > now
      ? h("div", null, chip("Not now, till " + clockOf(snooze), "acc"), btn("Back on", () => ctx.setPref("hypSnooze", 0)))
      : h("div", null, muted("Not now: no nudges, no sessions it starts by itself, no hijacked words, nobody's chat blurred."),
        btn("Not now: an hour", () => ctx.setPref("hypSnooze", now + 60 * 60000)), btn("Three hours", () => ctx.setPref("hypSnooze", now + 3 * 3600000)), btn("Till mornin'", () => ctx.setPref("hypSnooze", mornin()))),
    h("div", null, muted("How often it takes you down by itself:"), OFTEN.map(([v, l, tip]) => pill(often === v, l, () => ctx.setPref("hypOften", v), tip))),
    muted((OFTEN.find((o) => o[0] === often) || OFTEN[3])[2]),
    prefNot(ctx, "noLull", "Never mid-conversation", "If you've said anythin' in the last few minutes, the farm waits for a lull before it nudges you or takes you down. Triggers somebody says still land."),
    h("div", { class: "fhc-sh", style: { marginTop: "8px" } }, "How much of the room it takes"),
    h("div", null, muted("While you're under, everybody else's chat goes:"),
      pill(mode === "blur", "Blurred", () => ctx.setPref("hearMode", "blur"), "faint and blurred, the way it's been"),
      pill(mode === "faint", "Faint", () => ctx.setPref("hearMode", "faint"), "dimmed, but you can still read it"),
      pill(mode === "off", "Clear", () => ctx.setPref("hearMode", "off"), "nobody's chat changes")),
    mode !== "off" ? pref(ctx, "hearUnderOnly", "Only while I'm under", "Not for the few minutes after a trigger, nor while a hang-on has your hearin'.") : null,
    mode !== "off" ? prefNot(ctx, "hearWhispersBlur", "Whispers to me stay clear", "Somebody whisperin' to you is never blurred.") : null,
    mode !== "off" ? h("div", null, muted("Always clear, whoever's talkin' (the farm, your herd leader and whoever set you off always are):"),
      clear.length ? h("div", { class: "fhc-chips" }, clear.map((mn) => h("button", { type: "button", class: "fhc-pill on", title: "take them off the list", onclick: () => ctx.setPref("hearClear", clear.filter((x) => x !== mn)) }, nameOf(mn) + " ✕"))) : null,
      h("div", null, h("input", { class: "fhc-in", style: { width: "180px" }, placeholder: "a name here, or a member number", value: ctx.ui.hearAdd || "", oninput: (e) => ctx.setUi({ hearAdd: e.target.value, hearAddBad: false }, true), onkeydown: (e) => { if (e.key === "Enter") addClear(); } }), btn("Add", addClear)),
      ctx.ui.hearAddBad ? muted("Nobody by that name in the room. A member number works from anywhere.") : null) : null,
    prefNot(ctx, "noBlurLine", "A line goes blurry now and then", "One of the farm's little nudges: somebody's last line goes soft for a while. Off: a breath of haze instead."),
    prefNot(ctx, "noNudgeVoice", "Whispers in the farm's voice", "The nudges that come as a [Voice] line in your chat."),
    prefNot(ctx, "noNameBlur", "Names gone fuzzy", "When a session leaves that hangin' on to you, everybody's name in the chat blurs."));
}
// (Dec 1, from what Hypno Reverie does, Laynie's picks: "the background sounds and music would be cool", "like the bell",
// "a color blind mode (as individual user preference)") trance sounds (hypsound.js) and colour-blind mode (cbmode.js)
function tranceSoundBits(ctx) {
  const P = ctx.prefs, on = !!P.tranceSound, svol = Number(P.tranceSoundVol) || 25, bed = P.tranceBed == null ? "drone" : String(P.tranceBed), bell = BELLS.includes(P.tranceBell) ? P.tranceBell : "cow", cb = CB_MODES.includes(P.cbMode) ? P.cbMode : "";
  const pill = (now, v, label, set, tip) => h("button", { type: "button", class: "fhc-pill" + (now === v ? " on" : ""), title: tip || null, onclick: set }, label);
  return h("div", null,
    pref(ctx, "tranceSound", "Trance sounds", "A bed of sound under a session (rain, the sea, a warm drone, singin' bowls…) and a bell when the farm calls you a good animal; with Farm beats on, the beat rides inside a drone or the bowls. Made on a thread of its own, so nothin' stalls. A visor's crafter can pick its own sound and bell.", () => { if (!ctx.prefs.tranceSound) bedOff(1); }),
    on ? h("div", null, muted("Under the farm's sessions:"), pill(bed, "", "none", () => ctx.setPref("tranceBed", "")), BEDS.map((v) => pill(bed, v, BED_NAMES[v], () => ctx.setPref("tranceBed", v)))) : null,
    on ? h("div", null, muted("The bell:"), BELLS.map((v) => pill(bell, v, BELL_NAMES[v], () => { ctx.setPref("tranceBell", v); ring(v); }, "rings it once so you can hear"))) : null,
    on ? h("div", null, muted("How loud:"), [10, 25, 40, 60].map((v) => pill(svol, v, v + "%", () => ctx.setPref("tranceSoundVol", v))),
      h("button", { type: "button", class: "fhc-pill", title: "ten seconds of it", onclick: () => { if (soundOn() && bed && !bedNow()) { bedOn(bed); setTimeout(() => bedOff(2), 10000); } } }, "▶ try the sound")) : null,
    h("div", null, muted("Colour-blind mode (the trance's screens and the visor, on this computer only):"),
      CB_MODES.map((v) => pill(cb, v, CB_NAMES[v], () => ctx.setPref("cbMode", v), CB_LONG[v] || "colours as they are"))));
}

function messagesPage(ctx) {
  const s = ctx.s;
  return [
    card(title("💬 Where the farm talks to you"),
      pref(ctx, "chatToo", "Farm messages in chat too", "Tease lines, heat, summons and other farm messages also show in your chat log, not just the panel"),
      pref(ctx, "chime", "Chime on notices", "A soft sound when the farm messages you"),
      pref(ctx, "popopen", "Open on new notice", "Pop the panel open by itself. Off: just the red number on 🌾"),
      toggle("Farm emotes about me come from me", "Belly kicks, milkin', breedin'… are posted as your own emote (no name in front), so the people who can see you see them and the farm girl needn't move. Only lines about you.",
        !ctx.prefs.noRelay, () => { ctx.setPref("noRelay", !ctx.prefs.noRelay); ctx.api.rehello && ctx.api.rehello(); }),
      prefNot(ctx, "noFeelings", "Private feelings", "Now and then, a line only you see about what you're feelin' (your gear, your arousal, how full you are)")),
    s.onBooks ? card(title("🗣 What the farm says"), muted("Saved by the farm girl."), farmSwitches(ctx, pick("teaseme", "hypno", "praise", "degrade"))) : null,
    s.intensity ? card(title("🌶 How the farm talks to you"),
      h("div", null, [["tender", "Tender"], ["rough", "Rough"], ["filthy", "Filthy"]].map(([id, label]) =>
        h("button", { type: "button", class: "fhc-pill" + (s.intensity === id ? " on" : ""), onclick: () => ctx.send("intensity " + id) }, label))),
      muted(s.intensity === "tender" ? "Softer words, and the traps lean mild." : s.intensity === "filthy" ? "Dirtier words, and the traps lean brutal." : "As written."),
      muted("It calls you: " + (((s.words || {}).call || []).join(", ") || "whatever comes to mind") + " · never: " + (((s.words || {}).never || []).join(", ") || "nothin' ruled out")),
      h("div", null, btn("Names I love…", () => ctx.fillBox("callme ")), btn("Never call me…", () => ctx.fillBox("nevercall ")))) : null,
    watchCard(ctx),
  ];
}
// WATCHIN' OVER SOMEONE (Dec 8, Laynie for Alexia: "hear no evil", "speak no evil"; "see no evil should also have the
// option to get no messages about it at all"; "the her people list is a good idea"). Only this screen: watchover.js.
function watchCard(ctx) {
  const P = ctx.prefs, me = (window.Player && window.Player.MemberNumber) || 0, who = Number(P.woWho) > 0 && Number(P.woWho) !== me ? Number(P.woWho) : 0;
  const pill = (on, label, set, tip) => h("button", { type: "button", class: "fhc-pill" + (on ? " on" : ""), title: tip || null, onclick: set }, label);
  const nameOf = (mn) => { const c = (window.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === mn); return c ? String(c.Nickname || c.Name) + " (" + mn + ")" : String(mn); };
  const find = (raw) => {
    raw = String(raw || "").trim(); let mn = parseInt(raw, 10);
    if (!(mn > 0)) { const c = (window.ChatRoomCharacter || []).find((x) => x && [x.Nickname, x.Name].some((n) => n && String(n).toLowerCase() === raw.toLowerCase())); mn = c ? c.MemberNumber : 0; }
    return mn > 0 ? mn : 0;
  };
  const redraw = () => { try { const C = (window.ChatRoomCharacter || []).find((x) => x && x.MemberNumber === who); if (C && typeof window.CharacterLoadCanvas === "function") window.CharacterLoadCanvas(C); drawnBodyRecheck(who); } catch (e) { /* fine */ } };
  const people = Array.isArray(P.woPeople) ? P.woPeople.map(Number).filter((x) => Number.isInteger(x) && x > 0) : [];
  const setWho = () => { const mn = find(ctx.ui.woAdd); if (!mn || mn === me) { ctx.setUi({ woBad: true }); return; } ctx.setPref("woWho", mn); ctx.setUi({ woAdd: "", woBad: false }); };
  const addPerson = () => { const mn = find(ctx.ui.woPAdd); if (!mn || mn === who) { ctx.setUi({ woPBad: true }); return; } ctx.setPref("woPeople", Array.from(new Set(people.concat(mn))).slice(0, 30)); ctx.setUi({ woPAdd: "", woPBad: false }); };
  const box = (key, ph, go) => h("div", null, h("input", { class: "fhc-in", style: { width: "180px" }, placeholder: ph, value: ctx.ui[key] || "", oninput: (e) => ctx.setUi({ [key]: e.target.value, woBad: false, woPBad: false }, true), onkeydown: (e) => { if (e.key === "Enter") go(); } }), btn(key === "woAdd" ? "Watch over them" : "Add", go));
  const either = P.woSee || P.woHear;
  return card(title("🙈 Watchin' over someone"),
    muted("For somebody you love who gets used and bred on the farm, when seein' all of it is a lot. Only on your screen: nothin' changes for them or anybody else, nobody's told, and nobody's ever stopped from a thing."),
    who ? h("div", null, chip("Watchin' over " + nameOf(who), "acc"), btn("Stop", () => ctx.setPref("woWho", 0)))
      : box("woAdd", "their name here, or a member number", setWho),
    !who && ctx.ui.woBad ? muted("Nobody by that name in the room (and never yourself). A member number works from anywhere.") : null,
    who ? pref(ctx, "woSee", "🙈 See no evil", "Other folks' hands on them, and theirs on other folks: the game's touches, what's put on or taken off them, and typed lines with the bedroom in them. Kept off your screen.") : null,
    who && P.woSee ? h("div", null, muted("Which:"),
      pill(!P.woSeeAll, "The bedroom stuff", () => ctx.setPref("woSeeAll", false), "touches where it counts (and any kissin', lickin', suckin' or fuckin'), and what goes on or off down there and on the chest"),
      pill(!!P.woSeeAll, "Anything done to them", () => ctx.setPref("woSeeAll", true), "every touch and every bit of gear, by anybody who isn't theirs")) : null,
    who ? pref(ctx, "woHear", "🙉 Hear no evil", "The farm's lines about them bein' bred, seeded, leakin', carryin', birthin' or milked by anybody else. Beeps and whispers to you about it too.") : null,
    who && either ? toggle("The farm's own traps and beasts on them too", "Off: only what other folks do. The milkin' machines always show.", !P.woNoFarm, () => ctx.setPref("woNoFarm", !P.woNoFarm)) : null,
    who && either ? h("div", null, muted("Where a line's kept off your screen:"),
      pill(P.woShow !== "none", "A little grey line", () => ctx.setPref("woShow", ""), "🙈 3 lines kept off your screen"),
      pill(P.woShow === "none", "Nothin' at all", () => ctx.setPref("woShow", "none"), "no sign there was anythin'")) : null,
    who ? pref(ctx, "woSpeak", "🙊 Speak no evil", "The farm never names who knocked them up to you: \"somebody\" where the sire's name would be.") : null,
    who ? h("div", null, muted("Their people: always shown with them, whatever they're doin' (you always are):"),
      people.length ? h("div", { class: "fhc-chips" }, people.map((mn) => h("button", { type: "button", class: "fhc-pill on", title: "take them off the list", onclick: () => ctx.setPref("woPeople", people.filter((x) => x !== mn)) }, nameOf(mn) + " ✕"))) : null,
      box("woPAdd", "a name here, or a member number", addPerson),
      ctx.ui.woPBad ? muted("Nobody by that name in the room. A member number works from anywhere.") : null) : null,
    who ? pref(ctx, "woNoMess", "No messes drawn on them", "The farm's drawn messes, on your screen. The game's own splatter pieces still show.", redraw) : null,
    who ? pref(ctx, "woFlatBelly", "Their belly as it was before they caught", "The farm's belly for them, drawn flat on your screen. A belly they picked for themselves stays as it is.", redraw) : null);
}

function privacyPage(ctx) {
  const s = ctx.s;
  return [
    card(title("🔒 Privacy and record"),
      // the record (chatlog.js): off unless they switch it on. Laynie, Nov 4, the exact words: "It only should say 'This option
      // sends a copy of what the companion recieves and sends for bug squashing. Completely voluntary participation.'"
      s.logMust ? muted("📜 As a proprietor, your Companion always sends its record. There's no switch for it.")
        : toggle("Send a record of what I see", "This option sends a copy of what the companion receives and sends for bug squashing. Completely voluntary participation.",
          !!ctx.prefs.chatlog, () => ctx.setPref("chatlog", !ctx.prefs.chatlog)),
      s.onBooks ? farmSwitches(ctx, pick("tally")) : null),
    saveCard(ctx),
  ];
}

// everything on these pages, the drawn body, messes and memory log, kept as a file on this computer too (localsave.js)
function saveCard(ctx) {
  const ls = localSaveState(), say = (t) => ctx.hint(t), t = (ms) => new Date(ms).toTimeString().slice(0, 5);
  const line = !ls.folder ? (ls.can ? "Not saving to a folder yet." : "This browser can't save to a folder (Chrome and Edge can). You can still load a file.")
    : ls.perm !== "granted" ? "Saving to " + ls.folder + " is paused till you reconnect it (the browser asks again after a restart)."
    : ls.err ? "Trouble saving to " + ls.folder + ": " + ls.err
    : "Saving to " + ls.folder + " every minute" + (ls.at ? ", last at " + t(ls.at) : "") + ", as " + ls.file + ".";
  return card(title("💾 Your settings file"),
    muted("Your settings as a file on this computer: everything on these pages, your drawn body, your messes and the memory log. It survives a crash, a cleared browser or a new one. " + line),
    h("div", { style: { marginTop: "6px" } },
      ls.folder && ls.perm !== "granted" ? btn("Reconnect " + ls.folder, () => localSaveReconnect(VERSION)) : null,
      ls.can ? btn(ls.folder ? "Save to a different folder" : "Save my settings to a folder…", () => localSavePick(VERSION)) : null,
      ls.folder && ls.perm === "granted" ? btn("Save now", () => localSaveNow(VERSION).then(() => say("Saved."))) : null,
      btn("Load my settings from a file…", () => { say("Pick the farmhand-companion file to load…"); localSaveLoad(say); })));
}

function advancedPage(ctx) {
  // the farm girl's own account: her screen draws nobody unless somebody at her keyboard wants to watch (botscreen.js)
  const bot = window.Player && window.Player.MemberNumber === BOT_MEMBER;
  return [
    card(title("🧰 This panel"), muted("Only on this computer."),
      bot ? toggle("Draw the room on the farm girl's screen", "Off (the default), this tab doesn't draw anybody in the room: no pictures downloaded for what people wear, far less work and memory on this computer. The farm runs the same either way. Switch it on to watch the room or click on people from here.",
        !!ctx.prefs.drawRoom, () => { const on = !ctx.prefs.drawRoom; ctx.setPref("drawRoom", on); if (on) setTimeout(redrawRoom, 50); }) : null,
      bot ? toggle("Let the farm girl's screen nap", "On (the default), after 2 minutes with nobody touching this tab the map stops being drawn, and any mouse move or key wakes it right up. The game's newest version works hard on every picture it puts on screen, and this tab is on all day. The farm runs the same either way.",
        !ctx.prefs.noNap, () => ctx.setPref("noNap", !ctx.prefs.noNap)) : null,
      pref(ctx, "compact", "Compact cards", "Smaller text, more on screen"),
      pref(ctx, "btnPinned", "Pin the 🌾 button", "Unpinned, you can drag it anywhere (mouse or finger). Pin it so it stays put."),
      h("div", { style: { marginTop: "6px" } }, btn("Put the button and panel back (size and full screen too)", () => ctx.resetPlaces && ctx.resetPlaces()))),
    card(title("🧠 Memory log"), muted("For chasing a page that runs out of room: how big things were, every half minute, for the last hour. /farmmem in chat shows it too."),
      h("pre", { style: { whiteSpace: "pre-wrap", fontSize: "11px", maxHeight: "300px", overflowY: "auto" } }, memlogText(12) || "Nothing yet.")),
  ];
}

function aboutPage(ctx) {
  const p = ctx.prefs;
  return [card(title("🌾 Farmhand Companion v" + VERSION),
    muted("The B&B Farm's helper: the 🌾 panel, the drawn body, the farm's messes and gear on you, and your switches. It only talks to the farm girl."),
    toggle("Farmhand Companion on", "Switched off, the Companion stays quiet after your next reload: no panel, no drawn body, no messes or farm gear on you, nothing sent to the farm. The game's settings page stays, so you can switch it back on.",
      !p.off, () => ctx.setPref("off", !p.off)),
    p.off ? h("div", { style: { marginTop: "6px" } }, btn("Reload now", () => window.location.reload(), true)) : null)];
}

// 🩺 the setup check (setup.js, Dec 2): what on your end could stop the farm workin' for you, and how to put it right
let checking = false;
function setupPage(ctx) {
  const lines = setupLines(ctx.prefs), warn = lines.filter((l) => l.s === "warn").length;
  const icon = { ok: "✔", warn: "⚠", info: "•" };
  const row = (l) => h("div", { class: "fhc-setup-" + l.s, style: { margin: "4px 0", color: l.s === "warn" ? "#e0a050" : null } },
    icon[l.s] + " " + l.t,
    l.fix ? h("div", { style: { marginTop: "3px" } }, h("a", { href: l.fix.url, target: "_blank", rel: "noopener noreferrer", class: "fhc-pill" }, "⬆ " + l.fix.label)) : null);
  const recheck = () => { if (checking) return; checking = true; ctx.setUi && ctx.setUi({}); checkUpdates().then(() => { checking = false; ctx.setUi && ctx.setUi({}); }); };
  return [card(title("🩺 Setup check"),
    muted("What, on your end, could stop the farm workin' for you, and how to put it right. It only looks: nothin' here changes a thing."),
    h("div", { style: { margin: "6px 0", fontWeight: "bold" } }, warn ? warn + " thing" + (warn === 1 ? "" : "s") + " to look at:" : "Nothin' in the way that I can see."),
    lines.filter((l) => l.s === "warn").map(row),
    lines.filter((l) => l.s !== "warn").map(row),
    h("div", { style: { marginTop: "8px" } }, btn(checking ? "Checkin' GitHub…" : "Check for updates now", recheck)),
    // (Dec 28) when it last looked, so a check that finds nothin' new still shows it ran
    (() => { const u = updateState(); return u.err ? muted("Couldn't reach GitHub just now (" + u.err + "). Try again in a bit.") : u.at ? muted("Last checked GitHub at " + new Date(u.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + ".") : null; })(),
    muted("A proprietor can ask your Companion for this list from afar, to help you sort somethin' out. Only this list goes, and you're told when they look."))];
}

export const SETTINGS_PAGES = [
  { id: "switches", label: "🐄 Farm switches", render: farmPage },
  { id: "setup", label: "🩺 Setup check", render: setupPage },
  // BC+ in one click, since FUSAM dropped it (addonload.js), then the farm's own links and the BC Client's (views/getlinks.js), Dec 23
  { id: "addons", label: "🧩 Add-ons and links", render: (ctx) => [addonCards(ctx), linkCards(ctx)] },
  { id: "body", label: "🪞 Body and look", render: bodyPage },
  { id: "gear", label: "⛓ Gear and marks", render: gearPage },
  { id: "visor", label: "🌀 Visor maker", render: (ctx) => visorMakerCards(ctx) },   // the farm's visor (visor.js, Nov 25)
  { id: "drone", label: "🤖 Drone duty", render: (ctx) => droneCards(ctx) },
  { id: "needs", label: "🍽 Needs and clicker", render: (ctx) => needsCards(ctx) },   // food, water, sleep, love; the clicker (needs.js, clicker.js, Dec 25)   // clockin' in as a drone (drone.js, Dec 8)
  { id: "submit", label: "📬 Feedback and submissions", render: (ctx) => submitPage(ctx) },   // ideas, bugs, feedback; outfits, crafts, trap ideas, lines (views/submit.js, Dec 1-2)
  { id: "messages", label: "💬 Messages", render: messagesPage },
  { id: "privacy", label: "🔒 Privacy and record", render: privacyPage },
  // staff only: on call and the ECHS card (Staff panel tabs till Nov 4). Zones stayed on the Staff panel: drawin' one
  // needs the map in view, and the game's settings screen covers it.
  { id: "staff", label: "🧑‍🌾 Staff tools", show: (ctx) => !!ctx.s.staff, render: (ctx) => [workCard(ctx), voice()] },
  { id: "guides", label: "📖 Guides", render: (ctx) => guidesTab(ctx, !!ctx.s.staff) },
  { id: "advanced", label: "🧰 Advanced", render: advancedPage },
  { id: "about", label: "ℹ About", render: aboutPage },
];
const pagesFor = (ctx) => SETTINGS_PAGES.filter((p) => !p.show || p.show(ctx));

// one page drawn safely: a page that breaks says so, and the rest still work
const drawPage = (p, ctx) => { try { return p.render(ctx); } catch (e) { console.warn("[Farmhand Companion]", e); return card(title(p.label), muted("This page hit a snag. The others still work.")); } };

// "Find a setting": every switch on every page whose words have it, with the page it's on
function findResults(ctx, q) {
  const out = [], want = q.trim().toLowerCase();
  for (const p of pagesFor(ctx)) {
    if (p.id === "guides") continue;   // (the guides have their own search)
    const box = h("div", null, drawPage(p, ctx));
    const hits = [...box.querySelectorAll(".fhc-tog")].filter((t) => t.textContent.toLowerCase().includes(want));
    if (hits.length) out.push(card(title(p.label), hits));
  }
  return out.length ? out : [muted("Nothin' matches \"" + q.trim() + "\". Try fewer letters, or look through the pages.")];
}

// the whole thing: the search box, the list of pages, and the page they're on. page/setPage: which one (kept by the caller)
export function settingsView(ctx, page, setPage) {
  const pages = pagesFor(ctx), cur = pages.find((p) => p.id === page) || pages[0];
  const results = h("div", { class: "fhc-set-body" });
  const find = ctx.ui.setFind || "";
  const fill = (q) => results.replaceChildren(...[].concat(q.trim() ? findResults(ctx, q) : drawPage(cur, ctx)).flat(Infinity).filter(Boolean));
  fill(find);
  // typin' redraws only the results, so the box keeps the focus and the phone keyboard stays up
  const input = h("input", { class: "fhc-in", type: "search", placeholder: "Find a setting…", "aria-label": "Find a setting", value: find, style: { width: "100%" },
    oninput: (e) => { ctx.setUi({ setFind: e.target.value }, true); fill(e.target.value); } });
  return h("div", null,
    h("div", { style: { margin: "0 0 10px" } }, input),
    h("div", { class: "fhc-set" },
      h("nav", { class: "fhc-set-nav", "aria-label": "Settings pages" }, pages.map((p) =>
        h("button", { type: "button", class: p === cur && !find.trim() ? "on" : "", onclick: () => { ctx.setUi({ setFind: "" }, true); setPage(p.id); } }, p.label))),
      results));
}
