/* WHAT'S IN THIS FILE (ui/settings.tsx)
   SETTINGS: the window's colours, and how the Deed is doin' (the server's clock, what came over from the Dispensary).
   Who may do what (readin' your Ledger among it) is on Ties now (ui/ties.tsx).
*/
import { st, save } from "../store";
import { VERSION } from "../config";
import { serverKnown } from "../clock";
import { UP_FROM } from "../ladder";
import { say, presetName } from "../perms";
import { when } from "./fmt";
import { draw, go } from "./nav";

export function SettingsScreen() {
  const S = st();
  const flip = (k: "themed" | "light"): void => { S[k] = !S[k]; save(); draw(); };
  return (
    <div>
      <div class="card">
        <h2>⚖️ Who may do what</h2>
        <p class="muted">Your preset: {presetName()}. Readin' your Ledger: {UP_FROM[say("ledger").min].toLowerCase()} (your owner{S.stock ? " and the farm" : ""} always).</p>
        <button class="btn" onClick={() => go({ id: "ties", title: "Ties" })}>Open Ties</button>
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
