/* WHAT'S IN THIS FILE (ui/theirs.tsx)
   SOMEBODY ELSE'S DEED (from their profile, or Keys you hold): what version they run, their hardcore if you hold a key
   to them, and their Ledger if they've let you read it. Their own Deed decides everything: this only asks.
*/
import { useState } from "preact/hooks";
import { nameOf, here } from "../game";
import { wards } from "../ring";
import { askLedger, theirLedger } from "../ledger";
import { deedVer } from "../peers";
import { LedgerList } from "./ledger";
import { inDays, ago } from "./fmt";
import { go } from "./nav";

export function TheirsScreen(props: { mn: number }) {
  const mn = props.mn, w = wards()[mn], L = theirLedger(mn), [asked, setAsked] = useState(false);
  const ver = deedVer(mn), name = nameOf(mn, w ? w.name : "");
  return (
    <div>
      <div class="card">
        <h2>{name} <span class="muted">#{mn}</span></h2>
        <p class="muted">{here(mn) ? (ver ? "Runs the Deed v" + ver + "." : "Doesn't seem to run the Deed.") : "Not in your room just now."}</p>
        {w && <p>You hold a key to them. {w.until ? "Their hardcore ends " + inDays(w.until) + "." : "Their hardcore lets go " + inDays(w.due) + " without a check-in."} Last seen {ago(w.seen)}.</p>}
        {w && <button class="btn" onClick={() => go({ id: "keys", title: "Key ring" })}>Their key, on your Key ring</button>}
      </div>
      <div class="card">
        <h2>📖 Their Ledger</h2>
        {!L && <p class="muted">Their Deed decides who may read it: always their owner{", "}and the farm if they're farm stock, then whoever they let in.</p>}
        {L && L.no && <p class="muted">They haven't let you read it.</p>}
        {L && !L.no && <LedgerList list={L.list} owner={mn} />}
        <button class="btn" disabled={!here(mn) || !ver} title={here(mn) && ver ? "" : "In the same room, and they need the Deed"}
          onClick={() => { setAsked(askLedger(mn)); }}>{L ? "Read it again" : "Ask to read it"}</button>
        {asked && !L && <div class="say">Asked: their Deed answers if it lets you.</div>}
      </div>
    </div>
  );
}
