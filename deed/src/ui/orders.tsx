/* WHAT'S IN THIS FILE (ui/orders.tsx)
   ORDERS: your own page (who may give which, what's waitin', what you've been ordered lately), and the card on
   somebody else's page where you give them one (their Deed decides: orders.ts).
*/
import { useState } from "preact/hooks";
import { me, here, nameOf } from "../game";
import { now } from "../clock";
import { entries } from "../ledger";
import { may } from "../perms";
import { UP_FROM } from "../ladder";
import type { Rank } from "../ranks";
import { ORDERS, GIVE_FROM, minOf, setOrder, pending, askOrders, theirOrders, sendOrder, sendOrderSet, lastAnswer, onMap, groupOf, mayOrder, EYES, MOUTH, EMOTICONS, FARM_ROOM, MAX_LINES, CELL_MAX, type OrderGroup, type TheirDeny } from "../orders";
import { denial, denied, leftWords, farmMay, setFarmMay } from "../denial";
import { BOT } from "../config";
import { when } from "./fmt";
import { draw } from "./nav";

const placeWord = (r: string): string => (r === "off" ? "Nobody" : UP_FROM[r as Rank] || r);
const nameOfOrder = (o: string): string => ((ORDERS.find((d) => d.id === o) || { label: o }).label).toLowerCase();
const GROUPS: Record<OrderGroup, string> = { body: "🧍 Body", face: "🙂 Face", speech: "💬 Speech", arousal: "💗 Arousal", rooms: "🚪 Rooms", timeout: "⏳ Time-outs" };
// what comes after the whisper word
const HOW: Record<string, string> = { say: " <the line>", saynow: " <the line>", lines: " <how many> <the sentence>", eyes: " open|close|up|down", mouth: " close|open|wide|tongue|smile",
  emoticon: " hearts|sleep|…", arousal: " <0 to 100>", deny: " [ruin] [time] (no time: till it's switched off)", goto: " <room> (or !goandwait: made if it isn't there)", cell: " <minutes>", asylum: " <time>|cancel", keys: " <time>|cancel" };
const TIMES: [string, number][] = [["5 minutes", 5], ["15 minutes", 15], ["30 minutes", 30], ["an hour", 60], ["3 hours", 180], ["12 hours", 720], ["a day", 1440], ["3 days", 4320], ["a week", 10080]];

export function OrdersScreen() {
  const [said, setSaid] = useState(""), mine = may(me(), "orders"), p = pending();
  const lately = entries().filter((e) => e.k === "order").slice(-12).reverse();
  return (
    <div>
      <div class="card">
        <p>Orders somebody can whisper you, like <b>!kneel</b>, <b>!eyes close</b> or <b>!lines 10 I obey</b>, or give from their Deed's page for you (a pad of buttons, everything they may give). A pose is done for you, if you could take it yourself and your Rule book allows it. Come here, beg and thank are yours to do within 90 seconds.
          Told to say a line, nothin' else you say goes till you've typed it out and sent it (OOC in brackets does, and whispers to your owner, keyholders and the farm); after 5 minutes your Deed says it for you, and it counts as missed.</p>
        <p class="muted">A missed order counts in your Tally, and as breakin' "Obey orders" if that rule's on you. Your safeword clears an order that's waitin'. Bein' offline never misses one.</p>
      </div>
      {p && p.until > now() && (
        <div class="card">
          <h2>Waitin' on you</h2>
          <p>{nameOf(p.by)}: {p.o === "say" ? "say \u201c" + p.text + "\u201d" : p.o === "come" ? "come here, next to them" : p.o === "beg" ? "beg (with a please)" : "thank them"}. {Math.max(0, Math.ceil((p.until - now()) / 1000))} seconds left{p.o === "say" ? ": till then, nothin' else you say goes (OOC does), and then your Deed says it for you" : ""}.</p>
        </div>
      )}
      <DenialCard mine={mine} />
      <div class="card">
        <h2>Who may give which</h2>
        {!mine && <p class="muted">That isn't yours to change just now (your Ties say who may: "Say who may give which order").</p>}
        <ul class="list">
          {ORDERS.map((d, i) => [i === 0 || groupOf(ORDERS[i - 1]) !== groupOf(d) ? <li><b>{GROUPS[groupOf(d)]}</b></li> : null, (
            <li>
              <span class="grow"><b>{d.label}</b> <span class="muted">· !{d.words[0]}{HOW[d.id] || ""} · {d.about}</span></span>
              <select aria-label={"Who may order: " + d.label} disabled={!mine} value={minOf(d.id)}
                onChange={(e) => { const w = setOrder(me(), d.id, (e.currentTarget as HTMLSelectElement).value); setSaid(w); draw(); }}>
                {GIVE_FROM.map((r) => <option value={r}>{placeWord(r)}</option>)}
              </select>
            </li>
          )])}
        </ul>
        {said && <div class="say">{said}</div>}
      </div>
      <div class="card">
        <h2>Lately</h2>
        {lately.length ? <ul class="list ledger">{lately.map((e) => <li><span class="when">{when(e.t)}</span><span class="what">{e.what}</span></li>)}</ul> : <p class="muted">No orders yet.</p>}
      </div>
    </div>
  );
}

// THE ORDERS PAD (Dec 25, Laynie: "we need to make it easy to use"): every order they may give, one tap each, in
// sections; a line, a count, a room or a time picked first where the order needs one
function Pad(props: { mn: number; may: (id: string) => boolean; line: string; setLine: (s: string) => void; deny?: TheirDeny }) {
  const { mn, may: can, line, setLine, deny } = props, off = !here(mn);
  const [count, setCount] = useState(5), [level, setLevel] = useState(50), [room, setRoom] = useState(""), [make, setMake] = useState(true), [mins, setMins] = useState(15), [emo, setEmo] = useState("hearts");
  const [dmins, setDmins] = useState(0), [druin, setDruin] = useState(false);
  const flip = (id: string, text?: string, n?: number): void => { sendOrder(mn, id, text, n); setTimeout(() => askOrders(mn), 1500); draw(); };
  const dOn = !!deny && deny.on && (!deny.until || deny.until > now());
  const go = (id: string, text?: string, n?: number): void => { sendOrder(mn, id, text, n); draw(); };
  const any = (ids: string[]): boolean => ids.some(can);
  const B = (id: string, label: string, text?: string, n?: number, cls?: string) => can(id) ? <button class={"btn" + (cls ? " " + cls : "")} disabled={off} onClick={() => go(id, text, n)}>{label}</button> : null;
  const poses = ORDERS.filter((d) => d.pose && can(d.id));
  return (
    <div>
      {(poses.length > 0 || can("come")) && (
        <details class="pad" open><summary>{GROUPS.body}</summary>
          <div class="row">
            {poses.map((d) => <button class="btn pose" disabled={off} title={d.about} onClick={() => go(d.id)}><img src={"Icons/Poses/" + d.pose + ".png"} alt="" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />{d.label}</button>)}
            {can("come") && <button class="btn" disabled={off || !onMap()} title={onMap() ? "" : "Map rooms only"} onClick={() => go("come")}>Come here</button>}
          </div>
        </details>
      )}
      {any(["eyes", "mouth", "emoticon"]) && (
        <details class="pad" open><summary>{GROUPS.face}</summary>
          {can("eyes") && <div class="row"><span class="muted">Eyes</span>{EYES.map((x) => B("eyes", x[1], x[0]))}</div>}
          {can("mouth") && <div class="row"><span class="muted">Mouth</span>{MOUTH.map((x) => B("mouth", x[1], x[0]))}</div>}
          {can("emoticon") && (
            <div class="row"><span class="muted">Emoticon</span>
              <select aria-label="Their emoticon" value={emo} onChange={(e) => setEmo((e.currentTarget as HTMLSelectElement).value)}>{EMOTICONS.map((x) => <option value={x[0]}>{x[1]}</option>)}</select>
              {B("emoticon", "Set it", emo)}
            </div>
          )}
        </details>
      )}
      {any(["say", "saynow", "lines", "beg", "thank"]) && (
        <details class="pad" open><summary>{GROUPS.speech}</summary>
          {any(["say", "saynow", "lines"]) && <div class="row"><input type="text" maxLength={150} placeholder="A line, or the sentence for their lines" aria-label="The line" value={line} onInput={(e) => setLine((e.currentTarget as HTMLInputElement).value)} /></div>}
          <div class="row">
            {can("say") && <button class="btn" disabled={off || !line.trim()} title="They type it out themselves: nothin' else goes till they have, and in 5 minutes it's said for them" onClick={() => { go("say", line.trim()); setLine(""); }}>Make them say it</button>}
            {can("saynow") && <button class="btn" disabled={off || !line.trim()} title="Said out loud by their Deed, right now" onClick={() => { go("saynow", line.trim()); setLine(""); }}>Say it now</button>}
            {can("lines") && (
              <span class="row">
                <select aria-label="How many lines" value={String(count)} onChange={(e) => setCount(parseInt((e.currentTarget as HTMLSelectElement).value, 10))}>{[1, 3, 5, 10, 15, 20, 25, MAX_LINES].map((k) => <option value={String(k)}>{k} time{k === 1 ? "" : "s"}</option>)}</select>
                <button class="btn" disabled={off || !line.trim()} title="They type the sentence that many times, a minute a line" onClick={() => { go("lines", line.trim(), count); setLine(""); }}>Write lines</button>
              </span>
            )}
            {B("beg", "Beg")}{B("thank", "Thank me")}
          </div>
        </details>
      )}
      {any(["edge", "climax", "ruin", "calm", "arousal", "deny", "undeny"]) && (
        <details class="pad" open={dOn || undefined}><summary>{GROUPS.arousal}</summary>
          {any(["deny", "undeny"]) && (
            <div class="row">
              <span class="muted">{"🔒 Denial: " + (!deny ? "ask again to see it" : dOn ? "on, " + (deny.how === "ruin" ? "ruined" : "on the edge") + ", " + (deny.until ? Math.max(1, Math.ceil((deny.until - now()) / 60000)) + " min left" : "till it's switched off") + (deny.by === BOT ? " (the farm)" : deny.by === me() ? " (yours)" : deny.by ? " (" + nameOf(deny.by) + ")" : "") : "off")}</span>
              {can("deny") && <select aria-label="Denial for how long" value={String(dmins)} onChange={(e) => setDmins(parseInt((e.currentTarget as HTMLSelectElement).value, 10))}><option value="0">till I switch it off</option>{TIMES.map(([w, m]) => <option value={String(m)}>{w}</option>)}</select>}
              {can("deny") && <label class="row"><input type="checkbox" checked={druin} onChange={(e) => setDruin((e.currentTarget as HTMLInputElement).checked)} /> ruin them (not just the edge)</label>}
              {can("deny") && <button class="btn" disabled={off} title="They can't come till it's switched off (or the time runs out)" onClick={() => flip("deny", druin ? "ruin" : "", dmins)}>{dOn ? "Switch it on again" : "Switch denial on"}</button>}
              {can("undeny") && <button class="btn" disabled={off || (!!deny && !dOn)} onClick={() => flip("undeny")}>Switch it off</button>}
            </div>
          )}
          <div class="row">{B("edge", "Edge")}{B("climax", "Make them come")}{B("ruin", "Ruin it")}{B("calm", "Calm down")}</div>
          {can("arousal") && (
            <div class="row">
              <input type="range" min={0} max={100} step={5} aria-label="Their arousal" value={level} onInput={(e) => setLevel(parseInt((e.currentTarget as HTMLInputElement).value, 10))} />
              <span class="num">{level}</span>{B("arousal", "Set it", "", level)}
            </div>
          )}
        </details>
      )}
      {can("goto") && (
        <details class="pad"><summary>{GROUPS.rooms}</summary>
          <div class="row">
            <input type="text" maxLength={30} placeholder="Room name" aria-label="Room to send them to" value={room} onInput={(e) => setRoom((e.currentTarget as HTMLInputElement).value)} />
            <label class="row"><input type="checkbox" checked={make} onChange={(e) => setMake((e.currentTarget as HTMLInputElement).checked)} /> make it (private) if it isn't there</label>
          </div>
          <div class="row">
            <button class="btn" disabled={off || !room.trim()} onClick={() => go("goto", room.trim(), make ? 1 : 0)}>Send them there</button>
            <button class="btn" disabled={off} onClick={() => go("goto", FARM_ROOM, 0)}>Back to the farm</button>
          </div>
        </details>
      )}
      {any(["cell", "asylum", "keys", "timeleft", "drinks"]) && (
        <details class="pad"><summary>{GROUPS.timeout}</summary>
          {any(["cell", "asylum", "keys"]) && (
            <div class="row">
              <select aria-label="For how long" value={String(mins)} onChange={(e) => setMins(parseInt((e.currentTarget as HTMLSelectElement).value, 10))}>{TIMES.map(([w, m]) => <option value={String(m)}>{w}</option>)}</select>
              {can("cell") && <button class="btn" disabled={off || mins > CELL_MAX} title={mins > CELL_MAX ? "The cell's an hour at most" : "Nothin' gets them out before the time's up"} onClick={() => go("cell", "", mins)}>The cell</button>}
              {B("asylum", "The asylum", "", mins)}{B("keys", "Keys away", "", mins)}
            </div>
          )}
          <div class="row">{B("asylum", "Let them out of the asylum", "cancel")}{B("keys", "Keys back", "cancel")}{B("timeleft", "How long's left?")}{B("drinks", "Serve drinks")}</div>
        </details>
      )}
    </div>
  );
}

// on somebody else's page
export function GiveOrders(props: { mn: number; ver: string }) {
  const mn = props.mn, T = theirOrders(mn), [line, setLine] = useState(""), A = lastAnswer();
  const ok = here(mn) && !!props.ver;
  return (
    <div class="card">
      <h2>🐮 Orders</h2>
      {!T && <p class="muted">Their Deed says which orders you may give them. Without the Deed, whisper them: !kneel, !stand, !say and the line…</p>}
      {T && !T.list.some((x) => x.may) && <p class="muted">They take no orders from you.</p>}
      {T && T.list.some((x) => x.may) && <Pad mn={mn} may={(id) => T.list.some((x) => x.may && x.id === id)} line={line} setLine={setLine} deny={T.deny} />}
      {T && T.set && (
        <details>
          <summary>Who may give which (you may change it, up to your own place)</summary>
          <ul class="list">
            {T.list.map((x) => (
              <li>
                <span class="grow">{x.label}</span>
                <select aria-label={"Who may order: " + x.label} value={x.min} onChange={(e) => sendOrderSet(mn, x.id, (e.currentTarget as HTMLSelectElement).value)}>
                  {GIVE_FROM.map((r) => <option value={r}>{placeWord(r)}</option>)}
                </select>
              </li>
            ))}
          </ul>
        </details>
      )}
      {A && A.from === mn && <div class="say">{A.done ? (A.ok ? "Done: " : "Missed: ") + nameOfOrder(A.o) : A.ok ? A.why || "Order given: " + nameOfOrder(A.o) + "." : A.why || "Not taken."}</div>}
      <button class="btn" disabled={!ok} title={ok ? "" : "In the same room, and they need the Deed"} onClick={() => askOrders(mn)}>{T ? "Ask again" : "See what orders they take"}</button>
    </div>
  );
}

// your own denial switch (denial.ts): what it is now, and whether the farm's conditioning may switch it on
function DenialCard(props: { mine: boolean }) {
  const d = denial(), on = denied();
  return (
    <div class="card">
      <h2>🔒 Denial</h2>
      <p>{on ? "On: " + (d.how === "ruin" ? "every orgasm ruined" : "held on the edge") + ", " + leftWords(d) + (d.by === BOT ? " (the farm" + (d.why ? ": " + d.why : "") + ")" : d.by ? " (" + nameOf(d.by) + ")" : "") + "." : "Off: you may come."}</p>
      <p class="muted">A switch in the hands of whoever may give "Denial on" and "Denial off" below (your keyholders, to start with): from their Deed's page for you, or whispered, "!deny 2h", "!deny ruin", "!undeny". Their "Make them come" still works. Your safeword switches it off (in hardcore, only the farm's).</p>
      <label class="row"><input type="checkbox" disabled={!props.mine} checked={farmMay()} onChange={(e) => { setFarmMay((e.currentTarget as HTMLInputElement).checked); draw(); }} /> The farm's conditioning may switch it on for a while (a deep session, a trigger that lands: four hours at most, and only while the farm may give you "Denial on": farm stock, to start with; {mayOrder(BOT, "deny") ? "it may just now" : "it may not just now"})</label>
    </div>
  );
}
