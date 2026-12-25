/* WHAT'S IN THIS FILE (ui/curse.tsx)
   CURSES, on the Punishments & curses page: the slots cursed (switch on and off, allow what's on now too, lift), the
   card that curses a slot, and your own limits (slots never cursed).
*/
import { useState } from "preact/hooks";
import { me, nameOf, here } from "../game";
import { hardOn } from "../ring";
import { freshCond, type Cond } from "../rules/types";
import { curseList, addCurse, allowWorn, setCurse, liftCurse, canCurse, CURSE_WHY, what, whenWords, slotName, neverCursed, setNever, theirCurses, askCurses, askCurseDo,
  type Curse, type CurseSet } from "../rules/curse";
import { curseGroups, capture, LOCKS } from "../rules/gear";
import { st } from "../store";
import { CondEdit } from "./rules";
import { draw } from "./nav";

const val = (e: Event): string => (e.currentTarget as HTMLInputElement).value;
const ticked = (e: Event): boolean => (e.currentTarget as HTMLInputElement).checked;
interface View { mn: number; curses: Curse[]; never: string[]; may: boolean; why: string; }
function viewOf(mn: number): View | null {
  if (!mn) { const w = canCurse(me()); return { mn: 0, curses: curseList(), never: st().curseNever.slice(), may: !w, why: w ? CURSE_WHY[w] : "" }; }
  const t = theirCurses(mn);
  return t ? { mn, curses: t.curses, never: t.never, may: t.may, why: t.why } : null;
}

export function CurseCards(props: { mn: number }) {
  const { mn } = props, v = viewOf(mn), [msg, setMsg] = useState("");
  if (!v) return (
    <div class="card"><h2>🪄 Curses</h2><p class="muted">Their Deed decides who may see them.</p>
      <button class="btn" disabled={!here(mn)} onClick={() => { askCurses(mn); setMsg("Asked: their Deed answers if it lets you."); }}>See their curses</button>
      {msg && <div class="say">{msg}</div>}</div>
  );
  const act = (op: "allow" | "lift" | "set", g: string, set?: CurseSet): void => {
    if (mn) { askCurseDo(mn, op, { group: g, set }); setMsg("Sent: their Deed answers."); return; }
    const w = op === "allow" ? allowWorn(me(), g) : op === "lift" ? liftCurse(me(), g) : setCurse(me(), g, set || {});
    setMsg(w ? CURSE_WHY[w] : op === "allow" ? "Allowed." : op === "lift" ? "Lifted." : "Saved."); draw();
  };
  return (
    <div>
      <div class="card">
        <h2>🪄 Curses</h2>
        <p class="muted">A cursed slot keeps what's on it: taken off, it comes back; somethin' else put there is swapped back.</p>
        {v.why && <p class="muted">{v.why}</p>}
        {!v.curses.length ? <p class="muted">Nothin' cursed.</p> : (
          <ul class="list">{v.curses.map((c) => (
            <li><span class="grow"><b>{slotName(c.group)}</b>: {what(c)}. <span class="muted">{c.on ? whenWords(c) : "switched off"}{c.by ? ", by " + (c.by === (mn || me()) ? (mn ? "them" : "you") : nameOf(c.by)) : ""}.</span></span>
              {v.may && <span class="row" style="margin:0">
                <button class="btn" onClick={() => act("set", c.group, { on: !c.on })}>{c.on ? "Switch off" : "Switch on"}</button>
                <button class="btn" title={"Allow what's on " + (mn ? "their" : "your") + " " + slotName(c.group) + " now, too"} onClick={() => act("allow", c.group)}>Allow what's on now</button>
                <button class="btn" onClick={() => act("lift", c.group)}>Lift</button></span>}</li>
          ))}</ul>
        )}
        {msg && <div class="say">{msg}</div>}
      </div>
      {v.may && <CurseMake mn={mn} never={v.never} have={v.curses.map((c) => c.group)} />}
      {!mn && <NeverCard />}
    </div>
  );
}

function CurseMake(props: { mn: number; never: string[]; have: string[] }) {
  const { mn } = props, [g, setG] = useState(""), [strict, setStrict] = useState(true), [bare, setBare] = useState(false), [lock, setLock] = useState("");
  const [when, setWhen] = useState(false), [cond, setCond] = useState<Cond>(freshCond()), [end, setEnd] = useState<"off" | "lift">("off"), [msg, setMsg] = useState("");
  const slots = curseGroups().filter((s) => !props.never.includes(s.id) && !props.have.includes(s.id)), sl = slots.find((s) => s.id === g);
  const has = !mn && g ? capture(g) : null;
  const go = (): void => {
    if (!g) { setMsg("Pick a slot first."); return; }
    const set: CurseSet = { strict, bare: sl && sl.bare ? bare : false, lock: sl && sl.body ? "" : lock, cond: when ? cond : freshCond(), end };
    if (mn) { askCurseDo(mn, "add", { group: g, set }); setMsg("Sent: their Deed curses it, if it lets you."); return; }
    const w = addCurse(me(), g, set);
    setMsg(w ? CURSE_WHY[w] : "Cursed."); if (!w) setG(""); draw();
  };
  return (
    <div class="card">
      <h2>🔮 Curse a slot</h2>
      <label class="field"><span>Which slot</span>
        <select aria-label="Which slot" value={g} onChange={(e) => setG(val(e))}><option value="">(pick a slot)</option>{slots.map((s) => <option value={s.id}>{s.label}</option>)}</select></label>
      {g && <p class="muted">{mn ? "It keeps what's on it now (their Deed takes it down)." : has ? "It keeps what's on it now: " + has.name + "." : "Nothin's on it now: it's kept bare."}</p>}
      <label class="tick"><input type="checkbox" checked={strict} onChange={(e) => setStrict(ticked(e))} /> Kept just as it is (its colour and settings come back too)</label>
      {(!sl || sl.bare) && <label class="tick"><input type="checkbox" checked={bare} onChange={(e) => setBare(ticked(e))} /> It may be bare too (taken off is fine; only somethin' else there isn't)</label>}
      {(!sl || !sl.body) && <label class="field"><span>Locked with</span>
        <select aria-label="Curse lock" value={lock} onChange={(e) => setLock(val(e))}>{LOCKS.map((l) => <option value={l.id}>{l.label}</option>)}</select></label>}
      <label class="tick"><input type="checkbox" checked={when} onChange={(e) => setWhen(ticked(e))} /> Only at certain times or places, or till a date</label>
      {when && <CondEdit c={cond} off={false} on={setCond} />}
      {when && cond.until > 0 && <label class="field"><span>At the end</span>
        <select aria-label="At the end" value={end} onChange={(e) => setEnd(val(e) as "off" | "lift")}><option value="off">it's switched off (and can be switched on again)</option><option value="lift">it's lifted</option></select></label>}
      <div class="row"><button class="btn" onClick={go}>Curse it</button></div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}

function NeverCard() {
  const [g, setG] = useState(""), [msg, setMsg] = useState(""), never = st().curseNever, slots = curseGroups();
  const put = (id: string, nv: boolean): void => { const w = setNever(id, nv); setMsg(w ? CURSE_WHY[w] : "Saved."); draw(); };
  return (
    <div class="card">
      <h2>🚧 Never cursed</h2>
      <p class="muted">Yours alone: slots nobody curses.{hardOn() ? " Frozen while you're in hardcore." : ""}</p>
      {never.length > 0 && <ul class="list">{never.map((id) => <li><span class="grow">{slotName(id)}</span>{!hardOn() && <button class="btn" onClick={() => put(id, false)}>Take off</button>}</li>)}</ul>}
      <div class="row">
        <select aria-label="Never cursed" value={g} disabled={hardOn()} onChange={(e) => setG(val(e))}><option value="">(pick a slot)</option>{slots.filter((s) => !neverCursed(s.id)).map((s) => <option value={s.id}>{s.label}</option>)}</select>
        <button class="btn" disabled={hardOn() || !g} onClick={() => { put(g, true); setG(""); }}>Never curse it</button>
      </div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}
