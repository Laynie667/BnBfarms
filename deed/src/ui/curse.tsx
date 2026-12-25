/* WHAT'S IN THIS FILE (ui/curse.tsx)
   CURSES, on the Punishments & curses page: the slots cursed (switch on and off, allow what's on now too, lift), the
   card that curses a slot (what's on it now, a craft, or one named, put on first), cursin' many at once (everything
   worn of some sorts, or an outfit put on and cursed), allowin' another thing on a cursed slot, and your own limits.
*/
import { useState } from "preact/hooks";
import { me, nameOf, here } from "../game";
import { hardOn } from "../ring";
import { freshCond, type Cond } from "../rules/types";
import { curseList, addCurse, allowWorn, setCurse, liftCurse, canCurse, CURSE_WHY, what, whenWords, slotName, neverCursed, setNever, theirCurses, askCurses, askCurseDo,
  type Curse, type CurseSet } from "../rules/curse";
import { curseGroups, capture, LOCKS } from "../rules/gear";
import { curseMany, allowAlso, cleanKinds } from "../rules/curse";
import { specFrom, cleanSrc, readOutfit, onlyKinds } from "../rules/outfit";
import type { PunMake } from "../rules/punish";
import { OneSource, OutfitSource } from "./gearpick";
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
      {v.may && <CurseMany mn={mn} />}
      {v.may && v.curses.length > 0 && <AllowMore mn={mn} cursed={v.curses.filter((c) => c.items.length || !c.bare).map((c) => c.group)} />}
      {!mn && <NeverCard />}
    </div>
  );
}

function CurseMake(props: { mn: number; never: string[]; have: string[] }) {
  const { mn } = props, [src, setSrc] = useState<PunMake>({ from: "worn" }), [strict, setStrict] = useState(true), [bare, setBare] = useState(false), [lock, setLock] = useState("");
  const [when, setWhen] = useState(false), [cond, setCond] = useState<Cond>(freshCond()), [end, setEnd] = useState<"off" | "lift">("off"), [msg, setMsg] = useState("");
  const g = typeof src.group === "string" ? src.group : "";
  const slots = curseGroups().filter((s) => !props.never.includes(s.id) && !props.have.includes(s.id)), sl = slots.find((s) => s.id === g);
  const has = !mn && g ? capture(g) : null, worn = (src.from || "worn") === "worn";
  const go = (): void => {
    if (!g) { setMsg("Pick a slot first."); return; }
    const set: CurseSet = { strict, bare: sl && sl.bare ? bare : false, lock: sl && sl.body ? "" : lock, cond: when ? cond : freshCond(), end };
    if (mn) { askCurseDo(mn, "add", worn ? { group: g, set } : { group: g, set, src: cleanSrc(src as Record<string, unknown>) }); setMsg("Sent: their Deed curses it, if it lets you."); return; }
    let put = null;
    if (!worn) { const f = specFrom(cleanSrc(src as Record<string, unknown>), g, me()); if (!f.spec) { setMsg(CURSE_WHY[f.why || "bad"]); return; } put = f.spec; }
    const w = addCurse(me(), g, set, put);
    setMsg(w ? CURSE_WHY[w] : "Cursed."); if (!w) setSrc({ from: "worn" }); draw();
  };
  return (
    <div class="card">
      <h2>🔮 Curse a slot</h2>
      <OneSource mn={mn} m={src} put={(x) => setSrc({ ...src, ...x })} groups={slots} />
      {g && worn && <p class="muted">{mn ? "It keeps what's on it now (their Deed takes it down)." : has ? "It keeps what's on it now: " + has.name + "." : "Nothin's on it now: it's kept bare."}</p>}
      {g && !worn && <p class="muted">That's put on first, then the slot's cursed to keep it.</p>}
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

// cursin' many at once (BCX's "curse all", and an outfit cursed whole)
function CurseMany(props: { mn: number }) {
  const { mn } = props, [m, setM] = useState<PunMake>({ from: "now", kinds: ["item"], empty: false }), [strict, setStrict] = useState(true), [lock, setLock] = useState(""), [msg, setMsg] = useState("");
  const put = (x: PunMake): void => setM({ ...m, ...x }), whole = m.from === "now", kinds = cleanKinds(m.kinds);
  const go = (): void => {
    const set: CurseSet = { strict, lock };
    if (!whole && !(typeof m.code === "string" && m.code)) { setMsg("Read an outfit first."); return; }
    if (mn) { askCurseDo(mn, "many", { kinds, empty: whole && m.empty === true, set, code: whole ? "" : m.code }); setMsg("Sent: their Deed curses them, if it lets you."); return; }
    const r = curseMany(me(), kinds, set, whole ? null : onlyKinds(readOutfit(m.code).pieces, kinds), whole && m.empty === true);
    setMsg(r.why ? CURSE_WHY[r.why] : r.n + " slot" + (r.n === 1 ? "" : "s") + " cursed."); draw();
  };
  return (
    <div class="card">
      <h2>🔮 Curse many at once</h2>
      <label class="tick"><input type="radio" name="curseall" checked={whole} onChange={() => put({ from: "now" })} /> Everything {mn ? "they're" : "you're"} wearin' of some sorts, as it is now</label>
      <label class="tick"><input type="radio" name="curseall" checked={!whole} onChange={() => put({ from: "code" })} /> An outfit, put on and every piece of it cursed</label>
      {whole ? <div>
        <div class="field"><span>Which sorts</span><div class="row">{(["item", "cloth", "body"] as const).map((k) => (
          <label class="tick"><input type="checkbox" checked={kinds.includes(k)} onChange={(e) => put({ kinds: ticked(e) ? [...new Set([...kinds, k])] : kinds.filter((x) => x !== k) })} /> {k === "item" ? "restraints and toys" : k === "cloth" ? "clothes" : "the body's own (hair, eyes...)"}</label>
        ))}</div></div>
        <label class="tick"><input type="checkbox" checked={m.empty === true} onChange={(e) => put({ empty: ticked(e) })} /> The bare slots of those sorts too: they're kept bare</label>
      </div> : <OutfitSource mn={mn} m={m} put={put} worn={false} />}
      <label class="tick"><input type="checkbox" checked={strict} onChange={(e) => setStrict(ticked(e))} /> Each kept just as it is (colour and settings too)</label>
      <label class="field"><span>Locked with</span>
        <select aria-label="Curse-many lock" value={lock} onChange={(e) => setLock(val(e))}>{LOCKS.map((l) => <option value={l.id}>{l.label}</option>)}</select></label>
      <p class="muted">Each slot gets its own curse (lift or change them one by one above). Slots never cursed, and slots cursed already, are left be. The body's own is never locked or kept bare.</p>
      <div class="row"><button class="btn" onClick={go}>Curse them</button></div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}
// another thing allowed on a cursed slot: a craft (yours or theirs), or one named
function AllowMore(props: { mn: number; cursed: string[] }) {
  const { mn } = props, [m, setM] = useState<PunMake>({ from: "craft" }), [msg, setMsg] = useState("");
  const slots = curseGroups().filter((s) => props.cursed.includes(s.id)), g = typeof m.group === "string" ? m.group : "";
  const go = (): void => {
    if (!g) { setMsg("Pick a cursed slot first."); return; }
    if (mn) { askCurseDo(mn, "also", { group: g, src: cleanSrc(m as Record<string, unknown>) }); setMsg("Sent: their Deed allows it, if it lets you."); return; }
    const f = specFrom(cleanSrc(m as Record<string, unknown>), g, me());
    const w = f.spec ? allowAlso(me(), g, f.spec) : f.why || "bad";
    setMsg(w ? CURSE_WHY[w] : "Allowed."); draw();
  };
  return (
    <div class="card">
      <h2>➕ Allow another thing on a cursed slot</h2>
      <OneSource mn={mn} m={m} put={(x) => setM({ ...m, ...x })} groups={slots} worn={false} />
      <p class="muted">Up to twelve things a slot. ("Allow what's on now", up in the list, takes what's worn.)</p>
      <div class="row"><button class="btn" onClick={go}>Allow it</button></div>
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
