/* WHAT'S IN THIS FILE (shared/ink/gearwords.js)
   WORDS ON GEAR (Dec 29, Laynie OK'd "words on gear": "great"). Gold letters on a collar, a corset or a belt: COW,
   PROPERTY, BIMBO WHORE. Seen live on a player's crafted neck corset ("gold letters reading BIMBO WHORE") that nobody
   could actually see, since the game only shows a craft's words when you hover it.
   • Any crafted collar (ItemNeck), corset (Corset, ItemTorso, ItemTorso2) or belt (ItemPelvis) whose description says
     what's lettered on it gets those letters drawn on it, for everybody running the Companion or the Dispensary:
       gold letters reading BIMBO WHORE · lettered "Good Cow" · engraved: PROPERTY · embroidered in pink: "Daddy's"
     Quoted words can be any case; unquoted, they're the run of CAPITALS after reading / reads / says / spells.
     A colour word before letters/lettering/writing picks the colour (gold, silver, pink, white, black, red, purple,
     blue); gold if none.
   • The farm's own collars and corsets say theirs the same way (their rank: COW, BROOD COW, PROPERTY).
   • Drawn right after the gear itself (ink.js's drawing hook), so it sits on it and under anything worn over it, centred
     on the gear's own picture (measured once a picture) and sized to fit across it.
*/
export const WORD_GROUPS = { ItemNeck: "neck", Corset: "waist", ItemTorso: "waist", ItemTorso2: "waist", ItemPelvis: "belt" };
// where it goes when the picture can't be measured: the middle of a collar, a corset, a belt (500-wide body)
const SPOT = { neck: [250, 218, 46], waist: [250, 385, 110], belt: [250, 548, 70] };
const MAX_PX = { neck: 11, waist: 20, belt: 13 };   // the tallest the letters get, in body pixels
const MAX_H = { neck: 24, waist: 44, belt: 26 };    // how tall the whole lettering may be (two lines of it, say)
const MIN_PX = 7;                                   // smaller than this and a long phrase goes on two lines
const COLOURS = {
  gold:   { stops: ["#fff6c4", "#f2c94c", "#b8860b", "#ffe082"], edge: "#3d2600" },
  silver: { stops: ["#ffffff", "#d9dde3", "#8a8f99", "#f2f4f7"], edge: "#22252b" },
  pink:   { stops: ["#ffe3f1", "#ff7ab8", "#c2186b", "#ffb3d6"], edge: "#4a0a29" },
  white:  { stops: ["#ffffff", "#f4f4f4", "#d8d8d8", "#ffffff"], edge: "#333333" },
  black:  { stops: ["#5a5a5a", "#1c1c1c", "#000000", "#3a3a3a"], edge: "#bfbfbf" },
  red:    { stops: ["#ffb3b3", "#e53935", "#8e0000", "#ff6f6f"], edge: "#2b0000" },
  purple: { stops: ["#ecd2ff", "#a259e6", "#5b1a99", "#cfa3f5"], edge: "#1f0638" },
  blue:   { stops: ["#d6ecff", "#3d8bfd", "#0b3d91", "#9cc8ff"], edge: "#04163a" },
};
const COLOUR_RE = /\b(gold|golden|gilt|gilded|silver|pink|white|black|red|purple|blue)\b[^.;,\n]{0,14}?\b(letter|lettered|lettering|letters|writing|words|script|stitching|thread|paint|ink|embroider\w*|engrav\w*|print\w*)/i;
const QUOTED_RE = /\b(letter\w*|engrav\w*|embroider\w*|stamp\w*|emboss\w*|print\w*|written|writing|spell\w*|reads?|reading|says?|saying|words?|inscri\w*|branded|monogram\w*)\b[^"“”\n]{0,40}["“]([^"”\n]{1,24})["”]/i;
const CAPS_RE = /\b(?:reading|reads|read|saying|says|spelling|spells|inscribed|engraved|embroidered|lettered|stamped)\s*(?:with\s+|in\s+\w+\s+)?:?\s+([A-Z0-9♥][A-Z0-9&'!♥ .-]{0,22}[A-Z0-9!♥])(?![a-z])/;
const decode = (W, d) => { try { if (W && W.CraftingDescription && typeof W.CraftingDescription.Decode === "function") return W.CraftingDescription.Decode(d); } catch (e) { /* as it is */ } return d; };
const seen = new Map();   // description → words (or null)
// what's lettered on a crafted item: { t, col } or null
export function gearWordsOf(W, it) {
  if (!it || !it.Craft || !it.Asset || !it.Asset.Group || !WORD_GROUPS[it.Asset.Group.Name]) return null;
  const raw = String(it.Craft.Description || ""); if (!raw) return null;
  if (seen.has(raw)) return seen.get(raw);
  const d = String(decode(W, raw));
  let t = null;
  const q = QUOTED_RE.exec(d); if (q) t = q[2];
  if (!t) { const c = CAPS_RE.exec(d); if (c) t = c[1]; }
  t = t ? t.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().replace(/[.\s-]+$/, "").slice(0, 22) : "";
  const cm = COLOUR_RE.exec(d), word = cm ? cm[1].toLowerCase() : "gold";
  const col = /^(golden|gilt|gilded)$/.test(word) ? "gold" : word;
  const out = t ? { t, col: COLOURS[col] ? col : "gold" } : null;
  seen.set(raw, out); if (seen.size > 300) seen.delete(seen.keys().next().value);
  return out;
}

// ── the gear's own picture, measured once: where its ink is (x0, y0, x1, y1 in the picture) ──
const boxes = new Map();
function alphaBox(D, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 >= 0 ? [x0, y0, x1 + 1, y1 + 1] : false;
}
const boxWait = new Map();   // picture → the characters to draw again once it's measured
const canvasBoxes = new WeakMap();
function boxOf(W, src, C) {
  // a piece the Companion's drawn body reshaped (over a belly, say): its own canvas, measured on the spot
  if (src && typeof src === "object") {
    if (canvasBoxes.has(src)) return canvasBoxes.get(src);
    let b = false;
    try { const g = src.getContext && src.getContext("2d"); if (g && src.width && src.height) b = alphaBox(g.getImageData(0, 0, src.width, src.height).data, src.width, src.height); } catch (e) { b = false; }
    canvasBoxes.set(src, b); return b;
  }
  if (boxes.has(src)) { const b = boxes.get(src); if (b === null && C && boxWait.has(src)) boxWait.get(src).add(C); return b; }
  boxes.set(src, null);   // (measurin': null till it's in)
  boxWait.set(src, new Set(C ? [C] : []));
  const done = (b) => { boxes.set(src, b); const who = boxWait.get(src); boxWait.delete(src); if (who) who.forEach((c) => { c.MustDraw = true; }); };
  try {
    const img = new W.Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      let b = false;
      try {
        const c = W.document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        b = alphaBox(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      } catch (e) { b = false; }   // (can't read it: the usual spot)
      done(b);
    };
    img.onerror = () => done(false);
    img.src = src;
  } catch (e) { boxes.set(src, false); boxWait.delete(src); }
  return null;
}
// (whoever's waitin' is drawn again by the game itself, on its next frame: C.MustDraw, the way its own laptop does it)
// where the game puts an asset (its own Left and Top, else its group's), for the usual spot when a picture can't be read
const num = (v) => (typeof v === "number" ? v : v && typeof v === "object" && typeof v[""] === "number" ? v[""] : null);
function assetAt(A) {
  if (!A) return [0, 0];
  const G = A.Group || {};
  const L = num(A.DrawingLeft) ?? num(A.Left) ?? num(G.DrawingLeft) ?? num(G.Left) ?? 0;
  const T = num(A.DrawingTop) ?? num(A.Top) ?? num(G.DrawingTop) ?? num(G.Top) ?? 0;
  return [L, T];
}

// ── the letters, drawn: one line, or two for a long phrase, as big as the gear's band allows ──
const pics = new Map();
function lettersPic(W, t, col, px, maxW, maxH) {
  const key = t + "|" + col + "|" + px + "|" + maxW + "|" + maxH;
  if (pics.has(key)) return pics.get(key);
  const c = W.document.createElement("canvas"), g = c.getContext("2d");
  const font = (n) => "bold " + n + "px Georgia, 'Times New Roman', serif";
  const widest = (lines, n) => { g.font = font(n); return Math.max(...lines.map((l) => g.measureText(l).width)); };
  // the biggest size these lines fit at: no wider than the gear, no taller than its band
  const sizeFor = (lines) => { let n = Math.min(px, Math.floor(maxH / (lines.length * 1.12))); while (n > 4 && widest(lines, n) > maxW) n -= 1; return n; };
  let lines = [t], s = sizeFor(lines);
  if (s < MIN_PX && / /.test(t)) {
    // a long phrase: split at the space nearest its middle, and stack it, if that's bigger
    const sp = [...t].map((ch, i) => (ch === " " ? i : -1)).filter((i) => i > 0);
    const at = sp.reduce((a, b) => (Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a));
    const two = [t.slice(0, at).trim(), t.slice(at + 1).trim()], s2 = sizeFor(two);
    if (s2 > s) { lines = two; s = s2; }
  }
  const lh = Math.round(s * 1.12), pad = Math.max(2, Math.ceil(s * 0.2));
  const w = Math.ceil(widest(lines, s) + pad * 2), h = Math.ceil(lh * lines.length + pad);
  c.width = w; c.height = h; g.font = font(s); g.textAlign = "center"; g.textBaseline = "middle";
  const C = COLOURS[col] || COLOURS.gold;
  g.lineJoin = "round"; g.lineWidth = Math.max(1.5, s * 0.16); g.strokeStyle = C.edge;
  lines.forEach((l, i) => {
    const y = h / 2 + (i - (lines.length - 1) / 2) * lh + s * 0.04;
    const grd = g.createLinearGradient(0, y - s * 0.4, 0, y + s * 0.4);
    C.stops.forEach((st, k) => grd.addColorStop(k / (C.stops.length - 1), st));
    g.strokeText(l, w / 2, y); g.fillStyle = grd; g.fillText(l, w / 2, y);
  });
  const out = { url: c.toDataURL("image/png"), w, h, lines: lines.length, px: s };
  pics.set(key, out); if (pics.size > 60) pics.delete(pics.keys().next().value);
  return out;
}

// the game draws a picture only once it's loaded: a new one (a fresh phrase) is fetched the first time it's asked for, and
// whoever wears it is drawn again when it's in (the game's own way: its laptop stickers do the same)
const loads = new Map();   // picture → the characters waitin' on it
function readyFor(W, C, url) {
  try {
    const cache = W.GLDrawImageCache || W.DrawImageCache;
    if (!cache || typeof cache.get !== "function") return true;
    const e = cache.get(url);
    if (!e || typeof e.isLoaded !== "function" || e.isLoaded()) return true;
    let who = loads.get(url);
    if (who) { who.add(C); return false; }
    who = new Set([C]); loads.set(url, who);
    Promise.resolve(typeof e.loaded === "function" ? e.loaded() : null)
      .then(() => who.forEach((c) => { c.MustDraw = true; }), () => {})
      .finally(() => loads.delete(url));
    return false;
  } catch (e) { return true; }
}

// ── during a character's drawing (ink.js): note each layer of a lettered piece as it goes by, and draw its letters the
// moment the next group starts (or at the end) ──
export function gearWordsPass(W, C) {
  if (!C || !Array.isArray(C.Appearance)) return null;
  const pose = [].concat(C.ActivePose || [], (C.PoseMapping && Object.values(C.PoseMapping)) || []).join(" ");
  if (/Hogtied|AllFours/.test(pose)) return null;   // (the body's drawn another way: the letters would float)
  const lettered = {};
  for (const it of C.Appearance) { const g = it && it.Asset && it.Asset.Group && it.Asset.Group.Name; if (g && WORD_GROUPS[g]) { const w = gearWordsOf(W, it); if (w) lettered[g] = w; } }
  if (!Object.keys(lettered).length) return null;
  const curOf = {};   // per canvas (the game's own, and its blinkin' copy): { g, layers: [[src, x, y, o]] }
  const groupOf = (src) => { const m = /\/Female3DCG\/([A-Za-z0-9]+)\//.exec(src); return m ? m[1] : ""; };
  const flush = (ch, draw, self) => {
    const p = curOf[ch]; curOf[ch] = null; if (!p) return;
    const w = lettered[p.g], where = WORD_GROUPS[p.g];
    // the gear's own extent: the widest of its layers (each picture measured once; till then, not drawn yet)
    let bx = null, waiting = false;
    for (const [src, x, y] of p.layers) {
      const b = boxOf(W, src, C);
      if (b === null) { waiting = true; continue; }
      if (!b) continue;
      const r = [x + b[0], y + b[1], x + b[2], y + b[3]];
      if (!bx || (r[2] - r[0]) > (bx[2] - bx[0])) bx = r;
    }
    if (!bx && waiting) return;   // (measurin': it's drawn on the redraw a moment from now)
    let cx, cy, span;
    if (bx) { cx = (bx[0] + bx[2]) / 2; cy = where === "waist" ? bx[1] + (bx[3] - bx[1]) * 0.45 : (bx[1] + bx[3]) / 2; span = (bx[2] - bx[0]) * (where === "neck" ? 0.86 : 0.72); }
    else {
      // the usual spot, moved by however far the game's drawin' this one from where its asset says it sits
      const [fx, fy, fw] = SPOT[where], it = C.Appearance.find((x) => x && x.Asset && x.Asset.Group && x.Asset.Group.Name === p.g);
      const [L, T] = assetAt(it && it.Asset), [, x0, y0] = p.layers[0];
      cx = fx + (x0 - L); cy = fy + (y0 - T); span = fw;
    }
    const pic = lettersPic(W, w.t, w.col, MAX_PX[where], Math.max(18, span), MAX_H[where]);
    // drawn at the body's own size, on whole pixels: the character's picture is made at that size, and the browser's own
    // small-text smoothing reads better than a big picture squeezed down
    if (!readyFor(W, C, pic.url)) return;
    draw.call(self, pic.url, Math.round(cx - pic.w / 2), Math.round(cy - pic.h / 2), {});
  };
  return {
    // before each picture the game draws: true when it's one of a lettered piece's layers
    // ch: which canvas ("main" or "blink"); draw: that canvas's plain drawImage
    see(ch, draw, self, src, x, y, o) {
      const from = typeof src === "string" ? src : src && typeof src.__farmFrom === "string" ? src.__farmFrom : null;
      if (!from) return;
      const g = groupOf(from), cur = curOf[ch];
      if (cur && g !== cur.g) flush(ch, draw, self);
      if (lettered[g]) { if (!curOf[ch]) curOf[ch] = { g, layers: [] }; curOf[ch].layers.push([src, x, y, o]); }
    },
    end(ch, draw, self) { if (curOf[ch]) flush(ch, draw, self); },
  };
}
