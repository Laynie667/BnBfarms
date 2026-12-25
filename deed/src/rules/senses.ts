/* WHAT'S IN THIS FILE (rules/senses.ts)
   THE SENSES RULES (Rule book, batch 2): BCX's and BC+'s, merged.
   • Harder of hearin' / harder to see: as if you wore somethin' over your ears or eyes, on top of what you do wear.
   • Always heard / always seen: these people (or a place on your ladder and up) come through clear, whatever you wear.
   • Catch some words: through muffled hearin', these words (and now and then a few others) still come through.
   • Hear like your animal: only farm words get through (your name, good girl, come, kneel, milk...), the rest is
     mumble. It's your hearin' only: OOC is never garbled.
   • Fully blind: a blindfold blinds you fully; closed eyes do too.
   How: the game asks Player.GetDeafLevel and Player.GetBlindLevel how deaf and blind you are, and garbles what you
   hear (while it shows somebody's message) with SpeechTransformGagGarble. The rules answer and garble there.
*/
import { W, me, isMember, type Mod } from "../game";
import { register, holds, setting } from "./engine";
import { rankOf } from "../ladder";
import { ix, type Rank } from "../ranks";
import type { RuleDef } from "./types";

const RANK_OPTS = [{ id: "", label: "nobody by place" }, { id: "owner", label: "your owner" }, { id: "key", label: "keyholders and up" }, { id: "lover", label: "lovers and up" },
  { id: "mistress", label: "mistresses and up" }, { id: "white", label: "your whitelist and up" }, { id: "friend", label: "friends and up" }];
const LEVEL = (top: string) => [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "4", label: "badly" }, { id: top, label: "nearly all of it" }];
const S = (d: Omit<RuleDef, "group" | "from"> & { from?: string }): RuleDef => ({ group: "senses", from: "both", ...d });
export const FARM_WORDS = ["good", "girl", "boy", "pet", "cow", "moo", "come", "here", "sit", "kneel", "down", "up", "stay", "stop", "no", "yes", "milk", "barn", "stall", "bad", "now", "drink", "eat", "walk", "heel", "beg", "quiet", "open", "hold", "still"];
export const SENSES: RuleDef[] = [
  S({ id: "senses.deaf", name: "Harder of hearin'", about: "You hear as if somethin's over your ears, on top of whatever is.", canEnforce: false, canLog: false,
    settings: [{ id: "level", kind: "choice", label: "How deaf", def: "1", options: LEVEL("7") }] }),
  S({ id: "senses.heard", name: "Always heard", about: "These folk come through clear, however deaf you are.", canEnforce: false, canLog: false,
    settings: [{ id: "rank", kind: "choice", label: "By place", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
      { id: "gagged", kind: "toggle", label: "Even when they're gagged (if they let their words through)", def: false }] }),
  S({ id: "senses.some", name: "Catch some words", about: "Through muffled hearin', these words still come through, and now and then a few others.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "words", kind: "words", label: "Words you always catch", def: [], maxLen: 30, maxItems: 40 }, { id: "random", kind: "toggle", label: "And a few others, at random", def: true }] }),
  S({ id: "senses.animal", name: "Hear like your animal", about: "Only farm words get through: your name, good girl, come, kneel, milk... The rest is mumble.", canEnforce: false, canLog: false, from: "BC+",
    settings: [{ id: "how", kind: "choice", label: "The rest", def: "4", options: [{ id: "2", label: "muffled" }, { id: "4", label: "mumble" }, { id: "12", label: "gone" }] },
      { id: "words", kind: "words", label: "More words that get through", def: [], maxLen: 30, maxItems: 40 }] }),
  S({ id: "senses.blind", name: "Harder to see", about: "You see as if somethin's over your eyes, on top of whatever is.", canEnforce: false, canLog: false,
    settings: [{ id: "level", kind: "choice", label: "How blind", def: "1", options: [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "3", label: "fully" }] }] }),
  S({ id: "senses.seen", name: "Always seen", about: "These folk you see, however blind you are.", canEnforce: false, canLog: false,
    settings: [{ id: "rank", kind: "choice", label: "By place", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }] }),
  S({ id: "senses.dark", name: "Fully blind", about: "A blindfold blinds you fully, and closed eyes do too.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "fold", kind: "toggle", label: "Any blindfold blinds you fully", def: true }, { id: "eyes", kind: "toggle", label: "Closed eyes blind you fully", def: true }] }),
];
register(...SENSES);

const through = (id: string, mn: unknown): boolean => {
  if (!isMember(mn) || mn === me()) return false;
  if ((setting<number[]>(id, "members") || []).includes(mn)) return true;
  const min = setting<string>(id, "rank") as Rank | "";
  if (!min) return false;
  const r = rankOf(mn);
  return r !== "blocked" && ix(r) <= ix(min);
};
const plain = (w: string): string => w.toLowerCase().replace(/[^\p{L}']/gu, "");
let hearing = 0, clearDeaf = false, clearBlind = false;
function keepWords(text: string, keep: string[], chance: number, garble: (t: string) => string): string {
  // OOC is left as the game leaves it; words to keep stay, the rest garbles word by word
  return text.split(/(\([^)]*\)?|\s+)/).map((t) => (!t || /^\s+$/.test(t) || t.startsWith("(") ? t : keep.includes(plain(t)) || (chance && Math.random() < chance) ? t : garble(t))).join("");
}
export function initSenses(mod: Mod): void {
  const p = (name: string, prio: number, f: (args: any[], next: (a: any[]) => any) => any): void => { try { mod.hookFunction(name, prio, f); } catch (e) { /* an older game */ } };
  // deafness and blindness, on top of your gear
  // (hearin' like your animal: a touch deaf while somebody's message is shown, or the game wouldn't garble it at all)
  p("Player.GetDeafLevel", 1, (args, next) => { let r = next(args); if (holds("senses.deaf")) r += Number(setting("senses.deaf", "level")) || 0; return hearing && r < 1 && holds("senses.animal") ? 1 : r; });
  p("Player.GetDeafLevel", 9, (args, next) => (clearDeaf ? 0 : next(args)));
  p("Player.GetBlindLevel", 1, (args, next) => {
    let r = next(args);
    if (holds("senses.blind")) r += Number(setting("senses.blind", "level")) || 0;
    if (holds("senses.dark") && setting("senses.dark", "fold") && W.Player && Array.isArray(W.Player.Effect) && ["BlindHeavy", "BlindNormal", "BlindLight"].some((e) => W.Player!.Effect!.includes(e)) && !W.Player.Effect.includes("VRAvatars")) r = 3;
    const light = W.Player && W.Player.GameplaySettings && W.Player.GameplaySettings.SensDepChatLog === "SensDepLight";
    return Math.min(r, light ? 2 : 3);
  });
  p("Player.GetBlindLevel", 6, (args, next) => (clearBlind ? 0 : next(args)));
  // closed eyes: the game's own "how blind when your eyes are shut", held at fully
  setInterval(() => { try { if (holds("senses.dark") && setting("senses.dark", "eyes")) W.DialogFacialExpressionsSelectedBlindnessLevel = 3; } catch (e) { /* fine */ } }, 1000);
  // while the game shows somebody's message: are they heard clear, seen; and what words get through
  p("ChatRoomMessage", 9, (args, next) => {
    const d = args[0];
    if (!d || typeof d !== "object") return next(args);
    const heard = holds("senses.heard") && through("senses.heard", d.Sender), seen = holds("senses.seen") && through("senses.seen", d.Sender);
    if (heard && setting("senses.heard", "gagged") && Array.isArray(d.Dictionary)) {
      const o = d.Dictionary.find((x: Record<string, unknown>) => x && typeof x.Original === "string");
      if (o && (d.Type === "Chat" || d.Type === "Whisper")) d.Content = String(o.Original);
    }
    hearing++; if (heard) clearDeaf = true; if (seen) clearBlind = true;
    try { return next(args); } finally { hearing--; clearDeaf = false; clearBlind = false; }
  });
  p("SpeechTransformDeafenIntensity", 3, (args, next) => { const n = next(args); return hearing && holds("senses.animal") ? Math.max(n, Number(setting("senses.animal", "how")) || 4) : n; });
  p("SpeechTransformGagGarble", 3, (args, next) => {
    const [text, n, ooc] = args as [string, number, boolean];
    if (!hearing || typeof text !== "string" || !text || !(n > 0)) return next(args);
    const keep: string[] = [], animal = holds("senses.animal"), some = holds("senses.some");
    if (!animal && !some) return next(args);
    if (animal) { keep.push(...FARM_WORDS, ...(setting<string[]>("senses.animal", "words") || []).map(plain)); const P = W.Player || {}; keep.push(plain(String(P.Nickname || P.Name || ""))); }
    if (some) keep.push(...(setting<string[]>("senses.some", "words") || []).map(plain));
    return keepWords(text, keep.filter((x) => x), some && setting("senses.some", "random") ? 0.25 : 0, (t) => next([t, n, ooc]));
  });
  // the people always seen: drawn, clicked and read as if you weren't blind
  const seenWhile = (mn: unknown, args: any[], next: (a: any[]) => any): any => { const on = holds("senses.seen") && through("senses.seen", mn); if (on) clearBlind = true; try { return next(args); } finally { if (on) clearBlind = false; } };
  p("DrawCharacter", 0, (args, next) => seenWhile(args[0] && args[0].MemberNumber, args, next));
  p("DialogMenuButtonBuild", 0, (args, next) => seenWhile(args[0] && args[0].MemberNumber, args, next));
  p("ChatRoomCharacterViewClickCharacter", 0, (args, next) => seenWhile(args[0] && args[0].MemberNumber, args, next));
  // blind, the game draws only you: those always seen are put back in the picture
  p("ChatRoomUpdateDisplay", 0, (args, next) => {
    const r = next(args);
    try {
      if (!holds("senses.seen") || !Array.isArray(W.ChatRoomCharacterDrawlist) || !Array.isArray(W.ChatRoomCharacter)) return r;
      let added = false;
      for (const c of W.ChatRoomCharacter) if (c && through("senses.seen", c.MemberNumber) && !W.ChatRoomCharacterDrawlist.includes(c)) { W.ChatRoomCharacterDrawlist.push(c); added = true; }
      if (added) {
        W.ChatRoomSenseDepBypass = true;
        W.ChatRoomCharacterDrawlist.sort((a: unknown, b: unknown) => W.ChatRoomCharacter!.indexOf(a as never) - W.ChatRoomCharacter!.indexOf(b as never));
        W.ChatRoomCharacterViewCharacterCount = W.ChatRoomCharacterDrawlist.length;
      }
    } catch (e) { /* fine */ }
    return r;
  });
}
