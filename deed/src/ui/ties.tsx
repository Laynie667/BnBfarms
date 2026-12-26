/* WHAT'S IN THIS FILE (ui/ties.tsx)
   TIES (Stage 2): who you belong to, the ladder top to bottom with the folk on each rung; four presets; and who may do
   what with your Deed (perms.ts). In hardcore it's all your keyholders' to change, and says so. Names you're called come
   to this screen later (Stage 7).
*/
import { useState } from "preact/hooks";
import { W, me, nameOf, who } from "../game";
import { BOT, PROPRIETORS, MAX_MISTRESSES } from "../config";
import { st } from "../store";
import { type Rank } from "../ranks";
import { ownerOf, loversOf, UP_FROM } from "../ladder";
import { PERMS, PRESETS, say, placesFor, canSet, setSay, canPreset, putPreset, setRole, SAY_WHY, ROLE_WHY, presetName } from "../perms";
import { hardOn, keyholders } from "../ring";
import { allNames, setName, type Named } from "../names";
import { go, draw } from "./nav";

const names = (l: number[]): string => l.map((m) => who(m)).join(", ");
const count = (l: unknown): number => (Array.isArray(l) ? l.length : 0);

function Belong() {
  const S = st(), P = W.Player || {}, [num, setNum] = useState(""), [msg, setMsg] = useState(""), [bad, setBad] = useState(false);
  const own = ownerOf(), added = S.keys, lovers = loversOf(), mine = !hardOn() && say("roles").self;
  const addM = (): void => { const why = setRole(me(), "mistress", num.trim(), true); setBad(!!why); setMsg(why ? ROLE_WHY[why] : "Added."); if (!why) setNum(""); };
  const rows: [string, string][] = [];
  if (S.stock) rows.push(["🌾 The farm", "The farm girl (" + BOT + ") and the proprietors, " + names(PROPRIETORS.filter((p) => p !== me())) + ": you're farm stock, so the farm sits above your owner."]);
  rows.push(["👑 Your owner", own ? who(own) : "Nobody just now (your owner in the game)."]);
  rows.push(["🔑 Keyholders", added.length ? names(added) + " (your co-owners, on your Key ring)" : "Nobody added (on your Key ring)."]);
  if (S.stock) rows.push(["🧑‍🌾 Farm staff", S.staff.length ? S.staff.length + " farmhands and herdmasters, as the farm girl lists them" : "The farm girl hasn't listed them yet."]);
  rows.push(["💕 Lovers", lovers.length ? names(lovers) : "Nobody (your lovers in the game)."]);
  return (
    <div class="card">
      <h2>💞 Who you belong to</h2>
      <p class="muted">Highest first. Somebody's place decides what they may do (below). Your blacklist and ghostlist never get anythin'.</p>
      <ul class="list">
        {rows.map(([a, b]) => <li><span style="min-width:9em"><b>{a}</b></span><span class="grow">{b}</span></li>)}
        <li><span style="min-width:9em"><b>🎀 Mistresses</b></span><span class="grow">{S.mistresses.length ? S.mistresses.map((mn) => (
          <span class="tag">{nameOf(mn)} {nameOf(mn) !== "#" + mn && <span class="muted">#{mn}</span>}
            {mine && <button class="x" aria-label={"Take " + nameOf(mn) + " off your mistresses"} title="Take off"
              onClick={() => { const why = setRole(me(), "mistress", mn, false); setBad(!!why); setMsg(why ? ROLE_WHY[why] : ""); }}>✕</button>}</span>
        )) : "Nobody added."}</span></li>
        <li><span style="min-width:9em"><b>📋 The rest</b></span><span class="grow">Your whitelist ({count(P.WhiteList)}), then your friends ({count(P.FriendList)}), then everybody else.</span></li>
      </ul>
      {mine && S.mistresses.length < MAX_MISTRESSES && (
        <div class="row">
          <input aria-label="Mistress's member number" inputMode="numeric" placeholder="Member number" value={num} size={12}
            onInput={(e) => setNum((e.currentTarget as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === "Enter") addM(); }} />
          <button class="btn" onClick={addM}>Add a mistress</button>
          <button class="btn" onClick={() => go({ id: "keys", title: "Key ring" })}>Keyholders: Key ring</button>
        </div>
      )}
      {msg && <div class={"say" + (bad ? " bad" : "")}>{msg}</div>}
    </div>
  );
}

function Presets() {
  const [sure, setSure] = useState(""), why = canPreset(), cur = st().preset;
  return (
    <div class="card">
      <h2>📜 Presets</h2>
      <p class="muted">Every say-so at once. You're on: <b>{presetName()}</b>.</p>
      {why && <p class="muted">{why === "locked" ? "In hardcore your keyholders hold the say." : SAY_WHY.yours}</p>}
      <ul class="list">
        {PRESETS.map((p) => {
          const lock = Object.values(p.set).some((s) => !s.self);
          return (
            <li>
              <span class="grow"><b>{p.name}</b>{cur === p.id && <span class="chip acc" style="margin-left:6px">on</span>}<br /><span class="muted">{p.about}</span>
                {lock && sure === p.id && <label class="tick"><input type="checkbox" onChange={(e) => { if ((e.currentTarget as HTMLInputElement).checked) { putPreset(p.id); setSure(""); draw(); } }} />
                  <span>I understand: I can't take it off myself. Somebody with the say, or my safeword, gives it back.</span></label>}</span>
              <button class={"btn" + (lock ? " bad" : "")} disabled={!!why || cur === p.id} onClick={() => { if (lock) setSure(p.id); else { putPreset(p.id); draw(); } }}>Put on</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// one say-so, with the places it can be given (the same row shows on somebody else's Deed, ui/theirs.tsx)
export function SayRow(props: { label: string; about: string; min: Rank; self: boolean; hasSelf: boolean; places: Rank[]; can: boolean; selfCan: boolean;
  onMin: (r: Rank) => void; onSelf: (v: boolean) => void; them?: boolean }) {
  const p = props;
  return (
    <li>
      <span class="grow" style="min-width:14em"><b>{p.label}</b><br /><span class="muted">{p.about}</span></span>
      <span class="saycol">
        <select aria-label={"Who may: " + p.label} disabled={!p.can} value={p.min} onChange={(e) => p.onMin((e.currentTarget as HTMLSelectElement).value as Rank)}>
          {(p.places.includes(p.min) ? p.places : [p.min, ...p.places]).map((r) => <option value={r}>{p.them ? UP_FROM[r].replace(/\byour\b/g, "their").replace(/\bYour\b/g, "Their").replace("Only you", "Only them") : UP_FROM[r]}</option>)}
        </select>
        {p.hasSelf && <label class="tick" style="margin-top:4px"><input type="checkbox" checked={p.self} disabled={!p.selfCan} onChange={(e) => p.onSelf((e.currentTarget as HTMLInputElement).checked)} />
          <span>{p.them ? "They have it over themselves" : "You have it over yourself"}</span></label>}
      </span>
    </li>
  );
}

function SaySo() {
  const [msg, setMsg] = useState(""), [sure, setSure] = useState("");
  const locked = hardOn(), mine = !locked && say("perms").self;
  const set = (id: string, min: Rank, self?: boolean): void => { const why = setSay(me(), id, min, self); setMsg(why ? SAY_WHY[why] : ""); draw(); };
  return (
    <div class="card">
      <h2>⚖️ Who may do what</h2>
      <p class="muted">{locked ? "🔒 You're in hardcore: your keyholders (" + keyholders().map((m) => nameOf(m)).join(", ") + ") hold the say over all of this till it's over."
        : mine ? "Each say-so goes to a place on the ladder and everybody above it. Nobody can give one a place higher than their own."
          : SAY_WHY.yours}</p>
      <ul class="list">
        {PERMS.map((P) => {
          const s = say(P.id);
          return (
            <SayRow label={P.label} about={P.about} min={s.min} self={s.self} hasSelf={P.hasSelf} places={placesFor(me(), P.id)}
              can={mine} selfCan={mine && s.self}
              onMin={(r) => set(P.id, r)} onSelf={(v) => { if (!v) setSure(P.id); }} />
          );
        })}
      </ul>
      {sure && (
        <div class="card warn">
          <p>Give away your own say over “{(PERMS.find((x) => x.id === sure) || { label: "" }).label}”? You can't give it yourself back: somebody with the say does, or your safeword does.</p>
          <div class="row">
            <button class="btn bad" onClick={() => { const id = sure; setSure(""); if (!canSet(me(), id, say(id).min, false)) set(id, say(id).min, false); }}>Give it away</button>
            <button class="btn" onClick={() => setSure("")}>Keep it</button>
          </div>
        </div>
      )}
      {msg && <div class="say bad">{msg}</div>}
      <p class="muted">The farm sits above your owner only if you're farm stock, and farm staff count only then. Every change somebody else makes is shown to you and kept in your Ledger.</p>
    </div>
  );
}

export function TiesScreen() {
  return (
    <div>
      <Belong />
      <Presets />
      <SaySo />
      <NamesCard />
    </div>
  );
}

// NAMES (Dec 25, like BC+'s Relationships): names.ts. Also used on somebody's page, for theirs.
export function NameForm(props: { send: (mn: number, name: string, must: boolean) => string | boolean }) {
  const room = ((Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []) as { MemberNumber?: number }[]).map((c) => c.MemberNumber).filter((m): m is number => typeof m === "number" && m !== me());
  const [mn, setMn] = useState(""), [name, setName2] = useState(""), [must, setMust] = useState(false), [said, setSaid] = useState("");
  return (
    <div class="pad">
      <div class="row">
        <input aria-label="Member number" list="fd-names-room" placeholder="Member number" value={mn} onInput={(e) => setMn((e.currentTarget as HTMLInputElement).value.replace(/[^0-9]/g, ""))} style="width:9em" />
        <datalist id="fd-names-room">{room.map((m) => <option value={String(m)}>{nameOf(m)}</option>)}</datalist>
        <input aria-label="Their name" placeholder="What they're called" maxLength={20} value={name} onInput={(e) => setName2((e.currentTarget as HTMLInputElement).value)} />
        <label><input type="checkbox" checked={must} onChange={(e) => setMust((e.currentTarget as HTMLInputElement).checked)} /> the only name</label>
        <button class="btn" disabled={!mn} onClick={() => { const r = props.send(Number(mn), name.trim(), must); if (r === "" || r === true) { setSaid(r === true ? "Sent: their Deed answers." : name.trim() ? "Named." : "Taken off."); setName2(""); } else setSaid(String(r || "It didn't go.")); }}>{name.trim() ? "Name them" : "Take it off"}</button>
      </div>
      {said && <div class="say">{said}</div>}
    </div>
  );
}
export function NameList(props: { list: [number, Named][]; drop?: (mn: number) => void; mayDrop: (x: Named) => boolean }) {
  if (!props.list.length) return <p class="muted">Nobody named yet.</p>;
  return (
    <ul class="list">{props.list.map(([mn, x]) => (
      <li><span class="grow"><b>{x.n}</b> <span class="muted">for {nameOf(mn)} #{mn}{x.must ? " · the only name" : ""}{x.by && x.by !== me() ? " · set by " + nameOf(x.by) : ""}</span></span>
        {props.drop && props.mayDrop(x) && <button class="btn" onClick={() => props.drop!(mn)}>Take it off</button>}</li>
    ))}</ul>
  );
}
function NamesCard() {
  const mine = say("names").self, [said, setSaid] = useState("");
  return (
    <div class="card">
      <h2>{"\u{1F465}"} What you call people</h2>
      <p class="muted">A name you see in place of theirs, in the room and its chat. Marked the only name, their own doesn't go when you say it (a name with it in, like \u201cMistress Lana\u201d, does). Whoever has \u201cName the people you know\u201d sets them too; somebody without the Deed whispers you <b>!callme Mistress</b>.</p>
      {mine && <NameForm send={(mn, n, m) => setName(me(), mn, n, m)} />}
      {said && <div class="say">{said}</div>}
      <NameList list={allNames()} mayDrop={(x) => mine && (x.by === me() || !x.must || !hardOn())} drop={(mn) => setSaid(setName(me(), mn, "", false) || "Taken off.")} />
    </div>
  );
}
