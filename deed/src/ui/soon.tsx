/* WHAT'S IN THIS FILE (ui/soon.tsx)
   A tile that isn't built yet: what it'll be.
*/
import { TILES } from "./menu";

export function SoonScreen(props: { name: string }) {
  const t = TILES.find((x) => x.name === props.name);
  return (
    <div class="card">
      <div class="big" aria-hidden="true">{t ? t.icon : "🌾"}</div>
      <h2>{t ? t.name : props.name}</h2>
      <p>{t && t.what ? t.what : ""}</p>
      <p class="muted">Comin' later: the Deed's bein' built a piece at a time, and this piece isn't in yet.</p>
    </div>
  );
}
