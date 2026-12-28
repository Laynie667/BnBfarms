/* WHAT'S IN THIS FILE (farm.js)
   THE FARM GIRL'S CALL (Laynie, Nov 17: "have the farm girl 'call' on the extension to apply shots", "anything to make
   the farmgirls load a little lighter"). On the farm she still reads the needle and keeps the books (milk, heat,
   denial, sentences): your game can't be trusted with those, and they cost her almost nothin'. What you feel, see and
   say is ours: she sends one hidden "dose", your Dispensary does it and says the line from your own game, and tells her
   whether it took. Without a Dispensary, she does it all herself, as ever.
     you → her    dispHello { ver, farm, lscg, off, hard, on, crave }   who you are to her: is the farm on your ladder,
                                                       is LSCG here, which doses you've switched off (a limit),
                                                       hardcore, what's in you now, what you're cravin'
     her → you    dispWelcome { farm, stock }          who the farm is (her staff), for your ladder; are you on her books
                                                       (then the proprietors hold your hardcore key)
     her → you    dose { id, dose, x, mins, by, line, hand, quiet }
     you → her    doseDone { id, ok, why, left }       took (left: whole minutes it holds now, by our count), or why not (ladder, off, lscg-off)
     you → her    doseLeft { dose, left }              LSCG's catch of her needle came after and made it longer (where it went in)
     you → her    dispSafeword {}                      your safeword: she lifts the farm's side of your doses too
     her → you    dispClear {}                         her safeword: every dose in you lifted
   Only ever from the farm girl herself (the server says who sent a message; nobody can pretend to be her).
*/
import { makeMsg, readMsg } from "../../shared/protocol.js";
import { BOT } from "./config.js";
import { VERSION } from "./version.js";
import { BOOK, give, clearAll, doseIds, active, leftMs } from "./doses.js";
import { craving } from "./later.js";
import { allowed } from "./ladder.js";
import { st, save, onSave } from "./store.js";
import { lscgPresent, lscgDose, lscgHas, lastLscgDose, farmGave, FARM_TWIN_MS, whenFarmTwinRaised } from "./lscg.js";
import { botHere } from "./needle.js";
import { local, action } from "./say.js";
import { NOTES } from "./lines.js";
import { hardOn, keyholders, dueAt } from "./hardcore.js";
import { holesWelcome } from "./holes.js";
import { seedWelcome } from "./seed.js";
import { breedWelcome } from "./breed.js";
import { carryWelcome, carryHello } from "./carry.js";
import { nipsOpen } from "./nipples.js";
import { latch } from "./parasites.js";

const W = window;
function send(type, data) {
  try { if (botHere() && typeof W.ServerSend === "function") { W.ServerSend("ChatRoomChat", makeMsg(type, data, BOT)); return true; } } catch (e) { /* fine */ }
  return false;
}
let helloAt = 0, helloSig = "";
// (Nov 17, more) on: what's in you now, so a dosed throat doesn't gag on the farm and a stud in rut loads bigger ·
// crave: the dose you're cravin', if you've switched cravings on, so the farm girl can offer (?fix)
const onNow = () => doseIds().filter(active).sort();
const sigNow = () => JSON.stringify([allowed(BOT), lscgPresent(), Object.keys(st().off).sort(), hardOn(), hardOn() ? keyholders() : [], hardOn() ? Math.floor(dueAt() / 3600000) : 0, onNow(), craving(), carryHello(), nipsOpen()]);
export function hello(force) {
  const now = Date.now(), sig = sigNow();
  if (!force && sig === helloSig && now - helloAt < 30 * 60000) return false;
  if (!send("dispHello", { ver: VERSION, farm: allowed(BOT), lscg: lscgPresent(), off: Object.keys(st().off), hard: hardOn(),
    due: hardOn() ? dueAt() : 0, keys: hardOn() ? keyholders() : [], on: onNow(), crave: craving(), holes: 1, seed: 1, breed: 1, belly: 1, nips: nipsOpen(), ...carryHello() })) return false;   // (born, laid: what you did away, for her books)   // (holes: we count your hole trainin', Nov 18 · seed: your loads and seals, Nov 19 · belly: your belly trainers, Dec 2)
  helloAt = now; helloSig = sig;
  return true;
}
export const tellSafeword = () => send("dispSafeword", {});
// a load in your nipple (nipples.js): the farm girl keeps her own count of those, and it comes back out with your milk
export const tellNipLoad = (by) => send("dispNipLoad", { by: Number(by) || 0 });

export function onDoseCall(m) {
  const id = String(m.dose || ""), B = BOOK[id];
  const reply = (ok, why) => {
    const o = { id: m.id, dose: id, ok: !!ok, why: why || "" };
    if (ok && B && !(B.lscg && lscgPresent()) && active(id)) o.left = Math.ceil(leftMs(id) / 60000);   // (LSCG's spot can make it longer than she said)
    send("doseDone", o); return { ok: !!ok, why: why || "" };
  };
  if (!B) return reply(false, "unknown");
  if (!allowed(BOT)) return reply(false, "ladder");
  if (st().off[id]) return reply(false, "off");
  const by = Number(m.by) || BOT, x = Math.max(1, Math.min(5, Math.round(Number(m.x) || 1)));
  const mins = Number(m.mins) > 0 ? Math.min(48 * 60, Number(m.mins)) : undefined, line = m.line ? String(m.line).slice(0, 900) : undefined;
  if (B.lscg && lscgPresent()) {
    if (m.hand) return reply(true, "lscg");   // a needle in the hand: LSCG caught that one itself
    const ok = lscgDose(B.lscg, { x, by });   // a trap, an injector: through LSCG's front door, and our own line
    if (ok && line && !m.quiet) action(line);
    return reply(ok, ok ? "lscg" : "lscg-off");
  }
  // the very same needle already came through LSCG a moment ago: top it up to the farm's time instead of addin' it twice
  const twice = lscgHas(id) && Date.now() - lastLscgDose(id) < FARM_TWIN_MS;
  const r = give(id, { by, x, mins, line, upto: twice, quiet: twice || !!m.quiet });   // (quiet: a drip toppin' them up)
  if (r.ok) farmGave(id);   // (and if LSCG's catch of it comes after, it tops up instead of addin')
  return reply(r.ok, r.why);
}

function onFarmMsg(m) {
  if (m.type === "ping") { hello(true); return; }
  if (m.type === "dose") { onDoseCall(m); return; }
  // (Nov 19) leeches waitin' in a farm trap's milkin' cups: your parasite switch and your list decide (parasites.js)
  if (m.type === "dispLatch") { if (/^nips$/.test(String(m.kind))) latch("nips", { by: BOT, name: typeof m.name === "string" ? m.name.slice(0, 30) : "The barn" }); return; }
  if (m.type === "dispWelcome") {
    const S = st();
    S.farm = Array.isArray(m.farm) ? m.farm.filter((x) => Number.isInteger(x) && x > 0).slice(0, 300) : S.farm;
    if (typeof m.stock === "boolean") S.stock = m.stock;   // on her books: the proprietors hold your hardcore key
    if (typeof m.species === "string" && /^[a-z]{2,20}$/.test(m.species)) S.speciesFarm = m.species;   // your animal, for Moo Juice
    S.farmAt = Date.now();
    save();
    try { holesWelcome(m); } catch (e) { /* fine */ }   // (Nov 18) her numbers for your holes
    try { seedWelcome(m); } catch (e) { /* fine */ }    // (Nov 19) and for what's in them
    try { breedWelcome(m); } catch (e) { /* fine */ }   // (Nov 19) your ripe days and your cock
    try { carryWelcome(m); } catch (e) { /* fine */ }   // (Nov 19) what's in you, by her books
    return;
  }
  if (m.type === "dispClear") {
    if (hardOn()) { local("🔒 Hardcore: your doses stay. The farm's fetchin' help, and the proprietors can let you out."); return; }
    if (clearAll("safeword")) local(NOTES.safeword);
    return;
  }
}

export function initFarm(mod) {
  whenFarmTwinRaised((id, left) => send("doseLeft", { dose: id, left }));   // (LSCG's catch made her needle longer)
  try {
    // ahead of the Companion (10), which keeps the farm girl's messages to itself: we read hers first, and always pass
    // them on (Nov 17: with both installed, her calls never reached us)
    mod.hookFunction("ChatRoomMessage", 11, (args, next) => {
      try {
        const data = args[0];
        if (data && data.Type === "Hidden" && data.Sender === BOT) { const m = readMsg(data); if (m) onFarmMsg(m); }
      } catch (e) { console.warn("[Dispensary] farm:", e); }
      return next(args);
    });
  } catch (e) { console.warn("[Dispensary] can't hear the farm girl:", e); }
  // walkin' into her room: say hello
  try { mod.hookFunction("ChatRoomSync", 2, (args, next) => { const r = next(args); setTimeout(() => hello(true), 2500); return r; }); } catch (e) { /* the ping still reaches us */ }
  // a setting she cares about changed: tell her (at most once in a while unless it really changed)
  onSave(() => { setTimeout(() => hello(false), 500); });
  setInterval(() => hello(false), 5 * 60000);
}
