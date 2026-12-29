/* WHAT'S IN THIS FILE (glory-stalls/index.js)
   Glory stalls, an add-on for the farm bot. Runs on the bot's computer next to the bot script.

   Setup (herdmasters): build little walled booths in the room's map editor (walls block sight), then set
     glory-1          the tile inside booth 1, where the stock stands
     glory-1-visitor  the tile outside the hole
   …and glory-2, glory-2-visitor, and so on. The Companion's Zones tab can place them by clicking the map.

   What happens:
   • Someone who said ?glory on stands on glory-1 and nobody's on glory-1-visitor: every 10–30 minutes a
     random ~5 minute scene plays out for them in private emotes (scenes.js). The stranger is never named.
     It counts: their load count, the cum they're holding, their tally, the stall's count, and their herd
     leader's staff score. A pussy finish can take if they're breedable and fertile.
   • A real visitor on glory-1-visitor pauses the scenes and can ?stall use mouth|pussy|ass.
   • Shifts: ?stall shift 60 (yourself), staff: ?stall shift <who> <minutes>.
   • Punishment shifts (staff): ?stall punish <who> <minutes> sends them to a free stall, with scenes
     every 5–15 minutes. Only for people who said ?glory on.
   • ?stalls is the board. Nobody but staff sees who's in which stall.
   • (Dec 29) When somebody steps in, the lamp over the stall comes on for the room to see (never who); once a stall
     every 20 minutes, once a room every 5. A new day wipes the board, and the room hears yesterday's busiest stall.
   • A load that takes carries what the stranger was (kind, size, which stall) on the pregnancy; the birth names him.
   Everything respects their limits and what's blocked (a gag, chastity, a plug); a funnel gag counts as a
   mouth.
*/
import { connect, pick, between, fill, bodyOf, gearOf, animalOf } from "../_lib/connect.js";
import { buildScene, buildRealScene, pickVisitor, sizeFromInches, ATMOS, TYPES } from "./scenes.js";

const HOLE_WORDS = { mouth: "mouth", vulva: "pussy", butt: "ass" };
const holeFrom = (w) => {
  w = String(w || "").toLowerCase();
  if (/^(mouth|throat|oral)$/.test(w)) return "mouth";
  if (/^(pussy|vulva|cunt|vagina)$/.test(w)) return "vulva";
  if (/^(ass|butt|anus|anal)$/.test(w)) return "butt";
  return null;
};

let api = null;
const running = new Map();   // stall id → { mn, scene, i, deg, ml }
const prompted = new Map();  // visitor → stall they were told about (so it's said once)

// ── saved data ─────────────────────────────────────────────
function D() {
  const d = api.data();
  d.optIn = d.optIn || {};       // member → true
  d.people = d.people || {};     // member → { day, today, total, holes:{mouth,vulva,butt}, ml }
  d.stalls = d.stalls || {};     // stall → { day, today, total, next }
  d.shifts = d.shifts || {};     // member → { until, by, punish }
  return d;
}
const today = () => api.dayKey();
function bump(obj, n) { if (obj.day !== today()) { obj.day = today(); obj.today = 0; } obj.today += n; obj.total = (obj.total || 0) + n; }

// ── the stalls on the map ──────────────────────────────────
function stallIds() {
  return Object.keys(api.spots()).map((n) => (/^glory-([a-z0-9]+)$/.exec(n) || [])[1]).filter(Boolean)
    .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0) || a.localeCompare(b));
}
const occupantOf = (id) => api.whoOnSpot("glory-" + id, 0)[0] || null;
const visitorOf = (id) => api.whoOnSpot("glory-" + id + "-visitor", 0)[0] || null;
const stallOf = (mn) => stallIds().find((id) => api.onSpot(mn, "glory-" + id, 0)) || null;
const visitorStallOf = (mn) => stallIds().find((id) => api.onSpot(mn, "glory-" + id + "-visitor", 0)) || null;

// holes the stranger can use right now (respectin' gags, chastity, plugs; a funnel gag is open)
function openHoles(mn) {
  return api.HOLES.filter((h) => (h !== "vulva" || api.hasVulva(mn)) && !api.holeBlocked(mn, h));
}
// can scenes run on them at all? null = yes, otherwise why not
function whyNot(mn) {
  const r = api.rec(mn);
  if (!r) return "you're not on the farm's books yet";
  if (!D().optIn[mn]) return "you haven't said ?glory on";
  if (api.limitBlocks(mn, "breed")) return "your limits rule it out";
  if (!openHoles(mn).length) return "everything's covered up (gag, chastity or plug)";
  return null;
}

// their name in a line: in full the first time, then the short part ("Alexia's Laynie" … "Laynie's"); an older bot
// without nameOnce just gets the full name every time
const named = (text, mn) => api.nameOnce ? api.nameOnce(String(text), mn) : String(text).replace(/%n/g, api.name(mn));

// ── a scene, beat by beat (built fresh each time in scenes.js) ──
function startScene(id, mn) {
  const holes = openHoles(mn);
  if (!holes.length) return;
  let visitor = pickVisitor(holes);
  // wearin' Goblin Musk (the farm shop): the goblins smell it through the boards and queue up at that hole
  try { if (api.potions && api.potions(mn).includes("goblinmusk") && Math.random() < 0.6) visitor = { type: "goblin", size: Math.random() < 0.5 ? "thick" : "huge" }; } catch (e) { /* an older bot: fine */ }
  // a double takes pussy and ass together; everyone else picks one open hole
  const hole = visitor.type === "double" ? "vulva" : pick(holes);
  const r = api.rec(mn) || {}, funnel = hole === "mouth" && api.funnelOn(mn);
  // how they're arranged: on a punishment shift, already tied up, or there by choice
  const sh = D().shifts[mn], C = api.char(mn);
  const tied = !!(C && (C.Appearance || []).some((x) => x && x.Asset && x.Asset.Group && ["ItemArms", "ItemHands"].includes(x.Asset.Group.Name)));
  const setup = sh && sh.punish && sh.until > Date.now() ? "punished" : tied ? "bound" : "voluntary";
  const scene = buildScene({ hole, visitor, funnel, degrade: !!r.degradeMe, praise: !!r.praiseMe, holes, setup, body: bodyOf(api, mn), gear: gearOf(api, mn), animal: animalOf(api, mn) });
  running.set(id, { mn, scene, hole, visitor, i: 0 });
  api.log("stall " + id + ": " + scene.kind + ", " + visitor.size + " " + visitor.type + " in the " + hole + " for " + mn);
  step(id);
}
function step(id) {
  const run = running.get(id);
  if (!run) return;
  const { mn, scene } = run;
  // they stepped off the stall: the stranger gives up, nothin' counted
  if (!api.onSpot(mn, "glory-" + id, 0)) {
    running.delete(id);
    api.privateEmote(mn, "Behind " + api.name(mn) + ", the stranger at the hole grumbles at the empty stall and wanders off.");
    return;
  }
  const beat = scene.beats[run.i];
  if (!beat) { running.delete(id); scheduleNext(id, mn); return; }
  api.privateEmote(mn, named(beat.t, mn));
  // their tail, if they wear one: a line about it partway into the scene (the stranger lifts it, or it swishes)
  if (run.i === 3 && api.potionBit) { const pb = api.potionBit(mn); if (pb) api.later(() => api.privateEmote(mn, pb), 7000); }   // a potion they're on
  if (run.i === 2 && api.tailBit) { const tb = api.tailBit(mn, run.hole, "the stranger"); if (tb) api.later(() => api.privateEmote(mn, tb), 9000); }
  if (beat.finish) {
    finish(id, mn, beat.hole || run.hole, beat.ml, beat.inside, beat.visitor || run.visitor);
    api.face(mn, beat.inside ? "bred" : "afterglow", 45); api.sound(mn, "wet");
  }
  run.i++;
  api.later(() => step(id), between(22, 32) * 1000);   // most scenes 5–9 min, longer ones up to ~35
}

// the finish counts everywhere: their record, the stall, the herd leader's score, maybe a pregnancy.
// Inside: it's held (and a pussy load can take). Pulled out over them: it counts, but nothin's held.
function finish(id, mn, hole, ml, inside, visitor) {
  const d = D(), p = api.prod(mn);
  const holes = visitor && visitor.type === "double" ? ["vulva", "butt"] : [hole];
  if (p && inside) {
    for (const h of holes) p.held[h] = (p.held[h] || 0) + ml / holes.length;
    if (api.splat) for (const h of holes) api.splat(mn, h);   // it leaks: an LSCG splatter where it went in (players with LSCG splatters on)
    p.totals.received = (p.totals.received || 0) + ml;
    if (api.hookedDose) for (const h of holes) api.hookedDose(mn, api.ANON_STUD, ml / holes.length, "cum", h);   // a taste for it: a stranger's, so nobody's in particular
    p.last = p.last || Date.now();
  }
  api.tally(mn);
  const me = d.people[mn] = d.people[mn] || { holes: {}, ml: 0 };
  bump(me, 1);
  if (inside) { for (const h of holes) me.holes[h] = (me.holes[h] || 0) + 1; me.ml = (me.ml || 0) + ml; }
  else {
    // pulled out over them (a face shot, over their back): it counts as a use, never as a load in a hole
    // (live: face and back shots were showin' up as loads inside); they're cum-covered till ?wash
    me.splatters = (me.splatters || 0) + 1; me.mlOutside = (me.mlOutside || 0) + ml;
    if (api.paint) api.paint(mn, hole === "mouth" ? "face" : hole === "butt" ? "back" : "ass");
  }
  me.biggest = Math.max(me.biggest || 0, ml);
  if (visitor) { me.kinds = me.kinds || {}; me.kinds[visitor.type] = (me.kinds[visitor.type] || 0) + 1; }
  bump(d.stalls[id] = d.stalls[id] || {}, 1);
  { const cl = Object.values(d.claims || {}).find((c) => c.mn === mn && c.day === today()); if (cl) cl.n = (cl.n || 0) + 1; }   // their own stall's tally
  const leader = api.herdLeaderOf(mn);
  if (leader) api.staffPoints(leader, 1, "glory");
  const r = api.rec(mn);
  let took = null;
  // where it can take: the pussy, or the ass for somebody with an mpreg item on (a newer bot says which)
  const womb = holes.find((h) => (api.canCatchIn ? api.canCatchIn(mn, h) : h === "vulva"));
  if (inside && womb && r && r.breedable && r.fertile && !api.limitBlocks(mn, "breed")) {
    if (p) p.lastFill = { at: Date.now(), stud: api.ANON_STUD, ml: ml / holes.length, hole: womb };   // cummin' soon after can still make it take
    // what the stranger was goes on the pregnancy: the birth names him (a newer bot; an older one ignores it)
    const anon = visitor ? { type: visitor.type, size: visitor.size, stall: String(id) } : undefined;
    took = api.rollConception(mn, api.ANON_STUD, ml / holes.length, undefined, womb, anon);
    if (took === "new") api.later(() => api.notice(mn, "🍼 A warm, heavy feelin' settles low in your belly… somethin' from the stalls took, sugar. (?stats shows it)"), 20000);
  }
  // breeding season counts stall loads too (a stranger's, so no stud gets the credit)
  if (inside && api.bred) for (const h of holes) api.bred(mn, api.ANON_STUD, h, ml / holes.length, h === (womb || "vulva") ? took : null);
  api.save();
}

try { const WW = typeof unsafeWindow !== "undefined" ? unsafeWindow : window; if (WW.__FARMHAND_TEST__) WW.__gloryFinish = (...x) => finish(...x); } catch (e) {}

// THE LAMP OVER THE STALL (Dec 29): the room sees a stall fill, never who's in it
const LAMP_LINES = [
  "🕳️ The little lamp over glory stall {id} flicks on. Somebody's in there, waitin'.",
  "🕳️ A latch clicks shut in the glory stalls, and the lamp over stall {id} comes on. Occupied.",
  "🕳️ Somebody's slipped into glory stall {id}. The hole's open for business.",
  "🕳️ Fresh chalk on the stall board: stall {id}, occupied. Who's in there? The boards aren't sayin'.",
  "🕳️ Stall {id}'s lamp is lit. Whoever's behind the boards, they're ready for whoever comes along.",
  "🕳️ The boards of stall {id} creak as somebody settles in behind them. The lamp comes on, warm and red.",
  "🕳️ A shape moves behind the boards of glory stall {id}, then goes still. The lamp's on. Somebody's waitin' to be used.",
];
let lampAt = 0;   // the last lamp line for the whole room
function lamp(id, s, now) {
  if (now - (s.lampAt || 0) < 20 * 60000 || now - lampAt < 5 * 60000) return;
  s.lampAt = now; lampAt = now;
  api.emote(pick(LAMP_LINES).replace(/\{id\}/g, id));
}
// A NEW DAY WIPES THE BOARD: the busiest stall of the day before, for the room (and the board says it all day)
const WIPE_LINES = [
  "🕳️ The farm girl wipes the stall board clean for a new day. Yesterday's busiest was stall {id}{who}: {n} chalk marks.",
  "🕳️ New day, clean board. Stall {id}{who} took the most yesterday, {n} visitors, and the farm girl tuts at the state of the boards.",
  "🕳️ The farm girl scrubs yesterday's chalk off the stall board. Stall {id}{who} had {n} marks under it, more than any other.",
];
function dayRoll() {
  const d = D(), t = today();
  if (d.lastDay === t) return;
  const was = d.lastDay; d.lastDay = t;
  if (!was) return api.save();
  let best = null;
  for (const id of stallIds()) { const s = d.stalls[id]; if (s && s.day === was && (s.today || 0) > 0 && (!best || s.today > best.n)) best = { id, n: s.today }; }
  const cl = best && d.claims && d.claims[best.id] && d.claims[best.id].day === was ? d.claims[best.id].mn : 0;
  d.yesterday = best ? { day: t, id: best.id, n: best.n, mn: cl || 0 } : null;
  if (best && best.n >= 3) api.emote(pick(WIPE_LINES).replace(/\{id\}/g, best.id).replace(/\{n\}/g, best.n).replace(/\{who\}/g, cl ? " (" + api.name(cl) + "'s stall)" : ""));
  api.save();
}
try { const WW = typeof unsafeWindow !== "undefined" ? unsafeWindow : window; if (WW.__FARMHAND_TEST__) WW.__gloryRoll = () => dayRoll(); } catch (e) {}

// next scene: 10–30 minutes (5–15 on a punishment shift)
function scheduleNext(id, mn) {
  const sh = D().shifts[mn], pun = sh && sh.punish && sh.until > Date.now();
  const s = D().stalls[id] = D().stalls[id] || {};
  s.next = Date.now() + (pun ? between(5, 15) : between(10, 30)) * 60000;
  api.save();
}

// ── every heartbeat (about 20 s) ───────────────────────────
const toldWhy = {};   // member -> when they were last told why a stall does nothing for them
function tick() {
  const d = D(), now = Date.now();
  try { dayRoll(); } catch (e) { /* tomorrow, then */ }
  try { claimsTick(); } catch (e) { /* tomorrow, then */ }
  // shifts endin'
  for (const [mn, sh] of Object.entries(d.shifts)) {
    if (sh.until > now) continue;
    delete d.shifts[mn];
    api.notice(Number(mn), "🕳️ Your " + (sh.punish ? "punishment " : "") + "shift in the glory stalls is over, sugar. You can step out.");
    if (api.ribbons) api.ribbons(Number(mn), sh.punish ? 1 : 3, sh.punish ? "servin' out your punishment shift" : "workin' a shift in the glory stalls");
    api.save();
  }
  for (const id of stallIds()) {
    if (running.has(id)) continue;
    const mn = occupantOf(id), s = d.stalls[id] = d.stalls[id] || {};
    if (!mn) { s.next = 0; s.who = 0; continue; }
    // somebody new just stepped in
    if (s.who !== mn) {
      s.who = mn;
      const why = whyNot(mn);
      if (why) {
        // told once per 10 minutes, not every time they shuffle a tile off and back on (seen live: twice in 40 s)
        toldWhy[mn] = toldWhy[mn] || 0;
        if (Date.now() - toldWhy[mn] > 600000) { toldWhy[mn] = Date.now(); api.notice(mn, "🕳️ This is glory stall " + id + ", but nothin' will happen here: " + why + "."); }
        s.next = Infinity; continue;
      }
      s.next = now + between(2, 5) * 60000;
      api.notice(mn, "🕳️ You're in glory stall " + id + ". Somebody will come along soon. Step off the spot whenever you want to stop.");
      lamp(id, s, now);
      continue;
    }
    if (s.next === Infinity) { if (!whyNot(mn)) s.next = now + 60000; continue; }   // they opted in or took the gag off
    // a real visitor at the hole pauses the scenes; tell 'em how it works, once
    const v = visitorOf(id);
    if (v && v !== mn) {
      if (prompted.get(v) !== id) { prompted.set(v, id); api.notice(v, "🕳️ Stall " + id + " is occupied. ?stall use mouth, ?stall use pussy or ?stall use ass. Whoever's inside never learns your name."); }
      continue;
    }
    if (now >= (s.next || 0) && !whyNot(mn)) { startScene(id, mn); continue; }
    // waitin' between visitors: the stall around them, every 3–6 minutes
    if (!whyNot(mn) && now >= (s.atmosAt || 0)) {
      if (s.atmosAt) api.privateEmote(mn, named(pick(ATMOS), mn));
      s.atmosAt = now + between(3, 6) * 60000;
    }
  }
  for (const [v, id] of prompted) if (!api.onSpot(v, "glory-" + id + "-visitor", 0)) prompted.delete(v);
}

// ── commands ───────────────────────────────────────────────
function cmdGlory(c) {
  const { sender, args, api: A } = c, d = D(), w = String(args[0] || "").toLowerCase();
  if (!A.rec(sender)) return c.reply("You'll need to be on the farm's books first, sugar. ?apply gets you started.");
  if (w === "on" || w === "off") {
    if (w === "on") d.optIn[sender] = true; else delete d.optIn[sender];
    A.save();
    return c.reply(w === "on"
      ? "🕳️ Glory stalls: ON. Stand on a glory stall spot and strangers will use you, and staff can put you on punishment shifts. Your limits and whatever's locked on you still count. ?glory off any time."
      : "🕳️ Glory stalls: OFF. Nothin' will happen to you in the stalls, and nobody can put you on a punishment shift.");
  }
  const me = d.people[sender];
  c.reply("🕳️ Glory stalls: " + (d.optIn[sender] ? "ON" : "OFF") + " (?glory on / ?glory off)" +
    (me ? "\nToday: " + (me.day === today() ? me.today : 0) + " · all time: " + (me.total || 0) +
      " (mouth " + (me.holes.mouth || 0) + ", pussy " + (me.holes.vulva || 0) + ", ass " + (me.holes.butt || 0) + (me.splatters ? ", over them " + me.splatters : "") + ")" +
      (me.biggest ? " · biggest load " + Math.round(me.biggest) + " mL" : "") +
      (me.kinds ? " · most often: " + Object.entries(me.kinds).sort((a, b) => b[1] - a[1])[0][0] : "") : "") +
    (d.shifts[sender] ? "\nOn " + (d.shifts[sender].punish ? "a punishment " : "") + "shift for " + Math.ceil((d.shifts[sender].until - Date.now()) / 60000) + " more minutes." : ""));
}

// A STALL OF YOUR OWN: stock standin' in a stall can claim it for the day (?stall claim). Their name goes on the door
// and their day's tally with it, where everybody can read it. At the end of the day the claimed stall with the
// fullest tally earns its owner a ribbon. ?stall unclaim takes the name down.
function claimOf(id) { const c = (D().claims || {})[id]; return c && c.day === today() ? c : null; }
function tallyOf(mn) { const me = D().people[mn]; return me && me.day === today() ? me.today : 0; }
function claimsTick() {
  const d = D(); d.claims = d.claims || {};
  const old = Object.entries(d.claims).filter(([, c]) => c.day !== today());
  if (!old.length) return;
  // yesterday's doors: the fullest tally takes the ribbon (people[mn].yesterday is kept by bump below)
  let best = null;
  for (const [id, c] of old) { const n = c.n || 0; if (n > 0 && (!best || n > best.n)) best = { id, mn: c.mn, n }; delete d.claims[id]; }
  if (best) {
    api.notice(best.mn, "\u{1F573}\uFE0F Your stall had the fullest tally on the farm yesterday, sugar: " + best.n + ". That's a ribbon.");
    if (api.ribbons) api.ribbons(best.mn, 1, "the fullest glory stall of the day");
  }
  api.save();
}
function board(staff) {
  const d = D(), ids = stallIds();
  if (!ids.length) return "🕳️ No glory stalls are set up yet. Herdmasters: ?spot set glory-1 inside the booth and ?spot set glory-1-visitor outside the hole.";
  const y = d.yesterday && d.yesterday.day === today() ? d.yesterday : null;
  return "🕳️ GLORY STALLS" + (y ? "\nYesterday's busiest: stall " + y.id + (y.mn ? " (" + api.name(y.mn) + "'s)" : "") + ", " + y.n : "") + "\n" + ids.map((id) => {
    const s = d.stalls[id] || {}, mn = occupantOf(id), n = s.day === today() ? s.today : 0;
    const sh = mn && d.shifts[mn];
    const cl = claimOf(id);
    return "Stall " + id + (cl ? " (" + api.name(cl.mn) + "'s stall, " + tallyOf(cl.mn) + " today)" : "") + ": " + (mn ? (staff || (cl && cl.mn === mn) ? api.name(mn) : "occupied") + (running.has(id) ? " · busy right now" : "") : "empty") +
      " · " + n + " today" + (staff && sh ? " · " + (sh.punish ? "punishment " : "") + "shift, " + Math.ceil((sh.until - Date.now()) / 60000) + " min left" : "");
  }).join("\n");
}

function cmdStall(c) {
  const { sender, args, api: A } = c, d = D(), sub = String(args[0] || "").toLowerCase(), staff = A.isStaff(sender);
  if (!sub || sub === "board") return c.reply(board(staff));
  if (sub === "claim" || sub === "unclaim") {
    d.claims = d.claims || {};
    const mine = Object.entries(d.claims).find(([, x]) => x.mn === sender && x.day === today());
    if (sub === "unclaim") {
      if (!mine) return c.reply("You've no stall of your own today, sugar.");
      delete d.claims[mine[0]]; A.save();
      return c.reply("\u{1F573}\uFE0F Your name's off the door of stall " + mine[0] + ".");
    }
    const id = stallOf(sender);
    if (!id) return c.reply("Stand in the stall you want first, sugar, then ?stall claim.");
    if (whyNot(sender)) return c.reply("You can't claim a stall just now: " + whyNot(sender) + ".");
    if (mine) return c.reply(mine[0] === id ? "Stall " + id + " is already yours today, sugar." : "You've got stall " + mine[0] + " today, sugar. ?stall unclaim first if you want this one.");
    if (claimOf(id)) return c.reply("Stall " + id + " has " + A.name(claimOf(id).mn) + "'s name on the door today.");
    d.claims[id] = { mn: sender, day: today(), n: 0 }; A.save();
    A.privateEmote(sender, "The farm girl chalks " + A.name(sender) + "'s name on the door of stall " + id + ", with a zero under it. \"Let's see you fill that in, sugar.\"");
    return c.reply("\u{1F573}\uFE0F Stall " + id + " is yours for today. Your name's on the door and every finish gets chalked under it, on the ?stalls board for all to see. The fullest door tonight earns a ribbon. ?stall unclaim takes it down.");
  }

  if (sub === "use") {
    const id = visitorStallOf(sender);
    if (!id) return c.reply("Stand on a stall's visitor spot first, sugar (glory-1-visitor and so on).");
    const mn = occupantOf(id);
    if (!mn || mn === sender) return c.reply("Stall " + id + " is empty right now, hon.");
    if (whyNot(mn)) return c.reply("Stall " + id + " isn't takin' visitors right now, sugar.");
    if (running.has(id)) return c.reply("Somebody else is busy at stall " + id + ". Give 'em a few minutes.");
    const hole = holeFrom(args[1]) || pick(openHoles(mn));
    if (!openHoles(mn).includes(hole)) return c.reply("That one's blocked off at stall " + id + ". Try " + openHoles(mn).map((h) => HOLE_WORDS[h]).join(" or ") + ".");
    if (A.makesSemen(sender) && A.holeBlocked(sender, "penis")) return c.reply("You're locked up, sugar. Can't use the stall like that.");
    const sp = A.prod(sender);
    const load = A.makesSemen(sender) && sp ? A.drainSemen(sender, Math.max(sp.semen * A.cfg.PROD.LOAD_SHARE, Math.min(sp.semen, A.cfg.PROD.MIN_LOAD))) : 0;
    if (sp && load) sp.totals.given = (sp.totals.given || 0) + load;
    const w = HOLE_WORDS[hole];
    const kind = A.makesSemen(sender) ? (A.penisType(sender) || "human") : "human";
    const visitor = { type: TYPES[kind] ? kind : "human", size: sizeFromInches(A.cockInches(sender) || 7) };
    // a double cock only goes in two at once when both pussy and ass are open and they picked one of them
    if (visitor.type === "double" && !(hole !== "mouth" && openHoles(mn).includes("vulva") && openHoles(mn).includes("butt"))) visitor.type = "human";
    const inside = true, funnel = hole === "mouth" && A.funnelOn(mn);
    A.privateEmote(sender, "You step up to the hole and push through into the " + w + " waiting on the other side. You finish " + (load >= 1 ? "deep inside, about " + Math.round(load) + " mL" : "with a shudder") + ". Whoever's in there never sees your face.");
    const body = bodyOf(A, mn);
    const lines = load >= 1 ? buildRealScene({ hole, visitor, funnel, ml: load, inside, body })
      : buildRealScene({ hole, visitor, funnel, ml: 0, inside, body }).slice(0, 4).concat(["The stranger shudders and finishes against the wall, then pulls away."]);
    lines.forEach((l, i) => A.later(() => A.privateEmote(mn, named(l, mn)), i * 5000));
    A.later(() => finish(id, mn, hole, load, inside, visitor), (lines.length - 1) * 5000);
    scheduleNext(id, mn);
    A.audit(sender, "USE", "stall " + id);
    return;
  }

  if (sub === "shift") {
    // ?stall shift <minutes> (yourself) · staff: ?stall shift <who> <minutes>
    let who = sender, minArg = args[1];
    if (args[2] !== undefined || (args[1] && isNaN(parseInt(args[1], 10)))) {
      if (!staff) return c.reply("Only staff put somebody else on a shift, sugar. ?stall shift <minutes> puts yourself on one.");
      who = A.find(args[1]); minArg = args[2];
    }
    const mins = parseInt(minArg, 10);
    if (!who || !A.rec(who)) return c.reply("Who's that, hon? ?stall shift <who> <minutes>.");
    if (!(mins >= 10 && mins <= 240)) return c.reply("How long, sugar? 10 to 240 minutes, like ?stall shift 60.");
    if (!d.optIn[who]) return c.reply(A.name(who) + " hasn't said ?glory on, so they can't be put on a shift.");
    d.shifts[who] = { until: Date.now() + mins * 60000, by: sender, punish: false };
    A.save(); A.audit(sender, "SHIFT", who + " " + mins + "m");
    if (who !== sender) A.notice(who, "🕳️ " + A.name(sender) + " put you on a " + mins + " minute shift in the glory stalls. Find an empty stall, sugar.");
    return c.reply("🕳️ " + (who === sender ? "You're" : A.name(who) + " is") + " on a " + mins + " minute stall shift.");
  }

  if (sub === "punish") {
    if (!staff) return c.reply("Punishment shifts are for staff to hand out, sugar.");
    const who = A.find(args[1]), mins = parseInt(args[2], 10);
    if (!who || !A.rec(who)) return c.reply("Here's how: ?stall punish <who> <minutes>, like ?stall punish Bessie 30.");
    if (!(mins >= 10 && mins <= 240)) return c.reply("How long, sugar? 10 to 240 minutes.");
    if (!d.optIn[who]) return c.reply(A.name(who) + " hasn't said ?glory on, so they can't be sent to the stalls. Pick another punishment.");
    const free = stallIds().find((id) => !occupantOf(id));
    d.shifts[who] = { until: Date.now() + mins * 60000, by: sender, punish: true };
    A.save(); A.audit(sender, "PUNISH", who + " " + mins + "m");
    if (free && A.onMap(who)) A.teleport(who, A.spot("glory-" + free), true);
    A.notice(who, "🕳️ " + A.name(sender) + " sentenced you to " + mins + " minutes in the glory stalls" + (free ? ", stall " + free : ". Find a free stall") +
      ". Strangers come more often on a punishment shift. Your safeword still works.");
    return c.reply("🕳️ " + A.name(who) + " is on a " + mins + " minute punishment shift" + (free ? " in stall " + free : " (no stall's free right now, they'll have to wait for one)") + ".");
  }

  if (sub === "release" || sub === "end") {
    const who = args[1] ? A.find(args[1]) : sender;
    if (who !== sender && !staff) return c.reply("Only staff end somebody else's shift, sugar.");
    if (!who || !d.shifts[who]) return c.reply((who === sender ? "You're" : A.name(who) + " isn't") + (who === sender ? " not on a shift, hon." : " on a shift, hon."));
    if (who === sender && d.shifts[who].punish) return c.reply("You can't let yourself off a punishment shift, sugar. Ask staff, or use your safeword if you need out.");
    delete d.shifts[who]; A.save();
    if (who !== sender) A.notice(who, "🕳️ " + A.name(sender) + " let you off your stall shift.");
    return c.reply("🕳️ Shift ended.");
  }
  c.reply("?stalls shows the board · ?stall use mouth|pussy|ass (from a visitor spot) · ?stall shift <minutes>" +
    (staff ? " · ?stall shift <who> <minutes> · ?stall punish <who> <minutes> · ?stall release <who>" : ""));
}

// ── safeword: everything stops for them, right away ────────
function onSafe(mn) {
  const d = D();
  for (const [id, run] of running) if (run.mn === mn) { running.delete(id); const s = d.stalls[id] = d.stalls[id] || {}; s.next = Date.now() + 60 * 60000; }
  if (d.shifts[mn]) delete d.shifts[mn];
  api.save();
}

// ── the Companion's "Farm extras" cards ────────────────────
function companion(mn) {
  const d = D(), r = api.rec(mn);
  if (!r) return null;
  const me = d.people[mn], sh = d.shifts[mn], cards = [];
  cards.push({
    title: "Glory stalls",
    toggles: [{ label: "Glory stalls: strangers can use me", desc: "Also lets staff give you punishment shifts. Your limits and whatever's locked on you still count.", on: !!d.optIn[mn], cmd: "glory " + (d.optIn[mn] ? "off" : "on") }],
    lines: me ? [["Today", me.day === today() ? me.today : 0], ["All time", me.total || 0], ["Inside: mouth · pussy · ass", (me.holes.mouth || 0) + " · " + (me.holes.vulva || 0) + " · " + (me.holes.butt || 0)], ["Splattered", me.splatters || 0]] : undefined,
    chips: sh ? [{ text: (sh.punish ? "punishment shift" : "on shift") + " · " + Math.max(0, Math.ceil((sh.until - Date.now()) / 60000)) + " min", kind: sh.punish ? "alert" : "acc" }] : undefined,
    buttons: [{ label: "The board", cmd: "stalls" }],
  });
  if (api.isStaff(mn) && stallIds().length) {
    cards.push({ staff: true, title: "Stall board", text: board(true), input: { placeholder: "Bessie 30", label: "Punish (who, minutes)", cmd: "stall punish" },
      buttons: [{ label: "Refresh", cmd: "stalls" }] });
  }
  return { cards };
}

connect({
  name: "glory-stalls",
  label: "Glory stalls",
  version: __ADDON_VERSION__,   // (its addon.json's, put in by the build)
  guide: "Stand on a glory stall spot (glory-1, glory-2…) after ?glory on, and strangers come by every 10–30 minutes. " +
    "Each visit is about five minutes of private emotes only you see, and it counts on your record. A real visitor on the stall's visitor spot can ?stall use mouth|pussy|ass. " +
    "?stalls is the board. Staff: ?stall shift <who> <minutes>, ?stall punish <who> <minutes>, ?stall release <who>. Step off the spot to stop; ?safe always works.",
  setup(a) { api = a; D(); },
  commands: {
    glory: { usage: "glory on|off", private: true, run: cmdGlory },
    stall: { usage: "stall use|claim|unclaim|shift|punish|release", private: true, run: cmdStall },
    stalls: { usage: "stalls", private: true, run: (c) => c.reply(board(c.api.isStaff(c.sender))) },
  },
  on: { tick, safe: onSafe },
  companion,
});
