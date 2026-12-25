/* WHAT'S IN THIS FILE (wire.ts)
   How the Deed talks to other people's add-ons: the farm's own hidden-message envelope (shared/protocol.js), sent to
   one person in your room, and a beep for somebody who isn't here. What comes in is read with readMsg and checked by
   whoever acts on it.
     deedHi { ver, re }          in a room: "I run the Deed" (re: an answer, not answered again)
     deedHard { on, until, due, keys, name }   you → a keyholder: here's my hardcore, you hold a key
     deedKey { do, days }        a keyholder → you: check | state | letout | end | extend
     deedKeyState { until, due, ... }          you → a keyholder who asked
     deedAsk { name }            you → a keyholder: please let me out
     deedLedgerAsk {} / deedLedger { name, list } / deedLedgerNo {}   readin' somebody's Ledger
     deedHello { ver, hard, due, keys } / deedWelcome { stock }       you ↔ the farm girl
   The Dispensary's and the Companion's older words (dispHard, dispKey, dispKeyState, dispAsk) are spoken too, to
   whoever doesn't run the Deed, and understood from them.
*/
import { makeMsg, readMsg } from "../../shared/protocol.js";
import { W, here, isMember } from "./game";

export interface Msg { type: string; from: number; [k: string]: unknown; }
export function read(data: unknown): Msg | null {
  try {
    const m = readMsg(data) as Msg | null;
    return m && isMember(m.from) ? m : null;
  } catch (e) { return null; }
}
export function sendTo(mn: number, type: string, data?: Record<string, unknown>): boolean {
  try {
    if (!here(mn) || typeof W.ServerSend !== "function") return false;
    W.ServerSend("ChatRoomChat", makeMsg(type, data || {}, mn));
    return true;
  } catch (e) { return false; }
}
export function sendRoom(type: string, data?: Record<string, unknown>): boolean {
  try {
    if (W.CurrentScreen !== "ChatRoom" || typeof W.ServerSend !== "function") return false;
    W.ServerSend("ChatRoomChat", makeMsg(type, data || {}));
    return true;
  } catch (e) { return false; }
}
// a beep: plain words anybody can read, with or without an add-on
export function beep(mn: number, text: string): boolean {
  try {
    if (typeof W.ServerSend !== "function" || !isMember(mn)) return false;
    W.ServerSend("AccountBeep", { MemberNumber: mn, BeepType: "", Message: String(text).slice(0, 900) });
    return true;
  } catch (e) { return false; }
}
