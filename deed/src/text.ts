/* WHAT'S IN THIS FILE (text.ts)
   THE ONE PLACE THE DEED'S WORDS MEET THE PAGE. Everythin' the Deed shows, in its window or in your chat, goes in as
   text, never as page code: the window is drawn by Preact, which sets text as text, and a note in your chat is built
   here, as a text node in a <div>. A test reads every file in deed/src and fails if any other file builds page code
   from a string.
   Text that comes from somebody else (a name, a reason, anything in a message) is also cut to length and cleared of
   control characters before it's kept.
*/
import { W } from "./game";

// control characters out (newlines and tabs stay), then cut to length
export function clip(s: unknown, n: number): string {
  return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, "").slice(0, n);
}
// one line: newlines and runs of spaces become single spaces
export function oneLine(s: unknown, n: number): string {
  return clip(s, n * 2).replace(/\s+/g, " ").trim().slice(0, n);
}

// a line in your chat only you see: always built as a text node (the one place the Deed makes chat lines)
function local(text: string, css: string): boolean {
  try {
    if (typeof W.ChatRoomSendLocal !== "function" || W.CurrentScreen !== "ChatRoom") return false;
    const d = W.document.createElement("div");
    d.style.cssText = css + ";white-space:pre-wrap";
    d.textContent = text;
    W.ChatRoomSendLocal(d.outerHTML);
    return true;
  } catch (e) { return false; }
}
// a note in your chat only you see
export function note(text: string, color?: string): boolean {
  return local("📜 " + clip(text, 2000), "color:" + (color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : "#c9a35b"));
}
// in a voice of its own (Listen to my voice): quoted, purple, in italics
export const voice = (text: string): boolean => local("\u201c" + oneLine(text, 200) + "\u201d", "color:#a67fd4;font-style:italic");
