/* WHAT'S IN THIS FILE (ui/shifts.tsx)
   SHIFTS: the one you're on (time worked, pause, clock out), your shifts (clock in, take off), and a new one.
   On somebody else's page (part two, Dec 25): their shifts, the one they're on, lettin' them off it, and, if they've
   given you their "Set your shifts" say-so, settin' and takin' off their shifts from your own Deed.
*/
import { useState, useEffect } from "preact/hooks";
import { me, here } from "../game";
import { now } from "../clock";
import { may } from "../perms";
import { span } from "../tally";
import { plans, onShift, setPlan, dropPlan, clockIn, clockOut, pause, planWords, farmSaid, letOff, boundWords, KIND_WORD, DAY_WORDS, MAX_PLANS,
  askShifts, theirShifts, sendShiftSet, sendShiftDrop, shiftSaid, type PlanSet } from "../shifts";
import { draw } from "./nav";

const toMin = (s: string): number => { const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim()); return m ? Math.min(1440, Number(m[1]) * 60 + Number(m[2])) : -1; };
const hm = (m: number): string => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const DRONES = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];

// a new shift: yours, theirs from your own Deed, or one a Deed you're writin' holds them to
export function PlanForm(props: { title: string; onSet: (p: PlanSet) => string; btn?: string }) {
  const [kind, setKind] = useState("stock"), [dkind, setDkind] = useState("labour"), [mode, setMode] = useState("days"), [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [from, setFrom] = useState("09:00"), [to, setTo] = useState("10:00"), [mins, setMins] = useState(60), [hours, setHours] = useState(5), [name, setName] = useState("");
  const [auto, setAuto] = useState(true), [pauses, setPauses] = useState(3), [early, setEarly] = useState(true), [dress, setDress] = useState(true), [said, setSaid] = useState("");
  const add = (): void => { setSaid(props.onSet({ kind, dkind, name, mode, days, from: toMin(from), to: toMin(to), mins, hours, auto, pauses, early, dress })); draw(); };
  return (
    <div class="card">
      <h2>{props.title}</h2>
      <div class="row">
        <label>As <select aria-label="As" value={kind} onChange={(e) => setKind((e.currentTarget as HTMLSelectElement).value)}>
          <option value="stock">livestock</option><option value="hand">a farmhand</option><option value="drone">a drone</option></select></label>
        {kind === "drone" && <select aria-label="Drone kind" value={dkind} onChange={(e) => setDkind((e.currentTarget as HTMLSelectElement).value)}>{DRONES.map((d) => <option value={d}>{d}</option>)}</select>}
        <input type="text" maxLength={40} placeholder="Its name (optional)" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
      </div>
      <div class="row">
        <label>When <select aria-label="When" value={mode} onChange={(e) => setMode((e.currentTarget as HTMLSelectElement).value)}>
          <option value="days">set days and hours</option><option value="len">a set length</option><option value="week">hours a week</option></select></label>
      </div>
      {mode === "days" && (
        <div class="row">
          {DAY_WORDS.map((d, i) => <label><input type="checkbox" checked={days.includes(i)} onChange={(e) => setDays((e.currentTarget as HTMLInputElement).checked ? [...days, i] : days.filter((x) => x !== i))} /> {d}</label>)}
          <input type="text" aria-label="From" size={5} value={from} onInput={(e) => setFrom((e.currentTarget as HTMLInputElement).value)} /> to
          <input type="text" aria-label="To" size={5} value={to} onInput={(e) => setTo((e.currentTarget as HTMLInputElement).value)} />
          <label><input type="checkbox" checked={auto} onChange={(e) => setAuto((e.currentTarget as HTMLInputElement).checked)} /> clocks in by itself</label>
        </div>
      )}
      {mode === "len" && <div class="row"><input type="number" aria-label="Minutes" min={15} max={720} value={mins} onInput={(e) => setMins(Number((e.currentTarget as HTMLInputElement).value))} /> minutes from clockin' in</div>}
      {mode === "week" && <div class="row"><input type="number" aria-label="Hours a week" min={1} max={60} value={hours} onInput={(e) => setHours(Number((e.currentTarget as HTMLInputElement).value))} /> hours a week</div>}
      <div class="row">
        <label>Pauses <input type="number" min={0} max={5} value={pauses} onInput={(e) => setPauses(Number((e.currentTarget as HTMLInputElement).value))} /></label>
        {mode !== "week" && <label><input type="checkbox" checked={early} onChange={(e) => setEarly((e.currentTarget as HTMLInputElement).checked)} /> leavin' early breaks it</label>}
        {kind !== "drone" && <label title="Your stock outfit, or the farmhand uniform, for the shift; your own clothes back after"><input type="checkbox" checked={dress} onChange={(e) => setDress((e.currentTarget as HTMLInputElement).checked)} /> the farm dresses you for it</label>}
        <button class="btn acc" onClick={add}>{props.btn || "Set it"}</button>
      </div>
      {said && <div class="say">{said}</div>}
    </div>
  );
}

const extras = (p: { mode: string; auto: boolean; early: boolean; pauses: number; dress: boolean; kind: string }): string =>
  (p.mode === "days" && p.auto ? " · clocks in by itself" : "") + (p.early && p.mode !== "week" ? " · leavin' early breaks it" : "") + " · " + p.pauses + " pauses" + (p.dress && p.kind !== "drone" ? " · dressed for it" : "");

export function ShiftsScreen() {
  const n = onShift(), list = plans(), mine = may(me(), "shifts"), F = farmSaid();
  const [said, setSaid] = useState(""), [sure, setSure] = useState(false);
  const left = n ? (n.mode === "days" ? Math.max(0, n.until - now()) : Math.max(0, n.need - n.worked)) : 0;
  return (
    <div>
      <div class="card">
        <p>A shift is time you belong to the farm as somethin': livestock, a farmhand, or a drone. On set days and hours (it clocks in by itself while you're on), for a set length, or so many hours a week. The farm girl switches your farm role for it and back after, and dresses you for it if you like: your stock outfit or the farmhand uniform, your own clothes back after.</p>
        <p class="muted">Time only counts while you're on: bein' offline is never an offence. A pause is 15 minutes. Leavin' early while you're on (clockin' out, or leavin' the farm) breaks "Keep your shifts" if it's on you, unless a keyholder lets you off; the safeword ends a shift and breaks nothin'. Whoever holds your "Set your shifts" say-so can set them from their own Deed. /deed shift clocks you in or out.</p>
      </div>
      {n && (
        <div class="card">
          <h2>🕰️ On shift: {KIND_WORD[n.kind]}{n.name ? ", " + n.name : ""}</h2>
          <p>{span(n.worked)} worked{left ? ", " + span(left) + " to go" : ""}.{n.paused ? " Paused till " + hm(new Date(n.paused).getHours() * 60 + new Date(n.paused).getMinutes()) + "." : ""} Pauses left: {n.pausesLeft}.</p>
          {F && F.said && <p class="muted">The farm girl: {F.said}</p>}
          <div class="row">
            <button class="btn" disabled={!n.paused && n.pausesLeft <= 0} onClick={() => { setSaid(pause()); draw(); }}>{n.paused ? "I'm back" : "Pause 15 minutes"}</button>
            {sure ? <button class="btn bad" onClick={() => { setSaid(clockOut()); setSure(false); }}>{left && n.mode !== "week" ? "Yes, leave early" : "Yes, clock out"}</button>
              : <button class="btn" onClick={() => setSure(true)}>Clock out…</button>}
          </div>
        </div>
      )}
      <div class="card">
        <h2>Your shifts</h2>
        {list.length ? (
          <ul class="list">
            {list.map((p) => (
              <li>
                <span class="grow"><b>{p.name || KIND_WORD[p.kind]}</b> <span class="muted">· {planWords(p)}{extras(p)}{boundWords(p) ? " · " + boundWords(p) : ""}</span></span>
                {!n && <button class="btn acc" onClick={() => { setSaid(clockIn(p.id, "button")); draw(); }}>Clock in</button>}
                {mine && !p.pun && !p.ct && <button class="btn" disabled={!!n && n.id === p.id} onClick={() => setSaid(dropPlan(me(), p.id) || "Taken off.")}>Take off</button>}
              </li>
            ))}
          </ul>
        ) : <p class="muted">No shifts yet.</p>}
        {said && <div class="say">{said}</div>}
      </div>
      {mine && list.filter((p) => !p.pun && !p.ct).length < MAX_PLANS && <PlanForm title="A new shift" onSet={(p) => setPlan(me(), "", p) || "Set."} />}
      {!mine && <div class="card"><p class="muted">Your shifts aren't yours to change just now (your Ties: "Set your shifts").</p></div>}
    </div>
  );
}

// on somebody else's page: their shifts (their Deed decides who sees and sets them)
export function TheirShiftsCard(props: { mn: number; ver: string }) {
  const mn = props.mn, T = theirShifts(mn), A = shiftSaid(), [off, setOff] = useState(false);
  useEffect(() => { if (props.ver && here(mn)) askShifts(mn); }, [mn, props.ver]);
  if (!props.ver) return null;
  return (
    <div class="card">
      <h2>🕰️ Their shifts</h2>
      {!T && <p class="muted">Their Deed decides who sees them: their owner and keyholders, and whoever they've let set them.</p>}
      {T && T.no && <p class="muted">Their Deed doesn't show you their shifts.</p>}
      {T && !T.no && T.now && (
        <div class="row">
          <span class="grow">On shift now: <b>{KIND_WORD[T.now.kind]}{T.now.name ? ", " + T.now.name : ""}</b>, {span(T.now.worked)} worked{T.now.left ? ", " + span(T.now.left) + " to go" : ""}{T.now.paused ? " (paused)" : ""}.</span>
          <button class="btn" disabled={!here(mn)} onClick={() => { letOff(mn); setOff(true); }}>Let them off it</button>
        </div>
      )}
      {off && <div class="say">Sent: their shift's over, and nothin' breaks.</div>}
      {T && !T.no && (T.plans.length ? (
        <ul class="list">
          {T.plans.map((p) => (
            <li>
              <span class="grow"><b>{p.name || KIND_WORD[p.kind]}</b> <span class="muted">· {planWords(p)}{extras(p)}</span></span>
              {T.set && <button class="btn" disabled={!here(mn)} onClick={() => sendShiftDrop(mn, p.id)}>Take off</button>}
            </li>
          ))}
        </ul>
      ) : <p class="muted">No shifts set.</p>)}
      {A && A.from === mn && !A.ok && <div class="say bad">{A.why}</div>}
      <button class="btn" disabled={!here(mn)} onClick={() => askShifts(mn)}>{T ? "Look again" : "Ask to see them"}</button>
      {T && !T.no && T.set && T.plans.length < MAX_PLANS && (
        <PlanForm title="Set them a shift" onSet={(p) => (sendShiftSet(mn, "", p) ? "Sent: their Deed sets it, and tells them." : "They need to be in the room.")} />
      )}
    </div>
  );
}
