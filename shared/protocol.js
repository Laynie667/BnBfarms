// How the bot and the Farmhand Companion extension talk to each other.
//
// Every message is a BC "Hidden" chat message: players never see it, only
// code does. Content is always FARM_MSG so we can tell ours apart from
// BCX ("BCXMsg"), BC+ ("BCP"), LSCG ("LSCGMsg"), ECHS ("HypnoMsg") and friends.
//
//   bot  -> everyone   ping     { ver }                       "anyone runnin' the companion?"
//   ext  -> bot        hello    { ver, relay, off, seq, sh, w, again }
//                                                             "I am!" (0.46+: seq = the panel I hold, sh = the store I
//                                                             hold, w = already welcomed; again = send me a whole panel)
//   bot  -> ext        welcome  { ver, proto, name, staff }   "howdy, here's who you are to me"
//   bot  -> ext        state    { state, seq }                your roles, keys, switches and numbers (v2)
//   bot  -> ext        stateDiff { set, del, base, seq }      only what changed, patched onto panel `base` (0.45+)
//   bot  -> ext        store    { items, h }                  the store's shelf and its fingerprint (0.45+)
//   bot  -> ext        roomline { text, kind }                a farm line shown in your chat like a room line
//   bot  -> room       roomlines { to, text, kind }           the same line for several people at once (0.46+)
//   ext  -> bot        cmd      { text }                      a command, same as typin' ?stats
//   bot  -> ext        reply    { text, id, part, of }        an answer to a command
//   bot  -> ext        notice   { text, id, part, of }        anything I'd normally beep or whisper
//   bot  -> ext        ask      { kind, text, id }            a yes/no question; the answer is a plain "yes"/"no" cmd (v2)
//   bot  -> ext        doc      { text, id, part, of, kind, who, about }
//                                                             a staff lookup about somebody else, for the Office (v2)
//   bot  -> ext        choose   { text, choices, id }         an application question with buttons; the answer is a plain cmd (v2)
//   bot  -> ext        outfit   { slot, label, data, keys, why, id }
//                                                             "put on your farm outfit?" (data = the saved outfit) (v2)
//   bot  -> ext        outfitBack { why }                     change back into your own clothes (v2)
//   ext  -> bot        outfitSave { slot, data, items, locks } a proprietor saves what they're wearin' (v2)
//   ext  -> bot        outfitAnswer { answer, slot, locks }   worn / declined / back (v2)
//                                 { answer: "look", worn, name }   they put on one of their own looks (Dec 3, extension/src/looks.js)
//   bot  -> ext        look     { id }                        ?dressme with a look ticked for it: put that on (bot 10c-outfits.js)
//                                 (hello carries look: true while one's ticked; an outfit top-up with look: true is a
//                                  contract's tack back over their own look)
//   bot  -> ext        mark     { splat | write | strip | dress | wash }   their own body, if their Toggles allow (v2)
//   ext  -> bot        markDone { ok, did, why }
//   ext  -> bot        bye      {}                            extension turned off
//   bot  -> ext        bodyFarm { at, body }                  the farm's look for the drawn body (10y9e-farm-look.js)
//   ext  -> bot        bodyFarmAsk { at }                     "send me the farm's look if it's newer than mine"
//   ext  -> room       body     { on, body } / bodyAsk {}     a Companion's own drawn body, Companion to Companion
//   bot  -> ext        nursery  { do: change | offer, gear, label, from }   the nursery: a change (ABCL), a stuffie offered
//   ext  -> bot        nurseryStats { abcl, wet, diaper, leak, mommy, carers }   a little's padding and Littlish Club grown-ups
//   ext  -> room       mess     { list } / messAsk {}         a Companion's own messes (what landed where), Companion to Companion
//   bot  -> ext        hypno    { do: under|keep|wake|cue|depth|check|suggestions|clear, … }   the farm's trance (Conditioning 2.0,
//                                                             extension/src/trance.js): LSCG's trance in the farm's name, beats, the look
//                                 part 2 (2.1): { do: "pull", n, sound, animal, herd, slips?: [{ t, p }] }   the farm's pull and the slips
//                                               { do: "nudge", fx: haze|voice|blur|spiral, text, n }   a nudge through the day
//                                 part 3 (2.2): { do: "compel", id, name, when, by, byName, instructions }   a compulsion set off
//                                               { do: "hangon", id, name, effect, until, low }   somethin' that stays a while after
//   ext  -> bot        hypnoState { lscg, ver, on, sugg, mins, beats, scopes, under, ours, farmBeats, planted, pullOff, slipsOff }   their LSCG as it is
//   ext  -> bot        hypnoEvent { ev: under|awake|safeword|checked|resolved|fired, … }   what happened in their trance
//   ext  -> bot        hypnoDo  { what: "stall", by }   one of the farm's LSCG instructions needs the farm (walk them to a free stall)
//   THE VISOR (Nov 25, extension/src/visor.js; shared/visor.js has the tuning and its code)
//   ext  -> bot        visorKeep { code, t } · visorAsk { code } · visorDone { code, level, session }   keep a crafter's tuning, ask for one, a session done
//   bot  -> ext        hypno    { do: "visor", code, t }   a tuning the farm kept
//   ext  -> room       visorAsk { code } / visorTune { code, t } (to the asker) · visorUnlock {} / visorUnlocked { name } (to one person) · visorName {} / visorReset {} → visorOk { what, name } · visorState { on, code, crafter, d, feed } (to the room) · visorHerd { code, i, n, level, name, s } (to the room) · visorPeek { on } / visorView { pic, w, l, d } / visorFeed { w } → visorFed { ok, why } (to one person)
//
// Older Companions ignore the v2 types, and older bots never send them, so either side can update first.

export const FARM_MSG = "FarmhandMsg";
export const PROTOCOL = 2;

export function makeMsg(type, data = {}, target) {
  const m = { Content: FARM_MSG, Type: "Hidden", Dictionary: { v: PROTOCOL, type, ...data } };
  if (target) m.Target = target;
  return m;
}

// returns { from, type, ...data } for one of ours, or null for anything else
export function readMsg(data) {
  if (!data || data.Type !== "Hidden" || data.Content !== FARM_MSG) return null;
  const d = data.Dictionary;
  if (!d || typeof d !== "object" || Array.isArray(d) || typeof d.type !== "string") return null;
  return { ...d, from: data.Sender };
}
