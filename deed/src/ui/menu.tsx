/* WHAT'S IN THIS FILE (ui/menu.tsx)
   THE MAIN MENU: a grid of tiles, BC+'s names where its players look for them, the farm's on top. The Key ring, the
   Ledger and Settings work now; the rest say what they'll be, and come with the later stages of the build.
*/
import { VERSION } from "../config";
import { serverKnown } from "../clock";
import { hardOn } from "../ring";
import { go, type ScreenId } from "./nav";

export interface Tile { icon: string; name: string; small: string; screen?: ScreenId; what?: string; }
export const TILES: Tile[] = [
  { icon: "📜", name: "Deeds", small: "Contracts binding you, and your drafts",
    what: "Contracts that hold. A Deed is a list of clauses: one of the rules, or your own words, each carryin' its own punishment. Written, offered, signed, kept on both sides, and counted on the server's clock." },
  { icon: "📏", name: "Rule book", small: "Speech, senses, body, gear, farm",
    what: "The rules a Deed can bind you to, in groups: speech, senses, body, gear, movement, rooms, and the farm's own." },
  { icon: "⛓️", name: "Punishments & curses", small: "What's running, what's owed",
    what: "What happens when a clause is broken: a curse (gear that comes back if it's taken off), a rule forced on, a dose, or a farm punishment. What's runnin' now, and what's owed." },
  { icon: "🕰️", name: "Shifts", small: "Stock, farmhand and drone time",
    what: "Time on the farm as somethin': livestock, farmhand, drone, or a swap between staff and stock. Only while you're on: bein' offline is never an offence." },
  { icon: "🔑", name: "Key ring", small: "Who holds you, hardcore", screen: "keys" },
  { icon: "🐮", name: "Orders", small: "Whispered orders, who may give them",
    what: "Orders somebody can whisper to you (kneel, come here, say a line), and who may give which." },
  { icon: "📖", name: "Ledger", small: "Everything kept and broken", screen: "ledger" },
  { icon: "📊", name: "Tally", small: "Deeds kept, shifts worked",
    what: "Counts: Deeds kept and broken, shifts worked, punishments served." },
  { icon: "🔥", name: "Brand", small: "The branding ceremony",
    what: "The branding ceremony: hardcore's own, with a witness, sealed on both sides." },
  { icon: "💞", name: "Ties", small: "Names and who you belong to",
    what: "The names you're called, and who you belong to." },
  { icon: "🏠", name: "Rooms", small: "Saved room setups",
    what: "Room setups kept and put back with one click." },
  { icon: "⚙️", name: "Settings", small: "Colours, who reads your Ledger", screen: "settings" },
];

export function MenuScreen() {
  return (
    <div>
      <div class="tiles">
        {TILES.map((t) => (
          <button class={"tile" + (t.screen ? "" : " later")} title={t.small}
            onClick={() => go(t.screen ? { id: t.screen, title: t.name } : { id: "soon", title: t.name, arg: t.name })}>
            <span class="ico" aria-hidden="true">{t.icon}</span>
            <span><b>{t.name}</b><small>{t.small}</small></span>
          </button>
        ))}
      </div>
      <div class="foot">
        <div class="info">
          Deed v{VERSION} · {hardOn() ? <span class="chip bad">🔒 hardcore</span> : <span class="chip acc">normal mode</span>}
          {serverKnown() ? " on the server's clock" : " waitin' for the server's clock"}
        </div>
        <button class="btn" onClick={() => go({ id: "changelog", title: "Changelog" })}>Changelog</button>
      </div>
    </div>
  );
}
