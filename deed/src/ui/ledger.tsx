/* WHAT'S IN THIS FILE (ui/ledger.tsx)
   THE LEDGER, newest first: what happened, when (by the server's clock), and who did it. Somebody else's, when
   they've let you read it, looks the same (ui/theirs.tsx).
*/
import { useState } from "preact/hooks";
import { me, nameOf } from "../game";
import { BOT } from "../config";
import { entries } from "../ledger";
import { UP_FROM } from "../ladder";
import { say } from "../perms";
import { st, type Entry, type Kind } from "../store";
import { when } from "./fmt";
import { go } from "./nav";

export const KIND_WORDS: Record<Kind, string> = { hard: "hardcore", key: "keys", ask: "askin' out", safe: "safeword", move: "brought over", read: "read", set: "settings", perm: "say-so", rule: "rules", broke: "broken", pun: "punishments", deed: "Deeds", curse: "curses", order: "orders", shift: "shifts", brand: "brands" };
const byWord = (mn: number, owner: number): string => (mn === owner ? (owner === me() ? "you" : "them") : mn === BOT ? "the farm" : mn ? nameOf(mn) : "the Deed");

export function LedgerList(props: { list: Entry[]; owner: number }) {
  const [kind, setKind] = useState("");
  const list = props.list.filter((e) => !kind || e.k === kind).slice().reverse();
  return (
    <div>
      <div class="row">
        <select aria-label="Show" value={kind} onChange={(e) => setKind((e.currentTarget as HTMLSelectElement).value)}>
          <option value="">Everything</option>
          {(Object.keys(KIND_WORDS) as Kind[]).map((k) => <option value={k}>{KIND_WORDS[k]}</option>)}
        </select>
        <span class="muted">{list.length} entr{list.length === 1 ? "y" : "ies"}</span>
      </div>
      {list.length ? (
        <ul class="list ledger">
          {list.map((e) => (
            <li>
              <span class="when">{when(e.t)}</span>
              <span class="chip">{KIND_WORDS[e.k] || e.k}</span>
              <span class="what">{e.what} <span class="muted">· {byWord(e.by, props.owner)}</span></span>
            </li>
          ))}
        </ul>
      ) : <p class="muted">Nothin' written yet.</p>}
    </div>
  );
}

export function LedgerScreen() {
  const min = say("ledger").min;
  return (
    <div>
      <div class="card">
        <p>Everything your Deed does is written here: hardcore, your keyholders, askin' out, your safeword, and who's read it.</p>
        <p class="muted">Who can read it: you, your owner{st().stock ? ", the farm and its proprietors" : ""}{min === "owner" || min === "farm" || min === "self" ? "" : "; " + UP_FROM[min].toLowerCase()}.{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); go({ id: "ties", title: "Ties" }); }}>Change it</a></p>
      </div>
      <div class="card"><LedgerList list={entries()} owner={me()} /></div>
    </div>
  );
}
