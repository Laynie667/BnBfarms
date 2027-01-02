/* WHAT'S IN THIS FILE (index.ts)
   THE FARMHAND'S DEED (Dec 24; Laynie: "Perhaps its time to make our own BC plus/BCX with a hardcore mode? ... I
   really do love the contracts, and that they cant be wiggled out of just because without a full reset on the
   add-on"). This is Stage 1, the bones:
   • its own userscript, saved on your account with a browser backup (store.ts), every time on the server's clock
     (clock.ts), every word set as text (text.ts)
   • the window, BC+'s shape in the farm's colours (ui/)
   • one key ring and one hardcore switch for the farm's add-ons, brought over from the Dispensary (ring.ts,
     migrate.ts, parts.ts), and the ladder of who holds what (ladder.ts)
   • the Ledger (ledger.ts)
   It stands on its own: no farm, no Companion, no Dispensary needed. With them, they plug in.
   Read-only for other add-ons: window.FarmhandDeed.
*/
import sdkModule from "bondage-club-mod-sdk";
import { W, me, type Mod } from "./game";
import { VERSION, MOD_NAME, BOT } from "./config";
import { load, st, onChange } from "./store";
import { initClock, now, serverKnown } from "./clock";
import { onLedgerMsg, askLedger, theirLedger } from "./ledger";
import { initRing, tick, hardOn, hardState, keyholders, isKey, askOut, announce, whenHardChanges, wards, onKey, lock, unlock, addKey, removeKey, keyDo, _resetAsk } from "./ring";
import { rankOf } from "./ladder";
import { may, onPermMsg, setSay, setRole, putPreset, giveBack, say, askDeed, askSet, askRole, theirDeed, _resetPerms } from "./perms";
import { initPeers, onPeerMsg, runsDeed, ping, peerTick, diceFolk } from "./peers";
import { openWindow } from "./ui/window";
import { hello, onFarmMsg } from "./farm";
import { initSafeword, safeword } from "./safeword";
import { takeOver } from "./migrate";
import { initCommand, initProfile, initExtPage, open, whoHere } from "./entry";
import { draw, windowOpen, closeWindow } from "./ui/window";
import { note } from "./text";
import { cleanRules, tickRules, onRuleMsg, setRule, setBookCond, setLimit, holds, enforced, state, askRules, askRuleSet, theirRules, _resetRules } from "./rules/engine";
import { initBody, poseBlocked, bodyTick, _idleFor } from "./rules/body";
import { initSenses } from "./rules/senses";
import { initItems, hidden as itemHidden, itemWhy } from "./rules/items";
import { initRooms, mayLeave, mayEnter, mayCall, roomTick } from "./rules/rooms";
import { initSocial, socialTick, _voiceDue, nickFarmHeld } from "./rules/social";
import { initSettings, pinTick, handsOff } from "./rules/settings";
import { initCurses, cleanCurses, onCurseMsg, addCurse, allowWorn, setCurse, liftCurse, curseList, curseTick, setNever, theirCurses, askCurses, askCurseDo, curseMany, allowAlso, punCursed } from "./rules/curse";
import { readOutfit, packOutfit, keptOutfits, keptOutfit, myCrafts, specFrom, cleanCraft } from "./rules/outfit";
import { initPunish, initLinesHeard, isTheLine, cleanPunish, onPunMsg, summary as punSummary, pinToRule, viewFor as punViewFor, makePun, dropPun, givePun, liftPun, startPun, endPun, punTick, writeLine, owedLines, punDefs, punRunning, punSafeword, askPun, askPunDo, theirPun, _resetPun } from "./rules/punish";
import { ruleStatus, memo, breach } from "./rules/engine";
import { initQuotas, onQuotaMsg, quotaTick, sendFarm, _quota } from "./rules/quota";
import { clauseWords, initDeeds, cleanDeeds, onDealMsg, dealTick, newDraft, putDraft, dropDraft, offer, withdraw, sign, decline, endIt, endDeal, askLetOut, markBroken, takeFreedom, dealsMine, dealsWrote, dealOf, live, signCheck, askDeeds, theirDeeds, _deeds, plea, pleaded, freedomDue, brings } from "./deeds";
import { initSpeech, initBeeps, check as speechCheck, change as speechChange, _resetSpeech } from "./rules/speech";
import { tallyAll, count as tallyCount } from "./tally";
import { askShifts, theirShifts } from "./shifts";
import { bindPlan, dropBound, boundWords } from "./shifts";
import { initShifts, onShiftMsg, setPlan, dropPlan, plans as shiftPlans, onShift, clockIn, clockOut, pause as shiftPause, shiftTick, letOff, farmSaid } from "./shifts";
import { onBrandMsg, offerBrand, takeBrand, refuseBrand, askWitness, witness as witnessBrand, witnessAsks, brandOn, brandOffer, brandsGiven, takeOff as unbrandThem, askBrand, theirBrand, mayBrand } from "./brand";
import { onSetsMsg, applySets, setsView, setsSafeword, askSets, theirSets } from "./addonsets";
import { onDiceMsg, diceTick, challenge, accept as diceAccept, go as diceGo, backOut as diceBackOut, rollDice, readDice, sha256, rollAt, allGames, gameWith, applyStake, _games, _gap,
  rollTurn, myTurn, setAuto, allHouses, _houses, _autoAfter, cleanMake, makeWords, stakeWords, watchDuels, setWatch, reshow, useKit, kitFor, _useWait, kitTap, verAtLeast } from "./dice";
import { ownKit, buyKit, farmKit, work as kitWork, money } from "./dicekit";
import { duelNow } from "./duel";
import { onCodeMsg, codeOf, readCode, putCode } from "./rulescode";
import { initNames, onNameMsg, setName, nameFor, nameBreak, namesSafeword } from "./names";
import { initStats, statTick, stateNow, gearNow, statLists } from "./tally";
import { onNoteMsg, notes, write as writeNote, drop as dropNote, readOut, pieces, resetNotes, readingNow } from "./notes";
import { initOrders, onOrderMsg, give as giveOrder, setOrder, orderList, pending as orderPending, orderTick, heard as orderHeard, readWhisper, askOrders, theirOrders, sendOrder, resetGaps, minutesIn, locksSafeword, mayOrder } from "./orders";
import { initDenial, onDenyMsg, denial, denied, denyOn, denyOff, farmMay, setFarmMay } from "./denial";
import { stateHook, met as condMet, cleanCond, condWords } from "./rules/cond";
import { keepRoom, keepCode, putBack, openCreate, roomList, dropRoom, renameRoom, decode as roomDecode } from "./roomsave";

const sdk = ((sdkModule as unknown as { default?: unknown }).default || sdkModule) as { registerMod(info: { name: string; fullName: string; version: string }): unknown };

if (W.__farmDeed) {
  console.warn("[Deed] Two copies of The Farmhand's Deed are installed. Delete the older one in Tampermonkey, then reload.");
  throw new Error("The Farmhand's Deed: another copy is already running");
}
const mod = sdk.registerMod({ name: MOD_NAME, fullName: "The Farmhand's Deed", version: VERSION }) as Mod;
W.__farmDeed = VERSION;
initClock(mod);

let started = false, account = 0;
function start(): void {
  if (started) return;
  started = true; account = me();
  load(); cleanRules(); cleanPunish(); cleanCurses(); initDeeds();
  initRing(mod, (m) => onPeerMsg(m) || onLedgerMsg(m) || onPermMsg(m) || onRuleMsg(m) || onPunMsg(m) || onCurseMsg(m) || onQuotaMsg(m) || onDealMsg(m) || onOrderMsg(m) || onDenyMsg(m, () => mayOrder(BOT, "deny")) || onNoteMsg(m) || onNameMsg(m) || onCodeMsg(m) || onDiceMsg(m) || onSetsMsg(m) || onBrandMsg(m) || onShiftMsg(m) || onFarmMsg(m));
  initSpeech(mod); initBeeps(mod); initSenses(mod); initBody(mod); initItems(mod); initRooms(mod); initSocial(mod); initSettings(); initPunish(); initLinesHeard(mod); initCurses(); initQuotas(mod); initOrders(mod); initDenial(mod); stateHook("denied", denied); stateHook("shift", () => !!onShift()); initStats(); initNames(mod); setInterval(() => { try { diceTick(); } catch (e) { /* fine */ } }, 5000); initShifts();
  initPeers(mod, () => { announce(); hello(true); });
  initSafeword(mod);
  initProfile(mod);
  initExtPage();
  initCommand();
  onChange(() => { if (windowOpen()) draw(); });
  whenHardChanges(() => hello(true));
  const moved = takeOver();
  if (moved.length) setTimeout(() => note("Your keys came over from the Dispensary: " + moved.join(", ") + ". The Deed holds them now; /deed opens it."), 4000);
  setInterval(() => {
    try {
      // a different account on this tab starts its own Deed (nothin' of the last one's)
      if (me() && me() !== account) { account = me(); closeWindow(); load(); resetNotes(); cleanRules(); cleanPunish(); cleanCurses(); cleanDeeds(); _quota.reset(); _deeds.reset(); takeOver(); }
      tick(); tickRules(); hello(false); quotaTick(); dealTick();
    } catch (e) { console.warn("[Deed] tick:", e); }
  }, 30000);
  console.log("[Deed] v" + VERSION + " loaded");
}
// after login: your account's settings are there to read
const boot = setInterval(() => {
  const P = W.Player;
  if (!P || typeof P.MemberNumber !== "number" || !P.ExtensionSettings) return;
  clearInterval(boot);
  try { start(); } catch (e) { console.warn("[Deed] didn't start:", e); }
}, 1000);

// for the Dispensary, the Companion and other add-ons: read-only, plus askin' out for the Dispensary's safeword
W.FarmhandDeed = Object.freeze({
  version: VERSION,
  ready: (): boolean => started,
  hard: () => (started ? hardState() : null),
  keyholders: (): number[] => (started ? keyholders().slice() : []),
  isKey: (mn: number): boolean => started && isKey(mn),
  rank: (mn: number): string => (started ? rankOf(Number(mn)) : "public"),
  may: (mn: number, id: string): boolean => started && may(Number(mn), String(id)),
  stock: (): boolean => started && st().stock,
  askOut: (): number => (started ? askOut() : 0),
  open: (what?: string): void => { if (started) open(what); },
  // (Dec 26) super dice from the Companion's Play tab: who in the room could play, and the challenge screen (with one picked)
  diceFolk: (): { mn: number; name: string; deed: boolean }[] => (started ? diceFolk().map((p) => ({ ...p })) : []),
  challenge: (mn?: number): void => { if (started) openWindow({ id: "dice", title: "Dice", arg: Number(mn) > 0 ? Number(mn) : undefined }); },
  // (Dec 28) the Companion asks before it puts another name on you: "" = go ahead, else why your name stays. A drone shift
  // (forDrone) may wear its unit number over a name the farm holds; nothin' else may
  nameHeld: (forDrone?: boolean): string => (started && holds("social.nickname") && !(forDrone && nickFarmHeld()) ? "your Deed's Rule book keeps your name" : ""),
});

// the tests reach in (only when a test page says so)
if (W.__FARMHAND_TEST__) W.__deed = { breach, plea, pleaded, freedomDue, brings, newDraft, putDraft, dropDraft, offer, withdraw, sign, decline, endIt, endDeal, askLetOut, markBroken, takeFreedom, dealsMine, dealsWrote, dealOf, live, signCheck, askDeeds, theirDeeds, dealTick, _deeds, quotaTick, sendFarm, _quota, onQuotaMsg, st, now, serverKnown, tick, hardOn, keyholders, isKey, askOut, wards, onKey, lock, unlock, addKey, removeKey, keyDo, rankOf, may, setSay, setRole, putPreset, giveBack, say, askDeed, askSet, askRole, theirDeed, _resetPerms, runsDeed, safeword, takeOver, open, closeWindow, _resetAsk, askLedger, theirLedger,
  setRule, setBookCond, setLimit, holds, enforced, ruleState: state, tickRules, askRules, askRuleSet, theirRules, _resetRules, speechCheck, speechChange, _resetSpeech, poseBlocked, bodyTick, _idleFor, itemHidden, itemWhy, mayLeave, mayEnter, mayCall, roomTick, socialTick, pinTick, handsOff, ruleStatus, memo, _voiceDue,
  curseMany, allowAlso, punCursed, readOutfit, packOutfit, keptOutfits, keptOutfit, myCrafts, specFrom, cleanCraft, pinToRule, punViewFor, bindPlan, dropBound, boundWords, clauseWords, applySets, setsView, setsSafeword, askSets, theirSets, makePun, dropPun, givePun, liftPun, startPun, endPun, punTick, cleanPunish, punSummary, writeLine, isTheLine, owedLines, punDefs, punRunning, punSafeword, askPun, askPunDo, theirPun, _resetPun,
  addCurse, allowWorn, setCurse, liftCurse, curseList, curseTick, setNever, theirCurses, askCurses, askCurseDo,
  ping, peerTick, openFrom: (mn: number) => openWindow({ id: "theirs", title: "#" + mn, arg: mn }, mn), openDeedPage: (id: string) => openWindow({ id: "deed", title: "Deed", arg: id }), openScreen: (id: "ledger" | "tally" | "ties" | "rules" | "dice") => openWindow({ id, title: id }),
  askShifts, theirShifts,
  setPlan, dropPlan, shiftPlans, onShift, clockIn, clockOut, shiftPause, shiftTick, letOff, farmSaid,
  offerBrand, takeBrand, refuseBrand, askWitness, witnessBrand, witnessAsks, brandOn, brandOffer, brandsGiven, unbrandThem, askBrand, theirBrand, mayBrand,
  denial, denied, denyOn, denyOff, farmMay, setFarmMay, cleanDeeds, condMet, cleanCond, condWords,
  giveOrder, setOrder, orderList, orderPending, orderTick, orderHeard, readWhisper, askOrders, theirOrders, sendOrder, resetGaps, minutesIn, locksSafeword, notes, writeNote, dropNote, readOut, pieces, resetNotes, readingNow, statTick, stateNow, gearNow, statLists, setName, nameFor, nameBreak, namesSafeword, codeOf, readCode, putCode, whoHere, diceTick, challenge, diceAccept, diceGo, diceBackOut, rollDice, readDice, sha256, rollAt, allGames, gameWith, applyStake, _games, _gap,
  rollTurn, myTurn, setAuto, allHouses, _houses, _autoAfter, cleanMake, makeWords, stakeWords, watchDuels, setWatch, reshow, duelNow,
  useKit, kitFor, _useWait, kitTap, verAtLeast, ownKit, buyKit, farmKit, kitWork, money,
  tallyAll, tallyCount, keepRoom, keepCode, putBack, openCreate, roomList, dropRoom, renameRoom, roomDecode };
