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
import { notes, write, drop, readOut, NOTE_MAX, NOTE_ICON, NOTE_WORDS, type Note, type NoteKind } from "../notes";
import { go } from "./nav";

export const KIND_WORDS: Record<Kind, string> = { hard: "hardcore", key: "keys", ask: "askin' out", safe: "safeword", move: "brought over", read: "read", set: "settings", perm: "say-so", rule: "rules", broke: "broken", pun: "punishments", deed: "Deeds", curse: "curses", order: "orders", shift: "shifts", brand: "brands", note: "notebook", dice: "dice" };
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

// THE NOTEBOOK (Dec 25): praise, scolds and notes, long ones, and readin' them out (notes.ts)
export function NoteWrite(props: { send: (k: NoteKind, text: string) => string | boolean; who: string }) {
  const [k, setK] = useState<NoteKind>("praise"), [text, setText] = useState(""), [said, setSaid] = useState("");
  return (
    <div class="pad">
      <div class="row">
        {(["praise", "scold", "note"] as NoteKind[]).map((x) => <button class={"btn" + (k === x ? " on" : "")} onClick={() => setK(x)}>{NOTE_ICON[x]} {x === "praise" ? "Praise" : x === "scold" ? "Scold" : "Note"}</button>)}
      </div>
      <textarea aria-label="The note" rows={5} maxLength={NOTE_MAX} value={text} placeholder={"Write " + NOTE_WORDS[k] + " for " + props.who + "\u2026"}
        onInput={(e) => setText((e.currentTarget as HTMLTextAreaElement).value)} />
      <div class="row"><span class="muted">{text.length} / {NOTE_MAX}</span>
        <button class="btn" disabled={text.trim().length < 2} onClick={() => { const r = props.send(k, text); if (r === "" || r === true) { setText(""); setSaid(r === true ? "Sent: their Deed answers." : "Written."); } else setSaid(String(r || "It didn't go.")); }}>Write it</button></div>
      {said && <div class="say">{said}</div>}
    </div>
  );
}
export function NoteList(props: { list: Note[]; owner: number; read?: (id: string) => void; drop?: (n: Note) => boolean | void; mayDrop: (n: Note) => boolean }) {
  const list = props.list.slice().reverse();
  if (!list.length) return <p class="muted">Nothin' in the notebook yet.</p>;
  return (
    <ul class="list notes">
      {list.map((n) => (
        <li><span class="grow"><b>{NOTE_ICON[n.k]} {n.k === "praise" ? "Praise" : n.k === "scold" ? "A scoldin'" : "A note"}</b> <span class="muted">· {byWord(n.by, props.owner)} · {when(n.t)}{n.read ? " · read out " + (n.read === 1 ? "once" : n.read + " times") : ""}</span>
          <div class="notetext">{n.text}</div></span>
          {props.read && <button class="btn" title="Their Deed says it to the room, who wrote it first" onClick={() => props.read!(n.id)}>{"\u{1F4E3}"} Read it out</button>}
          {props.drop && props.mayDrop(n) && <button class="btn" onClick={() => props.drop!(n)}>Take it out</button>}
        </li>
      ))}
    </ul>
  );
}
function MyNotebook() {
  const [said, setSaid] = useState("");
  const mine = say("notes").self;
  return (
    <div class="card">
      <h2>{"\u{1F4D3}"} Your notebook</h2>
      <p class="muted">Praise, scoldin's and notes written for you, up to 4,000 letters each, the newest 60 kept. Who may write in it, and who may have you read one out to the room: <a href="#" onClick={(e) => { e.preventDefault(); go({ id: "ties", title: "Ties" }); }}>your Ties</a>.</p>
      {mine && <NoteWrite who="yourself" send={(k, t) => write(me(), k, t)} />}
      {said && <div class="say">{said}</div>}
      <NoteList list={notes()} owner={me()} read={(id) => setSaid(readOut(me(), id) || "Readin' it out.")} drop={(n) => { setSaid(drop(me(), n.id) || "Taken out."); }} mayDrop={(n) => n.by === me() || mine} />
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
      <MyNotebook />
      <div class="card"><LedgerList list={entries()} owner={me()} /></div>
    </div>
  );
}
