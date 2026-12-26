/* WHAT'S IN THIS FILE (views/needs.js)
   ⚙ Settings › 🍽 Needs and clicker: their needs on or off, how many hours each lasts, what they feel when one runs
   low, whether the room sees their bars; and the clicker: on or off, the words, who may click, how loud.
*/
import { h, card, title, muted, btn, toggle } from "../dom.js";
import { NEEDS, NEEDS_HRS, needHours, needLevel, needWords, needsFill, needsOn } from "../needs.js";
import { CLICK_WORDS_DEFAULT, CLICK_RANKS, clickState, clickRank, clickForget } from "../clicker.js";
import { hardNow } from "../hardlock.js";

export function needsCards(pc) {
  const P = pc.prefs || {}, set = (k, v) => pc.setPref(k, v), redraw = () => { if (pc.setUi) pc.setUi({}); };
  const pill = (now, label, f, tip) => h("button", { type: "button", class: "fhc-pill" + (now ? " on" : ""), title: tip || "", onclick: f }, label);
  const flip = (k, def) => () => set(k, !(P[k] == null ? def : !!P[k]));
  const is = (k, def) => (P[k] == null ? def : !!P[k]);
  let hard = false; try { hard = !!hardNow(); } catch (e) { hard = false; }
  const Wd = needWords();
  const hrsRow = (k) => h("div", { style: { margin: "4px 0" } },
    h("span", { style: { display: "inline-block", minWidth: "84px" } }, Wd[k][0] + " " + Wd[k][1]),
    NEEDS_HRS.map((n) => pill(needHours(k) === n, n ? n + "h" : "off", () => { const o = Object.assign({}, P.needsHrs && typeof P.needsHrs === "object" ? P.needsHrs : {}); o[k] = n; set("needsHrs", o); },
      n ? "full to empty in " + n + " hours online" : "not one of your needs")));
  const who = P.clickWho || "love", vol = P.clickVol == null ? 70 : Number(P.clickVol);
  const next = CLICK_RANKS.find(([at]) => at > clickState.n);
  return [
    card(title("🍽 Needs"),
      muted("Food, water, sleep and love, run down while you're logged in (never while you're away) and seen to by bowls, beds, the farm's feedin' time, and other people's care. A drone on shift has fuel, coolant, charge and maintenance instead. Your owner and keyholders can switch this on or off for you from the Deed."),
      toggle("I have needs", "Off till you switch it on. On: your bars sit in the room's top corner (click them for more), and they run down while you're online.", needsOn(), flip("needsOn", false)),
      needsOn() ? h("div", null,
        muted("How long each lasts, full to empty:"), NEEDS.map(hrsRow),
        toggle("My bars on the room screen", "Four little bars in the room's top corner. Click them: the numbers, your bowl, curlin' up to sleep, and everybody else's bars.", is("needsHud", true), flip("needsHud", true)),
        toggle("Feel it when one runs low", "Under a fifth: a line now and then in your chat (a rumblin' tummy, a dry mouth, heavy eyes, lonely).", is("needsLow", true), flip("needsLow", true)),
        toggle("The room hears it too", "Now and then, the room sees it as well: your tummy growlin', a yawn, a lonely whimper. At most once every twenty minutes.", is("needsRoom", true), flip("needsRoom", true)),
        toggle("Sleepy, my view darkens", "Under a quarter of your sleep, the edges of the room close in, darker the more tired you are.", is("needsDark", true), flip("needsDark", true)),
        toggle("Out of sleep, I doze off", "None left: you nod off where you are for a couple of minutes (your eyes shut, the room told), with a Wake up button that always works. Not more than once every half hour.", is("needsDoze", true), flip("needsDoze", true)),
        toggle("Rough handlin' is love too", "Off: spankin', slappin', bitin' and the like take a little love away. On: they give it.", is("needsMaso", false), flip("needsMaso", false)),
        toggle("Others see my bars", "Everybody here with the Companion sees your bars, and can feed you, water you or pat you from theirs.", is("needsShare", true), flip("needsShare", true)),
        muted("Right now: " + NEEDS.filter((k) => needHours(k) > 0).map((k) => Wd[k][0] + " " + Math.round(needLevel(k) * 100) + "%").join(" · ")),
        hard ? muted("Hardcore: only care fills you back up.") : btn("Start full again", () => { needsFill(); redraw(); })) : null),
    card(title("🔘 Clicker"),
      muted("A clicker's sharp tick, on your own computer, when somebody you let says one of your click words or clicks at you (/click <name>, or the 🔘 by your bars). Every click's a little love, and the more you hear, the deeper it goes."),
      toggle("Clicker trainin'", "Off till you switch it on.", !!P.clickOn, flip("clickOn", false)),
      P.clickOn ? h("div", null,
        h("div", { style: { margin: "6px 0" } }, muted("Click words, split with commas:"),
          h("input", { class: "fhc-in", type: "text", value: P.clickWords == null ? CLICK_WORDS_DEFAULT : String(P.clickWords), maxlength: 200, style: { width: "100%" }, "aria-label": "Click words",
            onchange: (e) => set("clickWords", String(e.target.value || "").slice(0, 200)) })),
        h("div", { style: { margin: "6px 0" } }, muted("Who may click you:"),
          pill(who === "love", "My owner and lovers", () => set("clickWho", "love")),
          pill(who === "white", "…and my whitelist and friends", () => set("clickWho", "white")),
          pill(who === "any", "Anybody", () => set("clickWho", "any"))),
        h("div", { style: { margin: "6px 0" } }, muted("How loud:"), [0, 30, 50, 70, 100].map((n) => pill(vol === n, n ? n + "%" : "silent", () => set("clickVol", n)))),
        toggle("The farm girl's clicks count", "When the farm clicks at you.", P.clickFarm !== false, () => set("clickFarm", P.clickFarm === false)),
        toggle("Conditioned, a click stirs me", "Once you've heard 150: each click stirs you a little (only if you let the farm stir you up).", P.clickStir !== false, () => set("clickStir", P.clickStir === false)),
        toggle("My own click words count", "Off: only other people's.", !!P.clickSelf, flip("clickSelf", false)),
        muted("You've heard " + clickState.n + " click" + (clickState.n === 1 ? "" : "s") + ": " + clickRank() + "." + (next ? " " + (next[0] - clickState.n) + " more to " + next[1] + "." : "")),
        hard ? null : btn("Forget the trainin'", () => { clickForget(); redraw(); })) : null),
  ];
}
