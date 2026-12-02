// FEEDBACK AND SUBMISSIONS: Settings (the game's Preferences → Extensions → Farmhand Companion) → 📬 Feedback and
// submissions. Dec 1, Laynie: "a way for my users to submit outfit designs, crafts and the like to the bot for review";
// Dec 2: "should probably add a feedback tab in the companions extension menu with the fields, and breif explanation of
// what suggestions, and ideas, crafts, and that can be submittied". So one page for all of it, each kind with a line on
// what it's for and what happens to it:
//   • an idea, a bug, feedback: the suggestion box (bot 10q-feedback.js; the same as ?suggest, ?bug, ?feedback)
//   • an outfit, a craft, a trap idea, lines: submissions, used only once a proprietor says yes (bot 10q2-submissions.js)
// And everything they've sent, with what became of it.
import { h, card, title, muted, btn } from "../dom.js";
import { myCrafts, outfitKit, submission, LINE_POOLS } from "../submit.js";

const KINDS = [["idea", "💡 An idea"], ["bug", "🐛 A bug"], ["feedback", "💬 Feedback"], ["outfit", "👗 An outfit"], ["craft", "🧵 A craft"], ["trap", "🪤 A trap idea"], ["lines", "📝 Lines"]];
const BOX = ["idea", "bug", "feedback"];
const EXPLAIN = {
  idea: "Somethin' you'd like the farm to have or do: a new chore, a scene, a setting, a change to how somethin' works. It goes in the suggestion box, and you're told when somethin' comes of it.",
  bug: "Somethin' that went wrong. Say what you did, what happened, and what you expected instead. The farm adds where you were.",
  feedback: "Anything else for the proprietors: what you love, what's off, what's too much or not enough.",
  outfit: "Dress yourself in it and send it, just as you're wearin' it (clothes, restraints, colours, crafted names; never your body or hair). Accepted, it becomes a wild trap kit (from the restraints in it) or a farm outfit.",
  craft: "One of your crafted restraints or pieces of gear (a gag, a harness, cuffs, a hood, a collar…). Accepted, the wild traps put it on folk now and then, under its own name.",
  trap: "A trap you'd like on the farm: where it hides, how it catches them, what it does, how they get out, and some of its lines. Accepted, it goes on the list to be built.",
  lines: "Lines for the farm to say at a moment: a trap lettin' go, a wild trap, the milkin' stalls, the pens, the bench, feedin' time. Accepted, they're said now and then, alongside the farm's own.",
};
const STATUS = { open: "waitin' to be looked at", yes: "accepted ✅", back: "sent back for a change", no: "not this time", off: "taken out of use", done: "done ✅", later: "on the list for later ⏳" };
const ICON = { outfit: "👗", craft: "🧵", trap: "🪤", lines: "📝", idea: "💡", bug: "🐛", feedback: "💬" };

export function submitPage(ctx) {
  const u = ctx.ui, kind = KINDS.some(([k]) => k === u.sbKind) ? u.sbKind : "idea", set = (k, v) => ctx.setUi({ [k]: v }, true);
  const pill = (id, label) => h("button", { type: "button", class: "fhc-pill" + (kind === id ? " on" : ""), onclick: () => ctx.setUi({ sbKind: id }) }, label);
  const field = (k, label, ph, max) => h("label", { class: "fhc-label" }, label, h("input", { class: "fhc-in", value: u[k] || "", maxlength: max || 60, placeholder: ph || "", oninput: (e) => set(k, e.target.value) }));
  const area = (k, label, ph, rows, max) => h("label", { class: "fhc-label" }, label, h("textarea", { class: "fhc-in", rows: rows || 3, maxlength: max || 400, placeholder: ph || "", oninput: (e) => set(k, e.target.value) }, u[k] || ""));
  const sel = (k, label, opts, now) => h("label", { class: "fhc-label" }, label, h("select", { class: "fhc-sel", onchange: (e) => ctx.setUi({ [k]: e.target.value }) },
    opts.map(([v, l]) => h("option", { value: v, selected: v === now ? "selected" : null }, l))));
  const credit = h("label", { style: { display: "block", margin: "6px 0" } }, h("input", { type: "checkbox", checked: u.sbCredit ? "checked" : null, onchange: (e) => ctx.setUi({ sbCredit: e.target.checked }) }), " Put my name on it, if it's used");
  // the suggestion box: the farm girl's own ?suggest, ?bug and ?feedback
  const sendBox = () => {
    const text = String(u.sbText || "").replace(/\s+/g, " ").trim();
    if (text.length < 4) return ctx.hint("📬 Not sent: tell the farm a bit more first.");
    ctx.send((kind === "idea" ? "suggest" : kind) + " " + text.slice(0, 800));
    ctx.setUi({ sbText: "" });
    ctx.hint("📬 Sent to the suggestion box. Thank you!");
  };
  const send = () => {
    if (BOX.includes(kind)) return sendBox();
    const f = { title: u.sbTitle, note: u.sbNote, credit: !!u.sbCredit, want: u.sbWant || "", craft: u.sbCraft, where: u.sbWhere, catches: u.sbCatches, puts: u.sbPuts, out: u.sbOut, lines: u.sbLines, pool: u.sbPool };
    const m = submission(kind, f);
    if (m.why) return ctx.hint("📬 Not sent: " + m.why + ".");
    if (!ctx.api.submit || !ctx.api.submit(m)) return ctx.hint("📬 Not sent: the farm girl isn't in this room.");
    ctx.setUi({ sbTitle: "", sbNote: "", sbLines: "", sbCatches: "", sbPuts: "", sbOut: "" });
  };
  let form = [];
  if (kind === "idea") form = [area("sbText", "Your idea", "A hayride on Sundays, with a trap hidden in the hay…", 4, 800)];
  else if (kind === "bug") form = [area("sbText", "What went wrong", "I went in the milkin' stall and it never let me go, even after the timer ran out…", 4, 800)];
  else if (kind === "feedback") form = [area("sbText", "What you'd like to say", "", 4, 800)];
  else if (kind === "outfit") {
    const kit = (() => { try { return outfitKit(); } catch (e) { return []; } })();
    form = [kit.length ? muted("The restraints you're wearin', as a wild trap kit: " + kit.map((p) => p.label).join(", ") + ".") : muted("(No restraints on you, so it can only be a farm outfit, not a wild trap kit.)"),
      field("sbTitle", "What's it called?", "Milkmaid's Undoing"),
      sel("sbWant", "What you'd like it for", [["", "whatever the farm thinks"], ["wild:barn", "a wild trap kit, in the barn"], ["wild:pasture", "a wild trap kit, out in the pasture"], ["wild:receiving", "a wild trap kit, in receiving"], ["outfit", "a farm outfit"]], u.sbWant || "")];
  } else if (kind === "craft") {
    const crafts = (() => { try { return myCrafts(); } catch (e) { return []; } })();
    form = crafts.length ? [sel("sbCraft", "Which one", [["", "pick one…"]].concat(crafts.map((c) => [String(c.i), c.name + " (" + c.item + ")"])), String(u.sbCraft == null ? "" : u.sbCraft))]
      : [muted("You haven't crafted any restraints or gear yet. Craft one in the game, then send it here.")];
  } else if (kind === "trap") {
    form = [field("sbTitle", "The trap's name", "The Hayloft Swing"),
      sel("sbWhere", "Where it hides", [["anywhere", "anywhere"], ["barn", "the barn"], ["pasture", "the pasture"], ["receiving", "receiving"]], u.sbWhere || "anywhere"),
      area("sbCatches", "How it catches them", "A rope swing that snaps tight round the ankles…", 2),
      area("sbPuts", "What it does to them, and puts on them", "Hung upside down, milked, plugged…", 2),
      area("sbOut", "How they get out", "Somebody has to cut the rope, or 20 minutes", 2, 300),
      area("sbLines", "Some of its lines, one to a line (%n is their name)", "%n swings up into the rafters, legs kickin'.", 4, 2400)];
  } else {
    form = [sel("sbPool", "Where they're said", LINE_POOLS, u.sbPool || "trap:any"),
      muted("%n is the name of whoever it's about. Farm voice, frank. No round brackets."),
      area("sbLines", "Your lines, one to a line (up to 6)", "%n moans round the gag as the cups latch on.", 5, 1800),
      field("sbTitle", "A name for them (if you like)", "lines for the stalls")];
  }
  const sub = !BOX.includes(kind);
  const mine = (ctx.s.fbMine || []).map((x) => Object.assign({ box: true }, x)).concat(ctx.s.subsMine || []);
  return [
    card(title("📬 Feedback and submissions"),
      muted("Everything here goes to the proprietors. Ideas, bugs and feedback go in the suggestion box (?suggest, ?bug and ?feedback in the chat do the same). Outfits, crafts, trap ideas and lines are submissions: nothin's used till a proprietor says yes, and you're told what comes of it."),
      h("div", null, KINDS.map(([id, l]) => pill(id, l)))),
    card(muted(EXPLAIN[kind]), ...form,
      sub ? area("sbNote", "A note for the proprietors (optional)", "", 2) : null, sub ? credit : null,
      h("div", { style: { marginTop: "6px" } }, btn("Send it", send, true)), sub ? muted("Five submissions a day.") : null),
    mine.length ? card(title("What you've sent"), mine.map((x) => h("div", { class: "fhc-kv" }, h("b", null, ICON[x.kind] + " #" + x.id + " " + (x.title || x.text)),
      h("span", { class: "fhc-muted" }, (STATUS[x.status] || x.status) + (x.use ? " · " + x.use : "") + (x.reply || x.note ? " · they said: " + (x.reply || x.note) : ""))))) : null,
  ];
}
