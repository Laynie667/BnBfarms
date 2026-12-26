/* WHAT'S IN THIS FILE (ui/theirs.tsx)
   SOMEBODY ELSE'S DEED (from their profile, or Keys you hold): what version they run, their hardcore if you hold a key
   to them, who they belong to and who may do what (if they let you see it), with what you may change, and their
   Ledger if they've let you read it. Their own Deed decides everything: this only asks.
*/
import { useState, useEffect } from "preact/hooks";
import { nameOf, here, who, me } from "../game";
import { MAX_MISTRESSES } from "../config";
import { type Rank } from "../ranks";
import { THEIR_WORDS } from "../ladder";
import { PERMS, PRESETS, askDeed, askSet, askRole, theirDeed } from "../perms";
import { wards } from "../ring";
import { askLedger, theirLedger } from "../ledger";
import { askRules } from "../rules/engine";
import { askPun } from "../rules/punish";
import { askCurses } from "../rules/curse";
import { askDeeds, dealsWrote, live, mins } from "../deeds";
import { askFarmContracts, releaseFarmContract, farmContracts } from "../farm";
import { BOT } from "../config";
import { now } from "../clock";
import { deedVer, ping } from "../peers";
import { LedgerList, NoteList, NoteWrite } from "./ledger";
import { askNotes, theirNotes, sendNote, sendReadOut, sendDrop, noteAnswer } from "../notes";
import { TallyView } from "./tally";
import { GiveOrders } from "./orders";
import { TheirBrand } from "./brand";
import { TheirShiftsCard } from "./shifts";
import { SayRow, NameForm, NameList } from "./ties";
import { askNames, theirNames, sendName, nameAnswer } from "../names";
import { TheirDiceCard } from "./dice";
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

// (Dec 25, Laynie: "a way to see which contracts i hold on people") the Deeds you wrote that hold them, or wait on them
function YouHold(props: { mn: number }) {
  const mn = props.mn, list = dealsWrote().filter((c) => c.signer === mn && (c.st === "signed" || c.st === "offered"));
  return (
    <div class="card">
      <h2>🔗 Your Deeds on them</h2>
      {list.length ? (
        <ul class="list">
          {list.map((c) => (
            <li style="cursor:pointer" onClick={() => go({ id: "deed", title: c.title, arg: c.id })}>
              <span class="grow"><b>{c.title}</b><br /><small class="muted">{c.clauses.length} clause{c.clauses.length === 1 ? "" : "s"}</small></span>
              <span class={"chip" + (live(c) ? " acc" : "")}>{c.st === "offered" ? "offered, not signed" : !c.until ? "till you release it" : mins((c.until - now()) / 60000) + " left"}</span>
            </li>
          ))}
        </ul>
      ) : <p class="muted">You hold no Deed on them.</p>}
      <p class="muted">Open one to read it, or to end it.</p>
    </div>
  );
}

// (Dec 25, Laynie: "i cant see the deed icon on other peoples pages, even as proprieter, so i can release their contracts,
// or atleast verify they have them") the farm's own contracts on them: staff see them, herdmasters and proprietors release
const FARM_ST: Record<string, string> = { prepared: "ready to offer", offered: "offered, not signed", signed: "signed", releasing: "bein' released" };
function FarmHolds(props: { mn: number }) {
  const mn = props.mn, F = farmContracts(mn), [sure, setSure] = useState("");
  if (!here(BOT) && !F) return null;
  return (
    <div class="card">
      <h2>🌾 The farm's contracts on them</h2>
      {!F && <p class="muted">For the farm's staff: the farm girl tells you what it holds on them (a private one only to whoever made it).</p>}
      {F && F.no && <p class="muted">{F.no}</p>}
      {F && !F.no && (F.list.length ? (
        <ul class="list">
          {F.list.map((x) => (
            <li>
              <span class="grow"><b>{x.title}</b><br /><small class="muted">{x.deed ? "a Deed" : "BC+"} · {FARM_ST[x.st] || x.st}{x.st === "signed" ? " · " + (x.until ? mins((x.until - now()) / 60000) + " left" : "till it's released") : ""}</small></span>
              {x.st === "signed" && (sure === x.key
                ? <span><button class="btn bad" onClick={() => { releaseFarmContract(mn, x.key); setSure(""); }}>Release it</button> <button class="btn" onClick={() => setSure("")}>Keep it</button></span>
                : <button class="btn" title="Herdmasters and proprietors" onClick={() => setSure(x.key)}>Release…</button>)}
            </li>
          ))}
        </ul>
      ) : <p class="muted">The farm holds no contract on them.</p>)}
      {F && F.say && <div class="say">{F.say}</div>}
      <button class="btn" disabled={!here(BOT)} title={here(BOT) ? "" : "The farm girl has to be in your room"} onClick={() => askFarmContracts(mn)}>{F ? "Ask again" : "Ask the farm"}</button>
    </div>
  );
}

// their notebook (Dec 25): write them praise, a scoldin' or a note, and have one read out to the room (notes.ts)
function TheirNotebook(props: { mn: number; ver: string; name: string }) {
  const mn = props.mn, N = theirNotes(mn), A = noteAnswer(mn), can = here(mn) && !!props.ver;
  return (
    <div class="card">
      <h2>{"\u{1F4D3}"} Their notebook</h2>
      {!can && <p class="muted">In the same room, and they need the Deed.</p>}
      {can && <NoteWrite who={props.name} send={(k, t) => sendNote(mn, k, t)} />}
      {A && !A.ok && <div class="say">{A.why}</div>}
      {N && N.no && <p class="muted">They haven't let you read it (their Ledger's say-so).</p>}
      {N && !N.no && <NoteList list={N.list} owner={mn} read={(id) => sendReadOut(mn, id)} drop={(n) => { sendDrop(mn, n.id); }} mayDrop={(n) => n.by === me()} />}
      <button class="btn" disabled={!can} onClick={() => askNotes(mn)}>{N ? "Look again" : "Read their notebook"}</button>
    </div>
  );
}
// what they call people (Dec 25, like BC+'s Relationships): names.ts
function TheirNames(props: { mn: number; ver: string }) {
  const mn = props.mn, N = theirNames(mn), A = nameAnswer(mn), can = here(mn) && !!props.ver;
  return (
    <div class="card">
      <h2>{"\u{1F465}"} What they call people</h2>
      <p class="muted">The names they see in place of others', and whether it's the only one they may use. Their Deed decides who may set them (their owner, to start with).</p>
      {can && <NameForm send={(about, n, m) => sendName(mn, about, n, m)} />}
      {A && !A.ok && <div class="say">{A.why}</div>}
      {N && N.no && <p class="muted">They haven't let you see their Deed.</p>}
      {N && !N.no && <NameList list={N.list} mayDrop={(x) => x.by === me()} drop={(about) => sendName(mn, about, "", false)} />}
      <button class="btn" disabled={!can} onClick={() => askNames(mn)}>{N ? "Look again" : "See what they call people"}</button>
    </div>
  );
}
export function TheirsScreen(props: { mn: number }) {
  const mn = props.mn, w = wards()[mn], L = theirLedger(mn), [asked, setAsked] = useState(false);
  const ver = deedVer(mn), name = nameOf(mn, w ? w.name : ""), [checking, setChecking] = useState(false);
  // not heard from them yet: ask their Deed straight out, and give it a few seconds
  const check = (): void => { if (here(mn) && ping(mn, true)) { setChecking(true); setTimeout(() => setChecking(false), 5000); } };
  useEffect(() => { if (!deedVer(mn)) check(); }, [mn]);
  return (
    <div>
      <div class="card">
        <h2>{name} <span class="muted">#{mn}</span></h2>
        <p class="muted">{here(mn) ? (ver ? "Runs the Deed v" + ver + "." : checking ? "Askin' their Deed…" : "Their Deed didn't answer: they may not run it (or it's still loadin').") : "Not in your room just now."}
          {here(mn) && !ver && !checking && <span> <button class="btn" onClick={check}>Ask again</button></span>}</p>
        {w && <p>You hold a key to them. {w.until ? "Their hardcore ends " + inDays(w.until) + "." : "Their hardcore lets go " + inDays(w.due) + " without a check-in."} Last seen {ago(w.seen)}.</p>}
        {w && <button class="btn" onClick={() => go({ id: "keys", title: "Key ring" })}>Their key, on your Key ring</button>}
      </div>
      <YouHold mn={mn} />
      <FarmHolds mn={mn} />
      <TheirSays mn={mn} />
      <GiveOrders mn={mn} ver={ver || ""} />
      <TheirBrand mn={mn} ver={ver || ""} holder={!!w} />
      <TheirShiftsCard mn={mn} ver={ver || ""} />
      <div class="card">
        <h2>🔧 Their settings</h2>
        <p class="muted">Their Farmhand Companion's switches and their Dispensary's, for whoever their Deed lets (their owner and keyholders, unless they've said otherwise). They're told every change.</p>
        <button class="btn" disabled={!here(mn) || !ver} title={here(mn) && ver ? "" : "In the same room, and they need the Deed"}
          onClick={() => go({ id: "sets", title: name + "'s settings", arg: mn })}>Open their settings</button>
      </div>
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
      <TheirNotebook mn={mn} ver={ver || ""} name={name} />
      <TheirNames mn={mn} ver={ver || ""} />
      <TheirDiceCard mn={mn} ver={ver || ""} />
      {L && !L.no && L.tally && <div><h2>📊 Their Tally</h2><TallyView t={L.tally} lists={L.lists} /></div>}
    </div>
  );
}
