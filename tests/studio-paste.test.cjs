// PASTED CODES IN THE OUTFIT STUDIO (Dec 20). Laynie: the studio "seems to have some issue with me loading from a pasted
// code for other peoples outfits and looks". Found on R135: the studio's character had no member number, so the game took
// every change as a stranger's ("by member number -1 blocked"): a pasted look's body, hair and eyes never changed, owner-only
// pieces were dropped, and the box still said every piece went on. Here: the code readers themselves (run outside the
// game, with a stand-in for LZString), and the studio's own number on every change it makes.
const fs = require("fs"), path = require("path"), vm = require("vm");
const out = (...a) => process.stdout.write(a.join(" ") + "\n");
let fails = 0; const ok = (c, msg) => { out(msg + " -> " + (c ? "true" : "false")); if (!c) fails++; };
const src = fs.readFileSync(path.join(__dirname, "../studio/web/studio.js"), "utf8");

// the studio is itself to the game
ok(/S\.C\.MemberNumber = STUDIO_ME;/.test(src) && /const STUDIO_ME = \d{9,};/.test(src), "the studio's character has a member number of its own");
ok(!/ServerAppearanceLoadFromBundle\([^)]*,\s*undefined\)/.test(src) && (src.match(/ServerAppearanceLoadFromBundle\([^;]*MemberNumber\)/g) || []).length >= 3,
  "...and every change it makes is made as itself (never 'nobody', which the game blocks)");
ok(/missed\(list\)/.test(src) && !/" pieces put on\."/.test(src), "Put it on says what didn't go on, never just 'N pieces put on'");

// the code readers, run for real
const start = src.indexOf("// ── outfit codes ──"), end = src.indexOf("const encode =");
const block = src.slice(start, end);
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64");
const ctx = { LZString: { decompressFromBase64: (t) => { const s = Buffer.from(t, "base64").toString(); return /^[[{]/.test(s) ? s : ""; }, decompressFromEncodedURIComponent: () => null },
  LoginInventoryFixups: [{ Old: { Group: "ItemLegs", Name: "WoodenHorse" }, New: { Group: "ItemDevices", Name: "WoodenHorse" } }], JSON, Array, Object, String, Number, Error, Buffer };
vm.createContext(ctx);
vm.runInContext(block + "\nthis.decode = decode;", ctx);
const D = ctx.decode, tryD = (t) => { try { return D(t); } catch (e) { return { err: e.message }; } };

const wce = [{ Group: "BodyUpper", Name: "Large", Color: "#c58d6b" }, { Group: "ItemArms", Name: "LeatherCuffs", Property: { LockedBy: "OwnerPadlock", LockMemberNumber: 12345, LockMemberName: "Mistress", Effect: ["Lock"] } },
  { Group: "ItemMouth", Name: "BallGag", Property: { LockedBy: "LoversPadlock", LockMemberNumber: 23456 }, Craft: { Name: "Pretty pink gag", MemberNumber: 45678 } },
  { Group: "ItemPelvis", Name: "PolishedChastityBelt", Property: { LockedBy: "CombinationPadlock", CombinationNumber: "1234" } }];
let r = D(b64(wce));
ok(r.length === 4 && r[0].Name === "Large", "a WCE or BCX export (whole items, the body too)");
ok(r[1].Property.LockedBy === "MetalPadlock" && r[1].Property.LockMemberNumber === undefined && r[1].Property.Effect.includes("Lock") && r[2].Property.LockedBy === "MetalPadlock",
  "...somebody else's owner and lover locks become plain padlocks (still drawn locked; nobody's keys come into it)");
ok(r[3].Property.LockedBy === "CombinationPadlock" && r[2].Craft.Name === "Pretty pink gag", "...other locks and crafted pieces as they were");
const code = b64(wce);
r = tryD("```\n" + code.match(/.{1,40}/g).join("\n") + "\n```");
ok(r.length === 4, "a code out of Discord: in a code block, broken over lines");
ok(tryD('"' + code + '"').length === 4 && tryD("  " + code + "\n").length === 4, "...or in quotes, or with spaces round it");
r = D(b64([{ A: "Small", G: "BodyUpper", C: "#5b3a29" }, { A: "Eyes5", G: "Eyes", C: "#22aa44" }]));
ok(r.length === 2 && r[0].Group === "BodyUpper" && r[0].Name === "Small" && r[0].Color === "#5b3a29", "the game's own wardrobe Copy (its short form)");
ok(D(JSON.stringify(wce)).length === 4, "a plain JSON list");
r = D(b64({ v: 1, items: [{ Group: "ItemArms", Name: "HempRope", Color: "Default", locked: true }] }));
ok(r.length === 1 && r[0].Name === "HempRope" && r[0].locked === undefined, "the Companion's own outfit or drone uniform code");
r = D(b64({ v: 1, looks: [{ name: "Barn day", data: b64({ v: 1, items: [{ Group: "Hat", Name: "Band2" }] }) }, { name: "Party", data: b64({ v: 1, items: [] }) }], dress: -1 }));
ok(r.length === 1 && r[0].Name === "Band2" && /2 looks; this is the first, "Barn day"/.test(r.note), "the Companion's kept looks: the first, and it says there were more");
ok(D(b64({ Group: "ItemFeet", Name: "HempRope" })).length === 1, "one piece on its own (MBS)");
r = D(JSON.stringify([{ Group: "ItemLegs", Name: "WoodenHorse" }]));
ok(r[0].Group === "ItemDevices" && r[0].Name === "WoodenHorse", "a piece the game has since moved or renamed, under its new name (as the game's own paste does)");
ok(/drawn-body code/.test(tryD("FARMBODY1:" + b64({})).err || ""), "the Companion's body code pasted by mistake: says what it is");
ok(/isn't an outfit code I can read/.test(tryD("hello there").err || "") && /cut off/.test(tryD(code.slice(0, 30)).err || ""), "junk or a cut-off code: a plain answer");
ok(/nothing in the box/.test(tryD("   ").err || ""), "an empty box");

out(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
