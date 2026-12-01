// SUBMISSIONS: Settings → 📬 Send the farm somethin' (Dec 1, Laynie: "a way for my users to submit outfit designs, crafts
// and the like to the bot for review, or to improve the traps and wild traps"). An outfit, a craft, a trap idea or lines;
// a proprietor looks at every one before it's used (bot 10q2-submissions.js). What they've sent, and what became of it.
import { h, card, title, muted, btn } from "../dom.js";
import { myCrafts, outfitKit, submission, LINE_POOLS } from "../submit.js";

const KINDS = [["outfit", "👗 An outfit"], ["craft", "🧵 A craft"], ["trap", "🪤 A trap idea"], ["lines", "📝 Lines"]];
const STATUS = { open: "waitin' to be looked at", yes: "accepted ✅", back: "sent back for a change", no: "not this time", off: "taken out of use" };
const ICON = { outfit: "👗", craft: "🧵", trap: "🪤", lines: "📝" };

export function submitPage(ctx) {
  const u = ctx.ui, kind = u.sbKind || "outfit", set = (k, v) => ctx.setUi({ [k]: v }, true);
  const pill = (id, label) => h("button", { type: "button", class: "fhc-pill" + (kind === id ? " on" : ""), onclick: () => ctx.setUi({ sbKind: id }) }, label);
  const field = (k, label, ph, max) => h("label", { class: "fhc-label" }, label, h("input", { class: "fhc-in", value: u[k] || "", maxlength: max || 60, placeholder: ph || "", oninput: (e) => set(k, e.target.value) }));
  const area = (k, label, ph, rows, max) => h("label", { class: "fhc-label" }, label, h("textarea", { class: "fhc-in", rows: rows || 3, maxlength: max || 400, placeholder: ph || "", oninput: (e) => set(k, e.target.value) }, u[k] || ""));
  const sel = (k, label, opts, now) => h("label", { class: "fhc-label" }, label, h("select", { class: "fhc-sel", onchange: (e) => ctx.setUi({ [k]: e.target.value }) },
    opts.map(([v, l]) => h("option", { value: v, selected: v === now ? "selected" : null }, l))));
  const credit = h("label", { style: { display: "block", margin: "6px 0" } }, h("input", { type: "checkbox", checked: u.sbCredit ? "checked" : null, onchange: (e) => ctx.setUi({ sbCredit: e.target.checked }) }), " Put my name on it, if it's used");
  const send = () => {
    const f = { title: u.sbTitle, note: u.sbNote, credit: !!u.sbCredit, want: u.sbWant || "", craft: u.sbCraft, where: u.sbWhere, catches: u.sbCatches, puts: u.sbPuts, out: u.sbOut, lines: u.sbLines, pool: u.sbPool };
    const m = submission(kind, f);
    if (m.why) return ctx.hint("📬 Not sent: " + m.why + ".");
    if (!ctx.api.submit || !ctx.api.submit(m)) return ctx.hint("📬 Not sent: the farm girl isn't in this room.");
    ctx.setUi({ sbTitle: "", sbNote: "", sbLines: "", sbCatches: "", sbPuts: "", sbOut: "" });
  };
  let form = [];
  if (kind === "outfit") {
    const kit = (() => { try { return outfitKit(); } catch (e) { return []; } })();
    form = [muted("Dress yourself in it, then send it. It goes as you're wearin' it now: clothes, restraints, colours, crafted names; never your body or hair."),
      kit.length ? muted("The restraints in it, as a wild trap kit: " + kit.map((p) => p.label).join(", ") + ".") : muted("(No restraints on you, so it can only be a farm outfit, not a wild trap kit.)"),
      field("sbTitle", "What's it called?", "Milkmaid's Undoing"),
      sel("sbWant", "What you'd like it for", [["", "whatever the farm thinks"], ["wild:barn", "a wild trap kit, in the barn"], ["wild:pasture", "a wild trap kit, out in the pasture"], ["wild:receiving", "a wild trap kit, in receiving"], ["outfit", "a farm outfit"]], u.sbWant || "")];
  } else if (kind === "craft") {
    const crafts = (() => { try { return myCrafts(); } catch (e) { return []; } })();
    form = crafts.length ? [muted("One of your crafted items: the farm can put it on somebody in its spot, under its name and description."),
      sel("sbCraft", "Which one", [["", "pick one…"]].concat(crafts.map((c) => [String(c.i), c.name + " (" + c.item + ")"])), String(u.sbCraft == null ? "" : u.sbCraft))]
      : [muted("You haven't crafted any restraints or gear yet (a gag, a harness, cuffs, a hood, a collar…). Craft one in the game, then send it here.")];
  } else if (kind === "trap") {
    form = [field("sbTitle", "The trap's name", "The Hayloft Swing"),
      sel("sbWhere", "Where it hides", [["anywhere", "anywhere"], ["barn", "the barn"], ["pasture", "the pasture"], ["receiving", "receiving"]], u.sbWhere || "anywhere"),
      area("sbCatches", "How it catches them", "A rope swing that snaps tight round the ankles…", 2),
      area("sbPuts", "What it does to them, and puts on them", "Hung upside down, milked, plugged…", 2),
      area("sbOut", "How they get out", "Somebody has to cut the rope, or 20 minutes", 2, 300),
      area("sbLines", "Some of its lines, one to a line (%n is their name)", "%n swings up into the rafters, legs kickin'.", 4, 2400)];
  } else {
    form = [sel("sbPool", "Where they're said", LINE_POOLS, u.sbPool || "trap:any"),
      muted("Said now and then at that moment, alongside the farm's own. %n is the name of whoever it's about. Farm voice, frank. No round brackets."),
      area("sbLines", "Your lines, one to a line (up to 6)", "%n moans round the gag as the cups latch on.", 5, 1800),
      field("sbTitle", "A name for them (if you like)", "lines for the stalls")];
  }
  const mine = ctx.s.subsMine || [];
  return [
    card(title("📬 Send the farm somethin'"),
      muted("An outfit, a craft, a trap idea, or lines for the farm to say. The proprietors look at every one before it's used, and you're told what comes of it. Five a day."),
      h("div", null, KINDS.map(([id, l]) => pill(id, l)))),
    card(...form, area("sbNote", "A note for the proprietors (optional)", "", 2), credit, h("div", { style: { marginTop: "6px" } }, btn("Send it", send, true))),
    mine.length ? card(title("What you've sent"), mine.map((x) => h("div", { class: "fhc-kv" }, h("b", null, ICON[x.kind] + " #" + x.id + " " + x.title),
      h("span", { class: "fhc-muted" }, STATUS[x.status] + (x.use ? " · " + x.use : "") + (x.reply ? " · they said: " + x.reply : ""))))) : null,
  ];
}
