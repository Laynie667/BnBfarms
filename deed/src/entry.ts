/* WHAT'S IN THIS FILE (entry.ts)
   WAYS IN to the Deed's window:
   • /deed (and /deed keys, /deed ledger, /deed ties, /deed rules, /deed settings, /deed safeword)
   • a button on a profile (the game's information sheet), yours or anybody's who runs the Deed. The game's R135 sheet
     is built from the game's own buttons, so the Deed's is made with the game's own helper.
   • Preferences → Extensions → The Farmhand's Deed
*/
import { W, me, isMember, type Mod } from "./game";
import { MOD_NAME, BOT } from "./config";
import { note } from "./text";
import { runsDeed, deedVer, ping } from "./peers";
import { rankOf, RANK_WORDS } from "./ladder";
import { wards } from "./ring";
import { nameFor } from "./names";
import { rollDice, rollTurn } from "./dice";
import { hardOn, keyholders, dueAt } from "./ring";
import { safeword } from "./safeword";
import { openWindow, closeWindow, whenClosed } from "./ui/window";
import { type Screen } from "./ui/nav";
import { inDays } from "./ui/fmt";
import { onShift, clockIn, clockOut, pause, plans } from "./shifts";

const SCREENS: Record<string, Screen> = {
  keys: { id: "keys", title: "Key ring" }, key: { id: "keys", title: "Key ring" }, hardcore: { id: "keys", title: "Key ring" },
  ledger: { id: "ledger", title: "Ledger" }, log: { id: "ledger", title: "Ledger" },
  settings: { id: "settings", title: "Settings" },
  rules: { id: "rules", title: "Rule book" }, rule: { id: "rules", title: "Rule book" },
  punish: { id: "punish", title: "Punishments & curses" }, punishments: { id: "punish", title: "Punishments & curses" }, lines: { id: "punish", title: "Punishments & curses" },
  deeds: { id: "deeds", title: "Deeds" }, deed: { id: "deeds", title: "Deeds" }, contracts: { id: "deeds", title: "Deeds" }, contract: { id: "deeds", title: "Deeds" },
  tally: { id: "tally", title: "Tally" }, counts: { id: "tally", title: "Tally" },
  rooms: { id: "rooms", title: "Rooms" }, room: { id: "rooms", title: "Rooms" },
  orders: { id: "orders", title: "Orders" }, order: { id: "orders", title: "Orders" },
  brand: { id: "brand", title: "Brand" }, witness: { id: "brand", title: "Brand" },
  shifts: { id: "shifts", title: "Shifts" },
  dice: { id: "dice", title: "Dice" },
  ties: { id: "ties", title: "Ties" }, perms: { id: "ties", title: "Ties" }, permissions: { id: "ties", title: "Ties" }, roles: { id: "ties", title: "Ties" },
};
export function open(what?: string): void {
  const s = what ? SCREENS[String(what).toLowerCase()] : undefined;
  openWindow(s);
}

// /deed who (Dec 25, like BC+'s /bcp who): who here runs the Deed, which, and what they are to you. Those not heard
// from yet are asked first, and given a couple of seconds.
export function whoHere(wait = 2500): number {
  const room = ((Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []) as { MemberNumber?: number; Name?: string; Nickname?: string }[])
    .filter((c) => isMember(c.MemberNumber) && c.MemberNumber !== me());
  if (!room.length) { note("\u{1F4DC} Nobody else is here."); return 0; }
  for (const c of room) if (!deedVer(c.MemberNumber!)) ping(c.MemberNumber!, true);
  setTimeout(() => {
    const lines = room.map((c) => {
      const mn = c.MemberNumber!, v = deedVer(mn), r = rankOf(mn), n = nameFor(mn);
      const bits = [v ? "Deed v" + v : "no Deed answered"];
      if (mn === BOT) bits.push("the farm");
      else if (r !== "public") bits.push(RANK_WORDS[r]);
      if (wards()[mn]) bits.push("you hold their key");
      return (v ? "\u2705 " : "\u25ab\ufe0f ") + (c.Nickname || c.Name || "#" + mn) + " #" + mn + (n ? " (\u201c" + n.n + "\u201d to you)" : "") + ": " + bits.join(" \u00b7 ");
    });
    const runs = room.filter((c) => deedVer(c.MemberNumber!)).length;
    note("\u{1F4DC} Who's here: " + runs + " of " + room.length + " run the Deed.\n" + lines.join("\n"));
  }, wait);
  return room.length;
}

export function initCommand(): void {
  if (typeof W.CommandCombine !== "function") return;
  try {
    W.CommandCombine([{
      Tag: "deed",
      Description: "[keys | ledger | tally | orders | brand | shifts | shift | ties | rules | punish | deeds | rooms | settings | status | who | roll 2d6 | dice | safeword]: open The Farmhand's Deed",
      Action: (args: string) => {
        const a = String(args || "").trim().toLowerCase();
        if (a === "safeword") { safeword("deed"); return; }
        if (a === "who") { whoHere(); return; }
        // /deed roll 2d6+3 (dice.ts)
        // (on its own, your turn in super dice, if it's yours: Dec 26)
        if (/^roll\b/.test(a)) { const said = a.slice(4).trim(); if (!said && rollTurn()) return; const spec = said || "1d20"; if (!rollDice(spec)) note("\u{1F3B2} Dice like 1d20, 2d6+3 or d100: up to 20 dice of up to 1000 sides."); return; }
        // /deed shift (in, or out if you're on one), /deed shift pause
        if (a === "shift" || a === "shift in" || a === "shift out" || a === "shift pause") {
          const n = onShift();
          if (a === "shift pause") { const w = pause(); if (w) note("🕰️ " + w); return; }
          if (n || a === "shift out") { const w = clockOut(); if (w) note("🕰️ " + w); return; }
          const list = plans();
          if (!list.length) { open("shifts"); return; }
          const why: string[] = [];
          for (const p of list) { const w = clockIn(p.id, "command"); if (!w) return; why.push(w); }
          note("🕰️ " + why[0]);
          return;
        }
        if (a === "status") {
          note(hardOn() ? "🔒 Hardcore's on: it " + (dueAt() ? "lets go " + inDays(dueAt()) : "holds") + ". Your keyholders: " + keyholders().map((k) => "#" + k).join(", ") + "."
            : "Normal mode. Your keyholders: " + (keyholders().map((k) => "#" + k).join(", ") || "none yet") + ". /deed opens the Deed.");
          return;
        }
        open(a);
      },
    }]);
  } catch (e) { console.warn("[Deed] /deed:", e); }
}

// a small brass seal for the button
const ICON = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#21170f" stroke="#c9a35b" stroke-width="4"/>' +
  '<path d="M20 18h20l6 6v22H20z" fill="#efe3c8" stroke="#c9a35b" stroke-width="2"/><path d="M25 28h16M25 34h16M25 40h10" stroke="#3a2a18" stroke-width="2.5"/>' +
  '<circle cx="43" cy="44" r="7" fill="#a33a30"/></svg>');

export function initProfile(mod: Mod): void {
  try {
    mod.hookFunction("InformationSheetMenuButtons", 5, (args, next) => {
      const list = next(args);
      try {
        const C = args[0], mn = C && C.MemberNumber, mine = !!C && ((typeof C.IsPlayer === "function" && C.IsPlayer()) || mn === me());
        // (Dec 25: on everybody's page, Deed or not: the Deeds you hold over them, and the farm's contracts on them for staff)
        if (Array.isArray(list) && typeof W.InformationSheetMenuButton === "function" && isMember(mn) && mn !== BOT) {
          const tip = mine ? "The Farmhand's Deed" : runsDeed(mn) ? "The Farmhand's Deed (they run v" + deedVer(mn) + ")" : "The Farmhand's Deed: what holds them";
          list.push(W.InformationSheetMenuButton("farmhand-deed-button", () => {
            try { if (typeof W.InformationSheetExit === "function") W.InformationSheetExit(); } catch (e) { /* fine */ }
            openWindow(mine ? undefined : { id: "theirs", title: "#" + mn, arg: mn }, mine ? 0 : mn);
          }, ICON, tip));
        }
      } catch (e) { console.warn("[Deed] the profile button:", e); }
      return list;
    });
  } catch (e) { /* an older game: /deed still opens it */ }
}

let onOurPage = false;
export function initExtPage(): void {
  if (typeof W.PreferenceRegisterExtensionSetting !== "function") return;
  try {
    W.PreferenceRegisterExtensionSetting({
      Identifier: MOD_NAME, ButtonText: "The Farmhand's Deed", Image: ICON,
      load: () => { onOurPage = true; openWindow(); },
      run: () => {}, click: () => {},
      exit: () => { onOurPage = false; closeWindow(); return true; },
      unload: () => { onOurPage = false; closeWindow(); },
    });
  } catch (e) { console.warn("[Deed] its page couldn't go in the game's Extensions:", e); }
  // closin' the window while it's open from the Extensions page goes back to the game's list
  whenClosed(() => {
    if (!onOurPage) return;
    onOurPage = false;
    try { if (typeof W.PreferenceSubscreenExtensionsClear === "function") W.PreferenceSubscreenExtensionsClear(); } catch (e) { /* fine */ }
  });
}
