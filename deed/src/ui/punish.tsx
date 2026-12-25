/* WHAT'S IN THIS FILE (ui/punish.tsx)
   PUNISHMENTS: what's runnin' on you (or on somebody whose Deed lets you see), the lines you owe and the box to write
   them in, the punishments made (give one, drop one), and the form that makes one. Also the "when it's broken" card
   on a rule's page.
*/
import { useState } from "preact/hooks";
import { me, nameOf, who, here } from "../game";
import { now } from "../clock";
import { defOf, allDefs } from "../rules/engine";
import { freshPun, type PunCfg } from "../rules/types";
import { punDefs, punRunning, owedLines, writeLine, makePun, dropPun, givePun, liftPun, canPun, PUN_WHY, KIND_NAMES, summary, mins,
  theirPun, askPun, askPunDo, type PunDef, type Running, type PunMake } from "../rules/punish";
import { itemGroups, LOCKS, capture } from "../rules/gear";
import { draw } from "./nav";
import { dosing } from "../parts";
import { CurseCards } from "./curse";
import { askCurses } from "../rules/curse";

const val = (e: Event): string => (e.currentTarget as HTMLInputElement).value;
const ticked = (e: Event): boolean => (e.currentTarget as HTMLInputElement).checked;
const left = (r: Running): string => {
  if (r.kind === "lines") return ((r.count || 0) - (r.done || 0)) + " of " + (r.count || 0) + " lines left" + (r.until ? ", or " + mins(Math.max(1, Math.ceil((r.until - now()) / 60000))) : "");
  return r.until ? mins(Math.max(1, Math.ceil((r.until - now()) / 60000))) + " left" : "till it's lifted";
};
interface View { mn: number; defs: PunDef[]; running: Running[]; may: boolean; why: string; }
function viewOf(mn: number): View | null {
  if (!mn || mn === me()) return { mn: 0, defs: punDefs(), running: punRunning(), may: !canPun(me()), why: canPun(me()) ? PUN_WHY[canPun(me()) as keyof typeof PUN_WHY] : "" };
  const t = theirPun(mn);
  return t ? { mn, defs: t.defs, running: t.running, may: t.may, why: t.why } : null;
}

export function PunishScreen(props: { mn: number }) {
  const mn = props.mn && props.mn !== me() ? props.mn : 0, v = viewOf(mn), [msg, setMsg] = useState("");
  if (!v) {
    return (
      <div class="card">
        <h2>⚖️ {nameOf(mn)}'s punishments</h2>
        <p class="muted">Their Deed decides who may see them.</p>
        <button class="btn" disabled={!here(mn)} onClick={() => { askPun(mn); askCurses(mn); setMsg("Asked: their Deed answers if it lets you."); }}>Ask to see them</button>
        {msg && <div class="say">{msg}</div>}
      </div>
    );
  }
  const act = (op: "give" | "drop" | "lift", id: string): void => {
    if (mn) { askPunDo(mn, op, { id }); setMsg("Sent: their Deed answers."); return; }
    const w = op === "give" ? givePun(me(), id) : op === "drop" ? dropPun(me(), id) : liftPun(me(), id);
    setMsg(w ? PUN_WHY[w] : op === "give" ? "Given." : op === "drop" ? "Dropped." : "Lifted."); draw();
  };
  return (
    <div>
      {v.why && <div class="card"><p class="muted">{v.why}</p></div>}
      <div class="card">
        <h2>⛓️ Runnin' now</h2>
        {!v.running.length ? <p class="muted">Nothin'. {mn ? "They're" : "You're"} clear.</p> : (
          <ul class="list">{v.running.map((r) => (
            <li><span class="grow"><b>{r.name}</b>: {summary(r)}. <span class="muted">{left(r)}{r.why ? ", for breakin' \u201c" + ((defOf(r.why) || { name: r.why }).name) + "\u201d" : r.by && r.by !== (mn || me()) ? ", given by " + who(r.by) : ""}.</span></span>
              {v.may && <button class="btn" onClick={() => act("lift", r.id)}>Lift</button>}</li>
          ))}</ul>
        )}
      </div>
      {!mn && <Lines />}
      <div class="card">
        <h2>📋 Punishments made</h2>
        <p class="muted">Made once, then given by hand or brought by a broken rule (on the rule's own page).</p>
        {!v.defs.length ? <p class="muted">None yet.</p> : (
          <ul class="list">{v.defs.map((d) => (
            <li><span class="grow"><b>{d.name}</b> <span class="muted">({KIND_NAMES[d.kind]}: {summary(d)}{d.tell ? ", told to the room" : ""})</span></span>
              {v.may && <span class="row" style="margin:0"><button class="btn" onClick={() => act("give", d.id)}>Give it now</button>
                <button class="btn" onClick={() => act("drop", d.id)}>Drop</button></span>}</li>
          ))}</ul>
        )}
      </div>
      {v.may && <MakeCard mn={mn} />}
      {msg && <div class="say">{msg}</div>}
      <CurseCards mn={mn} />
      <div class="card"><p class="muted">The safeword ends punishments: outside hardcore every one; in hardcore the lines and those that keep {mn ? "them" : "you"} from talkin', and the game's own safeword the gear ones too. It switches curses off outside hardcore, and the game's own safeword always does. Bein' offline is never an offence: time still runs, but nothin' new comes of it.</p></div>
    </div>
  );
}

function Lines() {
  const r = owedLines(), [txt, setTxt] = useState(""), [msg, setMsg] = useState("");
  if (!r) return null;
  const send = (): void => {
    const w = writeLine(txt);
    setMsg(w === "wrong" ? "That's not the line. Write it out, word for word." : w === "done" ? "Written: that's all of them." : w === "ok" ? "That's one." : "");
    if (w !== "wrong") setTxt("");
    draw();
  };
  return (
    <div class="card">
      <h2>✍️ Your lines</h2>
      <p>Write it out, {r.count} times: <b>{r.text}</b></p>
      <p class="muted">{(r.done || 0)} written, {(r.count || 0) - (r.done || 0)} to go.{r.quiet ? " Nothin' you say out loud goes through till they're done (whispers, talk in brackets, and the safeword still do)." : ""}</p>
      <div class="row">
        <input aria-label="Your line" value={txt} maxLength={220} onInput={(e) => setTxt(val(e))} onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
        <button class="btn" onClick={send}>Write it</button>
      </div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}

function MakeCard(props: { mn: number }) {
  const { mn } = props, [m, setM] = useState<PunMake>({ kind: "item", mins: 30, from: "worn", lock: "", off: true, tell: false, count: 10, quiet: true }), [msg, setMsg] = useState("");
  const put = (x: PunMake): void => setM({ ...m, ...x });
  const groups = itemGroups(), rules = allDefs().filter((d) => d.id.indexOf("settings.") !== 0);
  const g = typeof m.group === "string" ? m.group : "", has = !mn && g ? capture(g) : null;
  const make = (): void => {
    if (mn) { askPunDo(mn, "make", { def: m }); setMsg("Sent: their Deed makes it, if it lets you."); return; }
    const r = makePun(me(), m);
    setMsg(r.why ? PUN_WHY[r.why] : "Made."); draw();
  };
  return (
    <div class="card">
      <h2>🔨 Make one</h2>
      <label class="field"><span>What it is</span>
        <select aria-label="What it is" value={String(m.kind)} onChange={(e) => put({ kind: val(e) })}>
          <option value="item">{KIND_NAMES.item}</option><option value="rule">{KIND_NAMES.rule}</option><option value="lines">{KIND_NAMES.lines}</option><option value="dose">{KIND_NAMES.dose}</option>
        </select></label>
      <label class="field"><span>Its name</span><input value={String(m.name || "")} maxLength={40} placeholder={KIND_NAMES[(m.kind as "item") || "item"]} onInput={(e) => put({ name: val(e) })} /></label>
      {m.kind === "item" && <div>
        <label class="field"><span>Where</span>
          <select aria-label="Where" value={g} onChange={(e) => put({ group: val(e) })}>
            <option value="">(pick a slot)</option>{groups.map((x) => <option value={x.id}>{x.label}</option>)}
          </select></label>
        <label class="tick"><input type="radio" name="punfrom" checked={m.from === "worn"} onChange={() => put({ from: "worn" })} /> What {mn ? "they're" : "you're"} wearin' there now, just as it is
          {!mn && g ? <span class="muted"> ({has ? has.name : "nothin' there"})</span> : null}</label>
        <label class="tick"><input type="radio" name="punfrom" checked={m.from !== "worn"} onChange={() => put({ from: "named" })} /> A thing by its game name</label>
        {m.from !== "worn" && <label class="field"><span>Its game name</span><input value={String(m.asset || "")} maxLength={60} placeholder="e.g. BallGag" onInput={(e) => put({ asset: val(e) })} /></label>}
        <label class="field"><span>Locked with</span>
          <select aria-label="Locked with" value={String(m.lock || "")} onChange={(e) => put({ lock: val(e) })}>{LOCKS.map((l) => <option value={l.id}>{l.label}</option>)}</select></label>
        <label class="tick"><input type="checkbox" checked={m.off !== false} onChange={(e) => put({ off: ticked(e) })} /> It comes off when it's over (unless it was on already)</label>
      </div>}
      {m.kind === "rule" && <label class="field"><span>The rule</span>
        <select aria-label="The rule" value={String(m.rule || "")} onChange={(e) => put({ rule: val(e) })}>
          <option value="">(pick a rule)</option>{rules.map((d) => <option value={d.id}>{d.name}</option>)}
        </select></label>}
      {m.kind === "lines" && <div>
        <label class="field"><span>The line</span><input value={String(m.text || "")} maxLength={200} placeholder="I will mind my manners on the farm." onInput={(e) => put({ text: val(e) })} /></label>
        <label class="field"><span>How many times</span><input type="number" min={1} max={100} value={String(m.count)} size={6} onInput={(e) => put({ count: Number(val(e)) })} /></label>
        <label class="tick"><input type="checkbox" checked={m.quiet !== false} onChange={(e) => put({ quiet: ticked(e) })} /> No talkin' out loud till they're written</label>
      </div>}
      {m.kind === "dose" && <DoseFields m={m} mn={mn} put={put} />}
      {m.kind !== "dose" && <label class="field"><span>{m.kind === "lines" ? "And it ends anyway after (minutes, 0 = only once written)" : "For how long (minutes, 0 = till it's lifted)"}</span>
        <input type="number" min={0} max={10080} value={String(m.mins)} size={6} onInput={(e) => put({ mins: Number(val(e)) })} /></label>}
      <label class="tick"><input type="checkbox" checked={m.tell === true} onChange={(e) => put({ tell: ticked(e) })} /> Tell the room when it starts and ends</label>
      <div class="row"><button class="btn" onClick={make}>Make it</button></div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}

// a dose: from the Dispensary's own book (yours, if it's here; else typed by name), on its own clock
function DoseFields(props: { m: PunMake; mn: number; put: (x: PunMake) => void }) {
  const { m, mn, put } = props, D = dosing(), book = D ? D.book!() : [];
  return (
    <div>
      {book.length ? <label class="field"><span>Which dose</span>
        <select aria-label="Which dose" value={String(m.dose || "")} onChange={(e) => put({ dose: val(e) })}>
          <option value="">(pick a dose)</option>{book.map((b) => <option value={b.id}>{(b.icon ? b.icon + " " : "") + b.label}</option>)}
        </select></label>
        : <label class="field"><span>Which dose (its name in the Dispensary)</span><input value={String(m.dose || "")} maxLength={40} placeholder="Denial Serum" onInput={(e) => put({ dose: val(e) })} /></label>}
      <label class="field"><span>How strong</span>
        <select aria-label="How strong" value={String(m.strength || "whole")} onChange={(e) => put({ strength: val(e) })}>
          <option value="whole">a whole dose</option><option value="half">half a dose</option><option value="double">a double dose</option>
        </select></label>
      <p class="muted">It runs on the Dispensary's own clock, and it's given only if {mn ? "you're" : "the one givin' it is"} on {mn ? "their" : "your"} Dispensary's list of who may dose {mn ? "them" : "you"}, and only if that dose isn't switched off there. The Dispensary's safeword lifts it.</p>
    </div>
  );
}

// ── on a rule's page: what breakin' it brings ──
export function BrokenCard(props: { mn: number; id: string; cfg: PunCfg; save: (pun: PunCfg) => void }) {
  const { mn, id } = props, v = viewOf(mn), [d, setD] = useState<PunCfg | null>(null);
  const c = d || props.cfg || freshPun(), put = (x: Partial<PunCfg>): void => setD({ ...c, ...x });
  if (!v) return (
    <div class="card"><h2>⚖️ When it's broken</h2>
      <button class="btn" disabled={!here(mn)} onClick={() => askPun(mn)}>See their punishments</button></div>
  );
  const off = !v.may, r = defOf(id);
  return (
    <div class="card">
      <h2>⚖️ When it's broken</h2>
      {!v.defs.length ? <p class="muted">No punishments made yet: make them on the Punishments page.</p> : (
        <div class="field"><span>What it brings</span><div class="row">{v.defs.map((p) => (
          <label class="tick"><input type="checkbox" checked={c.ids.includes(p.id)} disabled={off} onChange={(e) => put({ ids: ticked(e) ? [...c.ids, p.id].slice(0, 10) : c.ids.filter((x) => x !== p.id) })} /> {p.name}</label>
        ))}</div></div>
      )}
      <div class="row">
        <label class="field"><span>After how many breaks</span><input type="number" min={1} max={50} value={String(c.n)} size={4} disabled={off} onInput={(e) => put({ n: Number(val(e)) })} /></label>
        <label class="field"><span>In how many minutes</span><input type="number" min={1} max={1440} value={String(c.win)} size={5} disabled={off} onInput={(e) => put({ win: Number(val(e)) })} /></label>
      </div>
      <label class="field"><span>Broken again while it's runnin'</span>
        <select aria-label="Broken again" value={c.again} disabled={off} onChange={(e) => put({ again: val(e) as PunCfg["again"] })}>
          <option value="stack">it gets longer</option><option value="restart">it starts over</option><option value="ignore">nothin' more</option>
        </select></label>
      <p class="muted">Every break counts{r && r.canLog ? ", logged or not" : ""}. Only while {mn ? "they're" : "you're"} on: bein' offline is never an offence.</p>
      <div class="row">
        <button class="btn" disabled={!d || off} onClick={() => { if (d) { props.save(d); setD(null); } }}>Save</button>
        <button class="btn" disabled={!d} onClick={() => setD(null)}>Undo</button>
      </div>
    </div>
  );
}
