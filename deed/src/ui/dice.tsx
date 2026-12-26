/* WHAT'S IN THIS FILE (ui/dice.tsx)
   DICE (dice.ts): any dice rolled out loud; super dice against somebody, its stakes (what the other pays for each
   round they lose, round by round), sayin' yes or no, rollin' or backin' out, and the game as it goes.
*/
import { useState } from "preact/hooks";
import { nameOf, who, here } from "../game";
import { allDefs } from "../rules/engine";
import { theirPun, askPun } from "../rules/punish";
import { dealsWrote } from "../deeds";
import { runsDeed } from "../peers";
import { allGames, gameWith, challenge, accept, go, backOut, rollDice, ladder, stakeWords, MAX_ROUNDS, type Stake, type StakeK, type Game } from "../dice";

const MINS = [5, 10, 15, 30, 60, 120, 240];
const sel = (e: Event): string => (e.currentTarget as HTMLSelectElement).value;
interface Opts { puns: { id: string; name: string }[]; drafts: { id: string; title: string }[]; }
function optsFor(mn: number): Opts {
  const P = theirPun(mn) as { defs?: { id: string; name: string }[] } | null;
  return { puns: P && Array.isArray(P.defs) ? P.defs.map((d) => ({ id: d.id, name: d.name })) : [], drafts: dealsWrote().filter((d) => d.st === "draft" && d.clauses.length).map((d) => ({ id: d.id, title: d.title })) };
}
function StakeEdit(props: { s: Stake; set: (s: Stake) => void; o: Opts }) {
  const s = props.s, o = props.o, put = (p: Partial<Stake>): void => props.set({ ...s, ...p });
  const kind = (k: StakeK): void => props.set(k === "lines" ? { k, text: "I lost at dice", n: 5 } : k === "rule" ? { k, rule: "speech.talk", mins: 30 }
    : k === "pun" && o.puns[0] ? { k, pid: o.puns[0].id, label: o.puns[0].name } : k === "deed" && o.drafts[0] ? { k, did: o.drafts[0].id, label: o.drafts[0].title } : { k: "slots", n: 1, mins: 15 });
  return (
    <span class="row">
      <select aria-label="What's at stake" value={s.k} onChange={(e) => kind(sel(e) as StakeK)}>
        <option value="slots">Restraints</option><option value="lines">Lines to write</option><option value="rule">A rule for a while</option>
        {o.puns.length > 0 && <option value="pun">One of their punishments</option>}
        {o.drafts.length > 0 && <option value="deed">A Deed of yours</option>}
      </select>
      {s.k === "slots" && <span><select aria-label="How many" value={String(s.n)} onChange={(e) => put({ n: Number(sel(e)) })}>{[1, 2, 3, 4, 5].map((n) => <option value={String(n)}>{n}</option>)}</select>
        {" for "}<select aria-label="How long" value={String(s.mins)} onChange={(e) => put({ mins: Number(sel(e)) })}>{MINS.map((m) => <option value={String(m)}>{m} min</option>)}</select></span>}
      {s.k === "lines" && <span><input aria-label="The line" maxLength={120} value={s.text} onInput={(e) => put({ text: (e.currentTarget as HTMLInputElement).value })} />
        {" \u00d7"}<select aria-label="How many lines" value={String(s.n)} onChange={(e) => put({ n: Number(sel(e)) })}>{[1, 3, 5, 10, 20, 30].map((n) => <option value={String(n)}>{n}</option>)}</select></span>}
      {s.k === "rule" && <span><select aria-label="Which rule" value={s.rule} onChange={(e) => put({ rule: sel(e) })}>{allDefs().map((d) => <option value={d.id}>{d.name}</option>)}</select>
        {" for "}<select aria-label="How long" value={String(s.mins)} onChange={(e) => put({ mins: Number(sel(e)) })}>{MINS.map((m) => <option value={String(m)}>{m} min</option>)}</select></span>}
      {s.k === "pun" && <select aria-label="Which punishment" value={s.pid} onChange={(e) => { const p = o.puns.find((x) => x.id === sel(e)); if (p) put({ pid: p.id, label: p.name }); }}>{o.puns.map((p) => <option value={p.id}>{p.name}</option>)}</select>}
      {s.k === "deed" && <select aria-label="Which Deed" value={s.did} onChange={(e) => { const d = o.drafts.find((x) => x.id === sel(e)); if (d) put({ did: d.id, label: d.title }); }}>{o.drafts.map((d) => <option value={d.id}>{d.title}</option>)}</select>}
    </span>
  );
}
// what they pay, round by round
function Ladder(props: { list: Stake[]; set: (l: Stake[]) => void; o: Opts }) {
  return (
    <div>
      <ul class="list">{props.list.map((s, i) => <li><span class="grow"><b>{props.list.length > 1 ? "Round " + (i + 1) : "If they lose"}</b></span>
        <StakeEdit s={s} o={props.o} set={(x) => props.set(props.list.map((y, j) => (j === i ? x : y)))} /></li>)}</ul>
      {props.list.length > 1 && <div class="row">
        <button class="btn" onClick={() => props.set(props.list.map(() => ({ ...props.list[0] })))}>The same every round</button>
        <button class="btn" onClick={() => props.set(ladder(props.list.length, [], true))}>Climbin' restraints (one more each round)</button>
      </div>}
    </div>
  );
}
const payWords = (l: Stake[]): string => l.map((s, i) => (l.length > 1 ? "round " + (i + 1) + ": " : "") + stakeWords(s)).join("; ");

export function GameView(props: { g: Game }) {
  const g = props.g, [take, setTake] = useState<Stake[]>(() => ladder(g.rounds, [], false)), [said, setSaid] = useState("");
  const o = optsFor(g.them), mine = g.rolls.filter((r) => r.by === g.side).length;
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Super dice with {who(g.them)}</h2>
      <p class="muted">{g.rounds} round{g.rounds === 1 ? "" : "s"}, each startin' at 1d100; a 1 loses the round.</p>
      {g.pay.length > 0 && <p>If you lose: <b>{payWords(g.pay)}</b></p>}
      {g.take.length > 0 && <p>If they lose: <b>{payWords(g.take)}</b></p>}
      {g.st === "asked" && <p class="muted">Asked: waitin' on them to say yes, and set what you'd pay.</p>}
      {g.st === "offered" && <div>
        <p>Set what <b>they</b> pay for each round they lose (nothin' changed: a restraint a round). Sayin' yes is your say-so for what you'd pay above: your limits still hold, and your safeword stops it all.</p>
        <Ladder list={take} set={setTake} o={o} />
        {o.puns.length === 0 && here(g.them) && <button class="btn" onClick={() => askPun(g.them)}>Look at their punishments too</button>}
        <div class="row"><button class="btn" onClick={() => setSaid(accept(g.g, take, false) || "Said yes: they see what they'd pay, and roll (or back out).")}>Say yes</button>
          <button class="btn" onClick={() => { backOut(g.g, "no thank you"); setSaid("Said no."); }}>Say no</button></div>
      </div>}
      {g.st === "ready" && g.side === "a" && <div>
        <p>They said yes. That's what you'd pay. Roll, and there's no backin' out.</p>
        <div class="row"><button class="btn" onClick={() => setSaid(go(g.g) || "The dice are cast.")}>Roll the dice</button>
          <button class="btn" onClick={() => { backOut(g.g, "changed their mind"); setSaid("Backed out."); }}>Back out</button></div>
      </div>}
      {g.st === "ready" && g.side === "b" && <p class="muted">Waitin' on them to roll, or back out.</p>}
      {(g.st === "go" || g.st === "playing" || g.st === "done") && <div>
        <p>Round {Math.min(g.r, g.rounds)} of {g.rounds}. You've won {g.won}, lost {g.lost}.{g.st === "done" ? " Over." : ""}</p>
        <ul class="list">{g.rolls.slice(-12).map((r) => <li><span class="grow">Round {r.r}: {r.by === g.side ? "you" : nameOf(g.them)} rolled 1d{r.sides}</span><b>{r.v}</b></li>)}</ul>
        {g.st !== "done" && <p class="muted">{mine ? "" : "The dice roll themselves, a couple of seconds apart. "}Your safeword stops it.</p>}
      </div>}
      {g.st === "off" && <p class="muted">Off: {g.why}.</p>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}

// on somebody's page: challenge them
export function TheirDiceCard(props: { mn: number; ver: string }) {
  const mn = props.mn, g = gameWith(mn), [rounds, setRounds] = useState(1), [take, setTake] = useState<Stake[]>(() => ladder(1, [], false)), [said, setSaid] = useState("");
  if (g) return <GameView g={g} />;
  const can = here(mn) && !!props.ver && runsDeed(mn), o = optsFor(mn);
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Super dice</h2>
      <p class="muted">Roll against them: 1d100, then each rolls as many sides as the last came up, till a 1 loses. So many rounds, and you set what they pay for each one they lose; they set yours. Both see it all before the first roll.</p>
      {!can && <p class="muted">In the same room, and they need the Deed.</p>}
      {can && <div>
        <div class="row"><label>Rounds <select aria-label="Rounds" value={String(rounds)} onChange={(e) => { const n = Number(sel(e)); setRounds(n); setTake(ladder(n, take, false)); }}>
          {Array.from({ length: MAX_ROUNDS }, (_, i) => <option value={String(i + 1)}>{i + 1}</option>)}</select></label>
          {o.puns.length === 0 && <button class="btn" onClick={() => askPun(mn)}>Look at their punishments too</button>}</div>
        <Ladder list={take} set={setTake} o={o} />
        <button class="btn" onClick={() => setSaid(challenge(mn, rounds, take, false) || "Asked: they see what they'd pay, and set yours.")}>Challenge them</button>
      </div>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}

export function DiceScreen() {
  const [spec, setSpec] = useState("1d20"), [said, setSaid] = useState("");
  const list = allGames().filter((g) => g.st !== "off" || Date.now() - g.at < 600000).slice(0, 6);
  return (
    <div>
      <div class="card">
        <h2>{"\u{1F3B2}"} Roll</h2>
        <p class="muted">Rolled out loud to the room. 1d20, 2d6+3, d100: up to 20 dice of up to 1000 sides. Or /deed roll 2d6.</p>
        <div class="row"><input aria-label="Dice" value={spec} onInput={(e) => setSpec((e.currentTarget as HTMLInputElement).value)} style="width:8em" />
          <button class="btn" onClick={() => { const r = rollDice(spec); setSaid(r ? "You rolled " + r.total + "." : "Dice like 1d20 or 2d6+3."); }}>Roll</button></div>
        {said && <div class="say">{said}</div>}
      </div>
      {list.length ? list.map((g) => <GameView g={g} />) : <div class="card"><p class="muted">No super dice yet. Challenge somebody from their page (their profile's Deed button).</p></div>}
    </div>
  );
}
