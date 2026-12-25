/* WHAT'S IN THIS FILE (ui/theirsets.tsx)
   THEIR SETTINGS (Dec 25): somebody's Companion and Dispensary settings, opened from their Deed's page by whoever
   their Deed lets ("Change your add-on settings": their owner and keyholders, unless they say otherwise). A click
   changes it on their side; they're told, and it's in their Ledger. Their Deed's own settings are its pages: their
   Rule book, punishments and curses, shifts and orders, each behind its own say-so.
*/
import { useState, useEffect } from "preact/hooks";
import { here, nameOf } from "../game";
import { askSets, sendSets, theirSets } from "../addonsets";
import { askRules } from "../rules/engine";
import { askPun } from "../rules/punish";
import { askCurses } from "../rules/curse";
import { go } from "./nav";

export function TheirSetsScreen(props: { mn: number }) {
  const mn = props.mn, v = theirSets(mn), name = nameOf(mn), [open, setOpen] = useState(""), [waiting, setWaiting] = useState(false);
  useEffect(() => { if (here(mn)) { askSets(mn); setWaiting(true); setTimeout(() => setWaiting(false), 5000); } }, [mn]);
  const flip = (id: string, on: boolean): void => { sendSets(mn, { [id]: on }, null); };
  if (!here(mn)) return <div class="card"><p class="muted">{name} isn't in your room: their settings open only in the same room.</p></div>;
  if (!v) return <div class="card"><p class="muted">{waiting ? "Askin' their Deed…" : "Their Deed didn't answer: they may not run it (or an older one)."}</p>
    {!waiting && <button class="btn" onClick={() => { askSets(mn); setWaiting(true); setTimeout(() => setWaiting(false), 5000); }}>Ask again</button>}</div>;
  if (!v.may) return <div class="card"><p class="muted">Their Deed doesn't let you change their settings. (That's their "Change your add-on settings" say-so: their owner and keyholders, unless they've said otherwise.)</p></div>;
  return (
    <div>
      <div class="card">
        <p class="muted">Each change goes to {name} straight away: they're told, and it's written in their Ledger.{v.hard ? " They're in hardcore: it holds till you or another keyholder change it." : " Their safeword puts back what you changed."} Their limits and privacy stay theirs.</p>
        {v.said && v.said.length > 0 && <div class="say">Changed: {v.said.join("; ")}.</div>}
        {v.said && v.said.length === 0 && <div class="say">Nothin' changed (it was that already, or the farm girl has the last word on that one).</div>}
      </div>
      {v.comp ? v.comp.map((g) => (
        <div class="card">
          <h2>🐄 {g.name}</h2>
          {g.id === "switches" && <p class="muted">These are asked of the farm girl as if they'd said them, so her own rules hold (in hardcore she keeps them as they were).</p>}
          {g.items.map((it) => (
            <label class="tick" title={it.hint || ""}><input type="checkbox" checked={it.on} onChange={(e) => flip(it.id, (e.currentTarget as HTMLInputElement).checked)} />
              <span>{it.label}{it.hint && open === it.id ? <small class="muted"> · {it.hint}</small> : null}</span>
              {it.hint && <button class="btn" style="padding:0 6px" onClick={(e) => { e.preventDefault(); setOpen(open === it.id ? "" : it.id); }}>?</button>}</label>
          ))}
        </div>
      )) : <div class="card"><h2>🐄 Their Companion</h2><p class="muted">They don't run the Farmhand Companion (or it's still loadin').</p></div>}
      {v.disp ? (
        <div class="card">
          <h2>💉 Their Dispensary</h2>
          <label class="field"><span>Who can dose them</span>
            <select aria-label="Who can dose them" value={v.disp.who} onChange={(e) => sendSets(mn, null, { who: (e.currentTarget as HTMLSelectElement).value })}>
              {v.disp.whoOpts.map((o) => <option value={o.id}>{o.label}</option>)}
            </select></label>
          <label class="field"><span>Its clock</span>
            <select aria-label="Its clock" value={v.disp.clock} onChange={(e) => sendSets(mn, null, { clock: (e.currentTarget as HTMLSelectElement).value })}>
              <option value="online">doses wear off only while they're online</option><option value="real">doses wear off in real time</option>
            </select></label>
          <div class="field"><span>Doses that can take them</span><div class="row">
            {v.disp.doses.map((d) => <label class="tick"><input type="checkbox" checked={d.on} onChange={(e) => sendSets(mn, null, { off: { [d.id]: !(e.currentTarget as HTMLInputElement).checked } })} /> {d.label}</label>)}
          </div></div>
        </div>
      ) : <div class="card"><h2>💉 Their Dispensary</h2><p class="muted">They don't run The Farmhand's Dispensary.</p></div>}
      <div class="card">
        <h2>⚖️ Their Deed</h2>
        <p class="muted">Their Deed's own settings are its pages, each behind its own say-so: their Rule book, punishments and curses, and on their page, their shifts, orders and who may do what.</p>
        <button class="btn" onClick={() => { askRules(mn); go({ id: "rules", title: name + "'s Rule book", arg: mn }); }}>Their Rule book</button>
        <button class="btn" onClick={() => { askPun(mn); askCurses(mn); go({ id: "punish", title: name + "'s punishments & curses", arg: mn }); }}>Their punishments & curses</button>
        <button class="btn" onClick={() => go({ id: "theirs", title: name, arg: mn })}>Their page</button>
      </div>
    </div>
  );
}
