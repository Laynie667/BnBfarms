/* WHAT'S IN THIS FILE (shared/craftdesc.js)
   A crafted item's description the game's long way (Dec 25: "better gear writin'"). The game packs up to 398 plain
   letters two to a character behind a marker (CraftingDescription.Encode); short ones stay as they are. Readin' one
   always unpacks it first, so the farm's own tag is found however it was written.
   Only the game's plain Latin letters go in: curly quotes, dashes and the like become plain ones, anything else is
   dropped. And the crafted effects a piece earns from what it is (the game's own rules for which fit what):
     vibrates or egged: Arousing · a gag: Large · a blindfold: Thick · earplugs: Deaf · a restraint: Secure (two at most)
*/
const SWAP = { "\u2018": "'", "\u2019": "'", "\u201c": "\"", "\u201d": "\"", "\u2013": "-", "\u2014": " - ", "\u2026": "...", "\u00a0": " ", "\u00a7": "", "\u00b6": "" };
const gameOf = (w) => w || (typeof window !== "undefined" ? window : globalThis);

// the text as anybody reads it: unpacked if it was packed
export function plainDesc(d, w) {
  const s = String(d || "");
  try {
    const C = gameOf(w).CraftingDescription;
    if (C && typeof C.Decode === "function") return C.Decode(s);
  } catch (e) { /* as it is */ }
  // (no game to ask: unpack it ourselves, the same way)
  if (s.charCodeAt(0) === 0) return Array.from(s.slice(1, 200)).map((c) => { const n = c.charCodeAt(0), a = Math.floor(n / 256), b = n - a * 256; return (a ? String.fromCharCode(a) : "") + (b ? String.fromCharCode(b) : ""); }).join("");
  return s.slice(0, 200);
}

// plain Latin letters only, on one line, cut on a whole word (or a whole sentence, if one ends late enough)
export function latinDesc(text, max) {
  const lim = max || 398;
  let t = String(text || "").replace(/[\u2018\u2019\u201c\u201d\u2013\u2014\u2026\u00a0\u00a7\u00b6]/g, (c) => SWAP[c]).replace(/[^\x20-\xa6\xa8-\xb5\xb7-\xff]/g, "").replace(/\s+/g, " ").trim();
  if (t.length > lim) {
    t = t.slice(0, lim);
    const dot = t.lastIndexOf(". ");
    t = dot > lim * 0.75 ? t.slice(0, dot + 1) : t.replace(/\s+\S*$/, "");
  }
  return t;
}

// what goes in Craft.Description: plain up to 200 letters, packed past that (when the game can pack it)
export function packDesc(text, w) {
  const t = latinDesc(text, 398);
  if (t.length <= 200) return t;
  try {
    const C = gameOf(w).CraftingDescription;
    if (C && typeof C.Encode === "function") { const e = C.Encode(t); if (e) return e; }
  } catch (e) { /* no packin': cut it */ }
  return latinDesc(t, 200);
}

// the effects a piece earns from what it is (asset: the game's own, from AssetGet). want: a piece's own pick
const has = (A, list) => list.some((e) => (Array.isArray(A.Effect) && A.Effect.includes(e)) || (Array.isArray(A.AllowEffect) && A.AllowEffect.includes(e)));
const GAG = ["GagVeryLight", "GagEasy", "GagLight", "GagNormal", "GagMedium", "GagHeavy", "GagVeryHeavy", "GagTotal", "GagTotal2", "GagTotal3", "GagTotal4"];
const BLIND = ["BlindLight", "BlindNormal", "BlindHeavy", "BlindTotal"];
const DEAF = ["DeafLight", "DeafNormal", "DeafHeavy", "DeafTotal"];
const OK_PICK = ["Large", "Small", "Thick", "Thin", "Secure", "Loose", "Decoy", "Malleable", "Rigid", "Simple", "Puzzling", "Painful", "Comfy", "Strong", "Flexible", "Nimble", "Arousing", "Dull", "Edging", "Heavy", "Light", "Deaf", "Audible"];
export function gearEffects(A, want) {
  const out = [];
  if (typeof want === "string" && OK_PICK.includes(want)) out.push(want);
  if (A) {
    if (has(A, ["Egged", "Vibrating"])) out.push("Arousing");
    else if (has(A, GAG)) out.push("Large");
    else if (has(A, BLIND)) out.push("Thick");
    else if (has(A, DEAF)) out.push("Deaf");
    if (A.IsRestraint || A.Difficulty > 0) out.push("Secure");
  }
  const two = [...new Set(out)].slice(0, 2);
  return { Property: two[0] || "Normal", Effects: Object.fromEntries(two.map((k) => [k, 1])) };
}
