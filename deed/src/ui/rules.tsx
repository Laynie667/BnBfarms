/* WHAT'S IN THIS FILE (ui/rules.tsx)
   THE RULE BOOK (Stage 3): your rules, group by group (BC+'s look: a card a group, a row a rule), each rule's own page
   (on, enforced, logged, its settings, when it holds, your limit), and the Rule book's own "when". The same screens show
   somebody else's Rule book when their Deed lets you (arg "mn" on the screen), and change it where you've the say.
*/
import { useState } from "preact/hooks";
import { W, me, nameOf, who, isMember, here } from "../game";
import { codeOf, putCode, putWords, sendCode, codeAnswer, CODE_HEAD } from "../rulescode";
import { hardOn } from "../ring";
import { GROUPS, freshCond, freshPun, type RuleDef, type RuleState, type SetDef, type Cond, type Limit, type StateKey } from "../rules/types";
import { allDefs, defOf, state, limitOf, bookCond, holds, setRule, setBookCond, setLimit, canRule, RULE_WHY, theirRules, askRules, askRuleSet, askBookSet, ruleStatus, type RulePatch } from "../rules/engine";
import { condWords, cleanCond, STATES, DAY_NAMES } from "../rules/cond";
import { may } from "../perms";
import { st } from "../store";
import { RANK_WORDS } from "../ladder";
import { when } from "./fmt";
import { go, draw } from "./nav";
import { BrokenCard } from "./punish";

// whose book: yours (0) or theirs
interface Book { mn: number; rules: Record<string, RuleState>; limits: Record<string, Limit>; book: Cond; may: boolean; limited: boolean; hard: boolean; status: Record<string, string>; }
function bookOf(mn: number): Book | null {
  if (!mn || mn === me()) return { mn: 0, rules: st().rules, limits: st().limits, book: bookCond(), may: may(me(), "rules"), limited: may(me(), "rules.limited"), hard: hardOn(), status: {} };
  const t = theirRules(mn);
  return t && !t.no ? { mn, rules: t.rules, limits: t.limits, book: t.book, may: t.may, limited: t.limited, hard: t.hard, status: t.status || {} } : null;
}
const stateIn = (b: Book, id: string): RuleState => (b.mn ? b.rules[id] || { ...state(id), on: false, by: 0, at: 0, pun: freshPun() } : state(id));
const limitIn = (b: Book, id: string): Limit => (b.mn ? b.limits[id] || "open" : limitOf(id));
function chips(b: Book, d: RuleDef) {
  const s = stateIn(b, d.id), lim = limitIn(b, d.id);
  return (
    <span>
      {lim === "never" ? <span class="chip">never</span> : !s.on ? <span class="chip">off</span>
        : <span class={"chip " + (!b.mn && !holds(d.id) ? "" : "bad")}>{!b.mn && !holds(d.id) ? "on, not just now" : "on"}</span>}
      {s.on && s.enforce && <span class="chip">enforced</span>}
      {s.on && s.log && <span class="chip">logged</span>}
      {lim === "limited" && <span class="chip warn">limited</span>}
    </span>
  );
}

export function RuleBookScreen(props: { mn?: number }) {
  const mn = props.mn || 0, b = bookOf(mn), [open, setOpen] = useState<string>("speech");
  if (!b) return <TheirBookAsk mn={mn} />;
  const on = allDefs().filter((d) => stateIn(b, d.id).on).length;
  return (
    <div>
      <div class="card">
        <h2>📏 {b.mn ? nameOf(mn) + "'s Rule book" : "Your Rule book"}</h2>
        <p class="muted">{on ? on + " rule" + (on === 1 ? "" : "s") + " on." : "No rules on."} The Rule book holds <b>{condWords(b.book, !!b.mn)}</b>, unless a rule has its own "when".
          {" "}Your safeword is never the Rule book's to take: outside hardcore it lifts every rule, and in hardcore the ones that keep you from talkin'. Your owner, keyholders and the farm can always be reached.</p>
        <div class="row">
          <button class="btn" onClick={() => go({ id: "rulewhen", title: "When the Rule book holds", arg: mn || undefined })}>When it holds</button>
          {!b.mn && <button class="btn" onClick={() => go({ id: "ties", title: "Ties" })}>Who may set your rules: Ties</button>}
          {b.mn > 0 && <button class="btn" onClick={() => askRules(mn)}>Read it again</button>}
        </div>
        {b.mn > 0 && !b.may && <div class="say">You may look, not change: their Deed hasn't given you the say.</div>}
        {!b.mn && b.hard && <div class="say">Hardcore: your keyholders hold your Rule book. Your limits stay as they were.</div>}
      </div>
      {GROUPS.map((g) => {
        const defs = allDefs().filter((d) => d.group === g.id);
        if (!defs.length) return null;
        const n = defs.filter((d) => stateIn(b, d.id).on).length;
        return (
          <div class="card">
            <h2 style="cursor:pointer" onClick={() => setOpen(open === g.id ? "" : g.id)}>{open === g.id ? "▾" : "▸"} {g.icon} {g.name} <span class="muted">{n ? n + " on" : ""}</span></h2>
            {open === g.id && <ul class="list">
              {defs.map((d) => (
                <li style="cursor:pointer" onClick={() => go({ id: "rule", title: d.name, arg: (mn ? mn + ":" : "") + d.id })}>
                  <span class="grow"><b>{d.name}</b><br /><small class="muted">{d.about}</small></span>{chips(b, d)}
                </li>
              ))}
            </ul>}
            {open !== g.id && <p class="muted">{g.about}</p>}
          </div>
        );
      })}
      <CodeCard b={b} />
    </div>
  );
}

// the Rule book as a code (Dec 25, like BCX's export and import): rulescode.ts
function CodeCard(props: { b: Book }) {
  const b = props.b, [code, setCode] = useState(""), [paste, setPaste] = useState(""), [said, setSaid] = useState("");
  const A = b.mn ? codeAnswer(b.mn) : null;
  const copy = (): void => {
    const c = codeOf(b.mn ? b.rules : st().rules);
    setCode(c);
    try { const nav = W.navigator as Navigator | undefined; if (nav && nav.clipboard) void nav.clipboard.writeText(c).then(() => setSaid("Copied."), () => {}); } catch (e) { /* it's in the box to copy */ }
  };
  return (
    <div class="card">
      <h2>{"\u{1F501}"} As a code</h2>
      <p class="muted">The rules that are on, how each is set and when it holds, in a line of text: keep it, or pass it to somebody. Put on from a code, a rule you may not set stays as it is (a limit, a Deed holdin' it, or no say). Punishments aren't in it.</p>
      <div class="row"><button class="btn" onClick={copy}>{b.mn ? "Copy theirs as a code" : "Copy yours as a code"}</button></div>
      {code && <textarea aria-label="The code" rows={3} readOnly value={code} />}
      {(b.mn ? b.may : true) && <div class="pad">
        <textarea aria-label="Paste a code" rows={3} placeholder={"Paste a code (it starts " + CODE_HEAD + ")"} value={paste} onInput={(e) => setPaste((e.currentTarget as HTMLTextAreaElement).value)} />
        <button class="btn" disabled={!paste.trim()} onClick={() => {
          if (b.mn) { setSaid(sendCode(b.mn, paste) ? "Sent: their Deed answers." : "It didn't go."); setTimeout(() => askRules(b.mn), 1500); }
          else setSaid(putWords(putCode(me(), paste)));
        }}>{b.mn ? "Put these on them" : "Put these on"}</button>
      </div>}
      {A && <div class="say">{putWords(A)}</div>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}

function TheirBookAsk(props: { mn: number }) {
  const t = theirRules(props.mn), [asked, setAsked] = useState(false);
  return (
    <div class="card">
      <h2>📏 {nameOf(props.mn)}'s Rule book</h2>
      {t && t.no ? <p>{t.why}</p> : <p class="muted">Their Deed decides who may see it.</p>}
      <button class="btn" disabled={!here(props.mn)} onClick={() => setAsked(askRules(props.mn))}>Ask to see it</button>
      {asked && !t && <div class="say">Asked: their Deed answers if it lets you.</div>}
    </div>
  );
}

// ── one setting's field ──
const lines = (v: unknown): string => (Array.isArray(v) ? v.join("\n") : "");
const pairLines = (v: unknown): string => (Array.isArray(v) ? v.map((p) => (Array.isArray(p) ? p[0] + " = " + p[1] : "")).join("\n") : "");
export function Field(props: { s: SetDef; v: unknown; on: (v: unknown) => void; off: boolean }) {
  const { s, v, on, off } = props, val = (e: Event): string => (e.currentTarget as HTMLInputElement).value;
  let f;
  switch (s.kind) {
    case "toggle": return <label class="tick"><input type="checkbox" checked={v === true} disabled={off} onChange={(e) => on((e.currentTarget as HTMLInputElement).checked)} /> {s.label}</label>;
    case "number": f = <input type="number" min={s.min} max={s.max} step={s.dec ? Math.pow(10, -s.dec) : 1} value={String(v)} disabled={off} size={6} onInput={(e) => on(Number(val(e)))} />; break;
    case "picks": return (
      <div class="field"><span>{s.label}</span><div class="row">{(s.options || []).map((o) => {
        const l = Array.isArray(v) ? (v as string[]) : [];
        return <label class="tick"><input type="checkbox" checked={l.includes(o.id)} disabled={off} onChange={(e) => on((e.currentTarget as HTMLInputElement).checked ? [...l, o.id] : l.filter((x) => x !== o.id))} /> {o.label}</label>;
      })}</div></div>
    );
    case "choice": f = <select value={String(v)} disabled={off} onChange={(e) => on((e.currentTarget as HTMLSelectElement).value)}>{(s.options || []).map((o) => <option value={o.id}>{o.label}</option>)}</select>; break;
    case "rank": f = <select value={String(v)} disabled={off} onChange={(e) => on((e.currentTarget as HTMLSelectElement).value)}>{["owner", "key", "lover", "mistress", "white", "friend", "public"].map((r) => <option value={r}>{(RANK_WORDS as Record<string, string>)[r] || r}</option>)}</select>; break;
    case "text": f = (s.maxLen || 0) > 300 ? <textarea rows={5} value={String(v || "")} maxLength={s.maxLen} disabled={off} onInput={(e) => on(val(e))} />
      : <input value={String(v || "")} maxLength={s.maxLen} disabled={off} onInput={(e) => on(val(e))} />; break;
    case "members": f = <input value={Array.isArray(v) ? v.join(", ") : ""} placeholder="Member numbers, with commas" disabled={off}
      onInput={(e) => on(val(e).split(/[\s,]+/).map(Number).filter(isMember))} />; break;
    case "words": f = <textarea rows={3} value={lines(v)} placeholder="One a line" disabled={off} onInput={(e) => on(val(e).split("\n").map((x) => x.trim()).filter((x) => x))} />; break;
    case "pairs": f = <textarea rows={3} value={pairLines(v)} placeholder={s.hint ? s.hint.replace("→", "=") : "this = that, one a line"} disabled={off}
      onInput={(e) => on(val(e).split("\n").map((x) => x.split(/\s*(?:=|→|->)\s*/)).filter((p) => p.length >= 2 && p[0].trim()).map((p) => [p[0].trim(), p.slice(1).join(" ").trim()]))} />; break;
  }
  return <label class="field"><span>{s.label}</span>{f}</label>;
}

// ── "when it holds" ──
const hhmm = (m: number): string => (m < 0 ? "" : String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"));
const mins = (t: string): number => { const m = /^(\d\d):(\d\d)$/.exec(t); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
const local = (t: number): string => { if (!t) return ""; const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
export function CondEdit(props: { c: Cond; on: (c: Cond) => void; off: boolean; noEnd?: boolean; them?: boolean }) {
  const { c, on, off, them } = props, set = (p: Partial<Cond>): void => on({ ...c, ...p });
  const sv = (e: Event): string => (e.currentTarget as HTMLSelectElement).value;
  const num = (e: Event, d: number): number => { const v = (e.currentTarget as HTMLInputElement).value.trim(); return v === "" ? d : Math.round(Number(v)); };
  const more = c.days.length > 0 || Object.keys(c.state).length > 0 || c.arMin > 0 || c.arMax < 100 || c.pMin > 0 || c.pMax >= 0 || !!c.farm || !!c.map;
  const setState = (k: StateKey, v: string): void => { const st2 = { ...c.state }; if (v === "yes") st2[k] = true; else if (v === "no") st2[k] = false; else delete st2[k]; set({ state: st2 }); };
  return (
    <div class="cond">
      <label class="field"><span>It holds</span><select disabled={off} value={c.any ? "any" : "all"} onChange={(e) => set({ any: sv(e) === "any" })}>
        <option value="all">when all of these are so</option><option value="any">when any one of these is so</option></select></label>
      <label class="field"><span>Rooms</span><select disabled={off} value={c.rooms} onChange={(e) => set({ rooms: sv(e) as Cond["rooms"] })}>
        <option value="any">any room</option><option value="public">public rooms only</option><option value="private">private rooms only</option></select></label>
      <label class="field"><span>Room names</span><span class="row">
        <select disabled={off} value={c.namesIn ? "in" : "out"} onChange={(e) => set({ namesIn: sv(e) === "in" })}><option value="in">only in rooms named</option><option value="out">never in rooms named</option></select>
        <input disabled={off} value={c.names.join(", ")} placeholder="bits of names, with commas" onChange={(e) => set({ names: (e.currentTarget as HTMLInputElement).value.split(",").map((x) => x.trim().toLowerCase()).filter((x) => x) })} /></span></label>
      <label class="field"><span>Somebody there</span><span class="row">
        <select disabled={off} value={c.whoHere ? "here" : "gone"} onChange={(e) => set({ whoHere: sv(e) === "here" })}><option value="here">while in the room:</option><option value="gone">while not in the room:</option></select>
        <select disabled={off} value={c.who} onChange={(e) => set({ who: sv(e) as Cond["who"] })}>
          <option value="">(anybody, no matter)</option>{["owner", "key", "lover", "mistress", "white", "friend"].map((r) => <option value={r}>{(RANK_WORDS as Record<string, string>)[r] || r} or higher</option>)}</select></span></label>
      <label class="field"><span>These people</span><span class="row">
        <select disabled={off} value={c.membersHere ? "here" : "gone"} onChange={(e) => set({ membersHere: sv(e) === "here" })}><option value="here">while one's there</option><option value="gone">while none's there</option></select>
        <input disabled={off} value={c.members.join(", ")} placeholder="member numbers" onChange={(e) => set({ members: (e.currentTarget as HTMLInputElement).value.split(/[\s,]+/).map(Number).filter(isMember) })} /></span></label>
      <label class="field"><span>Time of day</span><span class="row">
        <input type="time" disabled={off} value={hhmm(c.from)} onInput={(e) => { const v = mins((e.currentTarget as HTMLInputElement).value); set({ from: v, to: v < 0 ? -1 : c.to < 0 ? v : c.to }); }} /> to
        <input type="time" disabled={off} value={hhmm(c.to)} onInput={(e) => { const v = mins((e.currentTarget as HTMLInputElement).value); set({ to: v, from: v < 0 ? -1 : c.from < 0 ? v : c.from }); }} />
        <small class="muted">{them ? "their" : "your"} clock; blank: any time</small></span></label>
      <details open={more}>
        <summary>More: days, how many are there, the farm's room, {them ? "their" : "your"} state, {them ? "their" : "your"} arousal</summary>
        <div class="field"><span>Days</span><div class="row">{DAY_NAMES.map((n, i) => <label class="tick"><input type="checkbox" disabled={off} checked={c.days.includes(i)}
          onChange={(e) => set({ days: (e.currentTarget as HTMLInputElement).checked ? [...c.days, i].sort() : c.days.filter((x) => x !== i) })} /> {n}</label>)}
          <small class="muted">none ticked: every day</small></div></div>
        <label class="field"><span>How many others are there</span><span class="row">
          at least <input type="number" min={0} max={50} disabled={off} style="width:5em" value={c.pMin > 0 ? String(c.pMin) : ""} placeholder="0" onInput={(e) => set({ pMin: Math.max(0, num(e, 0)) })} />
          at most <input type="number" min={0} max={50} disabled={off} style="width:5em" value={c.pMax >= 0 ? String(c.pMax) : ""} placeholder="any" onInput={(e) => set({ pMax: num(e, -1) })} />
          <small class="muted">at most 0: only while {them ? "they're" : "you're"} alone (the farm's bot doesn't count)</small></span></label>
        <label class="field"><span>The farm's room</span><select disabled={off} value={c.farm} onChange={(e) => set({ farm: sv(e) as Cond["farm"] })}>
          <option value="">no matter</option><option value="in">only in the farm's room (its bot is there)</option><option value="out">anywhere but the farm's room</option></select></label>
        <label class="field"><span>Map rooms</span><select disabled={off} value={c.map} onChange={(e) => set({ map: sv(e) as Cond["map"] })}>
          <option value="">no matter</option><option value="map">only in map rooms</option><option value="flat">only in rooms without a map</option></select></label>
        <div class="field"><span>While {them ? "they're" : "you're"}...</span><div class="states">{STATES.map((x) => (
          <label class="field"><span>{x.label}</span><select disabled={off} value={c.state[x.id] === true ? "yes" : c.state[x.id] === false ? "no" : ""} onChange={(e) => setState(x.id, sv(e))}>
            <option value="">no matter</option><option value="yes">{them ? "while they are" : "while you are"}</option><option value="no">{them ? "while they're not" : "while you're not"}</option></select></label>))}</div></div>
        <label class="field"><span>{them ? "Their" : "Your"} arousal</span><span class="row">
          from <input type="number" min={0} max={100} disabled={off} style="width:5em" value={c.arMin > 0 ? String(c.arMin) : ""} placeholder="0" onInput={(e) => set({ arMin: Math.max(0, Math.min(100, num(e, 0))) })} />
          to <input type="number" min={0} max={100} disabled={off} style="width:5em" value={c.arMax < 100 ? String(c.arMax) : ""} placeholder="100" onInput={(e) => set({ arMax: Math.max(0, Math.min(100, num(e, 100))) })} />
          <small class="muted">the game's meter, 0 to 100</small></span></label>
      </details>
      {!props.noEnd && <label class="field"><span>Ends</span><span class="row">
        <input type="datetime-local" disabled={off} value={local(c.until)} onInput={(e) => { const t = new Date((e.currentTarget as HTMLInputElement).value).getTime(); set({ until: isFinite(t) && t > 0 ? t : 0 }); }} />
        <small class="muted">blank: no end. When it ends, it comes off.</small></span></label>}
      <p class="muted">Now: <b>{condWords(cleanCond(c), them)}</b></p>
    </div>
  );
}

export function RuleWhenScreen(props: { mn?: number }) {
  const mn = props.mn || 0, b = bookOf(mn), [c, setC] = useState<Cond | null>(null), [msg, setMsg] = useState(""), [bad, setBad] = useState(false);
  if (!b) return <TheirBookAsk mn={mn} />;
  const cur = c || b.book, off = !b.may || (!b.mn && b.hard);
  const save = (): void => {
    if (b.mn) { askBookSet(mn, cur); setMsg("Sent: their Deed answers."); setBad(false); return; }
    const why = setBookCond(me(), cur); setBad(!!why); setMsg(why ? RULE_WHY[why] : "Saved."); if (!why) setC(null);
  };
  return (
    <div class="card">
      <h2>🕰️ When {b.mn ? nameOf(mn) + "'s" : "your"} Rule book holds</h2>
      <p class="muted">Every rule follows this, unless it's given its own. Now: <b>{condWords(b.book, !!b.mn)}</b>.</p>
      <CondEdit c={cur} on={setC} off={off} them={!!b.mn} />
      <div class="row"><button class="btn" disabled={off || !c} onClick={save}>Save</button><button class="btn" disabled={off} onClick={() => setC(freshCond())}>Always</button></div>
      {msg && <div class={"say" + (bad ? " bad" : "")}>{msg}</div>}
    </div>
  );
}

// ── one rule ──
export function RuleScreen(props: { arg: string }) {
  const m = /^(?:(\d+):)?(.+)$/.exec(props.arg) || [], mn = Number(m[1]) || 0, id = m[2] || "", d = defOf(id), b = bookOf(mn);
  const [draft, setDraft] = useState<RulePatch | null>(null), [msg, setMsg] = useState(""), [bad, setBad] = useState(false);
  if (!d) return <div class="card"><p>There's no such rule.</p></div>;
  if (!b) return <TheirBookAsk mn={mn} />;
  const s = stateIn(b, id), lim = limitIn(b, id), p: RulePatch = draft || {};
  const on = p.on ?? s.on, enforce = p.enforce ?? s.enforce, log = p.log ?? s.log, own = p.own ?? s.own, set = { ...s.set, ...(p.set || {}) }, cond = (p.cond as Cond) || s.cond;
  const why = b.mn ? (!b.may ? "nosay" : lim === "limited" && !b.limited ? "limited" : lim === "never" ? "never" : null) : canRule(me(), id, !s.on);
  const off = !!why && why !== "never" ? true : lim === "never";
  const put = (x: RulePatch): void => setDraft({ ...p, ...x });
  const save = (): void => {
    if (!draft) return;
    if (b.mn) { askRuleSet(mn, id, draft); setMsg("Sent: their Deed answers."); setBad(false); setDraft(null); return; }
    const w = setRule(me(), id, draft); setBad(!!w && w !== "same"); setMsg(w ? RULE_WHY[w] : "Saved."); if (!w || w === "same") setDraft(null); draw();
  };
  return (
    <div>
      <div class="card">
        <h2>{d.name} {chips(b, d)}</h2>
        <p>{d.about}</p>
        {(b.mn ? b.status[id] : ruleStatus(id)) && <p><b>{b.mn ? b.status[id] : ruleStatus(id)}</b></p>}
        <p class="muted">{d.from === "both" ? "BCX and BC+ both have it; this is the two together." : d.from ? "From " + d.from + "." : ""}
          {s.by ? " Last changed by " + (s.by === (b.mn || me()) ? (b.mn ? "them" : "you") : who(s.by)) + ", " + when(s.at) + "." : ""}</p>
        {why && <div class="say bad">{RULE_WHY[why]}</div>}
        <div class="row">
          <label class="tick"><input type="checkbox" checked={on} disabled={off} onChange={(e) => put({ on: (e.currentTarget as HTMLInputElement).checked })} /> <b>On</b></label>
          {d.canEnforce && <label class="tick"><input type="checkbox" checked={enforce} disabled={off} onChange={(e) => put({ enforce: (e.currentTarget as HTMLInputElement).checked })} /> Enforced (it stops you)</label>}
          {d.canLog && <label class="tick"><input type="checkbox" checked={log} disabled={off} onChange={(e) => put({ log: (e.currentTarget as HTMLInputElement).checked })} /> Logged (breaks go in the Ledger)</label>}
        </div>
        {d.settings.map((x) => <Field s={x} v={set[x.id]} off={off} on={(v) => put({ set: { ...(p.set || {}), [x.id]: v } })} />)}
      </div>
      <div class="card">
        <h2>🕰️ When it holds</h2>
        <label class="tick"><input type="checkbox" checked={!own} disabled={off} onChange={(e) => put({ own: !(e.currentTarget as HTMLInputElement).checked, cond: cond })} /> Follow the Rule book ({condWords(b.book, !!b.mn)})</label>
        {own && <CondEdit c={cond} off={off} them={!!b.mn} on={(c) => put({ cond: c })} />}
      </div>
      <div class="row">
        <button class="btn" disabled={!draft || off} onClick={save}>Save</button>
        <button class="btn" disabled={!draft} onClick={() => { setDraft(null); setMsg(""); }}>Undo</button>
      </div>
      {msg && <div class={"say" + (bad ? " bad" : "")}>{msg}</div>}
      <BrokenCard mn={b.mn} id={id} cfg={s.pun} save={(pun) => {
        if (b.mn) { askRuleSet(mn, id, { pun }); setMsg("Sent: their Deed answers."); setBad(false); return; }
        const w = setRule(me(), id, { pun }); setBad(!!w && w !== "same"); setMsg(w ? RULE_WHY[w] : "Saved."); draw();
      }} />
      {!b.mn && <LimitCard id={id} />}
      {b.mn > 0 && lim !== "open" && <div class="card"><p class="muted">Their limit on this one: <b>{lim}</b>.</p></div>}
    </div>
  );
}
function LimitCard(props: { id: string }) {
  const lim = limitOf(props.id), [msg, setMsg] = useState("");
  return (
    <div class="card">
      <h2>🚧 Your limit</h2>
      <p class="muted">Yours alone. <b>Open</b>: whoever may set your rules. <b>Limited</b>: only those with the say-so for limited rules. <b>Never</b>: nobody puts it on you.
        {hardOn() ? " Frozen while you're in hardcore." : ""}</p>
      <select aria-label="Your limit" value={lim} disabled={hardOn()} onChange={(e) => { const w = setLimit(props.id, (e.currentTarget as HTMLSelectElement).value as Limit); setMsg(w ? RULE_WHY[w] : "Saved."); draw(); }}>
        <option value="open">open</option><option value="limited">limited</option><option value="never">never</option>
      </select>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}
