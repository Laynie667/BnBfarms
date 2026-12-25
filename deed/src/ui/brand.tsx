/* WHAT'S IN THIS FILE (ui/brand.tsx)
   THE BRAND: the one you bear, one offered you (take it, then ask a witness), brands you're asked to witness, and
   those you've given. And the card on somebody else's page: their brand, and offerin' yours (brand.ts).
*/
import { useState } from "preact/hooks";
import { W, me, here, nameOf, isMember, roomChar } from "../game";
import { hardOn } from "../ring";
import { slotName } from "../rules/curse";
import { brandOn, brandOffer, brandsGiven, takeBrand, refuseBrand, askWitness, witnessAsks, witness, offerBrand, takeOff, askBrand, theirBrand, brandSaid } from "../brand";
import { when } from "./fmt";
import { draw } from "./nav";

const folk = (): { mn: number; name: string }[] => (W.ChatRoomCharacter || []).map((c) => c && c.MemberNumber).filter((m): m is number => isMember(m) && m !== me()).map((mn) => ({ mn, name: nameOf(mn) }));

export function BrandScreen() {
  const on = brandOn(), o = brandOffer(), asks = witnessAsks(), given = brandsGiven(), [said, setSaid] = useState(""), [wit, setWit] = useState(0);
  return (
    <div>
      <div class="card">
        <p>The brand is hardcore's own ceremony, with three people: the brander (a keyholder of yours while you're in hardcore, or the farm), you, and a witness. Sealed, it's on your Deed and theirs, the room's told, and any gear it welds on stays on: take it off and it comes back.</p>
        <p class="muted">It's yours till the brander (or the farm) takes it off. Your limits still hold, the game's safeword still switches its welds off for now, and outside hardcore your safeword lifts it.</p>
      </div>
      <div class="card">
        <h2>🔥 Your brand</h2>
        {on ? (
          <p><b>“{on.words}”</b><br /><span class="muted">{on.byName || nameOf(on.by)}'s brand, witnessed by {on.wName}, {when(on.at)}.{on.slots.length ? " Welded on: " + on.slots.map(slotName).join(", ") + "." : ""}</span></p>
        ) : <p class="muted">You bear no brand.{hardOn() ? "" : " (A keyholder may offer one while you're in hardcore; the farm any time.)"}</p>}
      </div>
      {o && (
        <div class="card">
          <h2>Offered you</h2>
          <p>{o.byName || nameOf(o.by)} offers you their brand: <b>“{o.words}”</b>{o.slots.length ? ", weldin' on your " + o.slots.map(slotName).join(", ") : ""}.</p>
          {o.st === "offered" ? (
            <div class="row">
              <button class="btn acc" disabled={!here(o.by)} onClick={() => { setSaid(takeBrand()); draw(); }}>Take the brand</button>
              <button class="btn" onClick={() => { refuseBrand(); setSaid(""); }}>Don't</button>
            </div>
          ) : (
            <div>
              <p>Who witnesses it? Somebody else in the room with the Deed.</p>
              <div class="row">
                <select aria-label="Witness" value={String(wit)} onChange={(e) => setWit(Number((e.currentTarget as HTMLSelectElement).value))}>
                  <option value="0">Pick a witness</option>
                  {folk().filter((f) => f.mn !== o.by).map((f) => <option value={String(f.mn)}>{f.name} ({f.mn})</option>)}
                </select>
                <button class="btn acc" disabled={!wit} onClick={() => { const w = askWitness(wit); setSaid(w || "Asked: it's sealed when they say so."); }}>Ask them</button>
              </div>
              {o.asked ? <p class="muted">Waitin' on {nameOf(o.asked)} to witness it.</p> : null}
            </div>
          )}
          {said && <div class="say">{said}</div>}
        </div>
      )}
      {asks.length > 0 && (
        <div class="card">
          <h2>Asked to witness</h2>
          <ul class="list">
            {asks.map(([id, a]) => (
              <li>
                <span class="grow">{a.name} takes {a.byName}'s brand: <b>“{a.words}”</b></span>
                <button class="btn acc" onClick={() => witness(id)}>I witness it</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div class="card">
        <h2>Brands you've given</h2>
        {given.length ? (
          <ul class="list">
            {given.slice().reverse().map((g) => (
              <li>
                <span class="grow"><b>{g.name}</b> <span class="muted">· “{g.words}” · witnessed by {g.wName} · {when(g.at)}</span></span>
                <button class="btn" disabled={!here(g.to)} title={here(g.to) ? "" : "They need to be in the room"} onClick={() => takeOff(g.to, g.id)}>Take it off</button>
              </li>
            ))}
          </ul>
        ) : <p class="muted">None.</p>}
      </div>
    </div>
  );
}

// on somebody else's page
export function TheirBrand(props: { mn: number; ver: string; holder: boolean }) {
  const mn = props.mn, T = theirBrand(mn), S = brandSaid(), [words, setWords] = useState(""), [slots, setSlots] = useState<string[]>([]), [why, setWhy] = useState("");
  const ok = here(mn) && !!props.ver;
  const C = roomChar(mn) as { Appearance?: { Asset?: { Group?: { Name?: string } } }[] } | null;
  const worn = [...new Set((C && Array.isArray(C.Appearance) ? C.Appearance : []).map((a) => a && a.Asset && a.Asset.Group && a.Asset.Group.Name).filter((g): g is string => !!g && /^Item/.test(g)))];
  const mine = brandsGiven().find((g) => g.to === mn);
  return (
    <div class="card">
      <h2>🔥 Brand</h2>
      {T && (T.on ? <p>They bear {T.on.byName}'s brand: <b>“{T.on.words}”</b> <span class="muted">(witnessed by {T.on.wName}, {when(T.on.at)})</span></p> : <p class="muted">They bear no brand.</p>)}
      {mine && <p>You branded them: “{mine.words}”. <button class="btn" disabled={!here(mn)} onClick={() => takeOff(mn, mine.id)}>Take it off</button></p>}
      {props.holder && !mine && (
        <details>
          <summary>Offer them your brand</summary>
          <p class="muted">They take it, a witness seals it. While they're in hardcore with your key.</p>
          <input type="text" maxLength={100} placeholder="Its words, like: Property of B&B Farm" value={words} onInput={(e) => setWords((e.currentTarget as HTMLInputElement).value)} />
          {worn.length > 0 && <p class="muted">Weld on (it stays on them):</p>}
          <div class="row">
            {worn.map((g) => (
              <label><input type="checkbox" checked={slots.includes(g)} onChange={(e) => setSlots((e.currentTarget as HTMLInputElement).checked ? [...slots, g] : slots.filter((x) => x !== g))} /> {slotName(g)}</label>
            ))}
          </div>
          <button class="btn acc" disabled={!ok || !words.trim()} onClick={() => setWhy(offerBrand(mn, words, slots) || "Offered: it's theirs to take.")}>Offer your brand</button>
        </details>
      )}
      {why && <div class="say">{why}</div>}
      {S && S.from === mn && S.why && S.why !== "taken" && S.why !== "off" && <div class="say">{S.why}</div>}
      {S && S.from === mn && S.why === "taken" && <div class="say">They took it: it's sealed when their witness says so.</div>}
      <button class="btn" disabled={!ok} title={ok ? "" : "In the same room, and they need the Deed"} onClick={() => askBrand(mn)}>{T ? "Look again" : "Whose brand do they bear?"}</button>
    </div>
  );
}
