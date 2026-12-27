/* WHAT'S IN THIS FILE (ui/window.tsx)
   THE DEED'S WINDOW, over the game: BC+'s shape in the farm's colours. Dragged by its title bar; back (or Esc),
   minimise, maximise and close; on a phone it fills the screen, like the Companion's Settings. It sits in its own
   shadow DOM, and keys pressed in it stay in it (the game doesn't take your typin' for the chat).
*/
import { render } from "preact";
import { W } from "../game";
import { st, save } from "../store";
import { CSS } from "./theme";
import { ui, setRedraw, back, backToProfile, current, MENU, type Screen } from "./nav";
import { MenuScreen } from "./menu";
import { KeysScreen } from "./keys";
import { LedgerScreen } from "./ledger";
import { SettingsScreen } from "./settings";
import { TiesScreen } from "./ties";
import { SoonScreen } from "./soon";
import { TheirsScreen } from "./theirs";
import { TheirSetsScreen } from "./theirsets";
import { ChangelogScreen } from "./changelog";
import { RuleBookScreen, RuleScreen, RuleWhenScreen } from "./rules";
import { PunishScreen } from "./punish";
import { DeedsScreen, DeedScreen } from "./deeds";
import { TallyScreen } from "./tally";
import { RoomsScreen } from "./rooms";
import { OrdersScreen } from "./orders";
import { BrandScreen } from "./brand";
import { ShiftsScreen } from "./shifts";
import { DiceScreen } from "./dice";

let host: HTMLDivElement | null = null, mount: HTMLDivElement | null = null;
let closed: () => void = () => {};
export function whenClosed(f: () => void): void { closed = f; }

const phone = (): boolean => {
  const w = W.innerWidth || 1024;
  let coarse = false;
  try { coarse = typeof W.matchMedia === "function" && W.matchMedia("(pointer:coarse)").matches; } catch (e) { coarse = false; }
  return w < 700 || (coarse && w < 1000);
};
function place(): void {
  const vw = W.innerWidth || 1024, vh = W.innerHeight || 768, saved = st().win;
  ui.w = Math.min(saved ? saved.w : 760, vw * 0.96);
  ui.h = Math.min(saved ? saved.h : 620, vh * 0.92);
  ui.x = saved ? Math.max(0, Math.min(saved.x, vw - 120)) : Math.max(8, (vw - ui.w) / 2);
  ui.y = saved ? Math.max(0, Math.min(saved.y, vh - 60)) : Math.max(8, (vh - ui.h) / 2);
}

function drag(e: PointerEvent): void {
  if (ui.max || phone()) return;
  const sx = e.clientX, sy = e.clientY, ox = ui.x, oy = ui.y;
  const move = (ev: PointerEvent): void => {
    ui.x = Math.max(0, Math.min((W.innerWidth || 1024) - 120, ox + ev.clientX - sx));
    ui.y = Math.max(0, Math.min((W.innerHeight || 768) - 44, oy + ev.clientY - sy));
    draw();
  };
  const up = (): void => {
    W.removeEventListener("pointermove", move); W.removeEventListener("pointerup", up);
    st().win = { x: ui.x, y: ui.y, w: ui.w, h: ui.h }; save();
  };
  W.addEventListener("pointermove", move); W.addEventListener("pointerup", up);
  e.preventDefault();
}

function Body(props: { s: Screen }) {
  const s = props.s;
  switch (s.id) {
    case "keys": return <KeysScreen />;
    case "ledger": return <LedgerScreen />;
    case "settings": return <SettingsScreen />;
    case "ties": return <TiesScreen />;
    case "rules": return <RuleBookScreen mn={Number(s.arg) || 0} />;
    case "rule": return <RuleScreen arg={String(s.arg || "")} />;
    case "rulewhen": return <RuleWhenScreen mn={Number(s.arg) || 0} />;
    case "punish": return <PunishScreen mn={Number(s.arg) || 0} />;
    case "deeds": return <DeedsScreen mn={Number(s.arg) || 0} />;
    case "deed": return <DeedScreen id={String(s.arg || "")} />;
    case "soon": return <SoonScreen name={String(s.arg || "")} />;
    case "theirs": return <TheirsScreen mn={Number(s.arg) || 0} />;
    case "sets": return <TheirSetsScreen mn={Number(s.arg) || 0} />;
    case "changelog": return <ChangelogScreen />;
    case "tally": return <TallyScreen />;
    case "rooms": return <RoomsScreen />;
    case "orders": return <OrdersScreen />;
    case "brand": return <BrandScreen />;
    case "shifts": return <ShiftsScreen />;
    case "dice": return <DiceScreen pick={typeof s.arg === "number" ? s.arg : 0} />;
    default: return <MenuScreen />;
  }
}

function App() {
  const S = st(), cur = current(), deep = ui.stack.length > 1;
  const cls = "fd" + (S.light ? " light" : "") + (S.themed ? " themed" : "") + (ui.max ? " max" : "") + (phone() ? " phone" : "") + (ui.min ? " min" : "");
  return (
    <div class={cls} style={{ left: ui.x + "px", top: ui.y + "px", width: ui.w + "px", height: ui.h + "px" }} role="dialog" aria-label="The Farmhand's Deed">
      <div class="bar">
        {deep && <button title={backToProfile() ? "Back to their profile (Esc)" : "Back (Esc)"} aria-label="Back" onClick={back}>←</button>}
        <span class="brand" title="The Farmhand's Deed">{deep ? "🌾 Deed" : "🌾 The Farmhand's Deed"}</span>
        <span class="where">{cur.title}</span>
        <span class="grip" onPointerDown={drag}></span>
        <button title={ui.min ? "Restore" : "Minimise"} aria-label="Minimise" onClick={() => { ui.min = !ui.min; draw(); }}>–</button>
        <button title={ui.max ? "Restore size" : "Maximise"} aria-label="Maximise" onClick={() => { ui.max = !ui.max; ui.min = false; draw(); }}>□</button>
        <button title="Close" aria-label="Close" onClick={closeWindow}>✕</button>
      </div>
      <main><Body s={cur} key={ui.stack.length + ":" + cur.id + ":" + String(cur.arg || "")} /></main>
    </div>
  );
}

export function draw(): void { if (host && mount) render(<App />, mount); }
export const windowOpen = (): boolean => !!host;

export function openWindow(first?: Screen, from?: number): void {
  if (!host) {
    host = W.document.createElement("div");
    host.id = "farmhand-deed";
    const root = host.attachShadow({ mode: "open" });
    const style = W.document.createElement("style");
    style.textContent = CSS;
    root.appendChild(style);
    mount = W.document.createElement("div");
    root.appendChild(mount);
    // keys pressed in the window are the window's (Esc: one screen back)
    for (const ev of ["keydown", "keyup", "keypress"]) host.addEventListener(ev, (e) => {
      e.stopPropagation();
      if (ev === "keydown" && (e as KeyboardEvent).key === "Escape") { e.preventDefault(); back(); }
    });
    W.document.body.appendChild(host);
    place();
  }
  ui.open = true; ui.min = false; ui.from = from || 0;
  ui.stack = first && first.id !== "menu" ? [MENU, first] : [MENU];
  draw();
}
export function closeWindow(): void {
  ui.open = false; ui.from = 0;
  if (host) { if (mount) render(null, mount); host.remove(); host = null; mount = null; }
  try { closed(); } catch (e) { /* fine */ }
}
setRedraw(draw, closeWindow, (mn) => {
  try {
    const C = (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn);
    if (C && typeof W.InformationSheetLoadCharacter === "function") W.InformationSheetLoadCharacter(C);
  } catch (e) { /* fine: back in the room */ }
});
