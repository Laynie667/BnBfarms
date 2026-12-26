/* WHAT'S IN THIS FILE (notes.ts)
   THE NOTEBOOK (Dec 25, from BCX's praise, scold and notes; Laynie: "need a much higher messages character cap for
   longer messages. We could have a report button/command that when pressed makes them say it out loud to the room.")
   Praise, a scold, or a note, written in your Ledger's notebook by whoever has the say-so ("Write in your notebook", a
   lover's to start with), or by you. Up to 4,000 letters each; the newest 60 are kept, 80,000 letters in all. They're
   kept on your account under their own key, so a long one doesn't make every other save bigger.
   READ IT OUT: whoever has "Make you read a note out loud" (a keyholder's to start with), or whoever wrote it, has your
   Deed say it to the room: who wrote it first, then the note, in pieces the server takes (it won't carry more than
   1,000 letters a message), a couple of seconds apart. Your safeword stops a readin' halfway (outside hardcore).
   Readin' them is the Ledger's say-so; a private Deed's writer sees only the notes they wrote (private.ts).
   Whispers, for those without the Deed: !praise <text>, !scold <text>, !note <text>, !readout (the newest), !readout 3.
*/
import { W, me, myName, nameOf, who, isMember } from "./game";
import { now } from "./clock";
import { clip, note, oneLine } from "./text";
import { add } from "./ledger";
import { may } from "./perms";
import { hardOn } from "./ring";
import { onlyTheirs } from "./private";
import { sendTo, type Msg } from "./wire";
import { sayAsDeed } from "./rules/speech";
import { changed } from "./store";

export type NoteKind = "praise" | "scold" | "note";
export interface Note { id: string; t: number; by: number; k: NoteKind; text: string; read: number; }
export const NOTE_MAX = 4000, NOTES_KEPT = 60, NOTES_ALL = 80000, PIECE = 950;
export const NOTE_WORDS: Record<NoteKind, string> = { praise: "praise", scold: "a scoldin'", note: "a note" };
export const NOTE_ICON: Record<NoteKind, string> = { praise: "\u{1F31F}", scold: "\u{1F4A2}", note: "\u{1F4DD}" };
const KINDS: NoteKind[] = ["praise", "scold", "note"];
export const NOTES_KEY = "FarmhandDeedNotes";

// ── kept on the account, under their own key ──
let list: Note[] | null = null;
const localKey = (): string => "fdeed-notes-" + me();
function clean(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : null)).filter((x): x is Record<string, unknown> => !!x).map((o) => ({
    id: typeof o.id === "string" && /^[a-z0-9]{4,16}$/.test(o.id) ? o.id : Math.random().toString(36).slice(2, 10),
    t: typeof o.t === "number" && isFinite(o.t) ? o.t : 0, by: isMember(o.by) ? (o.by as number) : 0,
    k: KINDS.includes(o.k as NoteKind) ? (o.k as NoteKind) : "note", text: clip(o.text, NOTE_MAX), read: typeof o.read === "number" && o.read > 0 ? Math.floor(o.read) : 0,
  })).filter((n) => n.text).slice(-NOTES_KEPT);
}
function loadNotes(): Note[] {
  try {
    const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[NOTES_KEY];
    if (typeof raw === "string" && raw && W.LZString) { const txt = W.LZString.decompressFromBase64(raw); if (txt) return clean(JSON.parse(txt)); }
  } catch (e) { /* the browser's copy, then */ }
  try { return clean(JSON.parse(String(W.localStorage.getItem(localKey())))); } catch (e) { return []; }
}
export const notes = (): Note[] => (list = list || loadNotes());
function saveNotes(): void {
  const l = notes();
  while (l.length > NOTES_KEPT || (l.length > 1 && l.reduce((s, n) => s + n.text.length, 0) > NOTES_ALL)) l.shift();
  try { W.localStorage.setItem(localKey(), JSON.stringify(l)); } catch (e) { /* fine */ }
  try {
    if (W.Player && W.Player.ExtensionSettings && W.LZString && typeof W.ServerPlayerExtensionSettingsSync === "function") {
      W.Player.ExtensionSettings[NOTES_KEY] = W.LZString.compressToBase64(JSON.stringify(l));
      W.ServerPlayerExtensionSettingsSync(NOTES_KEY);
    }
  } catch (e) { console.warn("[Deed] couldn't save your notebook:", e); }
  changed();
}
export function resetNotes(): void { list = null; }   // (a new account in the same tab)

const short = (t: string, n = 80): string => { const o = oneLine(t, 4000); return o.length > n ? o.slice(0, n - 1) + "\u2026" : o; };

// ── writin' one ──
export function write(by: number, k: NoteKind, text: string): string {
  const body = String(text || "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, NOTE_MAX);
  if (!KINDS.includes(k)) return "Praise, a scoldin', or a note.";
  if (body.length < 2) return "Write somethin' first.";
  if (by !== me() && !may(by, "notes")) return "Their Deed doesn't let you write in their notebook.";
  if (by === me() && !may(by, "notes")) return "You've given away your say over your notebook.";
  const n: Note = { id: Math.random().toString(36).slice(2, 10), t: now(), by, k, text: body, read: 0 };
  notes().push(n);
  saveNotes();
  add(by, "note", (by === me() ? "wrote " : "") + NOTE_WORDS[k] + ": \u201c" + short(body) + "\u201d", true);
  if (by !== me()) note(NOTE_ICON[k] + " " + who(by) + " wrote you " + NOTE_WORDS[k] + ":\n" + short(body, 600) + (body.length > 600 ? " (the rest's in your Ledger's notebook)" : ""));
  return "";
}
export function drop(by: number, id: string): string {
  const l = notes(), i = l.findIndex((n) => n.id === id);
  if (i < 0) return "There's no such note.";
  const n = l[i];
  if (by !== n.by && !may(by, "notes")) return "Only whoever wrote it, or somebody with the say over the notebook, takes it out.";
  l.splice(i, 1); saveNotes();
  add(by, "note", "took out " + NOTE_WORDS[n.k] + (n.by !== by ? " " + nameOf(n.by) + " wrote" : "") + ": \u201c" + short(n.text, 40) + "\u201d", true);
  if (by !== me()) note("\u{1F4D3} " + who(by) + " took " + NOTE_WORDS[n.k] + " out of your notebook.");
  return "";
}

// ── read it out ──
// in pieces the server takes, cut where a sentence ends (or a word, or anywhere at the last)
export function pieces(text: string, max = PIECE): string[] {
  const out: string[] = [];
  let rest = text.replace(/\s*\n+\s*/g, " ").replace(/\s{2,}/g, " ").trim();
  while (rest.length > max) {
    const head = rest.slice(0, max);
    let cut = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
    cut = cut > max * 0.4 ? cut + 1 : head.lastIndexOf(" ");
    if (cut < max * 0.4) cut = max;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}
let reading: ReturnType<typeof setTimeout>[] = [];
export const readingNow = (): boolean => reading.length > 0;
export function readOut(by: number, which: string | number): string {
  const l = notes();
  const n = typeof which === "number" ? l[l.length - Math.max(1, Math.floor(which))] : l.find((x) => x.id === which);
  if (!n) return typeof which === "number" ? "There's no note that far back." : "There's no such note.";
  if (by !== me() && by !== n.by && !may(by, "readout")) return "Their Deed doesn't let you make them read notes out.";
  if (!W.ChatRoomData || typeof W.ServerSend !== "function") return "They're not in a room.";
  if (reading.length) return "They're readin' one out already.";
  const send = (o: object): void => sayAsDeed(() => W.ServerSend!("ChatRoomChat", o));
  const intro = myName() + " reads out " + NOTE_WORDS[n.k] + " " + (n.by === me() ? "they wrote themself" : nameOf(n.by) + " wrote for them") + ":";
  send({ Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: intro }] });
  const ps = pieces(n.text);
  ps.forEach((p, i) => { reading.push(setTimeout(() => { send({ Content: p, Type: "Chat" }); if (i === ps.length - 1) reading = []; }, 1200 + i * 2200)); });
  n.read++; saveNotes();
  add(by, "note", (by === me() ? "read out " : "had you read out ") + NOTE_WORDS[n.k] + ": \u201c" + short(n.text, 40) + "\u201d", true);
  if (by !== me()) note("\u{1F4E3} " + who(by) + " has you read out " + NOTE_WORDS[n.k] + " " + (n.by === by ? "they" : nameOf(n.by)) + " wrote.");
  return "";
}
export function notesSafeword(): boolean {
  if (!reading.length || hardOn()) return false;
  for (const t of reading) clearTimeout(t);
  reading = [];
  return true;
}

// ── from somebody else's Deed ──
export interface TheirNotes { at: number; list: Note[]; no: boolean; }
const theirs: Record<number, TheirNotes> = {};
const askedAt: Record<number, number> = {};
export const theirNotes = (mn: number): TheirNotes | null => theirs[mn] || null;
export const askNotes = (mn: number): boolean => { askedAt[mn] = Date.now(); return sendTo(mn, "deedNotesAsk", {}); };
export interface NoteAnswer { at: number; ok: boolean; why: string; }
const answers: Record<number, NoteAnswer> = {};
export const noteAnswer = (mn: number): NoteAnswer | null => answers[mn] || null;
// (each of these asks for their notebook back too: their answer brings it)
export const sendNote = (mn: number, k: NoteKind, text: string): boolean => { askedAt[mn] = Date.now(); delete answers[mn]; return sendTo(mn, "deedNote", { k, text: String(text).slice(0, NOTE_MAX) }); };
export const sendReadOut = (mn: number, id: string): boolean => { askedAt[mn] = Date.now(); delete answers[mn]; return sendTo(mn, "deedNoteRead", { id }); };
export const sendDrop = (mn: number, id: string): boolean => { askedAt[mn] = Date.now(); delete answers[mn]; return sendTo(mn, "deedNoteDrop", { id }); };

export function onNoteMsg(m: Msg): boolean {
  const from = m.from;
  const reply = (why: string, list?: boolean): void => { sendTo(from, "deedNoteSaid", { ok: !why, why }); if (list && may(from, "ledger")) sendList(from); };
  switch (m.type) {
    case "deedNote": reply(write(from, m.k as NoteKind, String(m.text || "")), true); return true;
    case "deedNoteRead": reply(readOut(from, String(m.id || ""))); return true;
    case "deedNoteDrop": reply(drop(from, String(m.id || "")), true); return true;
    case "deedNotesAsk":
      if (!may(from, "ledger")) { sendTo(from, "deedNotesNo", {}); return true; }
      sendList(from); return true;
    case "deedNotes": {
      if (!askedAt[from] || Date.now() - askedAt[from] > 60000) return true;
      theirs[from] = { at: now(), no: false, list: clean(m.list) };
      changed(); return true;
    }
    case "deedNotesNo": if (askedAt[from]) { theirs[from] = { at: now(), no: true, list: [] }; changed(); } return true;
    case "deedNoteSaid": if (askedAt[from]) { answers[from] = { at: Date.now(), ok: m.ok === true, why: oneLine(m.why, 200) }; changed(); } return true;
  }
  return false;
}
function sendList(mn: number): void {
  sendTo(mn, "deedNotes", { list: onlyTheirs(notes(), mn, (n) => n.by === mn).slice(-30) });
}

// ── whispers, for those without the Deed ──
export function readNoteWhisper(from: number, text: string): string | null {
  const m = /^\s*!(praise|scold|note|readout)\b\s*([\s\S]*)$/i.exec(text || "");
  if (!m) return null;
  const k = m[1].toLowerCase(), rest = m[2].trim();
  if (k === "readout") {
    const n = /^\d{1,2}$/.test(rest) ? Number(rest) : 1;
    return readOut(from, n) || "\u{1F4E3} Readin' it out.";
  }
  return write(from, k as NoteKind, rest) || NOTE_ICON[k as NoteKind] + " Written in their notebook.";
}
