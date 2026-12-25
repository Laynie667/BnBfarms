/* WHAT'S IN THIS FILE (ui/gearpick.tsx)
   WHERE GEAR COMES FROM, picked (Dec 25, Laynie: "gear put on should accept custom crafts from the users or my craft
   list, as well as outfit codes, and lscg curses/outfit curses"), for punishments, curses and a Deed's punishments:
   • One thing for one slot: what's worn there, one by its game name, a craft from your list, or one from theirs (the
     ones they haven't made private, as the game lets you use them on them).
   • A whole outfit: pasted as a code (the game's, BCX's, LSCG's, MBS's, WCE's), or one you've kept (your LSCG outfit
     collection, your MBS wheel outfits, your wardrobe, what you've on now), restraints, clothes and the body's own as
     you pick. A craft made in LSCG with "cursed" or "enchanted" in its name starts that LSCG curse on them, from their
     own LSCG, if they've let it.
   • A shift owed, and a forced rule's own settings.
*/
import { useState } from "preact/hooks";
import { W, me } from "../game";
import { itemGroups } from "../rules/gear";
import { myCrafts, readOutfit, keptOutfit, keptOutfits, onlyKinds, packOutfit, outfitWords, cleanCraft, KIND_WORDS, type PieceKind, type Piece } from "../rules/outfit";
import { theirPun, type PunMake, type TheirCraft } from "../rules/punish";
import { defOf, state } from "../rules/engine";
import { Field } from "./rules";

const val = (e: Event): string => (e.currentTarget as HTMLInputElement).value;
const ticked = (e: Event): boolean => (e.currentTarget as HTMLInputElement).checked;
interface CraftOpt { key: string; name: string; item: string; groups: string[]; }
// your crafts (yours to use, private ones too), and theirs (only what they've not made private)
const mine = (): CraftOpt[] => myCrafts(true).map((c) => ({ key: "m" + c.i, name: c.name + (c.priv ? " (private)" : ""), item: c.item, groups: c.groups }));
const theirs = (mn: number): (CraftOpt & { i: number; cn: string })[] => {
  const t = mn > 0 ? theirPun(mn) : null;
  return (t ? t.crafts : []).map((c: TheirCraft) => ({ key: "t" + c.i, i: c.i, cn: c.name, name: c.name, item: c.item, groups: c.groups }));
};
const slotLabel = (g: string): string => { const s = itemGroups().find((x) => x.id === g); return s ? s.label : g; };

// ── one thing, one slot ──
// (mn: 0 you, a member number them, -1 a Deed you're writin' (made on theirs when they sign)). from: worn | named | craft | theirs
export function OneSource(props: { mn: number; m: PunMake; put: (x: PunMake) => void; groups: { id: string; label: string }[]; worn?: boolean }) {
  const { mn, m, put, groups } = props, g = typeof m.group === "string" ? m.group : "", from = String(m.from || (props.worn === false ? "named" : "worn"));
  const mc = mine(), tc = mn > 0 ? theirs(mn) : [], fits = (c: CraftOpt): boolean => !g || c.groups.includes(g);
  const pickMine = (key: string): void => {
    const c = mc.find((x) => x.key === key), raw = c ? ((W.Player as any).Crafting || [])[Number(key.slice(1))] : null, cc = raw ? cleanCraft(raw, me()) : null;
    if (!c || !cc) return;
    put({ from: "craft", craft: cc, cn: c.name, group: c.groups.includes(g) ? g : c.groups[0] });
  };
  const pickTheirs = (key: string): void => { const c = tc.find((x) => x.key === key); if (c) put({ from: "theirs", ci: c.i, cn: c.cn, group: c.groups.includes(g) ? g : c.groups[0] }); };
  const chosenMine = from === "craft" ? mc.find((c) => c.name === m.cn) : undefined;
  const chosenTheirs = from === "theirs" ? tc.find((c) => c.i === m.ci) : undefined;
  return (
    <div>
      <label class="field"><span>Where</span>
        <select aria-label="Where" value={g} onChange={(e) => put({ group: val(e) })}>
          <option value="">(pick a slot)</option>{groups.map((x) => <option value={x.id}>{x.label}</option>)}
        </select></label>
      {props.worn !== false && <label class="tick"><input type="radio" name="gearfrom" checked={from === "worn"} onChange={() => put({ from: "worn" })} /> What {mn ? "they're" : "you're"} wearin' there {mn === -1 ? "when they sign" : "now"}, just as it is</label>}
      <label class="tick"><input type="radio" name="gearfrom" checked={from === "craft"} onChange={() => put({ from: "craft" })} /> A craft from your crafting list</label>
      {mn > 0 && <label class="tick"><input type="radio" name="gearfrom" checked={from === "theirs"} onChange={() => put({ from: "theirs" })} /> A craft from their crafting list{!tc.length ? " (none they've shared, or their Deed hasn't said yet)" : ""}</label>}
      <label class="tick"><input type="radio" name="gearfrom" checked={from === "named"} onChange={() => put({ from: "named" })} /> A thing by its game name</label>
      {from === "named" && <label class="field"><span>Its game name</span><input value={String(m.asset || "")} maxLength={60} placeholder="e.g. BallGag" onInput={(e) => put({ asset: val(e) })} /></label>}
      {from === "craft" && (mc.length ? <label class="field"><span>Your craft</span>
        <select aria-label="Your craft" value={chosenMine ? chosenMine.key : ""} onChange={(e) => pickMine(val(e))}>
          <option value="">(pick one)</option>{mc.filter(fits).map((c) => <option value={c.key}>{c.name} · {c.item}</option>)}
        </select></label> : <p class="muted">Your crafting list is empty (or nothin' in it is gear that goes on).</p>)}
      {from === "theirs" && tc.length > 0 && <label class="field"><span>Their craft</span>
        <select aria-label="Their craft" value={chosenTheirs ? chosenTheirs.key : ""} onChange={(e) => pickTheirs(val(e))}>
          <option value="">(pick one)</option>{tc.filter(fits).map((c) => <option value={c.key}>{c.name} · {c.item}</option>)}
        </select></label>}
      {(from === "craft" || from === "theirs") && g && <p class="muted">Crafts that go on {slotLabel(g)}{g ? "" : " (pick one: the slot follows it)"}. Its own lock's left off: this says what locks it.
        A craft made in LSCG with "cursed" or "enchanted" in its name starts that LSCG curse from {mn ? "their" : "your"} own LSCG, if {mn ? "they've" : "you've"} let its maker.</p>}
    </div>
  );
}

// ── a whole outfit ──
// from: worn (what they're wearin' when it's made) | code (pasted, or one you've kept); kinds: which sorts of it
export function OutfitSource(props: { mn: number; m: PunMake; put: (x: PunMake) => void; worn?: boolean; wornWords?: string }) {
  const { mn, m, put } = props, from = String(m.from || "code"), kinds = (Array.isArray(m.kinds) ? m.kinds : ["item", "cloth"]) as PieceKind[];
  const [paste, setPaste] = useState(""), [kept, setKept] = useState(""), [said, setSaid] = useState("");
  const list = keptOutfits();
  const take = (r: { pieces: Piece[]; skipped: number; why: string }, where: string): void => {
    if (!r.pieces.length) { setSaid(r.why); put({ code: "" }); return; }
    put({ from: "code", code: packOutfit(r.pieces) });
    setSaid("Read " + where + ": " + outfitWords(r.pieces) + (r.skipped ? " (" + r.skipped + " left out: the game doesn't know them, or there were too many)" : "") + ".");
  };
  const pieces = from === "code" && typeof m.code === "string" && m.code ? onlyKinds(readOutfit(m.code).pieces, kinds) : [];
  const tick = (k: PieceKind, on: boolean): void => put({ kinds: on ? [...new Set([...kinds, k])] : kinds.filter((x) => x !== k) });
  return (
    <div>
      {props.worn !== false && <label class="tick"><input type="radio" name="outfrom" checked={from === "worn"} onChange={() => put({ from: "worn" })} /> {props.wornWords || ("What " + (mn ? "they're" : "you're") + " wearin' " + (mn === -1 ? "when they sign" : "now"))}</label>}
      <label class="tick"><input type="radio" name="outfrom" checked={from === "code"} onChange={() => put({ from: "code" })} /> An outfit: a code, or one you've kept</label>
      {from === "code" && <div>
        <label class="field"><span>Paste an outfit code</span>
          <textarea rows={3} aria-label="Outfit code" value={paste} placeholder="The game's, BCX's, LSCG's, MBS's or WCE's" onInput={(e) => setPaste((e.currentTarget as HTMLTextAreaElement).value)} /></label>
        <div class="row"><button class="btn" disabled={!paste.trim()} onClick={() => take(readOutfit(paste), "the code")}>Read it</button></div>
        {list.length > 0 && <label class="field"><span>Or one you've kept</span>
          <span class="row"><select aria-label="One you've kept" value={kept} onChange={(e) => setKept(val(e))}>
            <option value="">(pick one)</option><option value="worn">what you've on now</option>
            {list.map((k) => <option value={k.id}>{k.from}: {k.label}</option>)}
          </select><button class="btn" disabled={!kept} onClick={() => take(keptOutfit(kept), kept === "worn" ? "what you've on" : "that outfit")}>Use it</button></span></label>}
        {!list.length && <div class="row"><button class="btn" onClick={() => take(keptOutfit("worn"), "what you've on")}>Use what you've on now</button></div>}
      </div>}
      <div class="field"><span>Which of it</span><div class="row">
        {(["item", "cloth", "body"] as PieceKind[]).map((k) => <label class="tick"><input type="checkbox" checked={kinds.includes(k)} onChange={(e) => tick(k, ticked(e))} /> {KIND_WORDS[k]}</label>)}
      </div></div>
      {said && <p class="muted">{said}</p>}
      {pieces.length > 0 && <p class="muted">Goes on: {pieces.slice(0, 14).map((p) => p.item.name).join(", ")}{pieces.length > 14 ? ", and " + (pieces.length - 14) + " more" : ""}.</p>}
      <p class="muted">Your LSCG outfit collection, MBS's wheel outfits and your wardrobe are only read, never changed.</p>
    </div>
  );
}

// ── a shift owed ──
const DRONES = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];
export function ShiftFields(props: { m: PunMake; put: (x: PunMake) => void }) {
  const s = (props.m.shift && typeof props.m.shift === "object" ? props.m.shift : {}) as Record<string, unknown>;
  const set = (x: Record<string, unknown>): void => props.put({ shift: { kind: "stock", dkind: "labour", mins: 60, dress: true, pauses: 1, early: true, ...s, ...x } });
  const kind = String(s.kind || "stock");
  return (
    <div>
      <div class="row">
        <label>As <select aria-label="Shift as" value={kind} onChange={(e) => set({ kind: val(e) })}>
          <option value="stock">livestock</option><option value="hand">a farmhand</option><option value="drone">a drone</option></select></label>
        {kind === "drone" && <select aria-label="Drone kind" value={String(s.dkind || "labour")} onChange={(e) => set({ dkind: val(e) })}>{DRONES.map((d) => <option value={d}>{d}</option>)}</select>}
        <label><input type="number" aria-label="Shift minutes" min={15} max={720} size={5} value={String(s.mins || 60)} onInput={(e) => set({ mins: Number(val(e)) })} /> minutes worked</label>
      </div>
      <div class="row">
        <label>Pauses <input type="number" aria-label="Pauses" min={0} max={5} size={3} value={String(s.pauses ?? 1)} onInput={(e) => set({ pauses: Number(val(e)) })} /></label>
        <label class="tick"><input type="checkbox" checked={s.early !== false} onChange={(e) => set({ early: ticked(e) })} /> leavin' early breaks "Keep your shifts" (what's left is still owed)</label>
        {kind !== "drone" && <label class="tick"><input type="checkbox" checked={s.dress !== false} onChange={(e) => set({ dress: ticked(e) })} /> the farm dresses them for it</label>}
      </div>
      <p class="muted">It clocks them in by itself the next time they're on the farm (or they clock in on their Shifts page). Time only counts while they're on; the safeword ends it.</p>
    </div>
  );
}

// ── a forced rule's own settings ──
export function RuleSetFields(props: { rule: string; mn: number; m: PunMake; put: (x: PunMake) => void }) {
  const d = defOf(props.rule);
  if (!d || !d.settings.length) return null;
  const rset = (props.m.rset && typeof props.m.rset === "object" ? props.m.rset : {}) as Record<string, unknown>;
  const base = props.mn ? {} : state(props.rule).set;
  return (
    <div>
      <p class="muted">Its settings while it's forced (left as they are: {props.mn ? "the rule's own" : "yours now"}):</p>
      {d.settings.map((x) => <Field s={x} v={rset[x.id] ?? base[x.id] ?? x.def} off={false} on={(v) => props.put({ rset: { ...rset, [x.id]: v } })} />)}
    </div>
  );
}
