/* WHAT'S IN THIS FILE (ui/theirs.tsx)
   SOMEBODY ELSE'S DEED (from their profile, or Keys you hold): what version they run, their hardcore if you hold a key
   to them, who they belong to and who may do what (if they let you see it), with what you may change, and their
   Ledger if they've let you read it. Their own Deed decides everything: this only asks.
*/
import { useState } from "preact/hooks";
import { nameOf, here, who } from "../game";
import { MAX_MISTRESSES } from "../config";
import { type Rank } from "../ranks";
import { THEIR_WORDS } from "../ladder";
import { PERMS, PRESETS, askDeed, askSet, askRole, theirDeed } from "../perms";
import { wards } from "../ring";
import { askLedger, theirLedger } from "../ledger";
import { askRules } from "../rules/engine";
import { askPun } from "../rules/punish";
import { askCurses } from "../rules/curse";
import { askDeeds } from "../deeds";
import { deedVer } from "../peers";
import { LedgerList } from "./ledger";
import { SayRow } from "./ties";
import { inDays, ago } from "./fmt";
import { go } from "./nav";

function TheirSays(props: { mn: number }) {
  const mn = props.mn, D = theirDeed(mn), [asked, setAsked] = useState(false), [num, setNum] = useState("");
  const can = here(mn) && !!deedVer(mn);
  const preset = D ? (PRESETS.find((p) => p.id === D.preset) || { name: "their own" }).name : "";
  return (
    <div class="card">
      <h2>⚖️ Who they belong to, who may do what</h2>
      {!D && <p class="muted">Their Deed decides who may see it: always their owner, and the farm if they're farm stock, then whoever they let in. In hardcore, their keyholders always.</p>}
      {D && D.no && <p class="muted">{D.why || "They haven't let you see their Deed."}</p>}
      {D && !D.no && (
        <div>
          <p>You're <b>{THEIR_WORDS[D.you] || "nobody special to them"}</b>. {D.hard ? "🔒 They're in hardcore: their keyholders hold the say." : "Their preset: " + preset + "."}</p>
          <p class="muted">Owner: {D.owner ? who(D.owner) : "none"}. Keyholders: {D.keys.length ? D.keys.map((m) => who(m)).join(", ") : "none added"}.
            {D.stock ? " They're farm stock." : ""}</p>
          <ul class="list">
            {D.perms.map((x) => {
              const P = PERMS.find((p) => p.id === x.id);
              if (!P) return null;
              return <SayRow them label={P.label} about={P.about} min={x.min} self={x.self} hasSelf={P.hasSelf} places={x.places as Rank[]} can={x.may} selfCan={x.may}
                onMin={(r) => askSet(mn, x.id, r)} onSelf={(v) => askSet(mn, x.id, x.min, v)} />;
            })}
          </ul>
          <h3>🎀 Their mistresses</h3>
          <ul class="list">
            {D.mistresses.length ? D.mistresses.map((m) => (
              <li><span class="grow">{nameOf(m)} <span class="muted">#{m}</span></span>
                {D.roles.mistress && <button class="btn" onClick={() => askRole(mn, "mistress", m, false)}>Take off</button>}</li>
            )) : <li class="muted">None added.</li>}
          </ul>
          {(D.roles.mistress || D.roles.key) && D.mistresses.length < MAX_MISTRESSES && (
            <div class="row">
              <input aria-label="Member number" inputMode="numeric" placeholder="Member number" value={num} size={12} onInput={(e) => setNum((e.currentTarget as HTMLInputElement).value)} />
              {D.roles.mistress && <button class="btn" onClick={() => { askRole(mn, "mistress", Number(num.trim()), true); setNum(""); }}>Add a mistress</button>}
              {D.roles.key && <button class="btn" onClick={() => { askRole(mn, "key", Number(num.trim()), true); setNum(""); }}>Add a keyholder</button>}
            </div>
          )}
          {D.why && <div class="say bad">{D.why}</div>}
          <p class="muted">Every change you make is shown to them and kept in their Ledger.</p>
        </div>
      )}
      <button class="btn" disabled={!can} title={can ? "" : "In the same room, and they need the Deed"}
        onClick={() => setAsked(askDeed(mn))}>{D && !D.no ? "Look again" : "Ask to see it"}</button>
      {asked && !D && <div class="say">Asked: their Deed answers if it lets you.</div>}
    </div>
  );
}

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
      <TheirSays mn={mn} />
      <div class="card">
        <h2>📏 Their Rule book</h2>
        <p class="muted">Their rules, and who may set them, are their Deed's to say.</p>
        <button class="btn" disabled={!here(mn) || !ver} title={here(mn) && ver ? "" : "In the same room, and they need the Deed"}
          onClick={() => { askRules(mn); go({ id: "rules", title: name + "'s Rule book", arg: mn }); }}>Open their Rule book</button>
        <button class="btn" disabled={!here(mn) || !ver} title={here(mn) && ver ? "" : "In the same room, and they need the Deed"}
          onClick={() => { askPun(mn); askCurses(mn); go({ id: "punish", title: name + "'s punishments & curses", arg: mn }); }}>Their punishments & curses</button>
        <button class="btn" disabled={!here(mn) || !ver} title={here(mn) && ver ? "" : "In the same room, and they need the Deed"}
          onClick={() => { askDeeds(mn); go({ id: "deeds", title: name + "'s Deeds", arg: mn }); }}>The Deeds bindin' them</button>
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
