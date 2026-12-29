/* WHAT'S IN THIS FILE (needs.js)
   NEEDS (Dec 25, Laynie: "yes, heavily influenced by mpa. You could run drone needs from there as well as a module").
   Off till they switch it on. Four needs, each from full to empty in so many hours of bein' online (their pick, or off):
   • 🥣 Food and 💧 Water: fed by somebody (the game's own eat and sip, the Feed button on somebody's bars), out of a bowl
     set in front of them (the game's pet bowl, or any craft on the floor named a bowl, trough, feeder or dish), and the
     farm's feedin' time at the trough fills them right up. (Dec 27, Laynie: "filled from drinking at spots, or bowls,
     and the same for food") Standin' at a spot on a map room's map, or right beside it, they eat or drink by themselves,
     a mouthful a minute till they're full: water (a pond, the sea, a fountain, a well, a sink, a tub, a barrel, the pet
     bowls), food (the pet bowls, a kitchen, a table, a cake, a campfire; the long grass, grazed on all fours), and the
     farm's own spots the bot tells them of (the trough, and any spot named for water, feed or hay). Beds on the map
     (a pet bed, a crib, a bed, a kennel, a sleepin' bag) count as bein' in bed. The 🥣 and 💧 buttons work there too.
   • 💤 Sleep: runs down awake; comes back curled up asleep (the game's sleepin' face, or the 😴 on their bars), faster in
     a bed (a pet bed or crib best, a kennel, cage, cushion or bed good, a crate or doll box poor; or the barn at curfew).
   • 💗 Love: pats, scratches, cuddles, kisses from somebody else (more on the head and ears; more from their owner and
     lovers), a clicker's click; rough handlin' takes some away, unless they like it rough.
   Their owner's and lovers' care counts for more; restrained, on all fours, it counts for more; gagged, it's hard to eat.
   Comin' to their end: a line now and then (and, if they let it, the room hears a tummy rumble); sleepy, their view
   darkens at the edges; out of sleep altogether, they doze off where they are for a couple of minutes, with a Wake up
   button that always works. Bein' offline never counts against them: the needs only run down while they're logged in.
   A drone on shift has Fuel, Coolant, Charge and Maintenance instead: its Charge is the farm's own battery for it, and on
   the charger the fuel and coolant lines fill it up too.
   Shared with the room (unless they say not): everybody with the Companion sees their bars, and can feed, water or pat
   them from their own. Their owner and keyholders can switch it on or off from the Deed, like their other switches.
*/
import { LS, onAccount } from "./acct.js";
import { makeMsg } from "../../shared/protocol.js";
import { offRoom } from "./hidehyp.js";
import { keepAbove } from "./lift.js";
import { speciesKeyOf } from "../../shared/species.js";
import { walkTo } from "./cues.js";

const W = window;
export const NEEDS = ["food", "water", "sleep", "love"];
const WORDS = {
  pet: { food: ["🥣", "Food"], water: ["💧", "Water"], sleep: ["💤", "Sleep"], love: ["💗", "Love"] },
  drone: { food: ["⛽", "Fuel"], water: ["❄️", "Coolant"], sleep: ["🔋", "Charge"], love: ["🔧", "Maintenance"] },
};
export const NEEDS_HRS_DEFAULT = { food: 8, water: 6, sleep: 16, love: 10 };
export const NEEDS_HRS = [0, 2, 4, 6, 8, 12, 16, 24, 48];
const KEY = "fhc-needs", TICK_MS = 15000, GAP_MAX = 60000;
const BOWL = 0.67, BITE = 0.33, FED = 0.8, PAT = 0.06, DOZE_MS = 120000, DOZE_GAP = 30 * 60000;
// beds: how much faster sleep comes back in them (the game's own devices)
const BEDS = { PetBed: 10, Crib: 10, LowCage: 5, Kennel: 5, Bed: 5, MedicalBed: 5, Cushion: 5, FuturisticCrate: 2, DollBox: 2 };
const LOVE_ACTS = { Pet: 1, TakeCare: 1, Caress: 1, Scratch: 1, LSCG_Nuzzle: 1, LSCG_Hug: 1, Cuddle: 0.6, Kiss: 0.6, MassageHands: 0.6, Lick: 0.6, Nibble: 0.6, Grope: 0.6 };
const ROUGH_ACTS = ["Spank", "Slap", "Bite", "Pinch", "Pull", "ShockItem", "SpankItem"];
const ZONE = { ItemHead: 3, ItemEars: 2.5, ItemVulvaPiercings: 2.5, ItemMouth: 2, ItemVulva: 2, ItemNose: 1.7, ItemBreast: 1.5, ItemButt: 1.5, ItemNipples: 1.5, ItemPelvis: 1.3, ItemNeck: 1.2 };
const FOOD_ACTS = ["EatItem", "LSCG_Eat"], WATER_ACTS = ["SipItem", "LSCG_Quaff", "LSCG_FunnelPour"];

let ctx = null;
const N = { lv: null, at: 0, others: {}, bed: false, bedUntil: 0, dozing: 0, dozeT: 0, lastDoze: 0, faceSet: false, lastLine: {}, lastRoom: 0, sentAt: 0, sent: "", askedAt: 0, el: null, dark: null, doze: null, open: false, gave: {}, got: {}, bowlAt: {}, saveAt: 0 };
export const needsState = N;

const clamp = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const P = () => (ctx && ctx.prefs && ctx.prefs()) || {};
const opt = (k, def) => (P()[k] == null ? def : !!P()[k]);
const me = () => (W.Player && Number(W.Player.MemberNumber)) || 0;
const inRoom = () => W.CurrentScreen === "ChatRoom" && !!W.ChatRoomData;
const nameOf = (C) => { try { return String((typeof W.CharacterNickname === "function" ? W.CharacterNickname(C) : "") || C.Nickname || C.Name || "somebody"); } catch (e) { return String((C && (C.Nickname || C.Name)) || "somebody"); } };
const charOf = (mn) => (W.ChatRoomCharacter || []).find((c) => c && Number(c.MemberNumber) === Number(mn)) || null;
const roomSend = (type, data, to) => { try { W.ServerSend("ChatRoomChat", makeMsg(type, data, to)); } catch (e) { /* not in a room */ } };
// a line the room sees, as the game's own emote with no name in front
const roomLine = (text) => { try { W.ServerSend("ChatRoomChat", { Type: "Emote", Content: "*" + String(text).replace(/\b(snap)(s)\b/gi, "$1\u2060$2").slice(0, 900) }); } catch (e) { /* not in a room */ } };
const fill = (t, who, them) => String(t).replace(/%n/g, who).replace(/%t/g, them || "");

export const needsOn = () => !!P().needsOn;
export function needHours(k) {
  const H = P().needsHrs, v = H && typeof H === "object" && H[k] != null ? Number(H[k]) : NEEDS_HRS_DEFAULT[k];
  return Number.isFinite(v) && v >= 0 ? Math.min(168, v) : NEEDS_HRS_DEFAULT[k];
}
const on = (k) => needsOn() && needHours(k) > 0;
const drone = () => { try { return (ctx && ctx.droneNow && ctx.droneNow()) || null; } catch (e) { return null; } };
const scene = () => { try { return (ctx && ctx.droneScene && ctx.droneScene()) || null; } catch (e) { return null; } };
export const needWords = () => WORDS[drone() ? "drone" : "pet"];
// a need's level now, 0 to 1 (a drone's charge is the farm's battery for it)
export function needLevel(k) {
  if (!N.lv) load();
  if (k === "sleep" && drone()) { const s = scene(); return s ? clamp((Number(s.charge) || 0) / 100) : N.lv.sleep; }
  return N.lv[k];
}
const pct = (k) => (on(k) ? Math.round(needLevel(k) * 100) : -1);

function load() {
  let s = null; try { s = JSON.parse(LS.getItem(KEY) || "null"); } catch (e) { s = null; }
  const lv = {}; for (const k of NEEDS) lv[k] = s && s.lv && typeof s.lv[k] === "number" ? clamp(s.lv[k]) : 1;
  N.lv = lv; N.at = Date.now();
}
function save(now) { if (!now && Date.now() - N.saveAt < 60000) return; N.saveAt = Date.now(); try { LS.setItem(KEY, JSON.stringify({ lv: N.lv, t: Date.now() })); } catch (e) { /* fine */ } }
export function needsFill() { if (!N.lv) load(); for (const k of NEEDS) N.lv[k] = 1; save(true); hud(); share(true); }

// ── what they're lyin' in, and whether they're asleep ──
const worn = (g) => ((W.Player && W.Player.Appearance) || []).find((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === g) || null;
function asleepFace() {
  const emo = worn("Emoticon"), ex = emo && emo.Property && emo.Property.Expression;
  if (ex === "Sleep") return true;
  const shut = (e) => !!(e && e.Property && e.Property.Expression === "Closed");
  return ex === "Afk" && shut(worn("Eyes")) && shut(worn("Eyes2"));
}
function bedMult() {
  const d = worn("ItemDevices"), n = d && d.Asset ? d.Asset.Name : "";
  if (BEDS[n]) return BEDS[n];
  if (d && d.Craft && /\b(bed|cot|crib|nest|futon|hay|straw)\b/i.test(String(d.Craft.Name || ""))) return 5;
  if (N.bed && Date.now() < N.bedUntil) return 5;   // (the barn at curfew)
  const s = spotFor("sleep"); if (s && s.bed) return s.bed;   // (a bed on the map, or the farm's bedding)
  return 1;
}
export function bowlHere() {
  const d = worn("ItemDevices"); if (!d || !d.Asset) return false;
  return d.Asset.Name === "PetBowl" || !!(d.Craft && /\b(bowl|trough|feeder|dish)\b/i.test(String(d.Craft.Name || "")));
}

// ── spots on the room's map (Dec 27): the game's own tiles and objects, and the farm's named spots ──
// what each piece of the game's map is good for: [need, the name a line calls it, how much (1 a full mouthful)]
const MAP_WATER = { Pool: "the pool", Shallow: "the shallows", Swamp: "the swamp water", Waves: "the water", Sea: "the sea", Ocean: "the sea", OceanCyan: "the sea", OceanCalm: "the sea" };
const MAP_OBJ = {
  PetBowls: [["water", "the pet bowls"], ["food", "the pet bowls"]],
  Fountain: [["water", "the fountain"]], WishingWell: [["water", "the wishin' well"]], Barrel: [["water", "the water barrel"]],
  Sink: [["water", "the sink"]], SinkDishes: [["water", "the sink"]], KitchenCounterSinkSingle: [["water", "the kitchen sink"]],
  KitchenCounterSinkWaterSingle: [["water", "the kitchen sink"]], Bathtub: [["water", "the tub"]], ShowerHead: [["water", "the shower"]],
  ChampagneTower: [["water", "the champagne tower"]], Cooler: [["water", "the cooler"], ["food", "the cooler"]],
  fridge: [["food", "the fridge"], ["water", "the fridge"]], stove: [["food", "the stove"]], microwave: [["food", "the microwave"]],
  KitchenCounterSingle: [["food", "the kitchen counter"]], KitchenCounterStoveElectricSingle: [["food", "the stove"]], KitchenCounterStoveGasSingle: [["food", "the stove"]],
  TableBrown: [["food", "the table"]], CoffeeTable: [["food", "the table"]], JapaneseTable: [["food", "the low table"]], Kotatsu: [["food", "the kotatsu"]],
  WeddingCake: [["food", "the cake"]], LogFire: [["food", "the campfire"]], HighChair: [["food", "the high chair"]], Pumpkin: [["food", "the pumpkin"]],
};
// beds on the map: how much faster sleep comes back (like the game's own devices above)
const MAP_BEDS = { PetBed: 10, Crib: 10, PinkCrib: 10, Bed: 5, BedTeal: 5, Kennel: 5, SleepingBagBlue: 5, TentBlue: 5, PillowPink: 5, FaintingCouch: 3, MedicalBed: 3 };
const GRAZE = ["LongGrass"];
const FARM_SPOT = [[/trough/, ["food", "water"], "the trough"], [/water|well|pond|drink|spring/, ["water"], "the water"], [/feed|food|hay|grain|bowl|manger/, ["food"], "the feed"], [/bed|nest|straw|kennel|bunk/, ["sleep"], "the bedding"]];
let farmSpots = { room: "", list: [] };
// (the farm's spots, from the bot's welcome: only in the room it was in when it said so)
export function needsFarmSpots(spots) {
  const list = [];
  if (spots && typeof spots === "object") for (const [name, p] of Object.entries(spots).slice(0, 40)) {
    const X = Number(p && p[0]), Y = Number(p && p[1]); if (!Number.isInteger(X) || !Number.isInteger(Y)) continue;
    const n = String(name).toLowerCase(), hit = FARM_SPOT.find(([re]) => re.test(n)); if (!hit) continue;
    list.push({ X, Y, ks: hit[1], name: hit[2] });
  }
  farmSpots = { room: String((W.ChatRoomData && W.ChatRoomData.Name) || ""), list };
}
const mapOn = () => { try { return !!(typeof W.ChatRoomMapViewIsActive === "function" && W.ChatRoomMapViewIsActive() && W.Player.MapData && W.Player.MapData.Pos && W.MapManager && W.MapManager.Map); } catch (e) { return false; } };
const allFours = () => { const Pl = W.Player || {}; return !!(Pl.PoseMapping && (Pl.PoseMapping.BodyFull === "AllFours" || Pl.PoseMapping.BodyLower === "Kneel" || Pl.PoseMapping.BodyLower === "KneelingSpread")); };
// what's at a spot they're standin' on or right beside, for this need: { name, key, amt } or null
export function spotFor(k) {
  if (!inRoom() || !mapOn()) return null;
  const at = W.Player.MapData.Pos, M = W.MapManager.Map;
  if (farmSpots.list.length && farmSpots.room === String((W.ChatRoomData && W.ChatRoomData.Name) || ""))
    for (const s of farmSpots.list) if (s.ks.includes(k) && Math.abs(s.X - at.X) <= 1 && Math.abs(s.Y - at.Y) <= 1) return { name: s.name, key: "f" + s.X + "," + s.Y, amt: 1, bed: 5 };
  let best = null;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = at.X + dx, y = at.Y + dy, key = x + "," + y;
    let o = null, t = null; try { o = M.getObject(x, y); t = M.getTile(x, y); } catch (e) { continue; }
    const os = o && o.Style ? String(o.Style) : "", ts = t && t.Style ? String(t.Style) : "";
    if (k === "sleep") { if (dx === 0 && dy === 0 && MAP_BEDS[os]) return { name: "the bed", key, amt: 0, bed: MAP_BEDS[os] }; continue; }
    const hit = (MAP_OBJ[os] || []).find(([need]) => need === k);
    if (hit) return { name: hit[1], key, amt: 1 };
    if (k === "water" && t && t.Type === "Water" && MAP_WATER[ts] && !best) best = { name: MAP_WATER[ts], key, amt: 1 };
    if (k === "food" && dx === 0 && dy === 0 && GRAZE.includes(ts) && allFours() && !best) best = { name: "the long grass", key, amt: 0.5, graze: true };
  }
  return best;
}
// (Dec 29, Laynie OK'd "walk me there") the nearest place to see to a need, for the 🚶 buttons: the farm's own spots first
// (its trough, its water, its bedding), then the map's water, the things on it (a fountain, a sink, pet bowls) and its beds
export function nearestFor(k) {
  if (!inRoom() || !mapOn()) return null;
  const at = W.Player.MapData.Pos, M = W.MapManager.Map, far = (x, y) => Math.max(Math.abs(x - at.X), Math.abs(y - at.Y));
  let best = null;
  const take = (X, Y, name) => { const d = far(X, Y); if (d > 1 && (!best || d < best.d)) best = { X, Y, name, d }; };
  if (farmSpots.list.length && farmSpots.room === String((W.ChatRoomData && W.ChatRoomData.Name) || "")) for (const s of farmSpots.list) if (s.ks.includes(k)) take(s.X, s.Y, s.name);
  if (best) return best;
  const wide = W.ChatRoomMapViewWidth || 40, high = W.ChatRoomMapViewHeight || 40;
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    let o = null, t = null; try { o = M.getObject(x, y); t = M.getTile(x, y); } catch (e) { continue; }
    const os = o && o.Style ? String(o.Style) : "", ts = t && t.Style ? String(t.Style) : "";
    if (k === "sleep") { if (MAP_BEDS[os]) take(x, y, "the bed"); continue; }
    const hit = (MAP_OBJ[os] || []).find(([need]) => need === k);
    if (hit) { take(x, y, hit[1]); continue; }
    if (k === "water" && t && t.Type === "Water" && MAP_WATER[ts]) take(x, y, MAP_WATER[ts]);
  }
  return best;
}
const sleepRate = () => { const a = asleepFace(), b = bedMult(); return a || b > 1 ? b * (a ? 5 : 1) : 0; };

// how much more somebody's care counts: their owner and lovers, restrained, on all fours; gagged, it's hard to eat
function boost(k, from) {
  const Pl = W.Player || {}; let m = 1;
  if (from && Pl.Ownership && Number(Pl.Ownership.MemberNumber) === from) m += 0.5;
  else if (from && (Pl.Lovership || []).some((l) => l && Number(l.MemberNumber) === from)) m += 0.35;
  if ((k === "food" || k === "water") && typeof Pl.CanTalk === "function" && !Pl.CanTalk()) m -= 0.5;
  m += Math.min(0.3, 0.03 * ((Pl.Appearance || []).filter((x) => x && x.Asset && x.Asset.Group && /^Item/.test(x.Asset.Group.Name) && x.Asset.Group.Name !== "ItemDevices").length));
  if (Pl.PoseMapping && Pl.PoseMapping.BodyFull === "AllFours") m += 0.5;
  return Math.max(0, m);
}
// a need given somethin' (from: who gave it, 0 for nobody in particular; plain: no boost)
export function needGive(k, amt, from, plain) {
  if (!on(k) || !NEEDS.includes(k)) return 0;
  if (k === "sleep" && drone()) return 0;   // (the farm's battery)
  if (!N.lv) load();
  const was = N.lv[k], add = amt > 0 && !plain ? amt * boost(k, from) : amt;
  N.lv[k] = clamp(was + add);
  save(true); hud(); share();
  return N.lv[k] - was;
}

// ── the clock: every fifteen seconds; a gap longer than a minute (asleep, offline) counts as a minute ──
export function needsTick() {
  const now = Date.now(), dt = Math.max(0, Math.min(GAP_MAX, now - (N.at || now)));
  if (!N.lv) load();
  N.at = now;
  if (!needsOn() || !me()) { hud(); dark(); return; }
  const D = drone(), sc = D ? scene() : null;
  for (const k of NEEDS) {
    if (!on(k)) continue;
    const H = needHours(k) * 3600000;
    if (k === "sleep") {
      if (D) continue;
      const r = sleepRate();
      N.lv.sleep = clamp(N.lv.sleep + (r > 0 ? dt / H * r : -dt / H));
      continue;
    }
    if (sc && sc.charging && k !== "love") { N.lv[k] = clamp(N.lv[k] + dt / H * 5); continue; }   // (the charger's fuel and coolant lines)
    N.lv[k] = clamp(N.lv[k] - dt / H);
  }
  if (!D || !sc || !sc.charging) atSpot(now);
  save(); conditions(now); share(); hud(); dark();
}
// standin' at a spot: a mouthful a minute of what it's good for, till they're nearly full (the room hears the first)
function atSpot(now) {
  if (!inRoom() || offRoom()) return;
  N.atKey = N.atKey || {};
  for (const k of ["water", "food"]) {
    if (!on(k)) continue;
    const s = bowlHere() ? { name: "their bowl", key: "bowl", amt: 1 } : spotFor(k);
    if (!s) { N.atKey[k] = ""; continue; }   // (walked off: the next spot they come to, the room hears again)
    if (needLevel(k) >= 0.95 || now - (N.bowlAt[k] || 0) < 60000) continue;
    const Pl = W.Player; if (typeof Pl.IsMouthBlocked === "function" && Pl.IsMouthBlocked()) continue;
    N.bowlAt[k] = now;
    const messy = typeof Pl.CanTalk === "function" && !Pl.CanTalk();
    needGive(k, BOWL * s.amt, 0);
    if (N.atKey[k] !== s.key) { N.atKey[k] = s.key; roomLine(fill(pick(s.graze ? grazeLines() : messy ? BOWL_MESSY[k] : BOWL_LINES[k]), nameOf(Pl)).replace(/%s/g, s.name)); }
  }
}

// ── comin' to the end of one ──
const LINES = {
  pet: {
    food: ["Your tummy's grumblin': it's been a while since anybody fed you.", "You catch yourself starin' at the trough, or the bowl, or anybody holdin' a snack.", "A hollow little ache sits in your belly. Somebody ought to feed you.",
      "Your stomach growls, loud enough that you're sure somebody heard.", "You're hungry, the kind that makes it hard to think about much else.", "Every smell of food in the room pulls at you."],
    water: ["Your mouth's gone dry. A drink would be awful nice.", "You lick your lips and they're parched.", "You're thirsty: a bowl of water's all you can think about.",
      "Your throat's dry and scratchy.", "You'd lap water out of anybody's hand right now.", "Thirst nags at you, steady and dry."],
    sleep: ["A yawn sneaks up on you.", "Your eyelids are heavy, and keepin' 'em up is work.", "You're dead on your feet: somewhere soft to curl up would do.",
      "The room goes soft and blurry for a moment before you blink it back.", "You catch yourself noddin', and jerk your head back up.", "Everything's slow and warm and sleepy."],
    love: ["Nobody's given you a pat in ages, and you feel it.", "You'd melt for a scratch behind the ears right now.", "You're lonely: a cuddle, a kind hand, anythin'.",
      "You find yourself driftin' toward whoever's nearest, hopin' for a touch.", "A little ache for attention sits in your chest.", "You'd do just about anythin' to be told you're good."],
  },
  drone: {
    food: ["FUEL LOW. Refuel at the next opportunity.", "Fuel reserve under twenty percent. Performance may degrade.", "The fuel gauge in the corner of its vision blinks amber.",
      "FUEL CRITICAL. A unit that runs dry stops working.", "Its systems ration what fuel is left.", "Refuel request queued. Awaiting a handler."],
    water: ["COOLANT LOW. Core temperature rising.", "Its circuits run warm: the coolant's nearly gone.", "Coolant reserve under twenty percent. Topping up advised.",
      "OVERHEAT WARNING. Coolant required.", "A thin hum of heat builds behind its visor.", "Coolant request queued. Awaiting a handler."],
    sleep: ["BATTERY LOW. Report to a charger.", "Power saving engaged.", "Its battery indicator blinks red."],
    love: ["MAINTENANCE OVERDUE. Request a handler's inspection.", "Its joints want a handler's hands on them.", "Maintenance interval exceeded. A pat on the casing would do.",
      "Its systems log a request: attention from a handler.", "Unattended too long: its performance reviews slip.", "MAINTENANCE REQUIRED. Any handler will do."],
  },
};
const ROOM = {
  pet: {
    food: ["%n's tummy rumbles, loud enough to hear across the room.", "%n's stomach growls, and they look about for somebody with food.", "A hungry little growl comes from %n's belly."],
    water: ["%n licks their dry lips and looks longingly at the water.", "%n's throat sounds dry when they swallow.", "%n eyes the water trough, thirsty."],
    sleep: ["%n yawns, wide and long.", "%n's head droops, and snaps back up.", "%n rubs their eyes, fightin' to stay awake."],
    love: ["%n looks around for somebody to give them a pat.", "%n edges closer to whoever's nearest, hopin' for a touch.", "%n gives a small, lonely whimper."],
  },
  drone: {
    food: ["A soft warning chime sounds from %n: fuel low.", "%n's status light blinks amber: fuel low.", "%n announces in a flat voice: fuel reserves low."],
    water: ["A thin whine of heat comes off %n: coolant low.", "%n's status light pulses: coolant low.", "%n announces in a flat voice: coolant required."],
    sleep: ["%n's status light blinks red: battery low."],
    love: ["%n turns its visor toward the nearest handler, waitin' for maintenance.", "%n's status light shows a slow blue pulse: maintenance requested.", "%n announces in a flat voice: maintenance overdue."],
  },
};
function conditions(now) {
  if (!opt("needsLow", true)) return;
  const D = !!drone(), mode = D ? "drone" : "pet";
  if (on("sleep") && !D && opt("needsDoze", true) && N.lv.sleep <= 0 && !N.dozing && now - N.lastDoze > DOZE_GAP && inRoom() && !offRoom()) { dozeOff(); return; }
  for (const k of ["water", "food", "love", "sleep"]) {
    if (!on(k) || (k === "sleep" && D)) continue;
    const v = needLevel(k);
    if (v > 0.2 || now - (N.lastLine[k] || 0) < (v < 0.05 ? 8 : 15) * 60000) continue;
    N.lastLine[k] = now;
    ctx.toChat(pick(LINES[mode][k]), "#c9a35b", true);
    if (opt("needsRoom", true) && inRoom() && now - N.lastRoom > 20 * 60000) { N.lastRoom = now; roomLine(fill(pick(ROOM[mode][k]), nameOf(W.Player))); }
    break;
  }
}

// ── dozin' off ──
const DOZE_ROOM = ["%n's eyes slide shut, and they nod off right where they are.", "%n sways, slumps, and is fast asleep before they hit the floor.", "%n gives up fightin' it and drops off to sleep on the spot.", "%n curls up where they stand and is out like a light."];
function setFace(asleep) {
  try {
    if (typeof W.CharacterSetFacialExpression !== "function" || !W.Player) return;
    if (asleep) { W.CharacterSetFacialExpression(W.Player, "Eyes", "Closed"); W.CharacterSetFacialExpression(W.Player, "Emoticon", "Sleep"); N.faceSet = true; return; }
    if (!N.faceSet) return;
    N.faceSet = false;
    const emo = worn("Emoticon");
    if (emo && emo.Property && emo.Property.Expression === "Sleep") W.CharacterSetFacialExpression(W.Player, "Emoticon", null);
    W.CharacterSetFacialExpression(W.Player, "Eyes", null);
  } catch (e) { /* fine */ }
}
function dozeOff() {
  N.dozing = Date.now(); N.lastDoze = N.dozing;
  roomLine(fill(pick(DOZE_ROOM), nameOf(W.Player)));
  ctx.toChat("💤 You're so tired you nod off where you are. A couple of minutes, and you'll wake.", "#c9a35b", true);
  setFace(true);
  const d = W.document;
  if (d && d.body) {
    css();
    const el = d.createElement("div"); el.id = "fhc-needs-doze";
    el.innerHTML = "<div class='zz'>💤</div><div class='tx'>You've dozed off…</div><button type='button'>Wake up</button>";
    el.querySelector("button").addEventListener("click", (e) => { e.stopPropagation(); needsWake(true); });
    el.addEventListener("mousedown", (e) => e.stopPropagation());
    d.body.appendChild(el); N.doze = el; place(el); keepAbove(el);
  }
  N.dozeT = setTimeout(() => needsWake(false), DOZE_MS);
}
export function needsWake(byHand) {
  if (!N.dozing) return false;
  const slept = Date.now() - N.dozing;
  N.dozing = 0; clearTimeout(N.dozeT);
  if (N.doze) { N.doze.remove(); N.doze = null; }
  setFace(false);
  N.lv.sleep = clamp(N.lv.sleep + 0.2 * Math.min(1, slept / DOZE_MS)); save(true);
  ctx.toChat(byHand ? "☀️ You shake yourself awake. Still tired, but up." : "☀️ You blink awake from your nap, a little less tired than before.", "#c9a35b", true);
  hud(); dark();
  return true;
}
// curled up asleep on purpose (the 😴), or up again
export function needsSleep(asleep) {
  if (asleep) { setFace(true); ctx.toChat("😴 You curl up and close your eyes. Sleep comes back to you while you lie there" + (bedMult() > 1 ? ", faster in a bed." : "; faster still in a bed."), "#c9a35b", true); }
  else { if (N.dozing) return needsWake(true); setFace(false); try { const emo = worn("Emoticon"); if (emo && emo.Property && emo.Property.Expression === "Sleep") W.CharacterSetFacialExpression(W.Player, "Emoticon", null); W.CharacterSetFacialExpression(W.Player, "Eyes", null); } catch (e) { /* fine */ } }
  hud(); return true;
}

// ── eatin' and drinkin' from a bowl ──
// (%s: where it's from, their bowl or a spot on the map)
const BOWL_LINES = {
  food: ["%n dips their head and eats from %s.", "%n noses into %s and gobbles down their fill.", "%n eats from %s, rear end in the air.", "%n crunches away at %s, happy as anythin'.", "%n helps themself at %s, and doesn't stop till their tummy's round.", "%n gets their face right down in %s and chows down."],
  water: ["%n laps water from %s.", "%n dips their face to %s and drinks.", "%n laps noisily at %s.", "%n drinks deep from %s.", "%n slurps from %s, water runnin' down their chin.", "%n kneels at %s and gulps down a good long drink."],
};
const BOWL_MESSY = {
  food: ["%n shoves their face into %s past the gag, and makes an awful mess of it.", "%n tries to eat around their gag at %s, smearin' food all over their chin.", "%n mashes their gagged mouth into %s, and more ends up on their face than in them."],
  water: ["%n dunks their face in %s past the gag, splashin' everywhere.", "%n tries to drink around their gag at %s, water runnin' down their chin.", "%n slurps at %s through the gag, drippin' all over."],
};
// (Dec 28, seen live: a dog "puts their face down in the long grass and grazes a while") grass is for grazers; the rest snuffle
const NOSE_LINES = ["%n noses through the long grass after somethin' to eat, and makes do with what they find.", "%n snuffles along the long grass on all fours, nose down, chewin' on whatever turns up.",
  "%n roots about in the long grass, tail end up, and comes out with a mouthful of somethin'.", "%n flops down in the long grass and gnaws a stalk, like that'll do for supper."];
const GRAZERS = /^(cow|bull|pony|horse|deer|goat|sheep|bunny|rabbit)$/;
function grazeLines() { let k = ""; try { k = speciesKeyOf(String((ctx && ctx.species && ctx.species()) || "")) || ""; } catch (e) {} if (!k) try { k = speciesKeyOf(String(nameOf(W.Player || {}) || "").replace(/^BnB\s+/i, "").split(/\s+/)[0]) || ""; } catch (e) {}
  return !k || GRAZERS.test(k) ? GRAZE_LINES : NOSE_LINES; }
const GRAZE_LINES = ["%n puts their face down in the long grass and grazes a while.", "%n crops at the long grass on all fours, chewin' slow.", "%n wanders along nibblin' the long grass, tail end swayin'.", "%n munches a mouthful of the long grass like a proper beast of the field."];
export function needsBowl(k) {
  if (k !== "food" && k !== "water") return "";
  const w = needWords()[k][1].toLowerCase();
  if (!on(k)) return "Your " + w + " isn't one of your needs.";
  const s = bowlHere() ? { name: "their bowl", key: "bowl", amt: 1 } : spotFor(k);
  if (!s) return "There's nothin' to " + (k === "food" ? "eat" : "drink") + " here: a bowl in front of you (the game's pet bowl, or a craft set on the floor named a bowl, trough, feeder or dish), or, in a map room, a spot right beside you (" + (k === "food" ? "the pet bowls, a kitchen, a table, the trough; the long grass on all fours" : "water, a fountain, a well, a sink, a barrel, the pet bowls, the trough") + ").";
  const Pl = W.Player;
  if (typeof Pl.IsMouthBlocked === "function" && Pl.IsMouthBlocked()) return "Your mouth's stopped up: nothin' gets past it.";
  if (Date.now() - (N.bowlAt[k] || 0) < 60000) return "Give it a minute: you just had some.";
  N.bowlAt[k] = Date.now();
  const messy = typeof Pl.CanTalk === "function" && !Pl.CanTalk();
  needGive(k, BOWL * s.amt, 0);
  N.atKey = N.atKey || {}; N.atKey[k] = s.key;
  roomLine(fill(pick(s.graze ? grazeLines() : messy ? BOWL_MESSY[k] : BOWL_LINES[k]), nameOf(Pl)).replace(/%s/g, s.name));
  return "";
}

// ── somebody else's care: the game's own eat and sip, pats and scratches, rough handlin' ──
function dictOf(data) {
  let src = 0, tgt = 0, group = "", act = "";
  for (const e of Array.isArray(data.Dictionary) ? data.Dictionary : []) {
    if (!e || typeof e !== "object") continue;
    if (Number.isInteger(e.SourceCharacter)) src = e.SourceCharacter;
    if (Number.isInteger(e.TargetCharacter)) tgt = e.TargetCharacter;
    if (e.Tag === "SourceCharacter" && Number.isInteger(e.MemberNumber) && !src) src = e.MemberNumber;
    if (/^(DestinationCharacter|TargetCharacter)(Name)?$/.test(String(e.Tag || "")) && Number.isInteger(e.MemberNumber) && !tgt) tgt = e.MemberNumber;
    if (typeof e.FocusGroupName === "string") group = e.FocusGroupName;
    if (typeof e.ActivityName === "string") act = e.ActivityName;
  }
  if (data.Type === "Activity") { const m = String(data.Content || "").match(/^Chat(?:Other|Self)-(\w+)-(\w+)/); if (m) { group = group || m[1]; act = act || m[2]; } }
  return { src: src || Number(data.Sender) || 0, tgt, group, act };
}
export function needsHeard(data) {
  if (!needsOn() || !data || data.Type !== "Activity") return;
  const d = dictOf(data), m = me(); if (!m) return;
  if (d.tgt === m && d.group === "ItemMouth") {
    if (FOOD_ACTS.includes(d.act)) needGive("food", BITE, d.src === m ? 0 : d.src);
    if (WATER_ACTS.includes(d.act)) needGive("water", BITE, d.src === m ? 0 : d.src);
  }
  if (d.src === m && d.tgt && d.tgt !== m && d.group === "ItemHands" && FOOD_ACTS.includes(d.act)) needGive("food", BITE, d.tgt);   // (eatin' out of somebody's hand)
  if (d.tgt !== m || !d.src || d.src === m) return;
  const z = ZONE[d.group] || 1;
  if (LOVE_ACTS[d.act]) needGive("love", 0.05 * LOVE_ACTS[d.act] * z, d.src);
  else if (ROUGH_ACTS.includes(d.act)) needGive("love", (opt("needsMaso", false) ? 0.04 : -0.04) * z, d.src, !opt("needsMaso", false));
}
// a climax costs a little water and a little sleep
export function needsClimax() { if (!needsOn()) return; if (on("water")) needGive("water", -0.05, 0, true); if (on("sleep") && !drone()) needGive("sleep", -0.05, 0, true); }

// ── the room: everybody's bars, and feedin' somebody ──
export function share(force) {
  if (!ctx || !me() || !inRoom()) return;
  const ck = !!(ctx.clickTakes && ctx.clickTakes());
  if ((!needsOn() || !opt("needsShare", true)) && !ck) return;
  const s = needsOn() && opt("needsShare", true) ? { f: pct("food"), w: pct("water"), s: pct("sleep"), l: pct("love") } : { f: -1, w: -1, s: -1, l: -1 };
  for (const k of ["f", "w", "s", "l"]) if (s[k] >= 0) s[k] = Math.round(s[k] / 5) * 5;
  if (drone()) s.d = 1;
  if (ck) s.c = 1;
  const key = JSON.stringify(s), now = Date.now();
  if (!force && (key === N.sent ? now - N.sentAt < 10 * 60000 : now - N.sentAt < 60000)) return;
  if (force && now - N.sentAt < 3000) return;
  N.sent = key; N.sentAt = now;
  roomSend("needsState", s);
}
// a new room, or somebody new in it: everybody's bars asked for, once
let roomKey = "";
function roomCheck() {
  const k = inRoom() ? String(W.ChatRoomData.Name || "") : "";
  if (k === roomKey) return;
  roomKey = k; N.others = {};
  if (k) { roomSend("needsAsk", {}); share(true); }
}
const GIVE_LINES = {
  food: ["%n feeds %t a bite out of their hand.", "%n holds out a treat, and %t eats it from their palm.", "%n hand-feeds %t a little somethin'.", "%n pops a morsel into %t's mouth."],
  water: ["%n holds a cup to %t's lips and lets them drink.", "%n cups water in their hands for %t to lap from.", "%n gives %t a long drink of water.", "%n tips a bottle to %t's mouth, slow and careful."],
  love: ["%n gives %t a good long pat on the head.", "%n scratches %t behind the ears.", "%n strokes %t's hair and tells them they're good.", "%n gives %t a warm cuddle."],
};
export function needsGiveTo(mn, k) {
  const C = charOf(mn); if (!C || !GIVE_LINES[k]) return "They're not here.";
  const key = mn + ":" + k; if (Date.now() - (N.gave[key] || 0) < 30000) return "Give 'em a little while first.";
  N.gave[key] = Date.now();
  const o = N.others[mn] || {}, dr = !!o.d;
  const line = dr && k === "food" ? "%n refuels %t." : dr && k === "water" ? "%n tops up %t's coolant." : dr && k === "love" ? "%n gives %t a quick maintenance check, and a pat on the casing." : pick(GIVE_LINES[k]);
  roomLine(fill(line, nameOf(W.Player), nameOf(C)));
  roomSend("needsGive", { k }, mn);
  return "";
}
export function onNeedsMsg(m) {
  if (!m || !m.from || m.from === me()) return;
  if ((W.Player && W.Player.BlackList || []).includes(m.from)) return;
  if (m.type === "needsState") {
    const n = (x) => (Number.isFinite(Number(x)) ? Math.max(-1, Math.min(100, Math.round(Number(x)))) : -1);
    N.others[m.from] = { f: n(m.f), w: n(m.w), s: n(m.s), l: n(m.l), d: !!m.d, c: !!m.c, at: Date.now() };
    if (N.open) hud(true);
    return;
  }
  if (m.type === "needsAsk") { share(true); return; }
  if (m.type === "needsGive") {
    const k = String(m.k || ""); if (!["food", "water", "love"].includes(k) || !on(k) || !charOf(m.from)) return;
    const key = m.from + ":" + k; if (Date.now() - (N.got[key] || 0) < 25000) return;
    N.got[key] = Date.now();
    if (needGive(k, k === "love" ? PAT : BITE, m.from) > 0) ctx.toChat((k === "food" ? "🥣 " : k === "water" ? "💧 " : "💗 ") + nameOf(charOf(m.from)) + (drone() ? " sees to your " + needWords()[k][1].toLowerCase() + "." : k === "food" ? " feeds you." : k === "water" ? " gives you a drink." : " gives you some love."), "#c9a35b", true);
  }
}
// the farm: feedin' time at the trough, the barn at curfew
export function onNeedsFarm(m) {
  if (!m) return;
  if (m.do === "fed") {
    if (!needsOn()) return;
    let any = 0; for (const k of ["food", "water"]) any += needGive(k, FED, 0, true);
    if (any > 0) ctx.toChat(drone() ? "⛽ The farm tops up your fuel and coolant." : "🔔 Feedin' time at the trough fills you right up.", "#c9a35b", true);
    return;
  }
  if (m.do === "bed") { N.bed = !!m.on; N.bedUntil = m.on ? Date.now() + 12 * 3600000 : 0; }
}

// ── on the screen: the bars in the room's top corner, the sleepy dark, the doze ──
function css() {
  const d = W.document; if (!d || d.getElementById("fhc-needs-css")) return;
  const s = d.createElement("style"); s.id = "fhc-needs-css";
  s.textContent = "#fhc-needs{position:fixed;z-index:64;font:11px system-ui,sans-serif;color:#f3e6cf;user-select:none}" +
    "#fhc-needs .bars{display:inline-flex;flex-direction:column;gap:3px;padding:5px 6px;border-radius:8px;background:rgba(28,20,12,.55);border:1px solid rgba(201,163,91,.35);cursor:pointer;opacity:.8}" +
    "#fhc-needs .bars:hover{opacity:1}#fhc-needs .row{display:flex;align-items:center;gap:4px}#fhc-needs .row i{font-style:normal;width:14px;text-align:center}" +
    "#fhc-needs .row b{display:block;width:64px;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}#fhc-needs .row b s{display:block;height:100%;text-decoration:none}" +
    "#fhc-needs .more{margin-top:4px;width:250px;max-height:60vh;overflow:auto;padding:8px;border-radius:8px;background:rgba(28,20,12,.94);border:1px solid rgba(201,163,91,.5)}" +
    "#fhc-needs .more h4{margin:6px 0 3px;font:600 11px system-ui,sans-serif;color:#c9a35b}#fhc-needs .more .ln{display:flex;justify-content:space-between;gap:6px;margin:2px 0}" +
    "#fhc-needs .more button{background:#3a2a16;border:1px solid #6b5330;border-radius:5px;color:#f3e6cf;font:11px system-ui,sans-serif;padding:2px 6px;margin:2px 3px 2px 0;cursor:pointer}" +
    "#fhc-needs .more button:disabled{opacity:.45;cursor:default}#fhc-needs .more .who{margin:4px 0;padding-top:4px;border-top:1px solid rgba(201,163,91,.2)}#fhc-needs .more .hint{color:#bfae8f;font-size:10px}" +
    "#fhc-needs-dark{position:fixed;z-index:58;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 25%,#000 95%);transition:opacity 8s}" +
    "#fhc-needs-doze{position:fixed;z-index:60;background:rgba(4,3,8,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#d8cbe6;font:italic 18px Georgia,serif}" +
    "#fhc-needs-doze .zz{font-size:40px;animation:fhcZz 3s ease-in-out infinite}#fhc-needs-doze button{font:14px system-ui,sans-serif;padding:6px 16px;border-radius:8px;border:1px solid #7a6a92;background:#2a2238;color:#eee;cursor:pointer}" +
    "@keyframes fhcZz{50%{transform:translateY(-8px);opacity:.6}}";
  d.head.appendChild(s);
}
// over the room's half of the game
function place(el, corner) {
  const c = W.document.getElementById("MainCanvas"); if (!c || !el) return;
  const r = c.getBoundingClientRect(), w = r.width / 2;
  // (Dec 28 live test: right in the corner they sat over the map's own button there) a little way down, clear of it
  if (corner) Object.assign(el.style, { left: (r.left + 8) + "px", top: Math.round(r.top + 8 + r.height * 0.075) + "px" });
  else Object.assign(el.style, { left: r.left + "px", top: r.top + "px", width: w + "px", height: r.height + "px" });
}
function dark() {
  const want = on("sleep") && !drone() && opt("needsDark", true) && opt("needsLow", true) && !N.dozing && inRoom() ? Math.max(0, Math.min(0.75, (0.25 - N.lv.sleep) / 0.25 * 0.75)) : 0;
  if (want <= 0.01) { if (N.dark) { N.dark.remove(); N.dark = null; } return; }
  if (!N.dark) { css(); N.dark = W.document.createElement("div"); N.dark.id = "fhc-needs-dark"; W.document.body.appendChild(N.dark); }
  place(N.dark); N.dark.style.opacity = want.toFixed(2);
}
const colour = (v) => (v > 0.5 ? "#7fc27a" : v > 0.2 ? "#e0b45a" : "#d9675a");
function bars(list) { return list.map(([icon, label, v]) => "<div class='row' title='" + label + ": " + Math.round(v * 100) + "%'><i>" + icon + "</i><b><s style='width:" + Math.round(v * 100) + "%;background:" + colour(v) + "'></s></b></div>").join(""); }
export function hud(rebuild) {
  const d = W.document; if (!d || !d.body) return;
  const show = !!ctx && needsOn() && opt("needsHud", true) && inRoom() && !!me();
  if (!show) { if (N.el) { N.el.remove(); N.el = null; } return; }
  css();
  if (!N.el) {
    N.el = d.createElement("div"); N.el.id = "fhc-needs";
    N.el.addEventListener("mousedown", (e) => e.stopPropagation());
    N.el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest && e.target.closest("[data-do]"); if (b) { act(b.getAttribute("data-do"), b.getAttribute("data-mn")); return; } if (e.target.closest && e.target.closest(".bars")) { N.open = !N.open; hud(true); } });
    N.el.innerHTML = "<div class='bars' title='Your needs: click for more'></div><div class='mb'></div>";
    d.body.appendChild(N.el); rebuild = true;
  }
  place(N.el, true);
  const Wd = needWords(), list = NEEDS.filter(on).map((k) => [Wd[k][0], Wd[k][1], needLevel(k)]);
  N.el.querySelector(".bars").innerHTML = list.length ? bars(list) : "<div class='row'>🍽 no needs set</div>";
  if (rebuild) N.el.querySelector(".mb").innerHTML = N.open ? more() : "";   // (only when somethin' changed in it: never under the mouse)
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
function more() {
  const Wd = needWords(), D = !!drone(), bowl = bowlHere(), asleep = asleepFace() || !!N.dozing;
  const sF = bowl ? null : spotFor("food"), sW = bowl ? null : spotFor("water");
  let h = "<div class='more'><h4>" + (D ? "🤖 Its systems" : "🍽 Your needs") + "</h4>";
  for (const k of NEEDS.filter(on)) {
    const v = needLevel(k), hrs = needHours(k), left = k === "sleep" && !D && sleepRate() > 0 ? "fillin' up" : k === "sleep" && D ? "the farm's battery" : Math.round(v * hrs * 10) / 10 + " h left";
    h += "<div class='ln'><span>" + Wd[k][0] + " " + Wd[k][1] + "</span><span>" + Math.round(v * 100) + "% · " + left + "</span></div>";
  }
  h += "<div>";
  if (on("food")) h += "<button type='button' data-do='eat'" + (bowl || sF ? "" : " disabled") + " title='" + (bowl ? "From your bowl" : sF ? esc("At " + sF.name) : "Nothin' to eat here: a bowl in front of you, or a spot beside you on the map") + "'>🥣 Eat</button>";
  if (on("water")) h += "<button type='button' data-do='drink'" + (bowl || sW ? "" : " disabled") + " title='" + (bowl ? "From your bowl" : sW ? esc("At " + sW.name) : "Nothin' to drink here: a bowl in front of you, or water beside you on the map") + "'>💧 Drink</button>";
  if (on("sleep") && !D) h += asleep ? "<button type='button' data-do='wake'>☀️ Wake up</button>" : "<button type='button' data-do='sleep'>😴 Curl up and sleep</button>";
  h += "</div>";
  // somewhere to go for what's missin' here: a 🚶 button walks them there, step by step on the map
  const go = [];
  if (on("food") && !bowl && !sF) { const t = nearestFor("food"); if (t) go.push(["food", t]); }
  if (on("water") && !bowl && !sW) { const t = nearestFor("water"); if (t && !go.some(([, g]) => g.X === t.X && g.Y === t.Y)) go.push(["water", t]); }
  if (on("sleep") && !D && !asleep && !spotFor("sleep")) { const t = nearestFor("sleep"); if (t) go.push(["sleep", t]); }
  if (go.length) h += "<div>" + go.map(([k, t]) => "<button type='button' data-do='go:" + k + "' title='" + esc("Walks you there, a step at a time") + "'>🚶 To " + esc(t.name) + "</button>").join("") + "</div>";
  const here = new Set((W.ChatRoomCharacter || []).map((c) => c && Number(c.MemberNumber)));
  const others = Object.entries(N.others).filter(([mn]) => here.has(Number(mn)));
  if (others.length) {
    h += "<h4>Others here</h4>";
    for (const [mn, o] of others) {
      const C = charOf(mn), OW = WORDS[o.d ? "drone" : "pet"], vals = [["food", o.f], ["water", o.w], ["sleep", o.s], ["love", o.l]].filter(([, v]) => v >= 0);
      h += "<div class='who'><div>" + esc(nameOf(C)) + "</div>" + (vals.length ? "<div class='hint'>" + vals.map(([k, v]) => OW[k][0] + " " + v + "%").join(" · ") + "</div>" : "");
      if (o.f >= 0) h += "<button type='button' data-do='give:food' data-mn='" + mn + "'>" + (o.d ? "⛽ Refuel" : "🥣 Feed") + "</button>";
      if (o.w >= 0) h += "<button type='button' data-do='give:water' data-mn='" + mn + "'>" + (o.d ? "❄️ Coolant" : "💧 Water") + "</button>";
      if (o.l >= 0) h += "<button type='button' data-do='give:love' data-mn='" + mn + "'>" + (o.d ? "🔧 Maintain" : "🤲 Pat") + "</button>";
      if (o.c) h += "<button type='button' data-do='click' data-mn='" + mn + "'>🔘 Click</button>";
      h += "</div>";
    }
  }
  h += "<div class='hint'>Switches: the Companion's ⚙ Settings › 🍽 Needs and clicker. Or /needs.</div></div>";
  return h;
}
function act(what, mn) {
  let why = "";
  if (what === "eat") why = needsBowl("food");
  else if (what === "drink") why = needsBowl("water");
  else if (what === "sleep") needsSleep(true);
  else if (what === "wake") needsSleep(false);
  else if (/^give:/.test(what)) why = needsGiveTo(Number(mn), what.slice(5));
  else if (what === "click" && ctx.click) why = ctx.click(Number(mn), 1) || "";
  else if (/^go:/.test(what)) {
    const t = nearestFor(what.slice(3));
    why = !t ? "There's nowhere near to go for that, sugar." : walkTo({ X: t.X, Y: t.Y }, drone() ? "Its feet carry it to " + t.name + ", one step at a time…" : "Your feet carry you off to " + t.name + "…");
  }
  if (why) ctx.toChat(why, "#c9a35b", true);
  hud(true);
}

// /needs: where they're at, or eat, drink, sleep, wake
export function needsCmd(arg) {
  const a = String(arg || "").trim().toLowerCase();
  if (!needsOn()) return "🍽 Needs are off. Switch them on in the Companion: ⚙ Settings › 🍽 Needs and clicker.";
  if (a === "eat" || a === "drink") return needsBowl(a === "eat" ? "food" : "water") || "";
  if (a === "sleep") { needsSleep(true); return ""; }
  if (a === "wake") { needsSleep(false); return ""; }
  const Wd = needWords(), list = NEEDS.filter(on);
  return "🍽 " + (list.length ? list.map((k) => Wd[k][0] + " " + Wd[k][1] + " " + Math.round(needLevel(k) * 100) + "%").join(" · ") : "No needs set.") + " · /needs eat, drink, sleep or wake.";
}

export function initNeeds(c) {
  ctx = c;
  load();
  onAccount(() => { load(); N.others = {}; roomKey = ""; if (N.el) { N.el.remove(); N.el = null; } hud(); });
  setInterval(() => { try { needsTick(); } catch (e) { console.warn("[Farmhand Companion] needs:", e); } }, TICK_MS);
  setInterval(() => { try { roomCheck(); if (N.el) place(N.el, true); if (N.dark) place(N.dark); if (N.doze) place(N.doze); hud(); } catch (e) { /* fine */ } }, 2000);
  if (c.mod) {
    try { c.mod.hookFunction("ChatRoomMessage", 0, (args, next) => { try { needsHeard(args[0]); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* fine */ }
    try { c.mod.hookFunction("ActivityOrgasmStart", 0, (args, next) => { try { if (args[0] && args[0].IsPlayer && args[0].IsPlayer()) needsClimax(); } catch (e) { /* fine */ } return next(args); }); } catch (e) { /* fine */ }
  }
}
// the safeword: a doze ends, the dark lifts
export function needsSafe() { needsWake(true); if (N.dark) { N.dark.remove(); N.dark = null; } }
