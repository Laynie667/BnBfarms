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
import { ORDERS, GIVE_FROM, minOf, setOrder, pending, askOrders, theirOrders, sendOrder, sendOrderSet, lastAnswer, onMap } from "../orders";
import { when } from "./fmt";
import { draw } from "./nav";

const placeWord = (r: string): string => (r === "off" ? "Nobody" : UP_FROM[r as Rank] || r);

export function OrdersScreen() {
  const [said, setSaid] = useState(""), mine = may(me(), "orders"), p = pending();
  const lately = entries().filter((e) => e.k === "order").slice(-12).reverse();
  return (
    <div>
      <div class="card">
        <p>Orders somebody can whisper you, like <b>!kneel</b> or <b>!say I'm a good cow</b>, or give from their Deed's page for you. A pose is done for you, if you could take it yourself and your Rule book allows it. Come here, beg and thank are yours to do within 90 seconds.
          Told to say a line, nothin' else you say goes till you've typed it out and sent it (OOC in brackets does, and whispers to your owner, keyholders and the farm); after 5 minutes your Deed says it for you, and it counts as missed.</p>
        <p class="muted">A missed order counts in your Tally, and as breakin' "Obey orders" if that rule's on you. Your safeword clears an order that's waitin'. Bein' offline never misses one.</p>
      </div>
      {p && p.until > now() && (
        <div class="card">
          <h2>Waitin' on you</h2>
          <p>{nameOf(p.by)}: {p.o === "say" ? "say \u201c" + p.text + "\u201d" : p.o === "come" ? "come here, next to them" : p.o === "beg" ? "beg (with a please)" : "thank them"}. {Math.max(0, Math.ceil((p.until - now()) / 1000))} seconds left{p.o === "say" ? ": till then, nothin' else you say goes (OOC does), and then your Deed says it for you" : ""}.</p>
        </div>
      )}
      <div class="card">
        <h2>Who may give which</h2>
        {!mine && <p class="muted">That isn't yours to change just now (your Ties say who may: "Say who may give which order").</p>}
        <ul class="list">
          {ORDERS.map((d) => (
            <li>
              <span class="grow"><b>{d.label}</b> <span class="muted">· !{d.words[0]}{d.id === "say" ? " <the line>" : ""} · {d.about}</span></span>
              <select aria-label={"Who may order: " + d.label} disabled={!mine} value={minOf(d.id)}
                onChange={(e) => { const w = setOrder(me(), d.id, (e.currentTarget as HTMLSelectElement).value); setSaid(w); draw(); }}>
                {GIVE_FROM.map((r) => <option value={r}>{placeWord(r)}</option>)}
              </select>
            </li>
          ))}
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

// on somebody else's page
export function GiveOrders(props: { mn: number; ver: string }) {
  const mn = props.mn, T = theirOrders(mn), [line, setLine] = useState(""), A = lastAnswer();
  const ok = here(mn) && !!props.ver;
  return (
    <div class="card">
      <h2>🐮 Orders</h2>
      {!T && <p class="muted">Their Deed says which orders you may give them. Without the Deed, whisper them: !kneel, !stand, !say and the line…</p>}
      {T && !T.list.some((x) => x.may) && <p class="muted">They take no orders from you.</p>}
      {T && T.list.some((x) => x.may) && (
        <div>
          <div class="row">
            {T.list.filter((x) => x.may && x.id !== "say").map((x) => (
              <button class="btn" disabled={!here(mn) || (x.id === "come" && !onMap())} title={x.id === "come" && !onMap() ? "Map rooms only" : ""} onClick={() => { sendOrder(mn, x.id); draw(); }}>{x.label}</button>
            ))}
          </div>
          {T.list.some((x) => x.may && x.id === "say") && (
            <div class="row">
              <input type="text" maxLength={150} placeholder="A line for them to say" value={line} onInput={(e) => setLine((e.currentTarget as HTMLInputElement).value)} />
              <button class="btn" disabled={!line.trim() || !here(mn)} onClick={() => { sendOrder(mn, "say", line.trim()); setLine(""); }}>Order them to say it</button>
            </div>
          )}
        </div>
      )}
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
      {A && A.from === mn && <div class="say">{A.done ? (A.ok ? "Done: " : "Missed: ") + A.o : A.ok ? "Order given: " + A.o + "." : A.why || "Not taken."}</div>}
      <button class="btn" disabled={!ok} title={ok ? "" : "In the same room, and they need the Deed"} onClick={() => askOrders(mn)}>{T ? "Ask again" : "See what orders they take"}</button>
    </div>
  );
}
