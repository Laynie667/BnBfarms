/* WHAT'S IN THIS FILE (ui/settings.tsx)
   SETTINGS: who else reads your Ledger (frozen while you're in hardcore), the window's colours, and how the Deed is
   doin' (the server's clock, what came over from the Dispensary).
*/
import { me } from "../game";
import { st, save, type Readers } from "../store";
import { VERSION } from "../config";
import { serverKnown } from "../clock";
import { add } from "../ledger";
import { READER_CHOICES } from "../ladder";
import { hardOn } from "../ring";
import { when } from "./fmt";
import { draw } from "./nav";

export function SettingsScreen() {
  const S = st(), locked = hardOn();
  const setReaders = (v: string): void => {
    const c = READER_CHOICES.find((x) => x.id === v);
    if (!c || locked || c.id === S.readers) return;
    S.readers = c.id as Readers;
    add(me(), "set", "who reads your Ledger: " + c.label);
  };
  const flip = (k: "themed" | "light"): void => { S[k] = !S[k]; save(); draw(); };
  return (
    <div>
      <div class="card">
        <h2>📖 Who reads your Ledger</h2>
        <p class="muted">Always: you, your owner{S.stock ? ", and the farm with its proprietors (you're farm stock)" : ", and the farm with its proprietors if you're ever farm stock"}.</p>
        <select aria-label="Who else reads your Ledger" value={S.readers} disabled={locked} onChange={(e) => setReaders((e.currentTarget as HTMLSelectElement).value)}>
          {READER_CHOICES.map((c) => <option value={c.id}>{c.label}</option>)}
        </select>
        {locked && <p class="muted">Locked while you're in hardcore.</p>}
        <p class="muted">Whoever reads it is written in it too, so you always know who's looked.</p>
      </div>
      <div class="card">
        <h2>🎨 The window</h2>
        <label class="tick"><input type="checkbox" checked={S.light} onChange={() => flip("light")} /><span>The light version of the farm's colours</span></label>
        <label class="tick"><input type="checkbox" checked={S.themed} onChange={() => flip("themed")} /><span>Follow the Themed add-on's colours instead (if you run it)</span></label>
      </div>
      <div class="card">
        <h2>🌾 About</h2>
        <p class="muted">The Farmhand's Deed v{VERSION}. {serverKnown() ? "Times run on the server's clock." : "Waitin' for the server's clock: nothin' that lets go on a date does till it's here."}
          {S.moved ? " Your keys and hardcore came over from the Dispensary " + when(S.moved) + "." : ""}</p>
      </div>
    </div>
  );
}
