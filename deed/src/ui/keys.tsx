/* WHAT'S IN THIS FILE (ui/keys.tsx)
   THE KEY RING: your keyholders (your owner, the proprietors if you're farm stock, and the ones you add by member
   number), hardcore (on with a plain warning, only with a keyholder), and the keys you hold for other people (check
   in, let them out, set their end date, end it, read their Ledger).
*/
import { Plea } from "./deeds";
import { useState } from "preact/hooks";
import { me, nameOf, here } from "../game";
import { st } from "../store";
import { CHECK_DAYS, MAX_DAYS, MAX_KEYS } from "../config";
import { rankOf, RANK_WORDS, ownerOf } from "../ladder";
import { say as sayOf } from "../perms";
import { hardOn, keyholders, dueAt, addKey, removeKey, lock, askOut, wards, keyDo, type KeyWhy } from "../ring";
import { when, inDays, ago } from "./fmt";
import { go, draw } from "./nav";

const WHY: Record<KeyWhy, string> = {
  number: "That isn't a member number.", self: "You can't hold your own key.", already: "They already hold your key.",
  full: "That's " + MAX_KEYS + " keyholders: take one off first.", locked: "Not while you're locked in: who holds your key is locked in with you.", none: "They aren't one of yours.",
  yours: "You've given that say away: somebody with the say gives it back, or your safeword does.", nosay: "You don't have the say for that.",
  above: "Nobody can put somebody higher than their own place.", bad: "There's no such place.",
};
const DAY_CHOICES = Array.from({ length: MAX_DAYS + 1 }, (_, i) => i);
const dayWord = (n: number): string => (n ? n + " day" + (n === 1 ? "" : "s") : "No end date");

function Keyholders() {
  const [num, setNum] = useState(""), [say, setSay] = useState(""), [bad, setBad] = useState(false);
  const keys = keyholders(), locked = hardOn(), added = st().keys, mine = sayOf("roles").self;
  const why = (mn: number): string => (mn === ownerOf() ? "your owner" : rankOf(mn) === "farm" ? "the farm's proprietor" : "added by you");
  const doAdd = (): void => {
    const r = addKey(num.trim());
    setBad(!r.ok); setSay(r.ok ? "Added. They hold a key to you now." : WHY[r.why || "number"]);
    if (r.ok) setNum("");
  };
  return (
    <div class="card">
      <h2>🔑 Your keyholders</h2>
      {keys.length ? (
        <ul class="list">
          {keys.map((mn) => (
            <li>
              <span class="grow"><b>{nameOf(mn)}</b> <span class="muted">#{mn}</span></span>
              <span class="chip acc">{why(mn)}</span>
              {added.includes(mn) && !locked && mine && <button class="btn" onClick={() => { removeKey(mn); setSay(""); }}>Take off</button>}
            </li>
          ))}
        </ul>
      ) : <p class="muted">Nobody holds a key to you yet. Your owner always does; the farm's proprietors do if you're farm stock; or add somebody by member number.</p>}
      {!locked && !mine && <p class="muted">You've given away your say over who holds your key: somebody with the say changes it (Ties), or your safeword gives it back.</p>}
      {!locked && mine && (
        <div class="row">
          <input aria-label="Member number" inputMode="numeric" placeholder="Member number" value={num} size={12}
            onInput={(e) => setNum((e.currentTarget as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === "Enter") doAdd(); }} />
          <button class="btn" onClick={doAdd}>Add a keyholder</button>
        </div>
      )}
      {say && <div class={"say" + (bad ? " bad" : "")}>{say}</div>}
      {locked && <p class="muted">You're locked in, so who holds your key is locked in with you.</p>}
    </div>
  );
}

function Hardcore() {
  const [days, setDays] = useState(0), [sure, setSure] = useState(false), [say, setSay] = useState("");
  const H = st().hard, keys = keyholders();
  if (H.on) {
    return (
      <div class="card warn">
        <h2>🔒 Hardcore is on</h2>
        <p>Locked in {when(H.since)}. {H.until ? "It ends " + inDays(H.until) + " (" + when(H.until) + ")." :
          "No end date: it lets go " + inDays(dueAt()) + " unless a keyholder checks in first. Bein' in a room with one counts."}</p>
        <p class="muted">Last check-in: {ago(H.checkAt)}. Your own settings stay as they are; your keyholders can change them, let you out, or end it. The game's safeword always frees your body; here it asks your keyholders.</p>
        <button class="btn" onClick={() => { const n = askOut(); setSay(n ? "Asked." : ""); draw(); }}>Ask to be let out</button>
        <Plea id="hard" />
        {say && <div class="say">{say}</div>}
      </div>
    );
  }
  const go2 = (): void => {
    const r = lock(days);
    setSay(r.ok ? "" : r.why === "nokey" ? "You need a keyholder first." : "");
  };
  return (
    <div class="card">
      <h2>Hardcore</h2>
      <p>Hardcore locks your Deed for a while: you can't change your own settings, and your safeword asks your keyholders to let you out instead of liftin' things.
        It ends on its end date, or with none, after {CHECK_DAYS} days without a keyholder checkin' in.</p>
      <p class="muted">Only you can switch it on, for yourself. Your keyholders: {keys.length ? keys.map((k) => nameOf(k)).join(", ") : "none yet"}.</p>
      <div class="row">
        <label>Ends after{" "}
          <select aria-label="End date" value={String(days)} onChange={(e) => setDays(Number((e.currentTarget as HTMLSelectElement).value))}>
            {DAY_CHOICES.map((d) => <option value={String(d)}>{dayWord(d)}</option>)}
          </select>
        </label>
      </div>
      <label class="tick"><input type="checkbox" checked={sure} onChange={(e) => setSure((e.currentTarget as HTMLInputElement).checked)} />
        <span>I understand: till it ends, only my keyholders can change my settings or let me out.</span></label>
      <button class="btn acc" disabled={!sure || !keys.length} onClick={go2}>Lock me in</button>
      {say && <div class="say bad">{say}</div>}
    </div>
  );
}

function KeysYouHold() {
  const [say, setSay] = useState<Record<string, string>>({}), [ext, setExt] = useState<Record<string, number>>({}), [sure, setSure] = useState("");
  const list = Object.entries(wards()).filter(([k]) => Number(k) !== me());
  const tell = (mn: string, r: string | null, what: string): void => setSay(Object.assign({}, say, { [mn]: r === "room" ? what + ": sent." : r === "beep" ? what + ": sent by beep." : "They can't be reached just now (not here, and not your friend for a beep)." }));
  return (
    <div class="card">
      <h2>🗝️ Keys you hold</h2>
      {!list.length && <p class="muted">Nobody's named you a keyholder yet. You'll see them here once you've shared a room with somebody in hardcore who holds you as one.</p>}
      <ul class="list">
        {list.map(([k, w]) => {
          const mn = Number(k), d = ext[k] || 0;
          return (
            <li>
              <span class="grow"><b>{nameOf(mn, w.name)}</b> <span class="muted">#{mn} · {w.until ? "ends " + inDays(w.until) : "lets go " + inDays(w.due) + " without a check-in"} · seen {ago(w.seen)}</span></span>
              {w.asked > w.checked && <span class="chip bad">askin' out</span>}
              {here(mn) && <span class="chip good">here</span>}
              <div class="row" style={{ width: "100%" }}>
                <button class="btn" onClick={() => tell(k, keyDo(mn, "check"), "Checked in")}>Check in</button>
                {sure === k + ":letout"
                  ? <button class="btn bad" onClick={() => { tell(k, keyDo(mn, "letout"), "Let out"); setSure(""); }}>Yes, let them out</button>
                  : <button class="btn" onClick={() => setSure(k + ":letout")}>Let out…</button>}
                {sure === k + ":end"
                  ? <button class="btn bad" onClick={() => { tell(k, keyDo(mn, "end"), "Ended"); setSure(""); }}>Yes, end their hardcore</button>
                  : <button class="btn" onClick={() => setSure(k + ":end")}>End…</button>}
                <select aria-label="New end date" value={String(d)} onChange={(e) => setExt(Object.assign({}, ext, { [k]: Number((e.currentTarget as HTMLSelectElement).value) }))}>
                  {DAY_CHOICES.map((n) => <option value={String(n)}>{n ? "End in " + dayWord(n) : "No end date"}</option>)}
                </select>
                <button class="btn" disabled={!here(mn)} title={here(mn) ? "" : "In the same room only"} onClick={() => tell(k, keyDo(mn, "extend", { days: d }), "End date set")}>Set</button>
                <button class="btn" onClick={() => go({ id: "theirs", title: nameOf(mn, w.name), arg: mn })}>Their Deed</button>
                <button class="btn" disabled={!here(mn)} title={here(mn) ? "" : "In the same room only"} onClick={() => go({ id: "sets", title: nameOf(mn, w.name) + "'s settings", arg: mn })}>Their settings</button>
              </div>
              {say[k] && <div class="say" style={{ width: "100%" }}>{say[k]}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function KeysScreen() {
  return (
    <div>
      <Hardcore />
      <Keyholders />
      <KeysYouHold />
      <p class="muted">{RANK_WORDS.farm[0].toUpperCase() + RANK_WORDS.farm.slice(1)} sits above your owner only if you're farm stock. Every change a keyholder makes is shown to you and kept in your Ledger.</p>
    </div>
  );
}
