/* WHAT'S IN THIS FILE (ui/dice.tsx)
   DICE (dice.ts): any dice rolled out loud; super dice against somebody, its stakes (what the other pays for each
   round they lose, round by round), sayin' yes or no, castin' the dice or backin' out, rollin' your own die when you're
   ready (or lettin' it roll itself), and the game as it goes. A punishment's dice against the house too (Dec 26), and
   whether other people's duels show on your screen. The dice kit (dicekit.ts): what you hold, buyin' more (ribbons on
   the farm, money anywhere else), usin' it on your turn; and "ribbons on it" when you challenge somebody.
   (Dec 26) Free play and hard mode, picked when you challenge (both Deeds need 0.31 or newer); the kit's buttons on
   your turn buy what you don't hold and use it.
*/
import { useState } from "preact/hooks";
import { me, nameOf, who, here } from "../game";
import { allDefs } from "../rules/engine";
import { theirPun, askPun, punDefs, type PunMake } from "../rules/punish";
import { dealsWrote } from "../deeds";
import { runsDeed, deedVer, diceFolk } from "../peers";
import { allGames, allHouses, gameWith, challenge, accept, go, backOut, rollDice, ladder, stakeWords, cleanMake, myTurn, rollTurn, setAuto, autoDefault, watchDuels, setWatch, reshow,
  MAX_ROUNDS, HOUSE, kitFor, kitTap, ribWords, verAtLeast, MODES_FROM, type Stake, type StakeK, type Game, type House } from "../dice";
import { KIT_KEYS, KIT_NAMES, KIT_SHORT, KIT_ABOUT, MONEY_PRICE, onFarm, farmKit, askKit, ownKit, buyKit, money, type KitK } from "../dicekit";
import { MakeCard } from "./punish";

const MINS = [5, 10, 15, 30, 60, 120, 240];
const sel = (e: Event): string => (e.currentTarget as HTMLSelectElement).value;
const ticked = (e: Event): boolean => (e.currentTarget as HTMLInputElement).checked;
interface Opts { puns: { id: string; name: string }[]; drafts: { id: string; title: string }[]; }
// (whose punishments a "one of theirs" stake picks from: the one who'd pay; yours, for your own)
export function optsFor(mn: number): Opts {
  const own = !mn || mn === me(), P = own ? null : (theirPun(mn) as { defs?: { id: string; name: string }[] } | null);
  return { puns: own ? punDefs().filter((d) => d.kind !== "dice").map((d) => ({ id: d.id, name: d.name })) : P && Array.isArray(P.defs) ? P.defs.map((d) => ({ id: d.id, name: d.name })) : [],
    drafts: dealsWrote().filter((d) => d.st === "draft" && d.clauses.length).map((d) => ({ id: d.id, title: d.title })) };
}
// one stake. mn: who'd pay it (0: you). house: a punishment's dice (no Deed to sign: there's nobody to offer one)
function StakeEdit(props: { s: Stake; set: (s: Stake) => void; o: Opts; mn: number; house?: boolean }) {
  const s = props.s, o = props.o, put = (p: Partial<Stake>): void => props.set({ ...s, ...p }), [open, setOpen] = useState(false);
  const kind = (k: StakeK): void => {
    if (k === "make") { props.set({ k: "make", m: s.k === "make" ? s.m : undefined, label: "" }); setOpen(true); return; }
    setOpen(false);
    props.set(k === "lines" ? { k, text: "I lost at dice", n: 5 } : k === "rule" ? { k, rule: "speech.talk", mins: 30 }
      : k === "pun" && o.puns[0] ? { k, pid: o.puns[0].id, label: o.puns[0].name } : k === "deed" && o.drafts[0] ? { k, did: o.drafts[0].id, label: o.drafts[0].title } : { k: "slots", n: 1, mins: 15 });
  };
  return (
    <span class="row" style="flex-wrap:wrap">
      <select aria-label="What's at stake" value={s.k} onChange={(e) => kind(sel(e) as StakeK)}>
        <option value="slots">Restraints</option><option value="lines">Lines to write</option><option value="rule">A rule for a while</option>
        <option value="make">Somethin' made for it (a piece, a craft, an outfit, a curse, a dose...)</option>
        {o.puns.length > 0 && <option value="pun">{props.mn && props.mn !== me() ? "One of their punishments" : "One of your punishments"}</option>}
        {!props.house && o.drafts.length > 0 && <option value="deed">A Deed of yours</option>}
      </select>
      {s.k === "slots" && <span><select aria-label="How many" value={String(s.n)} onChange={(e) => put({ n: Number(sel(e)) })}>{[1, 2, 3, 4, 5].map((n) => <option value={String(n)}>{n}</option>)}</select>
        {" for "}<select aria-label="How long" value={String(s.mins)} onChange={(e) => put({ mins: Number(sel(e)) })}>{MINS.map((m) => <option value={String(m)}>{m} min</option>)}</select></span>}
      {s.k === "lines" && <span><input aria-label="The line" maxLength={120} value={s.text} onInput={(e) => put({ text: (e.currentTarget as HTMLInputElement).value })} />
        {" \u00d7"}<select aria-label="How many lines" value={String(s.n)} onChange={(e) => put({ n: Number(sel(e)) })}>{[1, 3, 5, 10, 20, 30].map((n) => <option value={String(n)}>{n}</option>)}</select></span>}
      {s.k === "rule" && <span><select aria-label="Which rule" value={s.rule} onChange={(e) => put({ rule: sel(e) })}>{allDefs().map((d) => <option value={d.id}>{d.name}</option>)}</select>
        {" for "}<select aria-label="How long" value={String(s.mins)} onChange={(e) => put({ mins: Number(sel(e)) })}>{MINS.map((m) => <option value={String(m)}>{m} min</option>)}</select></span>}
      {s.k === "pun" && <select aria-label="Which punishment" value={s.pid} onChange={(e) => { const p = o.puns.find((x) => x.id === sel(e)); if (p) put({ pid: p.id, label: p.name }); }}>{o.puns.map((p) => <option value={p.id}>{p.name}</option>)}</select>}
      {s.k === "deed" && <select aria-label="Which Deed" value={s.did} onChange={(e) => { const d = o.drafts.find((x) => x.id === sel(e)); if (d) put({ did: d.id, label: d.title }); }}>{o.drafts.map((d) => <option value={d.id}>{d.title}</option>)}</select>}
      {s.k === "make" && <span>{s.m ? <b>{stakeWords(s)}</b> : <span class="muted">Not made yet: till it is, it's a restraint.</span>}{" "}
        <button class="btn" onClick={() => setOpen(!open)}>{open ? "Never mind" : s.m ? "Change it" : "Make it"}</button></span>}
      {s.k === "make" && open && <div style="flex-basis:100%">
        <MakeCard mn={props.mn} title={"\u{1F528} The forfeit"} hide={["dice", "krypto"]} start={s.m as PunMake | undefined} go="Use this"
          onMake={(m) => { const c = cleanMake(m); if (!c) return "That's too big to send (an outfit code?), or it's not finished."; props.set({ k: "make", m: c, label: String(c.name || "") }); setOpen(false); return ""; }} />
      </div>}
    </span>
  );
}
// what they pay, round by round
export function Ladder(props: { list: Stake[]; set: (l: Stake[]) => void; o: Opts; mn: number; house?: boolean }) {
  return (
    <div>
      <ul class="list">{props.list.map((s, i) => <li><span class="grow"><b>{props.list.length > 1 ? "Round " + (i + 1) : props.house ? "A round lost" : "If they lose"}</b></span>
        <StakeEdit s={s} o={props.o} mn={props.mn} house={props.house} set={(x) => props.set(props.list.map((y, j) => (j === i ? x : y)))} /></li>)}</ul>
      {props.list.length > 1 && <div class="row">
        <button class="btn" onClick={() => props.set(props.list.map(() => ({ ...props.list[0] })))}>The same every round</button>
        <button class="btn" onClick={() => props.set(ladder(props.list.length, [], true, props.house))}>Climbin' restraints (one more each round)</button>
      </div>}
    </div>
  );
}
const payWords = (l: Stake[]): string => l.map((s, i) => (l.length > 1 ? "round " + (i + 1) + ": " : "") + stakeWords(s)).join("; ");
function AutoTick(props: { on: boolean; set: (on: boolean) => void }) {
  return <label class="tick"><input type="checkbox" checked={props.on} onChange={(e) => props.set(ticked(e))} /> Roll for me (my dice roll themselves, a couple of seconds apart)</label>;
}
function RollRow(props: { id: string }) {
  const t = myTurn(), [said, setSaid] = useState("");
  if (!t || t.id !== props.id) return null;
  const kit = kitFor(props.id);
  return (
    <div>
      {kit.list.length > 0 && <div class="row" style="flex-wrap:wrap">{kit.list.map((x) => {
        const use = kit.free || x.n > 0;
        return <button class="btn" title={x.title + (use ? "" : " You hold none: this buys one and uses it.")} disabled={kit.busy || (!use && !x.canBuy)}
          onClick={() => setSaid(kitTap(props.id, x.k as KitK, "use") || "Used: " + KIT_NAMES[x.k as KitK] + ".")}>{x.label} {kit.free ? "\u00b7 free" : use ? "\u00d7" + x.n : "\u00b7 " + x.price}</button>;
      })}</div>}
      <div class="row"><button class="btn" disabled={kit.busy} onClick={() => rollTurn(props.id)}>{kit.busy ? "\u23f3 Waitin' on the farm..." : "\u{1F3B2} Roll 1d" + t.sides}</button><span class="muted">Your roll, whenever you're ready. Left 10 minutes, it rolls itself.</span></div>
      {said && <div class="say">{said}</div>}
    </div>
  );
}
// THE DICE KIT: what you hold, and buyin' more (ribbons on the farm, the game's money anywhere else)
function KitCard() {
  const [said, setSaid] = useState(""), farm = onFarm(), fk = farmKit(), own = ownKit();
  if (farm) askKit();
  const ownAny = KIT_KEYS.some((k) => own[k] > 0);
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Dice kit</h2>
      <p class="muted">Used on your turn in super dice, before you roll. Your sabotage cuts their roll first, then your dice-up adds (never past the die), and a max roll beats the lot.</p>
      {farm && !fk && <p class="muted">Askin' the farm what's in your kit...</p>}
      {farm && fk && !fk.books && <p class="muted">On the farm, the kit's bought with ribbons, and the farm store's for folks on its books.</p>}
      {farm && fk && fk.books && <div>
        <p>{"\u{1F380}"} <b>{fk.ribbons}</b> ribbons in your purse. On the farm your kit's kept in the farm's books.</p>
        <ul class="list">{KIT_KEYS.map((k) => <li><span class="grow"><b>{KIT_SHORT[k]}</b> {"\u00b7"} {KIT_ABOUT[k]} <span class="muted">You hold {fk.kit[k]}.</span></span>
          <button class="btn" disabled={fk.ribbons < fk.prices[k]} onClick={() => setSaid(buyKit(k) || "Askin' the farm...")}>Buy, {fk.prices[k]} {"\u{1F380}"}</button></li>)}</ul>
      </div>}
      {!farm && <div>
        <p>{"\u{1F4B0}"} <b>${money()}</b> to spend. Off the farm your kit's kept in your Deed.</p>
        <ul class="list">{KIT_KEYS.map((k) => <li><span class="grow"><b>{KIT_SHORT[k]}</b> {"\u00b7"} {KIT_ABOUT[k]} <span class="muted">You hold {own[k]}.</span></span>
          <button class="btn" disabled={money() < MONEY_PRICE[k]} onClick={() => setSaid(buyKit(k) || "Bought: " + KIT_NAMES[k] + ".")}>Buy, ${MONEY_PRICE[k]}</button></li>)}</ul>
      </div>}
      {farm && ownAny && <p class="muted">Off the farm you also hold: {KIT_KEYS.filter((k) => own[k] > 0).map((k) => own[k] + "\u00d7 " + KIT_SHORT[k]).join(", ")}.</p>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}

export function GameView(props: { g: Game }) {
  const g = props.g, [take, setTake] = useState<Stake[]>(() => ladder(g.rounds, [], false)), [said, setSaid] = useState(""), [auto, setAutoUi] = useState(autoDefault());
  const o = optsFor(g.them), mine = g.rolls.filter((r) => r.by === g.side).length;
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Super dice with {who(g.them)}{g.free ? " \u00b7 free play" : g.hard ? " \u00b7 hard mode" : ""}</h2>
      <p class="muted">{g.rounds} round{g.rounds === 1 ? "" : "s"}, each startin' at 1d100; a 1 loses the round.{g.free ? " Free play: nothin' on it but pride, and the dice kit's free." : g.hard ? " Hard mode: no round costs as it's lost; whoever loses the match pays every round's forfeit, the ones they won too (a draw: each pays the rounds they lost)." : ""}</p>
      {g.pay.length > 0 && <p>If you lose: <b>{payWords(g.pay)}</b></p>}
      {g.take.length > 0 && <p>If they lose: <b>{payWords(g.take)}</b></p>}
      {g.rib && <p>{g.farm ? "\u{1F380}" : "\u{1F4B0}"} And <b>{ribWords(g)}</b>.</p>}
      {g.st === "asked" && <p class="muted">Asked: waitin' on them to say yes, and set what you'd pay.</p>}
      {g.st === "offered" && <div>
        {g.free ? <p>Free play: nothin' on it either way. Say yes and roll for the fun of it.</p> : <div>
        <p>Set what <b>they</b> pay for each round {g.hard ? "(all of it, if they lose the match)" : "they lose"} (nothin' changed: a restraint a round). Sayin' yes is your say-so for what you'd pay above: your limits still hold, and your safeword stops it all.</p>
        <Ladder list={take} set={setTake} o={o} mn={g.them} />
        {o.puns.length === 0 && here(g.them) && <button class="btn" onClick={() => askPun(g.them)}>Look at their punishments too</button>}</div>}
        <AutoTick on={auto} set={setAutoUi} />
        <div class="row"><button class="btn" onClick={() => setSaid(accept(g.g, take, false, auto) || "Said yes: they see what they'd pay, and cast the dice (or back out).")}>Say yes</button>
          <button class="btn" onClick={() => { backOut(g.g, "no thank you"); setSaid("Said no."); }}>Say no</button></div>
      </div>}
      {g.st === "ready" && g.side === "a" && <div>
        <p>They said yes. That's what you'd pay. Cast the dice, and there's no backin' out.</p>
        <div class="row"><button class="btn" onClick={() => setSaid(go(g.g) || "The dice are cast.")}>Cast the dice</button>
          <button class="btn" onClick={() => { backOut(g.g, "changed their mind"); setSaid("Backed out."); }}>Back out</button></div>
      </div>}
      {g.st === "ready" && g.side === "b" && <p class="muted">Waitin' on them to cast the dice, or back out.</p>}
      {(g.st === "go" || g.st === "playing" || g.st === "done") && <div>
        <p>Round {Math.min(g.r, g.rounds)} of {g.rounds}. You've won {g.won}, lost {g.lost}.{g.st === "done" ? " Over." : ""}</p>
        <RollRow id={g.g} />
        <ul class="list">{g.rolls.slice(-12).map((r) => <li><span class="grow">Round {r.r}: {r.by === g.side ? "you" : nameOf(g.them)} rolled 1d{r.sides}</span><b>{r.v}</b></li>)}</ul>
        {g.st !== "done" && <AutoTick on={g.auto} set={(on) => setAuto(on, g.g)} />}
        <div class="row"><button class="btn" onClick={() => reshow(g.g)}>Show the duel</button></div>
        {g.st !== "done" && <p class="muted">{mine ? "" : "Tease them all you like before you roll. "}Your safeword stops it.</p>}
      </div>}
      {g.st === "off" && <p class="muted">Off: {g.why}.</p>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}
// a punishment's dice, against the house
function HouseView(props: { x: House }) {
  const x = props.x;
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Super dice against the house: {"\u201c"}{x.name}{"\u201d"}</h2>
      <p class="muted">{x.rounds} round{x.rounds === 1 ? "" : "s"}, each startin' at 1d100; a 1 loses the round. {x.hard ? "Hard mode: lose the match (the house takes a draw) and every round's forfeit is paid; win it and nothin' is." : "Every round you lose costs you; every one the house loses, you slip free."}</p>
      <p>A round lost: <b>{payWords(x.stakes)}</b></p>
      <p>Round {Math.min(x.r, x.rounds)} of {x.rounds}. Slipped {x.won}, paid for {x.lost}.{x.st === "done" ? " Over." : x.st === "off" ? " Stopped." : ""}</p>
      <RollRow id={x.id} />
      <ul class="list">{x.rolls.slice(-12).map((r) => <li><span class="grow">Round {r.r}: {r.me ? "you" : HOUSE} rolled 1d{r.sides}</span><b>{r.v}</b></li>)}</ul>
      {x.st === "playing" && <AutoTick on={x.auto} set={(on) => setAuto(on, x.id)} />}
      <div class="row"><button class="btn" onClick={() => reshow(x.id)}>Show the duel</button></div>
    </div>
  );
}

// on somebody's page: challenge them
export function TheirDiceCard(props: { mn: number; ver: string }) {
  const mn = props.mn, g = gameWith(mn), [rounds, setRounds] = useState(1), [take, setTake] = useState<Stake[]>(() => ladder(1, [], false)), [said, setSaid] = useState(""), [auto, setAutoUi] = useState(autoDefault()), [rib, setRib] = useState(false);
  const [mode, setMode] = useState<"normal" | "free" | "hard">("normal");
  if (g) return <GameView g={g} />;
  const can = here(mn) && !!props.ver && runsDeed(mn), o = optsFor(mn), modesOk = verAtLeast(props.ver, MODES_FROM), md = modesOk ? mode : "normal";
  return (
    <div class="card">
      <h2>{"\u{1F3B2}"} Super dice</h2>
      <p class="muted">Roll against them: 1d100, then each rolls as many sides as the last came up, till a 1 loses. So many rounds, and you set what they pay for each one they lose; they set yours. Both see it all before the first roll. Each of you rolls when you're ready, and the room watches.</p>
      {!can && <p class="muted">In the same room, and they need the Deed.</p>}
      {can && <div>
        <div class="row"><label>Rounds <select aria-label="Rounds" value={String(rounds)} onChange={(e) => { const n = Number(sel(e)); setRounds(n); setTake(ladder(n, take, false)); }}>
          {Array.from({ length: MAX_ROUNDS }, (_, i) => <option value={String(i + 1)}>{i + 1}</option>)}</select></label>
          <label>Mode <select aria-label="Mode" value={md} disabled={!modesOk} onChange={(e) => setMode(sel(e) as "normal" | "free" | "hard")}>
            <option value="normal">Normal: each round lost is paid</option><option value="free">Free play: nothin' on it, the kit's free</option><option value="hard">Hard mode: the match's loser pays every round</option></select></label>
          {o.puns.length === 0 && md !== "free" && <button class="btn" onClick={() => askPun(mn)}>Look at their punishments too</button>}</div>
        {!modesOk && <p class="muted">Free play and hard mode need their Deed at {MODES_FROM} or newer.</p>}
        {md === "free" ? <p class="muted">Free play: no forfeits, no ribbons or money on it, and the dice kit costs nothin' for either of you. Just the dice, and the braggin'.</p> : <div>
          {md === "hard" && <p class="muted">Hard mode: no round costs as it's lost. Whoever loses the match pays every round's forfeit below, the rounds they won too (a draw: each pays the rounds they lost).</p>}
          <Ladder list={take} set={setTake} o={o} mn={mn} />
          <label class="tick"><input type="checkbox" checked={rib} onChange={(e) => setRib(ticked(e))} /> {onFarm() ? "\u{1F380} Ribbons on it: the winner takes a tenth of the loser's ribbons" : "\u{1F4B0} Money on it: the winner takes a tenth of the loser's money"}</label>
        </div>}
        <AutoTick on={auto} set={setAutoUi} />
        <button class="btn" onClick={() => setSaid(challenge(mn, rounds, take, false, auto, rib, md === "free", md === "hard") || (md === "free" ? "Asked, for free play." : "Asked: they see what they'd pay, and set yours."))}>Challenge them</button>
      </div>}
      {said && <div class="say">{said}</div>}
    </div>
  );
}

// (Dec 26, Laynie: "need a easy way to open the challenge menu from the companion ... Then add a drop down of people you
// can challenge to a game") pick somebody in the room, and their challenge card opens right here
function ChallengePick(props: { pick: number }) {
  const [mn, setMn] = useState(props.pick || 0);
  const folk = diceFolk(), picked = folk.find((p) => p.mn === mn);
  return (
    <div>
      <div class="card">
        <h2>{"\u{1F3B2}"} Challenge somebody</h2>
        {folk.length ? <div class="row"><select aria-label="Who to challenge" value={String(picked ? mn : 0)} onChange={(e) => setMn(Number(sel(e)))}>
          <option value="0">Pick somebody in your room…</option>
          {folk.map((p) => <option value={String(p.mn)}>{(p.deed ? "\u2705 " : "") + nameOf(p.mn, p.name) + " #" + p.mn + (p.deed ? "" : " (their Deed hasn't answered)")}</option>)}
        </select></div> : <p class="muted">Nobody else is in your room just now.</p>}
        {folk.length > 0 && !folk.some((p) => p.deed) && <p class="muted">Nobody's Deed has answered yet: give it a few seconds (they need the Deed to play).</p>}
      </div>
      {picked ? <TheirDiceCard mn={mn} ver={deedVer(mn)} /> : null}
    </div>
  );
}

export function DiceScreen(props: { pick?: number } = {}) {
  const [spec, setSpec] = useState("1d20"), [said, setSaid] = useState(""), [watch, setW] = useState(watchDuels());
  const list = allGames().filter((g) => g.st !== "off" || Date.now() - g.at < 600000).slice(0, 6), hs = allHouses().filter((x) => x.st === "playing" || Date.now() - x.at < 600000).slice(0, 3);
  return (
    <div>
      <div class="card">
        <h2>{"\u{1F3B2}"} Roll</h2>
        <p class="muted">Rolled out loud to the room. 1d20, 2d6+3, d100: up to 20 dice of up to 1000 sides. Or /deed roll 2d6 (and /deed roll on its own rolls your turn in super dice).</p>
        <div class="row"><input aria-label="Dice" value={spec} onInput={(e) => setSpec((e.currentTarget as HTMLInputElement).value)} style="width:8em" />
          <button class="btn" onClick={() => { const r = rollDice(spec); setSaid(r ? "You rolled " + r.total + "." : "Dice like 1d20 or 2d6+3."); }}>Roll</button></div>
        <label class="tick"><input type="checkbox" checked={watch} onChange={(e) => { setWatch(ticked(e)); setW(ticked(e)); }} /> Show other people's super dice duels on my screen</label>
        {said && <div class="say">{said}</div>}
      </div>
      <ChallengePick pick={props.pick || 0} />
      <KitCard />
      {hs.map((x) => <HouseView x={x} />)}
      {list.length ? list.map((g) => <GameView g={g} />) : !hs.length ? <div class="card"><p class="muted">No super dice yet. Pick somebody above, or challenge them from their page (their profile's Deed button).</p></div> : null}
    </div>
  );
}
