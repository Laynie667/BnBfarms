/* WHAT'S IN THIS FILE (duel.ts)
   THE DUEL SCREEN (Dec 26; Laynie: "let the dice rolls show openly, with all the fan fare of a ... battle going kinky").
   Super dice drawn as a duel of our own over the room: the two face to face across a "VS", each with a nerve bar (the
   die they last rolled, out of 100: it drains as their dice shrink) and a pip for every round they've taken. The die
   in the middle tumbles before it lands; banners for a round's start, a fall, the forfeit paid, and the end.
   • The two playin' see it with a Roll button when it's their turn. Anybody else in the room with the Deed sees it too
     (the roller's Deed tells the room), theirs to close, or to switch off on the Dice page.
   • Against the house (a punishment's dice), the house sits across from them.
   • The words for the room go as ever (dice.ts): this is only the drawin'.
   • (Dec 26) The dice kit on it: on your turn, a button for each piece (used if you hold one, else bought and used);
     off your turn, a shop to stock up. In free play it's all free. Free play and hard mode show at the top.
*/
import { W, me } from "./game";

export interface DuelSide { mn: number; name: string; nerve: number; won: number; }
export interface DuelEv {
  g: string; kind: "start" | "roll" | "down" | "over" | "kit";   // (kit: somethin' from the dice kit, used)
  mode?: "free" | "hard";                   // (free play: nothin' on it; hard: the match's loser pays every round)
  a: DuelSide; b: DuelSide; r: number; rounds: number;
  by: number; sides: number; n: number;     // the roll just made (by 0: none)
  next: number; nextSides: number;          // who rolls next, and what (0: nobody)
  banner: string; sub: string;              // the big words, and the small ones under them
}
const D = (): Document => W.document as Document;
let el: HTMLDivElement | null = null, cur: DuelEv | null = null, curMine = false, actEl: HTMLElement | null = null, shopOpen = false, mineG = "", spin: ReturnType<typeof setInterval> | null = null, fade: ReturnType<typeof setTimeout> | null = null;
let rollCb: ((g: string) => void) | null = null, watchCb: () => boolean = () => true;
// (the dice kit, Dec 26: what you could use on your turn, and usin' it)
// (n: how many you hold; price: what one costs here, "" in free play; canBuy: the purse runs to it)
export interface DuelTool { k: string; label: string; n: number; title: string; price?: string; free?: boolean; canBuy?: boolean; }
export interface DuelKit { busy: boolean; list: DuelTool[]; free?: boolean; }
let toolsCb: ((g: string) => DuelKit) | null = null, toolCb: ((g: string, k: string, mode: "use" | "buy") => string) | null = null;
const closed = new Set<string>();
export function initDuel(onRoll: (g: string) => void, watching: () => boolean, tools?: (g: string) => DuelKit, onTool?: (g: string, k: string, mode: "use" | "buy") => string): void {
  rollCb = onRoll; watchCb = watching; toolsCb = tools || null; toolCb = onTool || null;
}

const CSS = "#deed-duel{position:fixed;z-index:62;font:13px/1.3 sans-serif;color:#f6e9ff;background:linear-gradient(160deg,rgba(40,10,48,.94),rgba(12,4,22,.94));border:2px solid #c45ad6;border-radius:12px;box-shadow:0 0 24px rgba(196,90,214,.55);padding:10px 12px 12px;user-select:none}"
  + "#deed-duel .top{display:flex;align-items:center;gap:8px}#deed-duel .rd{flex:1;text-align:center;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e6b3ef}"
  + "#deed-duel .x{background:none;border:0;color:#e6b3ef;cursor:pointer;font-size:15px}"
  + "#deed-duel .ring{display:flex;align-items:stretch;gap:8px;margin-top:6px}#deed-duel .vs{align-self:center;font:italic 900 22px sans-serif;color:#ff7ad9;text-shadow:0 0 8px #ff2fb4}"
  + "#deed-duel .pl{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(230,179,239,.35);border-radius:8px;padding:6px 8px;transition:box-shadow .3s}"
  + "#deed-duel .pl.turn{box-shadow:0 0 0 2px #ffd36e,0 0 12px #ffd36e}#deed-duel .pl.down{animation:deedDuelShake .5s;background:rgba(255,40,90,.25)}"
  + "#deed-duel .pl.champ{box-shadow:0 0 0 2px #ffd36e,0 0 18px #ffb43c;background:rgba(255,200,80,.16)}#deed-duel .pl.beat{opacity:.55;filter:saturate(.5)}"
  + "#deed-duel .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#deed-duel .bar{height:8px;border-radius:4px;background:rgba(0,0,0,.5);margin:5px 0 3px;overflow:hidden}"
  + "#deed-duel .bar i{display:block;height:100%;border-radius:4px;transition:width .6s ease;background:linear-gradient(90deg,#ff3d7f,#ffb347)}#deed-duel .bar i.hi{background:linear-gradient(90deg,#4fe08a,#b6f36a)}"
  + "#deed-duel .bar i.mid{background:linear-gradient(90deg,#ffd36e,#ffb347)}#deed-duel .ner{font-size:11px;color:#e6b3ef}#deed-duel .pips{font-size:12px;letter-spacing:2px;color:#ff7ad9}"
  + "#deed-duel .mid{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:8px}"
  + "#deed-duel .die{min-width:64px;height:64px;border-radius:14px;display:flex;align-items:center;justify-content:center;font:900 30px sans-serif;color:#2a0a33;background:#fff4fb;box-shadow:inset 0 -4px 0 #e2b6ea,0 0 14px rgba(255,122,217,.6)}"
  + "#deed-duel .die.spin{animation:deedDuelSpin .18s linear infinite}#deed-duel .die.land{animation:deedDuelLand .35s ease-out}#deed-duel .die.one{background:#ff3d7f;color:#fff;box-shadow:0 0 24px #ff2fb4}"
  + "#deed-duel .dn{font-size:11px;color:#e6b3ef;text-align:center}#deed-duel .ban{margin-top:8px;text-align:center;font:900 17px sans-serif;letter-spacing:.04em;color:#ffd36e;text-shadow:0 0 8px rgba(255,180,60,.7)}"
  + "#deed-duel .ban.pop{animation:deedDuelPop .45s ease-out}#deed-duel .sub{text-align:center;font-size:12px;color:#f6e9ff;margin-top:2px;min-height:15px}"
  + "#deed-duel .kit{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:8px}#deed-duel .kit button{padding:3px 7px;border-radius:6px;border:1px solid #c45ad6;background:rgba(196,90,214,.18);color:#f6e9ff;cursor:pointer;font:600 11px sans-serif}"
  + "#deed-duel .kit button:disabled{opacity:.45;cursor:default}#deed-duel .kit .why{flex-basis:100%;text-align:center;font-size:11px;color:#ffb3c7}"
  + "#deed-duel .kit button.buy{border-style:dashed;background:rgba(255,211,110,.12)}#deed-duel .kit button.free{border-color:#4fe08a;background:rgba(79,224,138,.15)}"
  + "#deed-duel .shop{display:block;margin:8px auto 0;padding:3px 10px;border-radius:6px;border:1px solid #c45ad6;background:none;color:#e6b3ef;cursor:pointer;font:600 11px sans-serif}"
  + "#deed-duel .mode{display:inline-block;margin-left:6px;padding:0 5px;border-radius:4px;font-weight:700;letter-spacing:.06em}#deed-duel .mode.hard{background:#ff3d7f;color:#fff}#deed-duel .mode.free{background:#4fe08a;color:#0c2a16}"
  + "#deed-duel .go{margin-top:8px;width:100%;padding:7px;border-radius:8px;border:0;cursor:pointer;font:700 14px sans-serif;color:#2a0a33;background:linear-gradient(90deg,#ffd36e,#ff7ad9);box-shadow:0 0 12px rgba(255,122,217,.7)}"
  + "@keyframes deedDuelSpin{0%{transform:rotate(-8deg) scale(.96)}50%{transform:rotate(8deg) scale(1.04)}100%{transform:rotate(-8deg) scale(.96)}}"
  + "@keyframes deedDuelLand{0%{transform:scale(1.5)}70%{transform:scale(.92)}100%{transform:scale(1)}}"
  + "@keyframes deedDuelPop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}"
  + "@keyframes deedDuelShake{0%,100%{transform:none}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}";

const h = (tag: string, cls: string, text?: string): HTMLElement => { const e = D().createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function style(): void {
  if (D().getElementById("deed-duel-css")) return;
  const s = D().createElement("style"); s.id = "deed-duel-css"; s.textContent = CSS; (D().head || D().body).appendChild(s);
}
// over the room's middle (the left half of the game's canvas: the chat has the right)
function place(): void {
  if (!el) return;
  const c = D().getElementById("MainCanvas");
  const r = c ? c.getBoundingClientRect() : { left: 0, top: 0, width: (W.innerWidth as number) || 1200, height: 600 };
  const w = Math.max(280, Math.min(440, r.width * 0.42));
  el.style.width = w + "px"; el.style.left = Math.round(r.left + r.width / 4 - w / 2) + "px"; el.style.top = Math.round(r.top + 10) + "px";
}
function plate(s: DuelSide, turn: boolean, down: boolean, end = ""): HTMLElement {
  const p = h("div", "pl" + (turn ? " turn" : "") + (down ? " down" : "") + (end ? " " + end : ""));
  p.appendChild(h("div", "nm", s.name));
  const bar = h("div", "bar"), fill = h("i", s.nerve > 60 ? "hi" : s.nerve > 25 ? "mid" : "") as HTMLElement;
  fill.style.width = Math.max(2, Math.min(100, s.nerve)) + "%"; bar.appendChild(fill); p.appendChild(bar);
  p.appendChild(h("div", "ner", "nerve " + s.nerve + "/100"));
  p.appendChild(h("div", "pips", s.won ? "\u2665".repeat(Math.min(10, s.won)) : "\u00a0"));
  return p;
}
export function duelHide(g?: string): void {
  if (g && cur && cur.g !== g) return;
  if (spin) { clearInterval(spin); spin = null; }
  if (fade) { clearTimeout(fade); fade = null; }
  if (el) { try { el.remove(); } catch (e) { /* fine */ } }
  el = null; cur = null; actEl = null;
}
export const duelNow = (): DuelEv | null => cur;
// close it (this game stays closed till the Dice page opens it again)
export function duelClose(g: string): void { closed.add(g); duelHide(g); }
export function duelOpen(g: string): void { closed.delete(g); }
// mine: one of the two playin' (only they get the Roll button)
export function duelShow(ev: DuelEv, mine: boolean): void {
  if (closed.has(ev.g) || W.CurrentScreen !== "ChatRoom" || !D().body) return;
  if (!mine && !watchCb()) return;
  if (!mine && cur && mineG && cur.g === mineG && ev.g !== mineG) return;   // (their own duel first)
  style();
  if (mine) mineG = ev.g;
  cur = ev;
  if (fade) { clearTimeout(fade); fade = null; }
  if (!el) { el = D().createElement("div") as HTMLDivElement; el.id = "deed-duel"; D().body.appendChild(el); }
  place();
  el.textContent = "";
  const over = ev.kind === "over", top = h("div", "top"), x = h("button", "x", "\u2715") as HTMLButtonElement;
  const rd = h("div", "rd", "\u{1F3B2} Super dice \u00b7 " + (over ? "match over" : "round " + Math.min(ev.r, ev.rounds) + " of " + ev.rounds));
  if (ev.mode) rd.appendChild(h("span", "mode " + ev.mode, ev.mode === "free" ? "free play" : "hard mode"));
  x.title = "Close"; x.onclick = () => duelClose(ev.g);
  top.appendChild(rd); top.appendChild(x); el.appendChild(top);
  const ring = h("div", "ring"), fell = ev.kind === "down" ? ev.by : 0;
  // (at the end, the winner's plate shines and the loser's dims; a draw: neither)
  const endA = over && ev.a.won !== ev.b.won ? (ev.a.won > ev.b.won ? "champ" : "beat") : "", endB = endA === "champ" ? "beat" : endA === "beat" ? "champ" : "";
  ring.appendChild(plate(ev.a, ev.next === ev.a.mn && !over, fell === ev.a.mn, endA)); ring.appendChild(h("div", "vs", "VS")); ring.appendChild(plate(ev.b, ev.next === ev.b.mn && !over, fell === ev.b.mn, endB));
  el.appendChild(ring);
  const mid = h("div", "mid"), dieBox = h("div", ""), rolledNow = !!(ev.by && ev.n), die = h("div", "die", over ? "\u{1F3C6}" : rolledNow ? "" : "?");
  dieBox.appendChild(die); dieBox.appendChild(h("div", "dn", over ? "" : rolledNow ? "1d" + ev.sides : ev.nextSides ? "next: 1d" + ev.nextSides : ""));
  mid.appendChild(dieBox); el.appendChild(mid);
  const ban = h("div", "ban", ev.banner), sub = h("div", "sub", ev.sub);
  el.appendChild(ban); el.appendChild(sub);
  curMine = mine; actEl = h("div", "act"); el.appendChild(actEl); fillAct(actEl, ev, mine, "");
  // the die: it tumbles, then lands (a 1 lands hot)
  if (spin) { clearInterval(spin); spin = null; }
  if (ev.by && ev.n) {
    const t0 = Date.now(), s = Math.max(2, ev.sides);
    die.classList.add("spin"); ban.style.visibility = "hidden"; sub.style.visibility = "hidden";
    spin = setInterval(() => {
      if (Date.now() - t0 < 850) { die.textContent = String(1 + Math.floor(Math.random() * s)); return; }
      if (spin) clearInterval(spin); spin = null;
      die.textContent = String(ev.n); die.classList.remove("spin"); die.classList.add("land"); if (ev.n === 1) die.classList.add("one");
      ban.style.visibility = ""; sub.style.visibility = ""; ban.classList.add("pop");
    }, 60);
  } else ban.classList.add("pop");
  if (over) fade = setTimeout(() => duelHide(ev.g), 30000);
}
// the kit and the Roll button: on your turn, a button for each piece (held: used; else bought and used); off your turn,
// a shop to stock up (not in free play, where it's all free anyway)
function fillAct(box: HTMLElement, ev: DuelEv, mine: boolean, said: string): void {
  box.textContent = "";
  if (!mine || ev.kind === "over" || !rollCb || ev.next === -1) return;
  const t = toolsCb ? toolsCb(ev.g) : { busy: false, list: [] as DuelTool[] }, turn = ev.next === me();
  const why = h("div", "why", said);
  const tap = (x: DuelTool, mode: "use" | "buy"): void => {
    const w = toolCb ? toolCb(ev.g, x.k, mode) : "";
    if (actEl === box && cur) fillAct(box, cur, curMine, w);
  };
  if (turn && t.list.length) {
    const row = h("div", "kit");
    for (const x of t.list) {
      const use = t.free || x.n > 0, kb = h("button", t.free ? "free" : use ? "" : "buy", x.label + (t.free ? " \u00b7 free" : use ? " \u00d7" + x.n : " \u00b7 " + (x.price || ""))) as HTMLButtonElement;
      kb.title = x.title + (t.free ? " Free play: it costs nothin'." : use ? "" : " You hold none: this buys one (" + (x.price || "") + ") and uses it.");
      kb.disabled = t.busy || (!use && !x.canBuy);
      kb.onclick = () => tap(x, "use");
      row.appendChild(kb);
    }
    row.appendChild(why); box.appendChild(row);
  } else if (!turn && t.list.length && !t.free) {
    const sb = h("button", "shop", shopOpen ? "\u{1F6D2} Close the shop" : "\u{1F6D2} Stock up for your turn") as HTMLButtonElement;
    sb.onclick = () => { shopOpen = !shopOpen; fillAct(box, ev, mine, ""); };
    box.appendChild(sb);
    if (shopOpen) {
      const row = h("div", "kit");
      for (const x of t.list) {
        const kb = h("button", "buy", "Buy " + x.label + " \u00b7 " + (x.price || "") + (x.n ? " (" + x.n + ")" : "")) as HTMLButtonElement;
        kb.title = x.title; kb.disabled = t.busy || !x.canBuy;
        kb.onclick = () => tap(x, "buy");
        row.appendChild(kb);
      }
      row.appendChild(why); box.appendChild(row);
    } else if (said) box.appendChild(why);
  } else if (said) box.appendChild(why);
  if (turn) {
    const b = h("button", "go", t.busy ? "\u23f3 Waitin' on the farm..." : "\u{1F3B2} Roll 1d" + ev.nextSides) as HTMLButtonElement;
    b.disabled = t.busy;
    b.onclick = () => { b.disabled = true; if (rollCb) rollCb(ev.g); };
    box.appendChild(b);
  }
}
// what you hold or can buy changed (a buy, the farm's answer): the kit and the Roll button drawn again, nothin' else
export function duelRefresh(said = ""): void {
  if (el && cur && actEl) fillAct(actEl, cur, curMine, said);
}
// (the room screen left, or the game's over and gone: tidy)
export function duelTick(): void {
  if (el && W.CurrentScreen !== "ChatRoom") duelHide();
  else if (el) place();
}
