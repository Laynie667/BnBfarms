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
import { punDefs, punRunning, owedLines, writeLine, makePun, dropPun, givePun, liftPun, canPun, PUN_WHY, KIND_NAMES, HOW_NAMES, summary, mins,
  theirPun, askPun, askPunDo, LOAD_RE, UNITS, LOAD_MAX, amountIn, type PunDef, type Running, type PunMake, type DoseHow } from "../rules/punish";
import { itemGroups, curseGroups, LOCKS } from "../rules/gear";
import { pinToRule } from "../rules/punish";
import { askRules } from "../rules/engine";
import { OneSource, OutfitSource, ShiftFields, RuleSetFields } from "./gearpick";
import { draw } from "./nav";
import { PROPRIETORS } from "../config";
import { dosing, type BookDose } from "../parts";
import { CurseCards } from "./curse";
import { askCurses } from "../rules/curse";
import { ladder, MAX_ROUNDS, type Stake } from "../dice";
import { Ladder, optsFor } from "./dice";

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
      <p class="muted">{(r.done || 0)} written, {(r.count || 0) - (r.done || 0)} to go. Write it here, or say it out loud in the room's chat, word for word: each one counts.{r.quiet ? " Nothin' else you say out loud goes through till they're done (whispers, talk in brackets, and the safeword still do)." : ""}</p>
      <div class="row">
        <input aria-label="Your line" value={txt} maxLength={220} onInput={(e) => setTxt(val(e))} onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
        <button class="btn" onClick={send}>Write it</button>
      </div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}

// (mn -1: a punishment for a Deed you're writin', made on their Deed when they sign: onMake keeps it in the draft)
// (rule: made from a rule's page, and that rule brings it)
type CurseHow = "worn" | "outfit" | "one";
// (hide: sorts not offered here, as a dice forfeit can't be dice; start: what it starts as; go: the button's words)
export function MakeCard(props: { mn: number; onMake?: (m: PunMake) => string; title?: string; rule?: string; hide?: string[]; start?: PunMake; go?: string }) {
  const { mn } = props, [m, setM] = useState<PunMake>(() => ({ kind: "item", mins: 30, from: "worn", lock: "", off: true, tell: false, count: 10, quiet: true, kinds: ["item", "cloth"], strict: true, ...(props.start || {}) })), [msg, setMsg] = useState("");
  const show = (k: string): boolean => !(props.hide || []).includes(k);
  const [ch, setCh] = useState<CurseHow>("worn");
  const put = (x: PunMake): void => setM({ ...m, ...x });
  const groups = itemGroups(), rules = allDefs().filter((d) => d.id.indexOf("settings.") !== 0);
  // what goes over the wire: a curse's way picked, only what it needs
  const out = (): PunMake => {
    if (m.kind !== "curse") return m;
    if (ch === "worn") return { ...m, from: "now", code: undefined, craft: undefined, group: undefined };
    if (ch === "outfit") return { ...m, from: "code", empty: false, group: undefined };
    return { ...m, empty: false, kinds: undefined };
  };
  const make = (): void => {
    const x = out();
    if (props.onMake) { setMsg(props.onMake(x)); return; }
    if (mn) { askPunDo(mn, "make", props.rule ? { def: x, rule: props.rule } : { def: x }); if (props.rule) askRules(mn); setMsg("Sent: their Deed makes it, if it lets you."); return; }
    const r = makePun(me(), x);
    if (r.why) { setMsg(PUN_WHY[r.why]); return; }
    const pw = props.rule ? pinToRule(me(), props.rule, r.id) : null;
    setMsg(props.rule ? (pw ? "Made, but it couldn't be pinned to this rule." : "Made: breakin' this rule brings it now.") : "Made."); draw();
  };
  return (
    <div class="card">
      <h2>{props.title || "🔨 Make one"}</h2>
      <label class="field"><span>What it is</span>
        <select aria-label="What it is" value={String(m.kind)} onChange={(e) => put({ kind: val(e), from: val(e) === "item" ? "worn" : val(e) === "outfit" ? "code" : m.from })}>
          <option value="item">{KIND_NAMES.item}</option><option value="outfit">{KIND_NAMES.outfit}</option><option value="curse">{KIND_NAMES.curse}</option>
          <option value="rule">{KIND_NAMES.rule}</option><option value="lines">{KIND_NAMES.lines}</option><option value="shift">{KIND_NAMES.shift}</option><option value="dose">{KIND_NAMES.dose}</option>
          {show("dice") && <option value="dice">{"\u{1F3B2} "}{KIND_NAMES.dice}</option>}
          {show("krypto") && PROPRIETORS.includes(mn || me()) && <option value="krypto">{KIND_NAMES.krypto}</option>}
        </select></label>
      <label class="field"><span>Its name</span><input value={String(m.name || "")} maxLength={40} placeholder={KIND_NAMES[(m.kind as "item") || "item"]} onInput={(e) => put({ name: val(e) })} /></label>
      {m.kind === "item" && <OneSource mn={mn} m={m} put={put} groups={groups} />}
      {m.kind === "outfit" && <div>
        <OutfitSource mn={mn} m={m} put={put} wornWords={"What " + (mn ? "they're" : "you're") + " wearin' " + (mn === -1 ? "when they sign" : "now") + " (of the sorts ticked below)"} />
        <p class="muted">Each piece goes on in place of what's there, and back on if it comes off.</p>
      </div>}
      {m.kind === "curse" && <div>
        <label class="tick"><input type="radio" name="cursehow" checked={ch === "worn"} onChange={() => setCh("worn")} /> Everything {mn ? "they're" : "you're"} wearin' of some sorts, when it starts (BCX's "curse all")</label>
        <label class="tick"><input type="radio" name="cursehow" checked={ch === "outfit"} onChange={() => setCh("outfit")} /> An outfit put on, and every piece of it cursed</label>
        <label class="tick"><input type="radio" name="cursehow" checked={ch === "one"} onChange={() => setCh("one")} /> One thing put on one slot, and cursed</label>
        {ch === "worn" && <div>
          <div class="field"><span>Which sorts</span><div class="row">{(["item", "cloth", "body"] as const).map((k) => {
            const ks = (Array.isArray(m.kinds) ? m.kinds : []) as string[];
            return <label class="tick"><input type="checkbox" checked={ks.includes(k)} onChange={(e) => put({ kinds: ticked(e) ? [...new Set([...ks, k])] : ks.filter((x) => x !== k) })} /> {k === "item" ? "restraints and toys" : k === "cloth" ? "clothes" : "the body's own (hair, eyes...)"}</label>;
          })}</div></div>
          <label class="tick"><input type="checkbox" checked={m.empty === true} onChange={(e) => put({ empty: ticked(e) })} /> The bare slots of those sorts too: they're kept bare</label>
        </div>}
        {ch === "outfit" && <OutfitSource mn={mn} m={m} put={put} worn={false} />}
        {ch === "one" && <OneSource mn={mn} m={m} put={put} groups={curseGroups().filter((s) => !s.body)} worn={false} />}
        <label class="tick"><input type="checkbox" checked={m.strict !== false} onChange={(e) => put({ strict: ticked(e) })} /> Kept just as it is (its colour and settings come back too)</label>
        <p class="muted">Its curses lift when it ends. Slots {mn ? "they've" : "you've"} marked never cursed, and slots cursed already, are left be.</p>
      </div>}
      {(m.kind === "item" || m.kind === "outfit" || m.kind === "curse") && <div>
        <label class="field"><span>Locked with</span>
          <select aria-label="Locked with" value={String(m.lock || "")} onChange={(e) => put({ lock: val(e) })}>{LOCKS.map((l) => <option value={l.id}>{l.label}</option>)}</select></label>
        {(m.kind !== "curse" || ch !== "worn") && <label class="tick"><input type="checkbox" checked={m.off !== false} onChange={(e) => put({ off: ticked(e) })} /> It comes off when it's over (unless it was on already)</label>}
      </div>}
      {m.kind === "rule" && <div>
        <label class="field"><span>The rule</span>
          <select aria-label="The rule" value={String(m.rule || "")} onChange={(e) => put({ rule: val(e), rset: undefined })}>
            <option value="">(pick a rule)</option>{rules.map((d) => <option value={d.id}>{d.name}</option>)}
          </select></label>
        {typeof m.rule === "string" && m.rule && <RuleSetFields rule={m.rule} mn={mn} m={m} put={put} />}
      </div>}
      {m.kind === "shift" && <ShiftFields m={m} put={put} />}
      {m.kind === "lines" && <div>
        <label class="field"><span>The line</span><input value={String(m.text || "")} maxLength={200} placeholder="I will mind my manners on the farm." onInput={(e) => put({ text: val(e) })} /></label>
        <label class="field"><span>How many times</span><input type="number" min={1} max={100} value={String(m.count)} size={6} onInput={(e) => put({ count: Number(val(e)) })} /></label>
        <label class="tick"><input type="checkbox" checked={m.quiet !== false} onChange={(e) => put({ quiet: ticked(e) })} /> No talkin' out loud till they're written</label>
      </div>}
      {m.kind === "dose" && <DoseFields m={m} mn={mn} put={put} />}
      {m.kind === "dice" && <DiceFields m={m} mn={mn} put={put} />}
      {m.kind === "krypto" && <p class="muted">{mn ? "Their" : "Your"} kryptonite, from the farm's books: for that long {mn ? "they're" : "you're"} livestock on {mn ? "their" : "your"} own farm (the traps can catch {mn ? "them" : "you"}, every shot hits double, {mn ? "their" : "your"} staff panels lock). The farm girl keeps the word: nobody sees it, the Deed included. Not with her when it's given, and it waits till {mn ? "they are" : "you are"} (a day at most). {mn ? "Their" : "Your"} safeword ends it.</p>}
      {m.kind !== "dose" && m.kind !== "dice" && <label class="field"><span>{m.kind === "lines" ? "And it ends anyway after (minutes, 0 = only once written)" : m.kind === "krypto" ? "For how long (minutes, 30 to 240)"
        : m.kind === "shift" ? "To be worked within (minutes, 0 = owed till it's worked)" : "For how long (minutes, 0 = till it's lifted)"}</span>
        <input type="number" min={0} max={10080} value={String(m.mins)} size={6} onInput={(e) => put({ mins: Number(val(e)) })} /></label>}
      <label class="tick"><input type="checkbox" checked={m.tell === true} onChange={(e) => put({ tell: ticked(e) })} /> Tell the room when it starts and ends</label>
      <div class="row"><button class="btn" onClick={make}>{props.go || "Make it"}</button></div>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}

// SUPER DICE AGAINST THE HOUSE (Dec 26): how many rounds, and what each one lost costs (dice.ts plays it)
function DiceFields(props: { m: PunMake; mn: number; put: (x: PunMake) => void }) {
  const { m, mn, put } = props, dc = (m.dice && typeof m.dice === "object" ? m.dice : {}) as { rounds?: number; stakes?: Stake[]; hard?: boolean };
  const rounds = Math.max(1, Math.min(MAX_ROUNDS, Number(dc.rounds) || 3)), stakes = ladder(rounds, dc.stakes, true, true);
  return (
    <div>
      <p class="muted">They play super dice against the house (their own Deed rolls for it, so nobody else need be there): 1d100, then each die as big as the last roll, till a 1. Every round they lose costs them what's set below, as from you; every round the house loses, they slip free. Over when the last round's played. They roll their own die when they're ready, and the room watches.</p>
      <label class="field"><span>Rounds</span>
        <select aria-label="Rounds" value={String(rounds)} onChange={(e) => { const n = Number(val(e)); put({ dice: { rounds: n, stakes: ladder(n, stakes, true, true), hard: dc.hard } }); }}>
          {Array.from({ length: MAX_ROUNDS }, (_, i) => <option value={String(i + 1)}>{i + 1}</option>)}</select></label>
      <Ladder list={stakes} set={(l) => put({ dice: { rounds, stakes: l, hard: dc.hard } })} o={optsFor(mn)} mn={mn} house />
      <label class="tick"><input type="checkbox" checked={!!dc.hard} onChange={(e) => put({ dice: { rounds, stakes, hard: (e.currentTarget as HTMLInputElement).checked } })} /> Hard mode: no round costs as it's lost; lose the match (the house takes a draw) and they pay every round's forfeit, win it and they pay nothin'</label>
    </div>
  );
}
// doses: from the Dispensary's own book (yours, if it's here; else typed by name), up to four, each set up on its own
// (how strong, its part or spot or stuff or animal, how long it lasts), and how they're given
type Row = { id: string; strength: string; p?: string; len?: number; lq?: string; lu?: string; hook?: string[] };
function DoseFields(props: { m: PunMake; mn: number; put: (x: PunMake) => void }) {
  const { m, mn, put } = props, D = dosing(), book = D ? D.book!() : [];
  const rows: Row[] = Array.isArray(m.doses) && m.doses.length ? (m.doses as Row[]) : [{ id: "", strength: "whole" }];
  const set = (i: number, x: Partial<Row>): void => put({ doses: rows.map((r, j) => (j === i ? { ...r, ...x } : r)) });
  const how = String(m.how || "once");
  return (
    <div>
      {rows.map((r, i) => {
        const b = book.find((x) => x.id === r.id), ch = b && !b.lscg ? b.choices || [] : [];
        return (
          <div class="dose">
            <div class="row">
              {book.length ? <select aria-label={"Dose " + (i + 1)} value={r.id} onChange={(e) => { const nb = book.find((x) => x.id === val(e)); set(i, { id: val(e), p: nb && nb.load ? "vulva=50" : undefined, len: undefined }); }}>
                <option value="">(pick a dose)</option>{book.filter((x) => how !== "drip" || !x.instant).map((x) => <option value={x.id}>{(x.icon ? x.icon + " " : "") + x.label}</option>)}
              </select>
                : <input aria-label={"Dose " + (i + 1)} value={r.id} maxLength={40} placeholder="Denial Serum" onInput={(e) => set(i, { id: val(e) })} />}
              <select aria-label={"How strong " + (i + 1)} value={r.strength} onChange={(e) => set(i, { strength: val(e) })}>
                <option value="half">half</option><option value="whole">whole</option><option value="double">double</option><option value="triple">triple</option>
              </select>
              {rows.length > 1 && <button class="btn" aria-label={"Take dose " + (i + 1) + " off"} onClick={() => put({ doses: rows.filter((_, j) => j !== i) })}>✕</button>}
            </div>
            {ch.length > 0 && <label class="field"><span>{CHOICE_WORD[r.id] || "Which"}</span>
              <select aria-label={(CHOICE_WORD[r.id] || "Which") + " " + (i + 1)} value={r.p || ""} onChange={(e) => set(i, { p: val(e) || undefined })}>
                {!ch.some((c) => c.v === "") && <option value="">(as it comes)</option>}
                {ch.map((c) => <option value={c.v}>{c.label}</option>)}
              </select></label>}
            {b && b.load && <LoadFields load={b.load} r={r} put={(x) => set(i, x)} n={i + 1} />}
            {b && !b.instant && !b.lscg && how !== "drip" && <label class="field"><span>Each lasts (minutes, blank = its own {b.mins} min)</span>
              <input type="number" aria-label={"Lasts " + (i + 1)} min={1} max={600} size={5} value={r.len ? String(r.len) : ""} onInput={(e) => set(i, { len: Number(val(e)) || undefined })} /></label>}
            {b && b.lscg && <p class="muted">LSCG gives this one its own way: only how strong is ours to say.</p>}
          </div>
        );
      })}
      {rows.length < 4 && <button class="btn" onClick={() => put({ doses: [...rows, { id: "", strength: "whole" }] })}>Another dose with it</button>}
      <label class="field"><span>How it's given</span>
        <select aria-label="How it's given" value={how} onChange={(e) => put({ how: val(e) })}>
          {(Object.keys(HOW_NAMES) as DoseHow[]).map((k) => <option value={k}>{HOW_NAMES[k]}</option>)}
        </select></label>
      {how === "shot" && <label class="field"><span>A fresh dose every (minutes)</span>
        <input type="number" min={5} max={240} value={String(m.every || 30)} size={5} onInput={(e) => put({ every: Number(val(e)) })} /></label>}
      {(how === "drip" || how === "shot") && <label class="field"><span>For how long (minutes, 0 = till it's lifted)</span>
        <input type="number" min={0} max={10080} value={String(m.mins)} size={6} onInput={(e) => put({ mins: Number(val(e)) })} /></label>}
      <p class="muted">{how === "drip" ? "Kept in the whole time it runs, and it wears off soon after. " : how === "shot" ? "The first goes in at once, then one every so often while it runs. " : how === "later" ? "It goes off on its own a while after. " : ""}
        Given only if {mn ? "you're" : "the one givin' it is"} on {mn ? "their" : "your"} Dispensary's list of who may dose {mn ? "them" : "you"}, and never a dose that's switched off there. The Dispensary's safeword lifts it.</p>
    </div>
  );
}
// a load: where it goes, how much (any amount, in the measure you pick), an ovipositor's, and addictive (with lines
// of yours for what they'll think)
function LoadFields(props: { load: NonNullable<BookDose["load"]>; r: Row; put: (x: Partial<Row>) => void; n: number }) {
  const { load, r, put, n } = props, m = LOAD_RE.exec(r.p || "") || ["", "vulva", "50", ""];
  const h = m[1], ml = Number(m[2]), ovi = !!m[3], lu = r.lu && UNITS[r.lu] ? r.lu : "ml";
  const lq = r.lq ?? String(Math.round((ml / UNITS[lu][0]) * 100) / 100);
  const enc = (x: { h?: string; ml?: number; ovi?: boolean }): string => (x.h ?? h) + "=" + Math.max(1, Math.min(LOAD_MAX, Math.round(x.ml ?? ml))) + ((x.ovi ?? ovi) ? ",ovi=1" : "");
  const want = Number(lq) * UNITS[lu][0], over = want > LOAD_MAX;
  const amount = (q: string, u: string): void => { const v = Number(q) * UNITS[u][0]; put({ lq: q, lu: u, p: v > 0 ? enc({ ml: v }) : r.p }); };
  return (
    <div>
      <label class="field"><span>Where</span>
        <select aria-label={"Where " + n} value={h} onChange={(e) => put({ p: enc({ h: val(e) }) })}>{load.holes.map((x) => <option value={x.v}>{x.label}</option>)}</select></label>
      <div class="field"><span>How much</span>
        <div class="row">
          <input type="number" aria-label={"How much " + n} min={0} step="any" size={7} value={lq} onInput={(e) => amount(val(e), lu)} />
          <select aria-label={"Measured in " + n} value={lu} onChange={(e) => amount(lq, val(e))}>{Object.keys(UNITS).map((k) => <option value={k}>{UNITS[k][2]}</option>)}</select>
        </div></div>
      {over && <p class="muted">That's more than one hole takes: {amountIn(LOAD_MAX, lu)} is the most, so that's what goes in.</p>}
      {!(want > 0) && <p class="muted">Put in how much.</p>}
      <label class="tick"><input type="checkbox" aria-label={"Ovipositor " + n} checked={ovi} onChange={(e) => put({ p: enc({ ovi: ticked(e) }) })} /> An ovipositor's: it pumps a clutch of eggs in with it</label>
      {ovi && <p class="muted">Eggs only go in a pussy or an ass, and only for somebody who's said ?eggs on at the farm. The farm girl books the clutch the next time they're in her room, and they lay it a couple of days on.</p>}
      <label class="tick"><input type="checkbox" aria-label={"Addictive " + n} checked={!!r.hook} onChange={(e) => put({ hook: ticked(e) ? [] : undefined })} /> Addictive: they'll keep thinkin' about whose seed it was</label>
      {r.hook && <label class="field"><span>Lines they'll think, one a line (up to 5; leave it empty for the farm's own)</span>
        <textarea aria-label={"Addiction lines " + n} rows={4} maxLength={900} value={r.hook.join("\n")} placeholder={"I can still taste it.\nI need to be filled again."}
          onInput={(e) => put({ hook: (e.target as HTMLTextAreaElement).value.split("\n").slice(0, 5).map((x) => x.slice(0, 160)) })} /></label>}
      {r.hook && <p class="muted">Every so often their mind drifts back to you and your seed, harder and oftener the more loads they take, in your lines or the farm's. Only they see their thoughts. Half a day a load, a week at most; their safeword clears it, and they can switch it off in their Dispensary.</p>}
    </div>
  );
}
const CHOICE_WORD: Record<string, string> = { fillout: "Where it fills out", reducing: "What it shrinks", statue: "What they turn to", tongue: "Which animal", tender: "Which spot",
  gape: "Which hole", balm: "Where it tightens", capacity: "How much more they hold", stretch: "How much more they hold" };

// ── on a rule's page: what breakin' it brings ──
export function BrokenCard(props: { mn: number; id: string; cfg: PunCfg; save: (pun: PunCfg) => void }) {
  const { mn, id } = props, v = viewOf(mn), [d, setD] = useState<PunCfg | null>(null), [mk, setMk] = useState(false);
  const c = d || props.cfg || freshPun(), put = (x: Partial<PunCfg>): void => setD({ ...c, ...x });
  if (!v) return (
    <div class="card"><h2>⚖️ When it's broken</h2>
      <button class="btn" disabled={!here(mn)} onClick={() => askPun(mn)}>See their punishments</button></div>
  );
  const off = !v.may, r = defOf(id);
  return (
    <div class="card">
      <h2>⚖️ When it's broken</h2>
      {!v.defs.length ? <p class="muted">No punishments made yet: make one just for this rule, below, or on the Punishments page.</p> : (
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
        {!off && <button class="btn" onClick={() => setMk(!mk)}>{mk ? "Never mind" : "➕ Make one just for this rule"}</button>}
      </div>
      {mk && !off && <MakeCard mn={mn} rule={id} title={"🔨 A punishment for \u201c" + (r ? r.name : id) + "\u201d"} />}
    </div>
  );
}
