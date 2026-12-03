// FITTING IN THE BACKGROUND (Nov 30, Laynie: "The fitting bodies in the background", then "let's do the background
// fitting as planned, and see how it works out"). The first drawing of somebody in a new look fitted every piece there
// and then, and the page stood still for it. Now, in a chat room, a drawing fits a piece or so and puts the rest off
// (studio/web/body-engine.js); the Companion draws it on a spare sheet, puts the person's last picture back up while
// anything's left to fit, and draws them again in the next quiet moment, till the new picture's whole.
// Checked for real in the studio (?lazy), a J cup with a belly, a harness, nipple clamps, two tops and a dress: the same
// picture to the pixel as fitting it all at once (and as the engine before this), the worst freeze 281 ms → 105 ms.
// Here: what the Companion does with each drawing, and that every fit in the engine can be put off.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const FL = JSON.parse(fs.readFileSync(path.join(__dirname, "../shared/farm-look.json"), "utf8"));

(async () => {
  // ── the engine: every fit can be put off, and nothin' inside a fit is ──
  const eng = fs.readFileSync(path.join(__dirname, "../studio/web/body-engine.js"), "utf8");
  const lines = eng.split("\n"), fitAt = [];
  lines.forEach((l, i) => { if (/let c = keptOf\(BREAST\.out, key\);/.test(l)) fitAt.push(i); });
  ok(fitAt.length === 7 && fitAt.every((i) => /if \(!c && putOff\(\)\) return false;/.test(lines[i + 1])), "every fitted piece on the breasts can be put off (" + fitAt.length + ")");
  ok((eng.match(/putOff\(\)\) return null;/g) || []).length === 4, "...the pieces grown to the belly (each way) and the belly's shade too");
  ok(/function bellyShade\(img, sx, sy, ctx, top\)/.test(eng) && /if \(top && putOff\(\)\) return null;/.test(eng) && (eng.match(/ctx, true\)/g) || []).length === 2,
    "...the shade only when the drawing itself asks for it: inside another fit it's never put off, or that fit would be kept without it");
  ok(/learning\(\); clearTimeout\(MOULD\.t\)/.test(eng) && (eng.match(/learning\(\);/g) || []).length === 3, "a piece still being learned (a layer seen the first time) holds the fitting back");
  ok(/if \(!e\.ok && !e\.bad && LAZY\.on\) LAZY\.waiting\+\+/.test(eng) && /if \(LAZY\.on\) LAZY\.waiting\+\+;   \/\/ \(her skin/.test(eng), "...and so does a picture still on its way, and her skin's colour");
  ok(/finally \{ LAZY\.on = false; pixelsDone\(\); \}/.test(eng), "it's only ever on during the drawing");
  // (Dec 1, Alexia, an R cup: her look needed 110 MB of fits and another player gets 96, so each drawing threw out the
  // first pieces of her own look and the fitting never got to the end. Checked in the studio, ?lazy&budget=40: it
  // locked up fitting and throwing away before, and finishes now.)
  ok(/let v = map\.get\(key\); if \(v !== undefined\) \{ used\.add\(storeKey\(map, key\)\); return v; \}/.test(eng) && /map\.delete\(key\); map\.set\(key, v\); used\.add\(storeKey\(map, key\)\);/.test(eng),
    "what each drawing uses of the kept fits is marked (found, saved or made)");
  ok(/drop\(true, BUDGET\); drop\(false, BUDGET \* 2\);\s*used\.clear\(\);/.test(eng) && /filter\(\(k\) => !keep \|\| !used\.has\(storeKey\(m, k\)\)\)/.test(eng),
    "...and past the budget, the look she's in is kept: only what nothin's wearing goes (up to twice the budget)");
  ok(/lazy: lazyHere \? \(\) => 24 : undefined/.test(fs.readFileSync(path.join(__dirname, "../studio/web/studio.js"), "utf8")), "the studio tries it with ?lazy, and fits everything at once without");

  // ── the Companion ──
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://bondageprojects.elementfx.com/" });
  const w = dom.window, cmds = [], local = [];
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.__FARMHAND_TEST__ = true;
  w.console.warn = () => {}; w.console.log = () => {}; w.console.error = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => null;   // (no drawin' here: jsdom has none)
  w.requestAnimationFrame = (f) => setTimeout(f, 5);
  const C = (mn, name) => ({ MemberNumber: mn, Name: name, Appearance: [], Canvas: null, CanvasBlink: null, MustDraw: false });
  const me = C(600, "Moo"), a = C(777, "Alexia"), fresh = C(779, "Cass");
  w.CurrentScreen = "ChatRoom"; w.Player = me; w.ChatRoomCharacter = [me, a, fresh, { MemberNumber: 260239 }];
  w.ServerSend = () => {}; w.ServerPlayerIsInChatRoom = () => true; w.ChatRoomMessage = () => {};
  w.CommandCombine = (list) => cmds.push(...list); w.ChatRoomSendLocal = (h) => local.push(String(h));
  // the game's own drawing: a fresh list of what it drew, and onto the character's sheets (made the first time)
  let n = 0, draws = true;
  const sheet = () => { const c = w.document.createElement("canvas"); c.width = 500; c.height = 1000; return c; };
  w.CommonDrawAppearanceBuild = function () {};
  w.CharacterAppearanceBuildCanvas = function (X) {
    if (!draws) return;
    n++; if (!X.Canvas) { X.Canvas = sheet(); X.CanvasBlink = sheet(); }
    X.DrawnAssets = new Set(); X.Canvas.built = n; X.CanvasBlink.built = n;
  };
  w.CharacterLoadCanvas = function (X) { w.CharacterAppearanceBuildCanvas(X); X.MustDraw = false; };
  w.localStorage.setItem("farmhand-drawn-body", JSON.stringify({ v: 1, on: true, cup: 12 }));
  w.eval(fs.readFileSync(path.join(__dirname, "../dist/farmhand-companion.user.js"), "utf8"));
  await wait(3500);
  for (const mn of [777, 779]) w.ChatRoomMessage({ Sender: mn, Type: "Hidden", Content: "FarmhandMsg", Dictionary: { v: 2, type: "body", on: true, farm: FL.id, cup: 12, bm: "farm", bs: 0 } });
  await wait(2000);
  const D = w.__drawnBody, BGx = w.__fitBackground;
  ok(D && D.others.get(777) && D.others.get(777).E && BGx, "two drawn bodies in the room");
  // what each drawing put off, said by the engine (scripted here)
  let said = { drew: true, put: 0, waiting: 0 };
  for (const mn of [777, 779]) D.others.get(mn).E.lazyTally = () => said;
  const draw = async (X, t) => { said = Object.assign({ drew: true, put: 0, waiting: 0 }, t); await wait(60); w.CharacterLoadCanvas(X); };

  // Alexia, with a whole picture up already
  await draw(a, {}); const p0 = a.Canvas;
  ok(!!p0 && p0.built === n, "Alexia's drawn whole: her picture shows");
  await draw(a, { put: 3 }); const held = n;
  ok(a.Canvas === p0 && a.Canvas.built !== held, "a drawing with pieces put off: her last picture stays up (the new one went on the spare sheet)");
  ok(BGx.spare && BGx.spare[0].built === held, "...the half-done sheet's the spare again");
  ok(BGx.BG.held === 1, "...counted (" + BGx.BG.held + ")");
  a.MustDraw = false; await wait(80);
  ok(a.MustDraw === true && BGx.BG.rounds >= 1, "...and she's drawn again in the next quiet moment");
  await draw(a, { put: 1 }); ok(a.Canvas === p0, "still somethin' put off: still her last picture");
  await draw(a, {}); const done = n;
  ok(a.Canvas !== p0 && a.Canvas.built === done && a.CanvasBlink.built === done, "nothin' left to fit: the new picture shows, whole (" + a.Canvas.built + ")");
  ok(BGx.spare && BGx.spare[0] === p0, "...and the old sheets are the spare");
  await draw(a, { waiting: 2 }); ok(a.Canvas.built === done, "a picture still on its way: her last picture stays up for that too");
  a.MustDraw = false; await wait(500); ok(a.MustDraw === true, "...and she's drawn again a little later in case its loading doesn't bring her round");
  await draw(a, {});

  // held too long: let through as it is, and shown as it comes till it's whole
  const p1 = a.Canvas; BGx.heldSince.set(a, Date.now() - 6000);
  await draw(a, { put: 2 }); ok(a.Canvas.built === n && BGx.BG.let === 1, "held past 5 seconds: the drawing goes through as it is");
  await draw(a, { put: 1 }); ok(a.Canvas.built === n, "...and the next shows as it comes, not the old one");
  await draw(a, {}); ok(a.Canvas.built === n && BGx.fullShown.get(a) === true, "...till it's whole again");
  void p1;

  // somebody new, with no picture: what's done so far shows
  fresh.Canvas = null; fresh.CanvasBlink = null;
  await draw(fresh, { put: 4 });
  ok(!!fresh.Canvas && fresh.Canvas.built === n && BGx.fullShown.get(fresh) === false, "somebody new with no picture yet: what's done so far shows (the game's own clothes for the rest)");
  await draw(fresh, { put: 2 }); ok(fresh.Canvas.built === n, "...and more of it each time");
  await draw(fresh, {}); ok(BGx.fullShown.get(fresh) === true, "...till it's whole");
  fresh.Canvas = null; fresh.CanvasBlink = null; await draw(fresh, { waiting: 2 }); fresh.MustDraw = false; await wait(550);
  ok(fresh.MustDraw === false, "waitin' on a picture with no last picture held up: not drawn again on a timer (a picture that never came would have them drawn every moment)");
  await draw(fresh, {});

  // the game didn't draw at all (its drawing wasn't ready): the last picture stays, not a blank sheet
  const p2 = a.Canvas; draws = false; said = { drew: false, put: 0, waiting: 0 }; w.CharacterLoadCanvas(a); draws = true;
  ok(a.Canvas === p2, "the game drew nothin': her last picture stays up, not an empty sheet");

  // never finishin', whatever the reason: past 30 seconds she's fitted all at once for a while
  BGx.stuckSince.set(a, Date.now() - 31000); a.MustDraw = false;
  await draw(a, { put: 3 });
  ok(BGx.BG.gaveUp === 1 && (BGx.noLazy.get(a) || 0) > Date.now() + 200000, "still unfinished after 30 seconds: she's fitted all at once for the next five minutes");
  await wait(80); ok(a.MustDraw === true, "...and drawn again right away, all at once");
  await draw(a, { put: 3 }); ok(a.Canvas.built === n && !BGx.stuckSince.has(a), "...so the drawing goes straight onto her picture, nothin' held back");
  BGx.noLazy.delete(a); await draw(a, {});

  // the wardrobe: all at once, as before
  w.CurrentScreen = "Appearance"; const p3 = a.Canvas;
  await draw(a, { put: 3 }); ok(a.Canvas === p3 && a.Canvas.built === n, "in the wardrobe it's drawn straight onto her picture, nothin' kept back");
  w.CurrentScreen = "ChatRoom";

  // /farmfits bg off and on
  const ff = cmds.find((c) => c.Tag === "farmfits");
  ok(!!ff && /bg on\|off/.test(ff.Description), "/farmfits says how to switch it");
  local.length = 0; ff.Action("bg off"); ok(/is off/.test(local.join(" ")) && w.localStorage.getItem("farmhand-fit-background") === "0", "/farmfits bg off: off on this computer");
  const p4 = a.Canvas; await draw(a, { put: 3 }); ok(a.Canvas === p4 && a.Canvas.built === n, "...and drawings go straight on again");
  local.length = 0; ff.Action("bg on"); ok(/is on/.test(local.join(" ")), "/farmfits bg on: back on");
  // /farmmem says what it did
  local.length = 0; cmds.find((c) => c.Tag === "farmmem").Action("");
  const mem = local.join("\n");
  ok(/fittin' in the background: on · last picture kept up \d+ times, drawn again \d+ times/.test(mem), "/farmmem: how often a picture was kept up and drawn again (" + ((mem.match(/fittin' in the background:[^\n]*/) || [""])[0]) + ")");
  ok(/never finished so fitted all at once 1/.test(mem), "...and how often somebody never finished and was fitted all at once");

  // (Dec 2: ECHS's illusions draw you, on your own screen, as a stand-in of its own wearin' what it shows you)
  w.CommonDrawAppearanceBuild(me, {}); const mineE = D.mine.E, drewFor = [];
  ok(!!mineE, "your own drawn body's there");
  if (mineE) { const d0 = mineE.draw; mineE.draw = (X, cb, game) => { drewFor.push(X); return game(cb); };
    const shadow = { CharacterID: "HypnosisAddonIllusion", Appearance: [] }, npc = { CharacterID: "SomeoneElse", Appearance: [] };
    w.CommonDrawAppearanceBuild(shadow, {}); w.CommonDrawAppearanceBuild(npc, {});
    ok(drewFor.includes(shadow) && !drewFor.includes(npc), "ECHS's stand-in of you: drawn with your drawn body (and nobody else's stand-in is)");
    mineE.draw = d0; }
  out(fails ? "\n❌ " + fails + " failed" : "\n✅ all good"); process.exit(fails ? 1 : 0);
})();
