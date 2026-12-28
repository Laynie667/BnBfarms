/* WHAT'S IN THIS FILE (common.js)
   Pieces several panels share: the Guides tab and the farm's areas.
*/
// Pieces more than one view uses: the guides tab, and the guest panel.
import { h, card, title, muted, btn } from "../dom.js";
import { BOOKS, PUBLIC_GROUPS, STAFF_GROUPS, OWNER_GROUPS, needsInput, cmdStem } from "../../../shared/guides.js";

// the safety buttons, in their own tab on the Guest and Livestock panels (asked for: out of the way of
// everyday use, but one tap from the tab row). ?safe, ?stuck and ?staff work from chat too.
export function safetyTab(ctx) {
  const big = (label, cmd, red, note) => h("div", { style: { marginBottom: "10px" } },
    h("button", { type: "button", class: "fhc-safe" + (red ? " red" : ""), style: { width: "100%", minHeight: "48px", fontSize: "16px" }, onclick: () => ctx.send(cmd) }, label),
    muted(note));
  return [
    card(title("Safety"),
      big("Safe word", "safe", true, "Stops everything at once, from anybody, anywhere on the farm. No contract overrides it. On-call staff are called to you."),
      big("I'm stuck", "stuck", false, "Can't move, can't reach a door, stuck in somethin'? Staff are told where you are, and you're brought somewhere safe."),
      big("Call staff", "staff", false, "Just want a hand, or somebody to talk to? This calls whoever's on duty.")),
    muted("From chat, without the panel: ?safe · ?stuck · ?staff"),
    sayCard(ctx),
  ];
}

// Say it: when a gag, a no-human-left contract or a trance has their tongue, the words still get through
// (a hidden message to the farm, which nothin' in the game rewrites). The farm hears it as if they'd said it plain.
export function sayCard(ctx) {
  if (!ctx.api || !ctx.api.say) return null;
  const box = h("textarea", { class: "fhc-in", rows: 2, maxlength: 300, placeholder: "What you need to say…", value: ctx.ui.sayText || "",
    oninput: (e) => ctx.setUi({ sayText: e.target.value }, true) });
  const go = (to) => { if (ctx.api.say(box.value, to)) ctx.setUi({ sayText: "" }); };
  return card(title("🗣️ Say it"),
    muted("Gagged, made to moo, or held silent? Type it here and it gets through exactly as you typed it. A trap that wants a line said hears it, and so do yes, no and commands. Nobody else sees it."),
    box,
    h("div", { style: { marginTop: "6px" } }, btn("Say it to the farm", () => go("farm"), true), btn("Tell staff", () => go("staff"))),
    muted("Tell staff sends it to whoever's on duty, and your herd leader."));
}

export function guidesTab(ctx, staff) {
  // the same groups the bot's "?help me" lists, plus the running add-ons' commands for this person's rank
  const groups = PUBLIC_GROUPS.concat(staff ? STAFF_GROUPS : [], staff && ctx.s.proprietor ? OWNER_GROUPS : [],
    (ctx.s.addonCmds || []).map((g) => ({ name: "🧩 " + g.name, cmds: (g.cmds || []).map(String) })));
  // (Dec 28, found live: the box saved what was typed but never redrew, so nothin' was ever filtered.) Typin' redraws
  // only the list, like "Find a setting", so the box keeps the focus and the phone keyboard stays up.
  const results = h("div", { class: "fhc-guide-list" });
  const fill = (raw) => {
    const q = String(raw || "").trim().toLowerCase();
    const shown = groups.map((g) => ({ name: g.name, cmds: g.cmds.filter((c) => !q || c.toLowerCase().includes(q) || g.name.toLowerCase().includes(q)) }))
      .filter((g) => g.cmds.length);
    results.replaceChildren(...(shown.length ? shown.map((g) => card(title(g.name), h("div", null, g.cmds.map((c) =>
      h("button", { type: "button", class: "fhc-cmd", title: needsInput(c) ? "Fill in the rest, then send" : "Send it",
        onclick: () => (needsInput(c) ? ctx.fillBox(cmdStem(c) + " ") : ctx.send(c)) }, "?" + c)))))
      : [muted("Nothin' matches \"" + String(raw).trim() + "\". Try fewer letters, or ?help me in the chat.")]));
  };
  fill(ctx.ui.search || "");
  const input = h("input", { class: "fhc-in", type: "search", placeholder: "milk, breed, keys…", "aria-label": "Search guides and commands", value: ctx.ui.search || "",
    oninput: (e) => { ctx.setUi({ search: e.target.value }, true); fill(e.target.value); } });
  return [
    h("label", { class: "fhc-label" }, "Search guides and commands", input),
    h("div", null, BOOKS.map(([label, cmd]) => btn(label, () => ctx.send(cmd), true))),
    results,
    staff ? null : muted("Staff see their own commands on the Staff panel."),
  ];
}

export const AREAS = [
  ["The pasture", "Open", "Open ground, good grass, the heart of the place. Four milkin' stalls along the side."],
  ["The barn", "Open", "Warm and dim. Where the stock sleeps and the machines live."],
  ["Barn safe room", "Bronze", "Quiet and soft, off the back of the barn. Nobody follows you through it."],
  ["The pens", "Open", "Gloryhole stalls, for punishment, breedin', or leavin' somethin' out for guests."],
  ["Kennel and ring", "Open", "Pets, trainin' and the show ring, with a locker room attached."],
  ["Medical", "Silver", "Checkups, injections, and watchin' what develops."],
  ["Staff room", "Silver", "Interviews and staff business, back of the pasture."],
  ["Security wing", "Gold", "Permanent displays down the back hall."],
  ["The cabin", "Booking", "Laynie and Alexia's home, unless somebody books it."],
];
