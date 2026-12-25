/* WHAT'S IN THIS FILE (rules/body.ts)
   THE BODY RULES (Rule book, batch 2): BCX's and BC+'s, merged.
   • Kneel: no standin' up by yourself, and put back on your knees (every few seconds) when you could kneel yourself.
   • Held in a position: arms, legs, or the whole body, held; put back when you could do it yourself.
   • Forbidden poses: no changin' your pose at all, or not into these.
   • Leave slowly: you always leave a room slowly, and it takes as long as it's set to.
   • Your orgasms: always edged, always ruined, or you can't resist them.
   • Secret arousal: you don't see your own meter.
   • When you're idle: the AFK face, closed eyes, kneelin', a reply to whispers; and (if it's logged) bein' idle too long
     is a break. Bein' offline is never a break: only idle while you're here.
   Nothin' here fights your gear: where a restraint holds you in a pose, the rule leaves it be.
*/
import { W, me, isMember, type Mod } from "../game";
import { register, holds, enforced, setting, breach } from "./engine";
import { oneLine } from "../text";
import { sayAsDeed } from "./speech";
import type { RuleDef } from "./types";

const UPPER = [{ id: "", label: "any" }, { id: "BaseUpper", label: "free" }, { id: "BackBoxTie", label: "hands behind your back" }, { id: "BackElbowTouch", label: "elbows behind your back" },
  { id: "BackCuffs", label: "wrists behind your back" }, { id: "Yoked", label: "yoked" }, { id: "OverTheHead", label: "arms overhead" }];
const LOWER = [{ id: "", label: "any" }, { id: "BaseLower", label: "standin'" }, { id: "LegsClosed", label: "legs closed" }, { id: "Spread", label: "legs spread" },
  { id: "Kneel", label: "kneelin'" }, { id: "KneelingSpread", label: "kneelin', spread" }];
const FULL = [{ id: "", label: "none" }, { id: "Hogtied", label: "hogtied" }, { id: "AllFours", label: "on all fours" }];
const POSES = ["BaseUpper", "BackBoxTie", "BackElbowTouch", "BackCuffs", "Yoked", "OverTheHead", "BaseLower", "LegsClosed", "Spread", "Kneel", "KneelingSpread", "Hogtied", "AllFours"];
const poseLabel = (id: string): string => ([...UPPER, ...LOWER, ...FULL].find((o) => o.id === id) || { label: id }).label;
const STANDING = ["BaseLower", "LegsClosed", "Spread"];

const B = (d: Omit<RuleDef, "group" | "from"> & { from?: string }): RuleDef => ({ group: "body", from: "both", ...d });
export const BODY: RuleDef[] = [
  B({ id: "body.kneel", name: "Kneel", about: "You stay on your knees: you can't stand up by yourself, and you're put back down if you do.", canEnforce: true, canLog: true, from: "BC+", settings: [] }),
  B({ id: "body.hold", name: "Held in a position", about: "Your arms, your legs, or all of you held just so, and put back when you move.", canEnforce: true, canLog: true, from: "BC+",
    settings: [{ id: "full", kind: "choice", label: "All of you", def: "", options: FULL }, { id: "upper", kind: "choice", label: "Arms", def: "", options: UPPER },
      { id: "lower", kind: "choice", label: "Legs", def: "Kneel", options: LOWER }] }),
  B({ id: "body.poses", name: "Forbidden poses", about: "No changin' your pose by yourself, or not into these. Others can still pose you.", canEnforce: true, canLog: true,
    settings: [{ id: "all", kind: "toggle", label: "No changin' your pose at all", def: false },
      { id: "poses", kind: "picks", label: "Not into these", def: [], options: POSES.map((p) => ({ id: p, label: poseLabel(p) })) }] }),
  B({ id: "body.slow", name: "Leave slowly", about: "You always leave a room slowly, whatever you wear, and it takes as long as it's set to.", canEnforce: false, canLog: false, from: "BCX",
    settings: [{ id: "always", kind: "toggle", label: "Always slow, even with nothin' on", def: true }, { id: "secs", kind: "number", label: "Seconds it takes to leave", def: 10, min: 1, max: 600 }] }),
  B({ id: "body.orgasm", name: "Your orgasms", about: "What happens when you peak, whatever you're wearin'.", canEnforce: false, canLog: false,
    settings: [{ id: "mode", kind: "choice", label: "When you peak", def: "edge", options: [{ id: "edge", label: "edged: it never quite comes" }, { id: "ruin", label: "ruined" }, { id: "noresist", label: "you can't resist it" }] }] }),
  B({ id: "body.secret", name: "Secret arousal", about: "You don't see your own arousal meter: it comes as a surprise.", canEnforce: false, canLog: false, settings: [] }),
  B({ id: "body.idle", name: "When you're idle", about: "Go quiet in a room too long and it shows. Bein' offline is never a break, only idle while you're here.", canEnforce: false, canLog: true,
    settings: [{ id: "mins", kind: "number", label: "Minutes till you're idle", def: 5, min: 1, max: 120 },
      { id: "afk", kind: "toggle", label: "The AFK face", def: true }, { id: "eyes", kind: "toggle", label: "Close your eyes", def: false },
      { id: "kneel", kind: "toggle", label: "Kneel down", def: false }, { id: "reply", kind: "text", label: "Reply to whispers (blank: none)", def: "", maxLen: 150 }] }),
];
register(...BODY);

// a pose you couldn't take by yourself (the rules' own clamps aside) is your gear's, and left alone
let override = 0;
const unaided = (pose: string): boolean => { override++; try { return typeof W.PoseCanChangeUnaided === "function" && !!W.PoseCanChangeUnaided(W.Player, pose); } catch (e) { return false; } finally { override--; } };
export function put(pose: string): boolean {
  if (!W.Player || !unaided(pose)) return false;
  try { W.PoseSetActive!(W.Player, pose, true); if (typeof W.ChatRoomCharacterUpdate === "function" && W.CurrentScreen === "ChatRoom") W.ChatRoomCharacterUpdate(W.Player); return true; } catch (e) { return false; }
}
const active = (): string[] => (W.Player && Array.isArray(W.Player.ActivePose) ? W.Player.ActivePose : []);
// what a pose rule says about you takin' this pose by yourself (null: fine)
export function poseBlocked(pose: string): string | null {
  if (holds("body.kneel") && STANDING.includes(pose)) return "body.kneel";
  if (holds("body.poses") && (setting<boolean>("body.poses", "all") || (setting<string[]>("body.poses", "poses") || []).includes(pose))) return "body.poses";
  if (holds("body.hold")) {
    const f = setting<string>("body.hold", "full"), u = setting<string>("body.hold", "upper"), l = setting<string>("body.hold", "lower");
    if (f && pose !== f) return "body.hold";
    if (u && UPPER.some((o) => o.id === pose) && pose !== u) return "body.hold";
    if (l && LOWER.some((o) => o.id === pose) && pose !== l) return "body.hold";
  }
  return null;
}

// ── idle ──
let lastMove = Date.now(), idle = false, saved: { emo?: string; eyes?: string } = {}, replied: Record<number, number> = {};
const moved = (): void => { lastMove = Date.now(); if (idle) wake(); };
function wake(): void {
  idle = false;
  try { if ("emo" in saved) W.CharacterSetFacialExpression!(W.Player, "Emoticon", saved.emo || null); if ("eyes" in saved) W.CharacterSetFacialExpression!(W.Player, "Eyes", saved.eyes || null); } catch (e) { /* fine */ }
  saved = {}; replied = {};
}
function idleTick(): void {
  if (!holds("body.idle") || W.CurrentScreen !== "ChatRoom") { if (idle) wake(); return; }
  if (!idle && Date.now() - lastMove > setting<number>("body.idle", "mins") * 60000) {
    idle = true;
    const ex = (typeof W.WardrobeGetExpression === "function" ? W.WardrobeGetExpression(W.Player) : {}) || {};
    if (setting("body.idle", "afk")) saved.emo = ex.Emoticon;
    if (setting("body.idle", "eyes")) saved.eyes = ex.Eyes;
    breach("body.idle", "", false);
  }
  if (!idle) return;
  const ex = (typeof W.WardrobeGetExpression === "function" ? W.WardrobeGetExpression(W.Player) : {}) || {};
  try {
    if ("emo" in saved && ex.Emoticon !== "Afk") W.CharacterSetFacialExpression!(W.Player, "Emoticon", "Afk");
    if ("eyes" in saved && ex.Eyes !== "Closed") W.CharacterSetFacialExpression!(W.Player, "Eyes", "Closed");
  } catch (e) { /* fine */ }
  if (setting("body.idle", "kneel") && W.Player && typeof W.Player.IsKneeling === "function" && !W.Player.IsKneeling()) put("Kneel");
}

// put back, every four seconds: what you could do yourself, never what your gear holds; and the idle watch
export function bodyTick(): void {
  try {
    if (!W.Player || W.CurrentScreen !== "ChatRoom") return;
    if (enforced("body.kneel") && typeof W.Player.IsKneeling === "function" && !W.Player.IsKneeling() && put("Kneel")) breach("body.kneel", "Your Rule book puts you back on your knees.", true);
    if (enforced("body.hold")) {
      const want = [setting<string>("body.hold", "full"), setting<string>("body.hold", "upper"), setting<string>("body.hold", "lower")].filter((x) => x);
      const missing = want.filter((p) => !active().includes(p));
      if (missing.length && missing.every((p) => put(p))) breach("body.hold", "Your Rule book puts you back how you're held.", true);
    }
    idleTick();
  } catch (e) { /* fine */ }
}
export const _idleFor = (ms: number): void => { lastMove = Date.now() - ms; };
export function initBody(mod: Mod): void {
  const enforcedFn = enforced;
  // your own pose changes: the clamp the game's own pose menu, commands and other add-ons all go through
  try {
    mod.hookFunction("PoseCanChangeUnaidedStatus", 0, (args, next) => {
      const st = next(args), [C, pose] = args as [{ IsPlayer?: () => boolean } | null, string];
      if (override || !C || typeof C.IsPlayer !== "function" || !C.IsPlayer()) return st;
      const id = poseBlocked(pose);
      return id && enforcedFn(id) ? Math.min(st, 1) : st;
    });
  } catch (e) { /* an older game */ }
  setInterval(bodyTick, 4000);
  // leave slowly
  try { mod.hookFunction("Player.IsSlow", 2, (args, next) => (holds("body.slow") && setting("body.slow", "always") ? true : next(args))); } catch (e) { /* an older game */ }
  try {
    mod.hookFunction("ChatRoomMenuPerformAction", 2, (args, next) => {
      if (!holds("body.slow") || args[0] !== "Exit") return next(args);
      const before = Number(W.ChatRoomSlowtimer) || 0, r = next(args);
      if (before === 0 && Number(W.ChatRoomSlowtimer) > 0) W.ChatRoomSlowtimer = (Number(W.CurrentTime) || Date.now()) + setting<number>("body.slow", "secs") * 1000;
      return r;
    });
  } catch (e) { /* an older game */ }
  // your orgasms
  mod.hookFunction("ServerSend", 1, (args, next) => {
    const d = args[1];
    if (args[0] === "ChatRoomChat" && d && d.Type === "Activity" && typeof d.Content === "string" && holds("body.orgasm")) {
      if (d.Content.startsWith("OrgasmFailPassive")) d.Content = "OrgasmFailPassive0";
      else if (d.Content.startsWith("OrgasmFailTimeout")) d.Content = "OrgasmFailTimeout2";
      else if (d.Content.startsWith("OrgasmFailResist")) d.Content = "OrgasmFailResist2";
      else if (d.Content.startsWith("OrgasmFailSurrender")) d.Content = "OrgasmFailSurrender2";
    }
    return next(args);
  });
  try {
    mod.hookFunction("ActivityOrgasmPrepare", 5, (args, next) => {
      const C = args[0];
      if (!C || typeof C.IsPlayer !== "function" || !C.IsPlayer() || !holds("body.orgasm")) return next(args);
      const mode = setting<string>("body.orgasm", "mode");
      if (mode === "edge") { if (C.ArousalSettings) C.ArousalSettings.Progress = 95; return; }
      if (mode === "ruin") { const keep = W.Player!.Effect; W.Player!.Effect = (keep || []).concat("DenialMode", "RuinOrgasms"); try { return next(args); } finally { W.Player!.Effect = keep; } }
      if (mode === "noresist") W.ActivityOrgasmGameResistCount = 496.5;
      return next(args);
    });
  } catch (e) { /* an older game */ }
  // secret arousal: your own meter isn't drawn, and can't be clicked open
  try { mod.hookFunction("DrawArousalMeter", 5, (args, next) => (args[0] && args[0].ID === 0 && holds("body.secret") ? undefined : next(args))); } catch (e) { /* an older game */ }
  try {
    mod.hookFunction("ChatRoomCharacterViewClickCharacter", 5, (args, next) => {
      const [C, x, y, z] = args as [{ ID?: number; ArousalZoom?: boolean }, number, number, number];
      if (C && C.ID === 0 && holds("body.secret") && typeof W.MouseIn === "function") {
        if (!C.ArousalZoom && W.MouseIn(x + 60 * z, y + 400 * z, 80 * z, 100 * z)) return;
        if (C.ArousalZoom && W.MouseIn(x + 50 * z, y + 200 * z, 100 * z, 500 * z)) return;
      }
      return next(args);
    });
  } catch (e) { /* an older game */ }
  // idle: any move wakes you; a whisper while you're idle gets the reply (once every five minutes a person)
  for (const e of ["mousedown", "mousemove", "keypress", "touchstart"]) W.document.addEventListener(e, moved, true);
  mod.hookFunction("ChatRoomMessage", 8, (args, next) => {
    const r = next(args), d = args[0];
    try {
      const txt = idle && holds("body.idle") ? oneLine(setting("body.idle", "reply") || "", 150) : "";
      if (txt && d && d.Type === "Whisper" && isMember(d.Sender) && d.Sender !== me() && Date.now() - (replied[d.Sender] || 0) > 300000 && typeof W.ChatRoomSendWhisper === "function") {
        replied[d.Sender] = Date.now();
        sayAsDeed(() => W.ChatRoomSendWhisper!(d.Sender, "(" + txt + ")"));
      }
    } catch (e) { /* fine */ }
    return r;
  });
}
