/* WHAT'S IN THIS FILE (rules/speech.ts)
   THE SPEECH RULES (Rule book, batch 1): BCX's and BC+'s, merged.
   • Checks: forbidden words, words you must say, doll talk, say at least, only set phrases, only sounds, speakin' out
     loud, emotes, whisperin', titles. Enforced, the message doesn't go: it stays in your box (unless "Retype it" is on)
     and you're told why. Logged, it goes, and the break's written down.
   • Changes: swapped words, no shouting, speak like your animal, faltering speech, garbled speech. They simply happen.
   • Whispers to you: kept from you, if they're from below who you may hear.
   OOC (in brackets) is never checked, never changed, never stopped, and a message that's only OOC always goes: the
   safeword, beeps and OOC are never the Rule book's to take. Commands are left alone too.
   How: the game builds every chat, whisper and emote you send in ChatRoomGenerateChatRoomChatMessage, from what you
   typed (before any gag garbles it). The rules read and change it there; a stopped message is marked and dropped at
   ServerSend, and its local copy (a whisper's) isn't shown.
*/
import { W, me, nameOf, isMember, type Mod } from "../game";
import { register, holds, enforced, logged, setting, settingAll, breach, reachable } from "./engine";
import { rankOf } from "../ladder";
import { ix } from "../ranks";
import type { Rank } from "../ranks";
import type { RuleDef } from "./types";
import { note } from "../text";
import { mooify, tongueSpeak, ANIMALS } from "../../../shared/noises.js";

// ── OOC: the parts in brackets, left alone ──
type Part = { text: string; ooc: boolean };
export function parts(s: string): Part[] {
  let ranges: { start: number; length: number }[] = [];
  try { if (typeof W.SpeechGetOOCRanges === "function") ranges = [...W.SpeechGetOOCRanges(s)]; else throw 0; } catch (e) {
    ranges = []; const re = /\([^)]*\)?/g; let m: RegExpExecArray | null;
    while ((m = re.exec(s))) ranges.push({ start: m.index, length: m[0].length });
  }
  ranges.sort((a, b) => a.start - b.start);
  const out: Part[] = []; let pos = 0;
  for (const r of ranges) { if (r.start > pos) out.push({ text: s.slice(pos, r.start), ooc: false }); out.push({ text: s.slice(r.start, r.start + r.length), ooc: true }); pos = r.start + r.length; }
  if (pos < s.length) out.push({ text: s.slice(pos), ooc: false });
  return out;
}
export const spoken = (s: string): string => parts(s).filter((p) => !p.ooc).map((p) => p.text).join(" ").replace(/\s+/g, " ").trim();
export const hasOOC = (s: string): boolean => parts(s).some((p) => p.ooc);
export const onlyOOC = (s: string): boolean => hasOOC(s) && !/[\p{L}\p{N}]/u.test(spoken(s));
const onSpoken = (s: string, f: (t: string) => string): string => parts(s).map((p) => (p.ooc || !/\S/.test(p.text) ? p.text : f(p.text))).join("");
const esc = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const hasWord = (text: string, w: string): boolean => new RegExp("(^|[^\\p{L}\\p{N}])" + esc(w) + "($|[^\\p{L}\\p{N}])", "iu").test(text);
const wordsOf = (text: string): string[] => text.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}'-]/gu, "")).filter((w) => w.length > 0);
const plain = (t: string): string => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();

const animalOpts = ANIMALS.map((a: string) => ({ id: a, label: a[0].toUpperCase() + a.slice(1) }));
const RANK_OPTS = [{ id: "owner", label: "your owner" }, { id: "key", label: "keyholders" }, { id: "lover", label: "lovers" }, { id: "mistress", label: "mistresses" }, { id: "white", label: "your whitelist" }, { id: "friend", label: "friends" }];
const S = (d: Omit<RuleDef, "group" | "from"> & { from?: string }): RuleDef => ({ group: "speech", from: "both", ...d });
export const SPEECH: RuleDef[] = [
  S({ id: "speech.banned", name: "Forbidden words", about: "Words you may not say.", canEnforce: true, canLog: true,
    settings: [{ id: "words", kind: "words", label: "Forbidden words", def: [], maxLen: 60, maxItems: 40 }, { id: "emotes", kind: "toggle", label: "In emotes too", def: false }] }),
  S({ id: "speech.must", name: "Words you must say", about: "Every message needs one of these words in it.", canEnforce: true, canLog: true,
    settings: [{ id: "words", kind: "words", label: "Words (one of them)", def: ["Miss"], maxLen: 60, maxItems: 20 }, { id: "emotes", kind: "toggle", label: "In emotes too", def: false }] }),
  S({ id: "speech.doll", name: "Doll talk", about: "Short words, few of them.", canEnforce: true, canLog: true,
    settings: [{ id: "words", kind: "number", label: "Most words a message", def: 5, min: 1, max: 30 }, { id: "len", kind: "number", label: "Most letters a word", def: 6, min: 2, max: 20 }] }),
  S({ id: "speech.least", name: "Say at least", about: "No one-word answers: every message has at least this many words.", canEnforce: true, canLog: true, from: "BC+",
    settings: [{ id: "words", kind: "number", label: "Fewest words a message", def: 5, min: 2, max: 30 }] }),
  S({ id: "speech.phrases", name: "Only set phrases", about: "You may say these, and nothin' else.", canEnforce: true, canLog: true,
    settings: [{ id: "phrases", kind: "words", label: "Phrases", def: ["Yes Miss", "No Miss", "Thank you Miss", "Please Miss"], maxLen: 120, maxItems: 30 }] }),
  S({ id: "speech.sounds", name: "Only sounds", about: "Nothin' but these sounds, stretched as long as you like (moo, mooooo).", canEnforce: true, canLog: true, from: "BCX",
    settings: [{ id: "sounds", kind: "words", label: "Sounds", def: ["moo"], maxLen: 20, maxItems: 10 }] }),
  S({ id: "speech.talk", name: "Speakin' out loud", about: "No talkin' to the room, or only now and then. Whispers and emotes aren't counted.", canEnforce: true, canLog: true, from: "BCX",
    settings: [{ id: "mode", kind: "choice", label: "Out loud", def: "never", options: [{ id: "never", label: "never" }, { id: "limit", label: "only now and then" }] },
      { id: "per", kind: "number", label: "Messages a minute, now and then", def: 2, min: 1, max: 30 }] }),
  S({ id: "speech.emote", name: "Emotes", about: "No emotes (*kneels*), or only now and then.", canEnforce: true, canLog: true,
    settings: [{ id: "mode", kind: "choice", label: "Emotes", def: "never", options: [{ id: "never", label: "never" }, { id: "limit", label: "only now and then" }] },
      { id: "per", kind: "number", label: "Emotes a minute, now and then", def: 2, min: 1, max: 30 }] }),
  S({ id: "speech.whisper", name: "Whisperin'", about: "Whisper only to those you're allowed to.", canEnforce: true, canLog: true,
    settings: [{ id: "rank", kind: "choice", label: "You may whisper to", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }] }),
  S({ id: "speech.title", name: "Titles", about: "Talk to them, or about them, and their title comes with it.", canEnforce: true, canLog: true, from: "BCX",
    settings: [{ id: "titles", kind: "pairs", label: "Member number, then their title", def: [], maxLen: 30, maxItems: 20, hint: "221397 → Miss", memberKeys: true }] }),
  S({ id: "speech.swap", name: "Swapped words", about: "Say one word, and another comes out.", canEnforce: false, canLog: false,
    settings: [{ id: "pairs", kind: "pairs", label: "Word, then what comes out", def: [["I", "this one"], ["me", "this one"]], maxLen: 40, maxItems: 30 }] }),
  S({ id: "speech.shout", name: "No shoutin'", about: "ALL CAPS comes out quiet.", canEnforce: true, canLog: true, from: "BC+", settings: [] }),
  S({ id: "speech.animal", name: "Speak like your animal", about: "Your words come out as your animal's noises, some or all of them.", canEnforce: false, canLog: false,
    settings: [{ id: "animal", kind: "choice", label: "Animal", def: "cow", options: animalOpts },
      { id: "share", kind: "number", label: "How much of it (percent)", def: 50, min: 5, max: 100 }] }),
  S({ id: "speech.falter", name: "Falterin' speech", about: "W-words c-come out st-stutterin'.", canEnforce: false, canLog: false,
    settings: [{ id: "how", kind: "choice", label: "How badly", def: "2", options: [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "4", label: "barely gets it out" }] }] }),
  S({ id: "speech.garble", name: "Garbled speech", about: "You sound gagged, even when you're not.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "level", kind: "number", label: "How gagged (1 to 20)", def: 5, min: 1, max: 20 }] }),
  S({ id: "speech.hear", name: "Whispers to you", about: "Whispers from those below who you may hear are kept from you. A whisper with OOC in it always reaches you.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "rank", kind: "choice", label: "You hear whispers from", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }] }),
  S({ id: "speech.ooc", name: "No OOC", about: "No talkin' out of character (in brackets), or only while you're gagged. Whispers to your owner, keyholders and the farm always go, and your safeword lifts it, even in hardcore.",
    canEnforce: true, canLog: true, talk: true,
    settings: [{ id: "when", kind: "choice", label: "No OOC", def: "always", options: [{ id: "always", label: "at all" }, { id: "gagged", label: "while you're gagged" }] }] }),
  S({ id: "speech.beepOut", name: "Beeps you send", about: "No beeps, or beeps with no words in them. Your owner, keyholders and the farm can always be beeped, and your safeword lifts it, even in hardcore.",
    canEnforce: true, canLog: true, talk: true,
    settings: [{ id: "mode", kind: "choice", label: "Beeps", def: "none", options: [{ id: "none", label: "none" }, { id: "plain", label: "with no words in them" }] },
      { id: "rank", kind: "choice", label: "Except to", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }] }),
  S({ id: "speech.beepIn", name: "Beeps to you", about: "Beeps from below who you may hear are kept from you. Your owner, keyholders and the farm always get through, and your safeword lifts it, even in hardcore.",
    canEnforce: false, canLog: false, talk: true, from: "BCX",
    settings: [{ id: "rank", kind: "choice", label: "You get beeps from", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
      { id: "tell", kind: "toggle", label: "Tell them their beep didn't reach you", def: true }] }),
  S({ id: "speech.retype", name: "Retype it", about: "When a rule stops a message, it's wiped from your box: type it again, properly.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
];
register(...SPEECH);

// who counts as "allowed" (a place on your ladder, or named)
function allowed(id: string, mn: number): boolean {
  if (!isMember(mn)) return false;
  if (reachable(mn)) return true;
  if ((setting<number[]>(id, "members") || []).includes(mn)) return true;
  const r = rankOf(mn), min = setting<string>(id, "rank") as Rank;
  return r !== "blocked" && ix(r) <= ix(min);
}
const recent: Record<string, number[]> = { "speech.talk": [], "speech.emote": [] };
const tooMany = (id: string): boolean => { const t = Date.now(), l = (recent[id] = recent[id].filter((x) => t - x < 60000)); return setting<string>(id, "mode") !== "limit" || l.length >= setting<number>(id, "per"); };
const nameIn = (text: string, mn: number): boolean => { const n = nameOf(mn); return n !== "#" + mn && n.length > 1 && hasWord(text, n); };
const collapse = (w: string): string => w.toLowerCase().replace(/[^\p{L}]/gu, "").replace(/(\p{L})\1+/gu, "$1");

// what a message breaks: the first rule, and why, in a few words (null: nothin')
const gagged = (): boolean => { const P = W.Player; try { return !!P && typeof P.CanTalk === "function" && !P.CanTalk(); } catch (e) { return false; } };
// OOC, when "No OOC" holds: whispers to those you can always reach go (and whispers are judged when the game knows who to)
export function oocWhy(type: string, msg: string, target: number): string | null {
  if (!holds("speech.ooc") || (type !== "Chat" && type !== "Whisper") || !hasOOC(msg)) return null;
  if (setting("speech.ooc", "when") === "gagged" && !gagged()) return null;
  if (type === "Whisper" && reachable(target)) return null;
  return setting("speech.ooc", "when") === "gagged" ? "no OOC while you're gagged" : "no OOC";
}
// other rules' say on what you may say (greet the room first): asked after OOC, like the speech rules
type Hit = { id: string; why: string; force?: boolean };   // force: it stops you whatever (a punishment's, not a rule's)
type Extra = (type: string, msg: string, target: number) => Hit | null;
const extras: Extra[] = [];
export function addCheck(f: Extra): void { extras.push(f); }
export function check(type: string, msg: string, target: number): Hit | null {
  if (type === "Chat" && (enforced("speech.ooc") || logged("speech.ooc"))) { const w = oocWhy(type, msg, target); if (w) return { id: "speech.ooc", why: w }; }
  if (onlyOOC(msg)) return null;
  for (const f of extras) { try { const r = f(type, msg, target); if (r) return r; } catch (e) { /* fine */ } }
  const said = spoken(msg), emote = type === "Emote";
  if (!said) return null;
  const tests: [string, () => string | null][] = [
    ["speech.banned", () => { if (emote && !setting("speech.banned", "emotes")) return null; const w = (settingAll<string[]>("speech.banned", "words") || []).find((x) => hasWord(said, x)); return w ? "you may not say \u201c" + w + "\u201d" : null; }],
    ["speech.must", () => { if (emote && !setting("speech.must", "emotes")) return null; const l = setting<string[]>("speech.must", "words") || []; return l.length && !l.some((x) => hasWord(said, x)) ? "it needs one of: " + l.join(", ") : null; }],
    ["speech.talk", () => (type === "Chat" && tooMany("speech.talk") ? (setting("speech.talk", "mode") === "never" ? "you may not speak out loud (whisper, or use brackets for OOC)" : "not so often: wait a bit") : null)],
    ["speech.emote", () => (emote && tooMany("speech.emote") ? (setting("speech.emote", "mode") === "never" ? "no emotes" : "not so many emotes: wait a bit") : null)],
    ["speech.whisper", () => (type === "Whisper" && isMember(target) && target !== me() && !allowed("speech.whisper", target) ? "you may not whisper to " + nameOf(target) : null)],
    ["speech.title", () => {
      for (const [who, title] of settingAll<string[][]>("speech.title", "titles") || []) {
        const mn = Number(who); if (!isMember(mn) || !title) continue;
        if ((type === "Whisper" && target === mn) || nameIn(said, mn)) if (!hasWord(said, title)) return nameOf(mn) + " is \u201c" + title + "\u201d to you";
      }
      return null;
    }],
    ["speech.doll", () => { if (emote) return null; const w = wordsOf(said), most = setting<number>("speech.doll", "words"), len = setting<number>("speech.doll", "len"); return w.length > most ? "too many words (" + most + " at most)" : w.some((x) => x.length > len) ? "a word's too long (" + len + " letters at most)" : null; }],
    ["speech.least", () => { if (emote) return null; const n = setting<number>("speech.least", "words"); return wordsOf(said).length < n ? "say more: " + n + " words at least" : null; }],
    ["speech.phrases", () => { if (emote) return null; const l = setting<string[]>("speech.phrases", "phrases") || []; return l.some((p) => plain(p) === plain(said)) ? null : "you may only say: " + l.join(" / "); }],
    ["speech.sounds", () => { if (emote) return null; const l = (setting<string[]>("speech.sounds", "sounds") || []).map(collapse).filter((x) => x); return wordsOf(said).every((w) => l.includes(collapse(w)) || !collapse(w)) ? null : "only sounds: " + (setting<string[]>("speech.sounds", "sounds") || []).join(", "); }],
    ["speech.shout", () => (!emote && !enforced("speech.shout") && said.replace(/[^\p{L}]/gu, "").length >= 4 && said === said.toUpperCase() && said !== said.toLowerCase() ? "no shoutin'" : null)],
  ];
  for (const [id, f] of tests) if (holds(id) && (enforced(id) || logged(id))) { const why = f(); if (why) return { id, why }; }
  return null;
}
// what comes out (the changes)
export function change(type: string, msg: string): string {
  if (type === "Emote") return msg;
  let out = msg;
  if (holds("speech.swap")) for (const [from, to] of settingAll<string[][]>("speech.swap", "pairs") || []) if (from) out = onSpoken(out, (t) => t.replace(new RegExp("(^|[^\\p{L}\\p{N}])" + esc(from) + "(?=$|[^\\p{L}\\p{N}])", "giu"), (_m, pre) => pre + to));
  if (enforced("speech.shout")) { const said = spoken(out); if (said.replace(/[^\p{L}]/gu, "").length >= 4 && said === said.toUpperCase() && said !== said.toLowerCase()) { out = onSpoken(out, (t) => t.toLowerCase()); breach("speech.shout", "Your Rule book quieted that: no shoutin'.", true); } }
  if (holds("speech.animal")) { const a = setting<string>("speech.animal", "animal"), sh = setting<number>("speech.animal", "share"); out = onSpoken(out, (t) => (sh >= 100 ? tongueSpeak(t, a, 3) : mooify(t, a, sh / 100))); }
  if (holds("speech.falter")) { const n = Number(setting("speech.falter", "how")) || 2; out = typeof W.SpeechTransformStutter === "function" ? W.SpeechTransformStutter(out, n) : onSpoken(out, (t) => t.replace(/\b(\p{L})/gu, (m) => (Math.random() < n / 5 ? m + "-" + m : m))); }
  if (holds("speech.garble") && typeof W.SpeechTransformGagGarble === "function") out = W.SpeechTransformGagGarble(out, setting<number>("speech.garble", "level"), false);
  return out;
}

// ── the hooks ──
const STOP = "__deedStop";
let own = 0, stopped = false;
export function sayAsDeed(f: () => void): void { own++; try { f(); } finally { own--; } }
const mark = (o: object): void => { try { Object.defineProperty(o, STOP, { value: true, enumerable: false }); } catch (e) { /* fine */ } };
const isMarked = (o: unknown): boolean => !!o && typeof o === "object" && (o as Record<string, unknown>)[STOP] === true;
export function initSpeech(mod: Mod): void {
  // what you typed goes back in the box when a rule stops it (unless "Retype it")
  try {
    mod.hookFunction("ChatRoomSendChat", 10, (args, next) => {
      const box = W.document.getElementById("InputChat") as HTMLTextAreaElement | null, before = box ? box.value : "";
      stopped = false;
      const r = next(args);
      if (stopped && box && !holds("speech.retype")) { box.value = before; try { box.dispatchEvent(new InputEvent("input")); } catch (e) { /* fine */ } }
      stopped = false;
      return r;
    });
  } catch (e) { /* an older game */ }
  try {
    mod.hookFunction("ChatRoomGenerateChatRoomChatMessage", 10, (args, next) => {
      const [type, msg] = args as [string, string];
      if (own || typeof msg !== "string" || (type !== "Chat" && type !== "Whisper" && type !== "Emote")) return next(args);
      const target = type === "Whisper" ? Number(W.ChatRoomTargetMemberNumber) : -1;
      const hit = check(type, msg, target);
      if (hit && (hit.force || enforced(hit.id))) {
        if (hit.force) note("⚖️ That doesn't go: " + hit.why + "."); else breach(hit.id, "Your Rule book stops that: " + hit.why + ".", true);
        const out = next(args);
        mark(out); stopped = true;
        return out;
      }
      if (hit) breach(hit.id, hit.why, false);
      args[1] = change(type, msg);
      if (onlyOOC(msg)) return next(args);
      if (type === "Chat" && holds("speech.talk")) recent["speech.talk"].push(Date.now());
      if (type === "Emote" && holds("speech.emote")) recent["speech.emote"].push(Date.now());
      return next(args);
    });
  } catch (e) { /* an older game */ }
  // a stopped message doesn't go, and a whisper's own copy isn't shown; whispers to you from below who you hear are kept back
  mod.hookFunction("ServerSend", 10, (args, next) => {
    if (args[0] === "ChatRoomChat" && isMarked(args[1])) { stopped = true; return; }
    if (args[0] === "ChatRoomChat" && !own && args[1] && args[1].Type === "Whisper") {
      const d = args[1], t = Number(d.Target), raw = (d.Dictionary || []).find((x: Record<string, unknown>) => x && typeof x.Original === "string");
      const text = raw ? String(raw.Original) : String(d.Content || "");
      if (holds("speech.whisper") && enforced("speech.whisper") && t !== me() && !onlyOOC(text) && !allowed("speech.whisper", t)) { mark(d); breach("speech.whisper", "Your Rule book stops that: you may not whisper to " + nameOf(t) + ".", true); stopped = true; return; }
      const ooc = oocWhy("Whisper", text, t);
      if (ooc && enforced("speech.ooc")) { mark(d); breach("speech.ooc", "Your Rule book stops that: " + ooc + " (your owner, keyholders and the farm can always be whispered).", true); stopped = true; return; }
      if (ooc && logged("speech.ooc")) breach("speech.ooc", ooc, false);
    }
    return next(args);
  });
  mod.hookFunction("ChatRoomMessage", 12, (args, next) => {
    const d = args[0];
    if (isMarked(d)) return;
    if (d && d.Type === "Whisper" && isMember(d.Sender) && d.Sender !== me() && holds("speech.hear") && typeof d.Content === "string" && !hasOOC(d.Content) && !allowed("speech.hear", d.Sender)) return;
    return next(args);
  });
}
// ── beeps ──
const told: Record<number, number> = {};
export function beepWhy(target: number, msg: string): string | null {
  if (!holds("speech.beepOut") || !isMember(target) || allowed("speech.beepOut", target)) return null;
  if (setting("speech.beepOut", "mode") === "plain" && !String(msg || "").trim()) return null;
  return setting("speech.beepOut", "mode") === "plain" ? "no words in your beeps to " + nameOf(target) : "no beeps to " + nameOf(target);
}
export function initBeeps(mod: Mod): void {
  try {
    mod.hookFunction("ServerSendBeepMessage", 10, (args, next) => {
      const [target, msg] = args as [number, string];
      const why = own ? null : beepWhy(Number(target), msg);
      if (why && enforced("speech.beepOut")) { breach("speech.beepOut", "Your Rule book stops that: " + why + ". Your owner, keyholders and the farm can always be beeped.", true); return; }
      if (why && logged("speech.beepOut")) breach("speech.beepOut", why, false);
      return next(args);
    });
  } catch (e) { /* an older game */ }
  mod.hookFunction("ServerAccountBeep", 5, (args, next) => {
    const d = args[0];
    try {
      if (d && !d.BeepType && isMember(d.MemberNumber) && holds("speech.beepIn") && !allowed("speech.beepIn", d.MemberNumber) && !/\[fd:/.test(String(d.Message || ""))) {
        if (setting("speech.beepIn", "tell") && Date.now() - (told[d.MemberNumber] || 0) > 600000 && typeof W.ServerSend === "function") {
          told[d.MemberNumber] = Date.now();
          W.ServerSend("AccountBeep", { MemberNumber: d.MemberNumber, BeepType: "", Message: "(The Farmhand's Deed: your beep didn't reach me just now.)" });
        }
        return;
      }
    } catch (e) { /* the beep as it is */ }
    return next(args);
  });
}
export const _resetSpeech = (): void => { for (const k of Object.keys(told)) delete told[Number(k)]; recent["speech.talk"] = []; recent["speech.emote"] = []; stopped = false; };
