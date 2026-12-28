/* WHAT'S IN THIS FILE (say.js)
   How the Dispensary talks. A local note only you see, and a line to the room sent from your OWN game (the way LSCG's
   drugs do it), so the farm girl doesn't have to narrate every dose through her one busy line (Laynie, Nov 17:
   "anything to make the farmgirls load a little lighter").
*/
const W = window;
export const inRoom = () => W.CurrentScreen === "ChatRoom" && typeof W.ServerSend === "function";
export const myName = () => { const P = W.Player || {}; return String(P.Nickname || P.Name || "Somebody"); };
export function nameOf(mn) {
  const C = (W.ChatRoomCharacter || []).find((c) => c && c.MemberNumber === mn);
  return C ? String(C.Nickname || C.Name || "somebody") : "somebody";
}
// (Dec 28, seen live: two players' Let-Downs posted the very same line one right after the other, each Dispensary
// pickin' on its own) a line somebody's just had in the room isn't picked again: its words, the longest stretch round
// the %t's and such, are looked for in the last 30 lines of the chat
function roomLately() {
  try { const log = W.document && W.document.getElementById && W.document.getElementById("TextAreaChatLog"); if (!log) return "";
    const el = log.querySelectorAll(".ChatMessage"); let s = ""; for (let k = Math.max(0, el.length - 30); k < el.length; k++) s += " " + el[k].textContent; return s; } catch (e) { return ""; }
}
const coreOf = (t) => t.split(/%[a-z]/).map((x) => x.trim()).sort((x, y) => y.length - x.length)[0] || "";
export const pick = (a) => {
  if (a && a.length > 2 && a.every((x) => typeof x === "string")) {
    const seen = roomLately();
    if (seen) { const fresh = a.filter((t) => { const c = coreOf(t); return c.length < 16 || !seen.includes(c); }); if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)]; }
  }
  return a[Math.floor(Math.random() * a.length)];
};
export const fill = (t, v) => String(t).replace(/%t/g, myName()).replace(/%b/g, (v && v.by) || "somebody").replace(/%d/g, (v && v.dose) || "a dose");

// only you see it: text always goes in as text
export function local(text, color) {
  try {
    if (typeof W.ChatRoomSendLocal !== "function" || W.CurrentScreen !== "ChatRoom") return false;
    const d = W.document.createElement("div");
    d.style.cssText = "color:" + (color || "#c79bd8") + ";white-space:pre-wrap";
    d.textContent = "💉 " + text;
    W.ChatRoomSendLocal(d.outerHTML);
    return true;
  } catch (e) { return false; }
}

// the room sees it, as narration (no name in front)
export function action(text) {
  if (!inRoom() || !text) return false;
  const msg = String(text).slice(0, 900);
  try {
    W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [
      { Tag: "Beep", Text: "msg" }, { Tag: "发送私聊", Text: "msg" }, { Tag: "Biep", Text: "msg" }, { Tag: "Sonner", Text: "msg" },
      { Tag: "msg", Text: msg },
    ] });
    return true;
  } catch (e) { return false; }
}
