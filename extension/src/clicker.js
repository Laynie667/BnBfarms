/* WHAT'S IN THIS FILE (clicker.js)
   CLICKER TRAININ' (Dec 25, Laynie: "I love the clicker training"). Off till they switch it on. A clicker's sharp double
   tick, heard on their own computer, when somebody they let says one of their click words in the room (*click* unless
   they pick their own), or clicks at them (/click <name>, or the 🔘 by their bars). Who may: their owner and lovers
   always; their whitelist and friends, or anybody, if they say; the farm girl unless they say not.
   Every click counts: it's a little love (with needs on), and the more they've heard, the deeper it's gone in:
   new to it, learnin' it (10), trained to it (50), and at 150 conditioned, where each click stirs them a little too (if
   they let the farm stir them up, and unless they say not here).
*/
import { LS, onAccount } from "./acct.js";
import { makeMsg } from "../../shared/protocol.js";
import { BOT_MEMBER } from "./config.js";

const W = window;
const KEY = "fhc-clicker";
export const CLICK_WORDS_DEFAULT = "*click*, *clicks*";
export const CLICK_RANKS = [[0, "new to the click"], [10, "learnin' the click"], [50, "trained to the click"], [150, "conditioned to the click"]];
const BOT = BOT_MEMBER;
let ctx = null;
const C = { n: 0, by: {}, sentAt: {}, heardAt: 0, ac: null };
export const clickState = C;
const P = () => (ctx && ctx.prefs && ctx.prefs()) || {};
const me = () => (W.Player && Number(W.Player.MemberNumber)) || 0;
export const clickOn = () => !!P().clickOn;
const charOf = (mn) => (W.ChatRoomCharacter || []).find((c) => c && Number(c.MemberNumber) === Number(mn)) || null;
const nameOf = (Ch) => { try { return String((typeof W.CharacterNickname === "function" ? W.CharacterNickname(Ch) : "") || Ch.Nickname || Ch.Name || "somebody"); } catch (e) { return String((Ch && (Ch.Nickname || Ch.Name)) || "somebody"); } };

function load() { let s = null; try { s = JSON.parse(LS.getItem(KEY) || "null"); } catch (e) { s = null; } C.n = s && Number(s.n) > 0 ? Math.floor(Number(s.n)) : 0; C.by = s && s.by && typeof s.by === "object" ? s.by : {}; }
function save() { try { LS.setItem(KEY, JSON.stringify({ n: C.n, by: C.by })); } catch (e) { /* fine */ } }
export const clickRank = (n) => { let r = CLICK_RANKS[0][1]; for (const [at, w] of CLICK_RANKS) if ((n == null ? C.n : n) >= at) r = w; return r; };

// who may click them
export function mayClick(mn) {
  const Pl = W.Player; mn = Number(mn);
  if (!Pl || !mn) return false;
  if (mn === me()) return !!P().clickSelf;
  if ((Pl.BlackList || []).includes(mn)) return false;
  if (mn === BOT) return P().clickFarm !== false;
  if (Pl.Ownership && Number(Pl.Ownership.MemberNumber) === mn) return true;
  if ((Pl.Lovership || []).some((l) => l && Number(l.MemberNumber) === mn)) return true;
  const who = P().clickWho || "love";
  if (who === "any") return true;
  if (who === "white") return (Pl.WhiteList || []).includes(mn) || (Pl.FriendList || []).includes(mn);
  return false;
}
export const clickTakes = () => clickOn();

// how many click words a message has in it (the out-of-character bits in round brackets left out)
const words = () => String(P().clickWords == null ? CLICK_WORDS_DEFAULT : P().clickWords).split(",").map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 2).slice(0, 12);
export function clickCount(text) {
  const t = String(text || "").replace(/\([^)]*\)/g, " ").toLowerCase(); let n = 0;
  for (const w of words()) { let i = t.indexOf(w); while (i >= 0 && n < 3) { n++; i = t.indexOf(w, i + w.length); } }
  return Math.min(3, n);
}

// the sound: a box clicker's tongue snappin' down and back, made right here (no file fetched)
export function clickSound(n) {
  const vol = Math.max(0, Math.min(100, P().clickVol == null ? 70 : Number(P().clickVol))) / 100;
  if (!vol || !n) return false;
  try {
    const AC = W.AudioContext || W.webkitAudioContext; if (!AC) return false;
    C.ac = C.ac || new AC();
    if (C.ac.state === "suspended" && C.ac.resume) C.ac.resume();
    const ac = C.ac;
    for (let i = 0; i < Math.min(3, n); i++) {
      const t0 = ac.currentTime + 0.02 + i * 0.17;
      for (const [dt, f, g] of [[0, 3300, 1], [0.04, 2300, 0.55]]) {
        const len = Math.floor(ac.sampleRate * 0.012), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let j = 0; j < len; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 4);
        const src = ac.createBufferSource(); src.buffer = buf;
        const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 3;
        const gn = ac.createGain(); gn.gain.value = vol * g * 1.6;
        src.connect(bp); bp.connect(gn); gn.connect(ac.destination); src.start(t0 + dt);
      }
    }
    return true;
  } catch (e) { return false; }
}

// heard: the sound, the count, a little love, and once it's gone deep, a little stir
export function clickHeard(n, by) {
  if (!clickOn() || !n || !mayClick(by)) return false;
  n = Math.min(3, Math.max(1, Math.floor(n)));
  if (Date.now() - C.heardAt < 600) return false;   // (one click, heard twice over: the word and the click both)
  C.heardAt = Date.now();
  clickSound(n);
  const was = clickRank();
  C.n += n; C.by[by] = (Number(C.by[by]) || 0) + n; save();
  try { if (ctx.give) ctx.give("love", 0.02 * n, by); } catch (e) { /* fine */ }
  const now = clickRank();
  if (now !== was) ctx.toChat("🔘 " + (now === "conditioned to the click" ? "You're conditioned to the click now: it goes straight through you, every time." : now === "trained to the click" ? "You're trained to the click now: you hear it and you know you've been good." : "You're learnin' the click: the sound's startin' to mean somethin'."), "#c9a35b", true);
  if (C.n >= 150 && P().clickStir !== false && ctx.arouse) { try { ctx.arouse({ add: 3 * n, cap: 90 }); } catch (e) { /* fine */ } }
  return true;
}
// a message in the room: click words from somebody they let
export function clickChat(data) {
  if (!clickOn() || !data || typeof data.Content !== "string") return;
  const T = data.Type, from = Number(data.Sender) || 0;
  if (!["Chat", "Emote", "Action", "Whisper"].includes(T) || !from || data.Content === "FarmhandMsg") return;
  let text = data.Content;
  if (T === "Action") { const b = (data.Dictionary || []).find((e) => e && e.Tag === "Beep" && typeof e.Text === "string"); text = b ? b.Text : (/^\*/.test(text) ? text : ""); }
  const n = clickCount(text); if (n) clickHeard(n, from);
}
// clickin' at somebody: the room sees it, their Companion hears it
const CLICK_LINES = ["%n points a clicker at %t and presses it", "%n's clicker goes off at %t", "%n clicks a clicker at %t", "%n holds up a clicker to %t and presses"];
export function clickAt(mn, n) {
  const Ch = charOf(mn); if (!Ch) return "They're not here.";
  if (Number(mn) === me()) return "Click at somebody else.";
  if (Date.now() - (C.sentAt[mn] || 0) < 4000) return "Give 'em a moment between clicks.";
  C.sentAt[mn] = Date.now();
  n = Math.min(3, Math.max(1, Math.floor(Number(n) || 1)));
  const line = CLICK_LINES[Math.floor(Math.random() * CLICK_LINES.length)].replace("%n", nameOf(W.Player)).replace("%t", nameOf(Ch)) + (n === 2 ? ", twice." : n === 3 ? ", three times." : ".");
  try { W.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + line }); W.ServerSend("ChatRoomChat", makeMsg("click", { n }, Number(mn))); } catch (e) { return "Not in a room."; }
  return "";
}
export function onClickMsg(m) { if (m && m.type === "click" && m.from !== me()) clickHeard(Number(m.n) || 1, m.from); }
// /click <name or number> [1-3]
export function clickCmd(arg) {
  const a = String(arg || "").trim().split(/\s+/).filter(Boolean);
  if (!a.length) return "🔘 /click <name or number> [1-3]: click a clicker at somebody. " + (clickOn() ? "You've heard " + C.n + " click" + (C.n === 1 ? "" : "s") + ": " + clickRank() + "." : "Your own clicker trainin' is off (⚙ Settings › 🍽 Needs and clicker).");
  let n = 1; if (/^[1-3]$/.test(a[a.length - 1]) && a.length > 1) n = Number(a.pop());
  const q = a.join(" ").toLowerCase(), list = W.ChatRoomCharacter || [];
  const Ch = list.find((c) => c && String(c.MemberNumber) === q) || list.find((c) => c && nameOf(c).toLowerCase() === q) || list.find((c) => c && String(c.Name || "").toLowerCase() === q) || list.find((c) => c && nameOf(c).toLowerCase().startsWith(q));
  if (!Ch) return "🔘 Nobody here called that.";
  return clickAt(Ch.MemberNumber, n);
}
export function initClicker(c) {
  ctx = c; load();
  onAccount(() => load());
  if (c.mod) { try { c.mod.hookFunction("ChatRoomMessage", 0, (args, next) => { try { clickChat(args[0]); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* fine */ } }
}
export function clickForget() { C.n = 0; C.by = {}; save(); }
