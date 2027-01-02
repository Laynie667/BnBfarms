/* WHAT'S IN THIS FILE (ui/deeds.tsx)
   DEEDS (Stage 4a): the ones bindin' you, the ones offered to you, and the ones you wrote; a Deed read in full (sign it
   or turn it down, ask to be let out, end it where it lets you, mark a clause in your own words broken); and the
   writer's desk (clauses, each with its punishment, the length, who may end it early, hardcore, and who it's for).
   Somebody else's (mn): the Deeds bindin' them that they let you see (deeds.ts decides).
*/
import { useState } from "preact/hooks";
import { W, me, who, here } from "../game";
import { now } from "../clock";
import { allDefs, defOf } from "../rules/engine";
import { GROUPS, type SetDef } from "../rules/types";
import { KIND_NAMES, type PunMake } from "../rules/punish";
import { runsDeed } from "../peers";
import { BOT } from "../config";
import { dealsMine, dealsWrote, dealOf, live, newDraft, putDraft, dropDraft, offer, withdraw, sign, decline, endIt, askLetOut, markBroken, takeFreedom, freedomDue, signCheck, plea,
  mayEnd, askDeeds, theirDeeds, waitsBehind, adds, always, hasWhen, WHEN_FROM, clauseWords, brings, setWords, makeWords, lengthWords, mins, pmapName, END_WORDS, HOW_WORDS, SIGN_WHY, MAX_CLAUSES, MAX_PUNS, MAX_MINS, type Deal, type Clause, type EndBy } from "../deeds";
import { Field, CondEdit } from "./rules";
import { condWords } from "../rules/cond";
import { freshCond } from "../rules/types";
import { MakeCard } from "./punish";
import { PlanForm } from "./shifts";
import { planSetWords } from "../shifts";
import { go, back, draw } from "./nav";

const val = (e: Event): string => (e.currentTarget as HTMLInputElement).value;
const ticked = (e: Event): boolean => (e.currentTarget as HTMLInputElement).checked;
const STATE: Record<string, string> = { draft: "draft", offered: "offered", signed: "signed", ended: "over", declined: "turned down" };
const leftOf = (c: Deal): string => (c.st !== "signed" ? STATE[c.st] : !c.until ? "till it's released" : mins((c.until - now()) / 60000) + " left");
const punName = (p: PunMake): string => (typeof p.name === "string" && p.name ? p.name : KIND_NAMES[p.kind as "item"] || String(p.kind));

// first come, first served (Dec 25): a clause whose rule another Deed of yours holds waits its turn
function waitNote(c: Deal, k: Clause): string {
  const h = waitsBehind(c, k);
  if (!h) return "";
  const r = k.k === "rule" ? k.rule : "";
  return (c.st === "offered" ? "Signed, this one waits its turn" : "Waitin' its turn") + ": \u201c" + h.title + "\u201d (" + who(h.writer) + "'s) holds this rule first, and this takes over when that lets go."
    + (adds(r) ? " Meanwhile its list adds to that one's." : "");
}
function Row(props: { c: Deal; mineSide: boolean }) {
  const c = props.c;
  return (
    <li style="cursor:pointer" onClick={() => go({ id: "deed", title: c.title, arg: c.id })}>
      <span class="grow"><b>{c.title}</b><br /><small class="muted">{props.mineSide ? "from " + who(c.writer) : c.signer ? "for " + who(c.signer) : "not offered yet"} · {c.clauses.length} clause{c.clauses.length === 1 ? "" : "s"} · {lengthWords(c)}</small></span>
      <span class={"chip" + (live(c) ? " acc" : "")}>{leftOf(c)}</span>
    </li>
  );
}

export function DeedsScreen(props: { mn: number }) {
  if (props.mn) return <TheirDeeds mn={props.mn} />;
  const M = dealsMine(), Wr = dealsWrote(), [old, setOld] = useState(false), [oldW, setOldW] = useState(false);
  // (Dec 25, Laynie: "a way to see which contracts i hold on people") the ones holdin' somebody, first and on their own
  const hold = Wr.filter((c) => live(c)), desk = Wr.filter((c) => c.st === "draft" || c.st === "offered"), pastW = Wr.filter((c) => !live(c) && c.st !== "draft" && c.st !== "offered");
  const binding = M.filter((c) => c.st === "signed"), offers = M.filter((c) => c.st === "offered"), past = M.filter((c) => c.st === "ended" || c.st === "declined");
  return (
    <div>
      {offers.length > 0 && <div class="card"><h2>✉️ Offered to you</h2><ul class="list">{offers.map((c) => <Row c={c} mineSide />)}</ul>
        <p class="muted">Read one in full before you sign. Signin' is yours alone.</p></div>}
      <div class="card">
        <h2>📜 Bindin' you</h2>
        {binding.length ? <ul class="list">{binding.map((c) => <Row c={c} mineSide />)}</ul> : <p class="muted">No Deed holds you just now.</p>}
        {past.length > 0 && <p><button class="btn" onClick={() => setOld(!old)}>{old ? "Hide" : "Show"} the ones that are over ({past.length})</button></p>}
        {old && <ul class="list">{past.map((c) => <Row c={c} mineSide />)}</ul>}
      </div>
      <div class="card">
        <h2>🔗 You hold <span class="muted">{hold.length}</span></h2>
        {hold.length ? <ul class="list">{hold.map((c) => <Row c={c} mineSide={false} />)}</ul> : <p class="muted">Your Deeds hold nobody just now.</p>}
        <p class="muted">Open one to read it or end it. Somebody's own page (their profile's Deed button) shows the ones on them, and, for the farm's staff, the farm's.</p>
      </div>
      <div class="card">
        <h2>✍️ You wrote</h2>
        {desk.length ? <ul class="list">{desk.map((c) => <Row c={c} mineSide={false} />)}</ul> : <p class="muted">No drafts or offers waitin'.</p>}
        {pastW.length > 0 && <p><button class="btn" onClick={() => setOldW(!oldW)}>{oldW ? "Hide" : "Show"} the ones that are over ({pastW.length})</button></p>}
        {oldW && <ul class="list">{pastW.map((c) => <Row c={c} mineSide={false} />)}</ul>}
        <button class="btn" onClick={() => { const c = newDraft(); go({ id: "deed", title: c.title, arg: c.id }); }}>Write a new Deed</button>
      </div>
      <div class="card">
        <h2>How a Deed holds</h2>
        <p class="muted">A Deed is a list of clauses: one of the Rule book's rules, or the writer's own words. Each carries its own punishment. It runs on the game server's clock, so many minutes (up to 30 days) or till it's released.
          While it holds, its rules and punishments are locked. Both sides keep a copy: a wiped Deed gets it back next time you share a room with the writer, with the time already served.</p>
        <p class="muted">You can always ask to be let out. Your safeword ends a Deed, unless it holds you in hardcore (then your safeword asks your keyholders). Your limits hold: a rule you've marked never can't be in a Deed you sign.
          The game's own safeword always frees your body.</p>
        <p class="muted">With a real need, you can ask the farm to free you, from anybody's Deed or from hardcore. You tell it why, and only its proprietors read that. If they agree, you're freed the next time you're on the farm. The writer's told it ended, never why.</p>
        <p class="muted">The farm's own contracts come as Deeds too. Only the farm ends one early (unless it says either side may), and if 30 days pass without a proprietor in your room, you're offered your freedom.</p>
      </div>
    </div>
  );
}

// ask the farm to free you: from this Deed, or (id "hard") from hardcore. The why goes only to the proprietors.
export function Plea(props: { id: string }) {
  const [open, setOpen] = useState(false), [why, setWhy] = useState(""), [msg, setMsg] = useState("");
  if (!open) return <button class="btn" onClick={() => setOpen(true)}>Ask the farm to free you…</button>;
  return (
    <div class="plea">
      <label class="field"><span>Why you need out (only the farm's proprietors read this)</span>
        <textarea rows={3} maxLength={600} value={why} onInput={(e) => setWhy((e.target as HTMLTextAreaElement).value)} /></label>
      <button class="btn" disabled={why.trim().length < 3} onClick={() => { const w = plea(props.id, why); setMsg(w || "Sent. The proprietors will decide, and you'll hear."); if (!w) { setWhy(""); setOpen(false); } }}>Send my plea</button>
      <button class="btn" onClick={() => setOpen(false)}>Not now</button>
      {msg && <div class="say">{msg}</div>}
    </div>
  );
}
function TheirDeeds(props: { mn: number }) {
  const mn = props.mn, T = theirDeeds(mn), [asked, setAsked] = useState(false);
  return (
    <div class="card">
      <h2>📜 The Deeds bindin' {who(mn)}</h2>
      {!T && <p class="muted">Their Deed decides who may see them: whoever may look at their Deed, and each writer their own.</p>}
      {T && T.no && <p class="muted">{T.why}</p>}
      {T && !T.no && (T.list.length ? <ul class="list">{T.list.map((c) => (
        <li><span class="grow"><b>{c.title}</b><br /><small class="muted">from {who(c.writer)} · {c.clauses.map((k) => clauseWords(c, k)).join(", ")} · ends: {END_WORDS[c.end]}</small></span>
          <span class={"chip" + (live(c) ? " acc" : "")}>{leftOf(c)}</span></li>
      ))}</ul> : <p class="muted">Nothin' they've let you see.</p>)}
      <button class="btn" disabled={!here(mn) || !runsDeed(mn)} onClick={() => setAsked(askDeeds(mn))}>{T ? "Look again" : "Ask to see them"}</button>
      {asked && !T && <div class="say">Asked: their Deed answers if it lets you.</div>}
    </div>
  );
}

export function DeedScreen(props: { id: string }) {
  const c = dealOf(props.id);
  if (!c) return <div class="card"><p>That Deed isn't here any more.</p></div>;
  if (c.writer === me() && c.st === "draft") return <Desk c={c} />;
  return <Read c={c} />;
}

// ── read in full ──
function Read(props: { c: Deal }) {
  const c = props.c, mineSide = c.signer === me() && c.writer !== me(), [msg, setMsg] = useState(""), [sure, setSure] = useState(false);
  const bad = mineSide && c.st === "offered" ? signCheck(c) : null;
  const say = (s: string): void => { setMsg(s); draw(); };
  return (
    <div>
      <div class={"card" + (c.signedAt ? " sealed" : "")}>
        {c.signedAt > 0 && <div class="stamp" title={"Signed " + new Date(c.signedAt).toLocaleString()}>{c.writer === BOT ? "B&B FARM" : "SIGNED"}<small>{c.writer === BOT ? "signed · stamped" : "and sealed"}<br />{new Date(c.signedAt).toLocaleDateString()}</small></div>}
        <h2>📜 {c.title} <span class={"chip" + (live(c) ? " acc" : "")}>{leftOf(c)}</span></h2>
        <p>{mineSide ? "Written by " + who(c.writer) : "Written by you" + (c.signer ? ", for " + who(c.signer) : "")}.
          {" "}It holds {lengthWords(c)}{c.st === "signed" && c.until ? " (" + mins((c.until - now()) / 60000) + " left)" : ""}. Who may end it early: {END_WORDS[c.end]} (the writer can always let {mineSide ? "you" : "them"} go).
          {c.hard ? " It needs hardcore: signin' it puts " + (mineSide ? "you" : "them") + " in hardcore for its length, with the writer holdin' a key." : ""}</p>
        {!always(c.cond) && <p>{"⏰ "}Its rules hold only <b>{condWords(c.cond, !mineSide)}</b>.{" "}<small class="muted">(The rest of the time they're there, but sleepin'. Clauses in words and shifts hold all the time.)</small></p>}
        {c.note && <p class="say">{c.note}</p>}
        {c.st === "ended" && <p class="muted">Over: {HOW_WORDS[c.how] || c.how}.</p>}
      </div>
      <div class="card">
        <h2>The clauses</h2>
        <ul class="list">{c.clauses.map((k, n) => (
          <li><span class="grow"><b>{n + 1}. {clauseWords(c, k)}</b>{k.k === "rule" && <small class="muted"> (a rule: it notices a break itself)</small>}
            {k.k === "shift" && <small class="muted"> (a shift: on their Shifts page while it binds; leavin' it early breaks it)</small>}
            {k.k === "rule" && setWords(k.rule, k.set) && <span><br /><small>{setWords(k.rule, k.set)}</small></span>}
            {k.k === "rule" && !always(k.cond) && <span><br /><small>{"⏰ "}This one holds only {condWords(k.cond!, !mineSide)}</small></span>}
            {mineSide && c.st !== "ended" && waitNote(c, k) && <span><br /><small class="muted">{"\u23f3 "}{waitNote(c, k)}</small></span>}
            <br /><small class="muted">Breakin' it brings: {brings(c, k)}</small></span>
            {!mineSide && c.st === "signed" && k.k === "text" && <button class="btn" onClick={() => say(markBroken(c.id, n) || "Marked: their Deed counts it.")}>Mark it broken</button>}
          </li>
        ))}</ul>
        {c.puns.length > 0 && <div><h2>Its punishments</h2><ul class="list">{c.puns.map((p, i) => <li><span class="grow"><b>{punName(p)}</b>: {mineSide && c.st === "signed" ? pmapName(c, i).replace(/^.*? \(/, "").replace(/\)$/, "") : makeWords(p)}</span></li>)}</ul></div>}
      </div>
      <div class="card">
        {mineSide && c.st === "offered" && <div>
          {bad && <div class="say">{SIGN_WHY[bad.why]}{bad.what ? " (" + bad.what + ")" : ""}</div>}
          <p class="muted">Signin' is yours alone, and it binds: while it holds, its rules and punishments are locked, and a wiped Deed gets it back. You can always ask to be let out. Your safeword ends it{c.hard ? ", except in hardcore, where it asks your keyholders" : ""}.</p>
          {!sure ? <button class="btn" disabled={!!bad} onClick={() => setSure(true)}>Sign it…</button>
            : <button class="btn" onClick={() => { const w = sign(c.id); say(w || "Signed."); }}>Yes, sign “{c.title}”</button>}
          <button class="btn" onClick={() => { decline(c.id); back(); }}>Turn it down</button>
        </div>}
        {mineSide && c.st === "signed" && <div>
          <button class="btn" onClick={() => { const n = askLetOut(c.id); say(n > 0 ? "Asked: " + n + " told." : n < 0 ? "You asked a moment ago: give them a few minutes." : "Nobody to ask just now."); }}>Ask to be let out</button>
          {mayEnd(c, me()) && <button class="btn" onClick={() => say(endIt(c.id) || "Ended.")}>End it (either of you may)</button>}
          {freedomDue(c) && <button class="btn" onClick={() => { takeFreedom(c.id); say("You're free of it."); }}>Take my freedom (no word from {c.writer === BOT ? "a proprietor" : "the writer"} in 30 days)</button>}
          <Plea id={c.id} />
        </div>}
        {!mineSide && c.st === "offered" && <button class="btn" onClick={() => { withdraw(c.id); say("Taken back: it's a draft again."); }}>Take the offer back</button>}
        {!mineSide && c.st === "signed" && <button class="btn" disabled={!here(c.signer)} title={here(c.signer) ? "" : "They need to be in the room"} onClick={() => say(endIt(c.id) || "Sent: their Deed lets them go.")}>Let them go</button>}
        {(c.st === "ended" || c.st === "declined") && !mineSide && <button class="btn" onClick={() => { dropDraft(c.id); back(); }}>Take it off your list</button>}
        {msg && <div class="say">{msg}</div>}
      </div>
    </div>
  );
}

// ── the writer's desk ──
const UNIT_MINS = { min: 1, h: 60, d: 1440 };
const RULE_DEFS = (): { id: string; name: string; group: string }[] => allDefs().map((d) => ({ id: d.id, name: d.name, group: d.group }));
function Desk(props: { c: Deal }) {
  const c = props.c, [pick, setPick] = useState(""), [words, setWords] = useState(""), [to, setTo] = useState(0), [msg, setMsg] = useState("");
  const [unit, setUnit] = useState<keyof typeof UNIT_MINS>(c.mins % 1440 === 0 ? "d" : c.mins % 60 === 0 ? "h" : "min");
  const put = (patch: Record<string, unknown>): void => { const w = putDraft(c.id, patch); setMsg(w); draw(); };
  const putClause = (n: number, patch: Partial<Clause>): void => put({ clauses: c.clauses.map((k, i) => (i === n ? { ...k, ...patch } : k)) });
  const room = ((W.ChatRoomCharacter || []) as { MemberNumber?: number }[]).map((x) => Number(x.MemberNumber)).filter((m) => m && m !== me() && runsDeed(m));
  const used = c.clauses.filter((k) => k.k === "rule").map((k) => k.rule);
  return (
    <div>
      <div class="card">
        <h2>✍️ {c.title}</h2>
        <label class="field"><span>Its name</span><input value={c.title} maxLength={60} onInput={(e) => put({ title: val(e) })} /></label>
        <label class="field"><span>A word from you (they read it first)</span><textarea rows={3} maxLength={300} value={c.note} onInput={(e) => put({ note: val(e) })} /></label>
        <label class="tick"><input type="checkbox" checked={c.mins === 0} onChange={(e) => put({ mins: ticked(e) ? 0 : 1440 })} /> Till it's released</label>
        {c.mins > 0 && <div class="row">
          <label class="field"><span>For how long (up to 30 days)</span><input type="number" min={1} step="any" value={String(Math.round((c.mins / UNIT_MINS[unit]) * 100) / 100)} onInput={(e) => put({ mins: Math.min(MAX_MINS, Math.max(5, Math.round((Number(val(e)) || 0) * UNIT_MINS[unit]))) })} /></label>
          <label class="field"><span>In</span><select value={unit} onChange={(e) => setUnit(val(e) as keyof typeof UNIT_MINS)}><option value="min">minutes</option><option value="h">hours</option><option value="d">days</option></select></label>
        </div>}
        <label class="field"><span>Who may end it early (you always can let them go)</span>
          <select value={c.end} onChange={(e) => put({ end: val(e) as EndBy })}>{(Object.keys(END_WORDS) as EndBy[]).map((k) => <option value={k}>{END_WORDS[k]}</option>)}</select></label>
        <label class="tick"><input type="checkbox" checked={c.hard} onChange={(e) => put({ hard: ticked(e) })} /> It needs hardcore: signin' puts them in it for its length, with you holdin' a key (then their safeword asks their keyholders, instead of endin' it)</label>
      </div>
      <div class="card">
        <h2>{"⏰ "}When its rules hold</h2>
        <p class="muted">Always, unless you say. Pick rooms, people, times and days, or their state (bound, gagged, kneelin', in a trance, denied...), and its rules only bite then: the rest of the time they sleep. A rule clause can have its own instead (on the clause). It needs their Deed at {WHEN_FROM} or newer.</p>
        <CondEdit c={c.cond} off={false} noEnd them on={(x) => put({ cond: x })} />
      </div>
      <div class="card">
        <h2>The clauses <span class="muted">{c.clauses.length} of {MAX_CLAUSES}</span></h2>
        {c.clauses.map((k, n) => <ClauseEdit c={c} k={k} n={n} put={(p) => putClause(n, p)} drop={() => put({ clauses: c.clauses.filter((_, i) => i !== n) })} />)}
        {c.clauses.length < MAX_CLAUSES && <div>
          <label class="field"><span>Add a rule</span>
            <select value={pick} onChange={(e) => setPick(val(e))}>
              <option value="">(pick one)</option>
              {GROUPS.map((g) => { const ds = RULE_DEFS().filter((d) => d.group === g.id && !used.includes(d.id)); return ds.length ? <optgroup label={g.name}>{ds.map((d) => <option value={d.id}>{d.name}</option>)}</optgroup> : null; })}
            </select></label>
          <button class="btn" disabled={!pick} onClick={() => { put({ clauses: [...c.clauses, { k: "rule", rule: pick, set: {}, text: "", pi: [], n: 1, win: 60, again: "stack" }] }); setPick(""); }}>Add the rule</button>
          <label class="field"><span>Or a clause in your own words</span><input value={words} maxLength={300} placeholder="e.g. Greet me on your knees" onInput={(e) => setWords(val(e))} /></label>
          <button class="btn" disabled={!words.trim()} onClick={() => { put({ clauses: [...c.clauses, { k: "text", rule: "", set: {}, text: words.trim(), pi: [], n: 1, win: 60, again: "stack" }] }); setWords(""); }}>Add it</button>
          <p class="muted">A rule notices a break by itself. A clause in your own words is broken when you, one of their keyholders, or (a farm Deed) the farm marks it broken.
            A shift's theirs for as long as the Deed binds (it shows on their Shifts page), and leavin' it early breaks it.</p>
          <PlanForm title="Or a shift they're held to" btn="Add the shift" onSet={(sp) => {
            const w = planSetWords(sp);
            if (!w.ok) return w.words;
            put({ clauses: [...c.clauses, { k: "shift", rule: "", set: {}, text: w.words, sp, pi: [], n: 1, win: 60, again: "stack" }] });
            return "Added: " + w.words + ".";
          }} />
        </div>}
      </div>
      <div class="card">
        <h2>Its punishments <span class="muted">{c.puns.length} of {MAX_PUNS}</span></h2>
        {c.puns.length ? <ul class="list">{c.puns.map((p, i) => <li><span class="grow">{punName(p)} <small class="muted">({makeWords(p)})</small></span>
          <button class="btn" onClick={() => put({ puns: c.puns.filter((_, j) => j !== i), clauses: c.clauses.map((k) => ({ ...k, pi: k.pi.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)) })) })}>Drop</button></li>)}</ul>
          : <p class="muted">None yet: make one below, then tick it on the clauses it's for.</p>}
        <p class="muted">They're made on their Deed when they sign. A dose needs you on their Dispensary's list of who may dose them.</p>
      </div>
      {c.puns.length < MAX_PUNS && <MakeCard mn={-1} title="🔨 Make a punishment for it" onMake={(m) => { put({ puns: [...c.puns, m] }); return "Added to this Deed."; }} />}
      <div class="card">
        <h2>Offer it</h2>
        {room.length ? <label class="field"><span>To</span><select value={String(to)} onChange={(e) => setTo(Number(val(e)))}><option value="0">(somebody in the room with the Deed)</option>{room.map((m) => <option value={String(m)}>{who(m)}</option>)}</select></label>
          : <p class="muted">Nobody in the room runs the Deed just now.</p>}
        {hasWhen(c) && <p class="muted">{"⏰ "}It has a {"“"}when{"”"}, so it goes only to a Deed at {WHEN_FROM} or newer (an older one would hold its rules all the time).</p>}
        <button class="btn" disabled={!to || !c.clauses.length} onClick={() => { const w = offer(c.id, to); setMsg(w || "Offered: they read it, and sign it or turn it down."); draw(); }}>Offer it</button>
        <button class="btn" onClick={() => { dropDraft(c.id); back(); }}>Throw this draft away</button>
        {msg && <div class="say">{msg}</div>}
      </div>
    </div>
  );
}
function ClauseEdit(props: { c: Deal; k: Clause; n: number; put: (p: Partial<Clause>) => void; drop: () => void }) {
  const { c, k, n, put } = props, d = k.k === "rule" ? defOf(k.rule) : undefined;
  return (
    <div class="dose">
      <p><b>{n + 1}. {k.k === "rule" ? (d ? d.name : k.rule) : k.k === "shift" ? "A shift: " + k.text : "In your own words"}</b> <button class="btn" onClick={props.drop}>Take it out</button></p>
      {k.k === "shift" && <small class="muted">Theirs for as long as the Deed binds; leavin' it early breaks this clause. (To change it, take it out and add it again.)</small>}
      {k.k === "rule" && d && <div><small class="muted">{d.about}</small>
        {d.settings.map((s: SetDef) => <Field s={s} v={s.id in k.set ? k.set[s.id] : s.def} off={false} on={(v) => put({ set: { ...k.set, [s.id]: v } })} />)}</div>}
      {k.k === "rule" && <label class="tick"><input type="checkbox" checked={!!k.cond} onChange={(e) => put({ cond: ticked(e) ? { ...(always(c.cond) ? freshCond() : c.cond) } : undefined })} /> This rule has its own {"“"}when{"”"} (instead of the Deed's)</label>}
      {k.k === "rule" && k.cond && <CondEdit c={k.cond} off={false} noEnd them on={(x) => put({ cond: x })} />}
      {k.k === "text" && <label class="field"><span>The clause</span><input value={k.text} maxLength={300} onInput={(e) => put({ text: val(e) })} /></label>}
      <div class="field"><span>Breakin' it brings</span><div class="row">
        {c.puns.length ? c.puns.map((p, i) => <label class="tick"><input type="checkbox" checked={k.pi.includes(i)} onChange={(e) => put({ pi: ticked(e) ? [...k.pi, i] : k.pi.filter((x) => x !== i) })} /> {punName(p)}</label>)
          : <small class="muted">(no punishments made yet: a break's only written in their Ledger)</small>}</div></div>
      {k.pi.length > 0 && <div class="row">
        <label class="field"><span>After this many breaks</span><input type="number" min={1} max={50} value={String(k.n)} onInput={(e) => put({ n: Number(val(e)) || 1 })} /></label>
        <label class="field"><span>In how many minutes</span><input type="number" min={1} max={1440} value={String(k.win)} onInput={(e) => put({ win: Number(val(e)) || 60 })} /></label>
        <label class="field"><span>Broken again while it's on</span><select value={k.again} onChange={(e) => put({ again: val(e) as Clause["again"] })}>
          <option value="stack">it's made longer</option><option value="restart">it starts over</option><option value="ignore">nothin' more</option></select></label>
      </div>}
      {k.pi.length > 1 && <label class="tick"><input type="checkbox" checked={!!k.climb} onChange={(e) => put({ climb: ticked(e) })} /> Climb a step each time: one punishment at a time, in the order ticked, the next one up if it's broken again inside a week (a clean week starts it over)</label>}
    </div>
  );
}
