/* WHAT'S IN THIS FILE (ui/tally.tsx)
   THE TALLY: your counts, kept since the day the Tally started (tally.ts). Somebody who may read your Ledger sees
   them under it (ui/theirs.tsx), unless your Deed is a private one.
*/
import { st } from "../store";
import { now } from "../clock";
import { hardOn } from "../ring";
import { dealsMine, live } from "../deeds";
import { defOf } from "../rules/engine";
import { tallyAll, span, statLists } from "../tally";
import { type Lists } from "../ledger";
import { when } from "./fmt";

const n = (t: Record<string, number>, k: string): number => Math.round(t[k] || 0);
function Row(props: { label: string; v: string | number; hint?: string }) {
  return <li><span class="what">{props.label}{props.hint ? <span class="muted"> · {props.hint}</span> : null}</span><b class="num">{props.v}</b></li>;
}

// the counts themselves, yours or somebody's (extra: what only your own Deed knows right now)
export function TallyView(props: { t: Record<string, number>; lists?: Lists; extra?: { held: number; hardNow: number; top: { name: string; n: number }[] } }) {
  const t = props.t, x = props.extra, L = props.lists;
  const time = (k: string): string => (n(t, k) ? span(n(t, k)) : "none yet");
  const hardMs = n(t, "hardMs") + (x ? x.hardNow : 0);
  return (
    <div>
      <div class="card">
        <h2>📜 Deeds</h2>
        <ul class="list tally">
          <Row label="Signed" v={n(t, "signed")} />
          {x && <Row label="Holdin' you now" v={x.held} />}
          <Row label="Kept to the very end" v={n(t, "kept")} />
          <Row label="Let out early" v={n(t, "early")} hint="released, asked out, or set free" />
          <Row label="Ended by the safeword" v={n(t, "safeworded")} />
          <Row label="Clauses marked broken" v={n(t, "clause")} />
        </ul>
      </div>
      <div class="card">
        <h2>📏 Rules and punishments</h2>
        <ul class="list tally">
          <Row label="Rules broken" v={n(t, "broke")} hint="every time, written in the Ledger or not" />
          <Row label="Punishments" v={n(t, "pun")} />
          <Row label="...lifted early" v={n(t, "punLifted")} />
          <Row label="Cursed gear put back" v={n(t, "curseBack")} />
        </ul>
        {x && x.top.length > 0 && <p class="muted">Broken most lately: {x.top.map((r) => r.name + " (" + r.n + ")").join(", ")}</p>}
      </div>
      <div class="card">
        <h2>🔒 Hardcore</h2>
        <ul class="list tally">
          <Row label="Times locked in" v={n(t, "hard")} />
          <Row label="Time spent locked in" v={hardMs ? span(hardMs) : "none yet"} hint={x && x.hardNow ? "and countin'" : undefined} />
        </ul>
      </div>
      <div class="card">
        <h2>🌾 On the farm</h2>
        <ul class="list tally">
          <Row label="Shifts worked" v={n(t, "shifts")} hint={n(t, "shiftMs") ? span(n(t, "shiftMs")) + " on shift" : undefined} />
          <Row label="Shifts left early" v={n(t, "shiftEarly")} />
          <Row label="Orders obeyed" v={n(t, "orders")} />
          <Row label="Orders missed" v={n(t, "ordersMissed")} />
          <Row label="Brands taken" v={n(t, "brands")} />
        </ul>
      </div>
      <div class="card">
        <h2>{"\u26d3\ufe0f"} Time spent</h2>
        <ul class="list tally">
          <Row label="Bound" v={time("boundMs")} hint="arms or legs held" />
          <Row label="Gagged" v={time("gaggedMs")} />
          <Row label="Blindfolded" v={time("blindMs")} />
          <Row label="Deafened" v={time("deafMs")} />
          <Row label="Chaste" v={time("chasteMs")} />
          <Row label="Plugged or filled" v={time("pluggedMs")} />
          <Row label="Kneelin'" v={time("kneelMs")} />
          <Row label="On the edge" v={time("edgeMs")} hint="90 or more on the meter" />
        </ul>
        {L && L.wear.length > 0 && <div><h3>Worn longest</h3><ul class="list tally">{L.wear.map(([k, v]) => <Row label={k} v={span(v)} />)}</ul></div>}
        {L && L.rules.length > 0 && <div><h3>Rules broken most, all told</h3><ul class="list tally">{L.rules.map(([k, v]) => <Row label={(defOf(k) || { name: k }).name} v={v} />)}</ul></div>}
      </div>
      <p class="muted">{n(t, "since") ? "Countin' since " + when(n(t, "since")) + "." : "Nothin' counted yet: it starts with the first thing that happens."}</p>
    </div>
  );
}

export function TallyScreen() {
  const S = st();
  // the rules broken most in what's still remembered (the last 50 breaks of each)
  const top = Object.entries(S.breaks).filter(([k]) => !k.startsWith("deal."))
    .map(([k, v]) => ({ name: (defOf(k) || { name: k }).name, n: v.length })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const extra = { held: dealsMine().filter(live).length, hardNow: hardOn() && S.hard.since ? Math.max(0, now() - S.hard.since) : 0, top };
  return (
    <div>
      <div class="card"><p>What you've kept, broken and served, counted as it happens. The Ledger shows the last things that happened; the Tally never forgets a number.</p></div>
      <TallyView t={tallyAll()} extra={extra} lists={statLists()} />
    </div>
  );
}
