(() => {
// >>> belly drawing (kept self-contained: tools/belly-preview.mjs lifts this block out to draw a preview)
// rx: half its width at the widest · ry: half its height · sag: how far the weight has dropped (0 = a ball, 0.3 = heavy and low)
const SIZES = [null, { rx: 50, ry: 54, sag: 0.16 }, { rx: 70, ry: 80, sag: 0.22, lift: 5 }, { rx: 92, ry: 112, sag: 0.28, lift: 20 }];   // lift: how far it's raised (Laynie: "the large belly can sit a little higher")
const FALLBACK = { White: [236, 204, 196], Asian: [232, 200, 164], Black: [120, 86, 70] };
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const rgb = (c, k) => "rgb(" + clamp(c[0] * k) + "," + clamp(c[1] * k) + "," + clamp(c[2] * k) + ")";
// A belly has weight (Laynie, Oct 12: "too much of a ball, not enough gravity"). Seen from the front it's a pear: narrow
// where it leaves the ribs, widest well below the middle, and a full round underside that hangs. t runs round the
// outline, 0 at the right, a quarter turn at the bottom.
function bellyPoint(S, cx, cy, t) {
  const sn = Math.sin(t), cs = Math.cos(t);
  const wide = 1 + S.sag * sn - S.sag * 0.55 * (sn < 0 ? sn * sn : 0);   // wider low down, drawn in up top
  const drop = sn > 0 ? 1 + S.sag * 0.35 * sn : 1 - S.sag * 0.25 * -sn;  // the underside hangs a little further than a circle would
  return [cx + S.rx * cs * wide / (1 + S.sag), cy + S.ry * sn * drop / (1 + S.sag * 0.35)];
}
function bellyPath(g, S, cx, cy, from, to) {
  const steps = 72;
  for (let i = 0; i <= steps; i++) { const p = bellyPoint(S, cx, cy, from + (to - from) * i / steps); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
}
// the picture: lit from the upper left, heavier and warmer underneath, inked round the sides and bottom, with a navel
// pressed: it's lyin' on the ground (on all fours). The weight spreads sideways and the underside goes flat where it
// touches: wider, shallower, cut off straight at the ground. cv.cut is how far down the picture the ground line is.
function bellyCanvas(size, skin, pressed) {
  // size: 1, 2 or 3, or a shape set by hand in the studio: { rx, ry, sag, cut } (then it's drawn exactly as given)
  const byHand = typeof size === "object" && !!size, S0 = byHand ? size : SIZES[size];
  if (byHand) size = S0.rx >= 84 ? 3 : S0.rx >= 60 ? 2 : 1;   // which trimmings it gets: the navel, the line under it, how far up the ink runs
  const S = pressed && !byHand ? { rx: S0.rx * 1.2, ry: S0.ry * 0.6, sag: S0.sag + 0.12 } : S0, pad = 6, w = S.rx * 2 + pad * 2, hgt = S.ry * 2 + pad * 2, cx = w / 2, cy = hgt / 2, low = cy + S.ry * 0.28;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = hgt;
  const g = cv.getContext("2d");
  const whole = () => { g.beginPath(); bellyPath(g, S, cx, cy, 0, Math.PI * 2); g.closePath(); };
  // skin: the lightest part sits high on the curve, and it deepens toward the underside where the weight is
  const grad = g.createRadialGradient(cx - S.rx * 0.22, low - S.ry * 0.42, S.rx * 0.1, cx, low, S.ry * 1.05);
  grad.addColorStop(0, rgb(skin, 1.03)); grad.addColorStop(0.55, rgb(skin, 1)); grad.addColorStop(1, rgb([skin[0], skin[1] * 0.93, skin[2] * 0.92], 0.94));
  g.fillStyle = grad; whole(); g.fill();
  // the shadow it throws on itself, underneath
  g.save(); whole(); g.clip();
  const under = g.createLinearGradient(0, low + S.ry * 0.25, 0, cy + S.ry + pad);
  under.addColorStop(0, "rgba(150,70,60,0)"); under.addColorStop(1, "rgba(150,70,60,0.22)");
  g.fillStyle = under; g.fillRect(0, 0, w, hgt);
  // a warm blush low on the curve
  const blush = g.createRadialGradient(cx, low + S.ry * 0.2, 2, cx, low + S.ry * 0.2, S.rx * 0.85);
  blush.addColorStop(0, "rgba(214,120,120,0.14)"); blush.addColorStop(1, "rgba(214,120,120,0)");
  g.fillStyle = blush; g.fillRect(0, 0, w, hgt);
  // the shine the game paints on skin: a soft white streak down the upper left, following the curve
  g.translate(cx - S.rx * 0.36, low - S.ry * 0.3); g.rotate(-0.22);
  const sh = g.createRadialGradient(0, 0, 0, 0, 0, S.ry * 0.36);
  sh.addColorStop(0, "rgba(255,255,255,0.8)"); sh.addColorStop(0.5, "rgba(255,255,255,0.3)"); sh.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sh; g.scale(0.34, 1); g.beginPath(); g.arc(0, 0, S.ry * 0.36, 0, Math.PI * 2); g.fill();
  g.restore();
  // melt the top into the ribs, in the middle only, so there's no hard line under the chest
  g.globalCompositeOperation = "destination-out";
  { const fr = Math.min(S.rx * 0.9, 56);
    g.save(); g.translate(cx, cy - S.ry * 0.98); g.scale(1, (S.ry * 0.7) / fr);
    const fade = g.createRadialGradient(0, 0, fr * 0.3, 0, 0, fr);
    fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fade; g.beginPath(); g.arc(0, 0, fr, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.globalCompositeOperation = "source-over";
  // the ink: round the sides and underneath, the way the game outlines a body; thicker under, where it hangs
  // a small belly is narrower than the waist it sits on, so only its underside is inked: a line up its sides would
  // show as a ring inside the torso. The bigger it gets, the further up the sides the line runs.
  const up = [0, -0.14, 0.02, 0.3][size] * Math.PI;
  g.strokeStyle = rgb(skin, 0.28); g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = 1.5; g.beginPath(); bellyPath(g, S, cx, cy, -up, Math.PI + up); g.stroke();
  g.lineWidth = 2.1; g.beginPath(); bellyPath(g, S, cx, cy, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  // the navel, low, because the weight has pulled it down; pushed out on the biggest
  g.strokeStyle = rgb(skin, 0.45); g.lineWidth = 1.4; g.beginPath();
  const ny = low + S.ry * 0.12;
  if (size >= 3) { g.ellipse(cx, ny, 4.5, 3.2, 0, 0, Math.PI * 2); }
  else { g.moveTo(cx - 0.5, ny - S.ry * 0.07); g.quadraticCurveTo(cx + 3, ny, cx - 0.5, ny + S.ry * 0.07); }
  g.stroke();
  // on the biggest, the faint line that runs down from the navel
  if (size >= 2) { g.strokeStyle = rgb(skin, 0.72); g.lineWidth = 1; g.globalAlpha = 0.45; g.beginPath(); g.moveTo(cx, ny + 6); g.lineTo(cx, cy + S.ry * 0.86); g.stroke(); g.globalAlpha = 1; }
  if (pressed) {
    // flat where it meets the ground, with the line of contact inked
    const cut = Math.round(cy + S.ry * (byHand && S0.cut > 0 ? S0.cut : 0.74));
    g.clearRect(0, cut, w, hgt - cut);
    let x0 = cx, x1 = cx;
    for (let t = 0; t <= Math.PI; t += 0.01) { const p = bellyPoint(S, cx, cy, t); if (p[1] >= cut) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } }
    g.strokeStyle = rgb(skin, 0.28); g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, cut - 1); g.lineTo(x1, cut - 1); g.stroke();
    cv.cut = cut;
  }
  return cv;
}
// where its top-left corner goes, given where the upper-body picture was drawn: hung from just under the ribs
// pose: "" standing, kneeling and every arms pose (the torso is in the same place in all of them) · "AllFours": seen from
// the front, the belly hangs down under the chest
function bellyPlace(size, upperX, upperY, cv, pose) {
  const S = SIZES[size];
  // On all fours it rests on the ground (Laynie, Oct 12: "wouldn't the belly be compressed against the ground... it
  // probably shouldn't extend below the elbows unless suspended"): its flat underside sits on the line the hands are on.
  if (pose === "AllFours") return [upperX + 250 - cv.width / 2, upperY + GROUND_Y - (cv.cut || cv.height)];
  // Hogtied is hung up: it hangs free under the chest
  if (pose === "Hogtied") return [upperX + 250 - cv.width / 2, upperY + 300 + S.ry * 0.34 - cv.height / 2];
  return [upperX + 250 - cv.width / 2, upperY + 392 + S.ry * 0.62 - (S.lift || 0) - cv.height / 2];
}
// which pose the upper body is drawn in, from its picture's folder ("" for the ordinary ones)
// On all fours the game shows the body from the FRONT: head, then chest, with everything else behind. A belly pressed to
// the ground is behind the chest and the breasts there, so all that showed of it was stray lines under the breasts
// (Laynie, Oct 12: "that looks very strange... it looks off on all 3 sizes"). It can't be drawn honestly from that
// angle with a shape made for the front, so on all fours it isn't drawn. The pressed drawing is kept for a studio to use.
const ALL_FOURS_BELLY = false;
const GROUND_Y = 386;   // in the all-fours body picture, how far down the hands and elbows touch the ground
function bellyPose(src) { const m = /\/BodyUpper\/(AllFours|Hogtied)\//.exec(String(src)); return m ? m[1] : ""; }
// where in the body's picture to look for skin, by pose
function skinPatch(pose) { return pose === "AllFours" ? [226, 236] : pose === "Hogtied" ? [226, 236] : [226, 388]; }
// WHEN it goes on. The game draws a character as an ordered list of layers (C.AppearanceLayers). The belly belongs
// right after the last layer of bare skin: the chest, the hips and legs, and what's between the legs. Going by a
// slot's usual place in the order wasn't enough (Laynie, Oct 12: "the genitals show over the belly"): a pussy or a
// cock can have layers that are drawn later than their slot's usual place. So this walks the game's own list.
// skinGate(C) gives back a function to call once for every picture drawn, in order, with that picture's address;
// it answers true when that picture comes after all the skin. null if this game has no such list.
const SKIN_UNDER = { BodyUpper: 1, BodyLower: 1, Pussy: 1 };
// a picture's slot, from its address: the game's (Assets/Female3DCG/<slot>/, a body style's Override/<style>/<slot>/) or
// the Dispensary's nipple toys (toys/v1/<slot>/)
const SLOT_SRC = "(?:^|/)(?:Assets/[^/]+/(?:Override/[^/]+/)?|toys/v[0-9]+/)([^/]+)/";
function skinGate(C) {
  const layers = C && C.AppearanceLayers;
  if (!Array.isArray(layers) || !layers.length) return null;
  const groupOf = (l) => (l && l.Asset && l.Asset.Group && l.Asset.Group.Name) || "";
  // (genitals layered ABOVE the clothes, with the game's own layering: they don't hold the skin back. Waitin' for them put
  // the belly and the drawn breasts on after the clothes, over them. Nadine's #55, Nov 4: "as a futa: having my cock layered
  // above clothes makes my expanded chest peak out of them as well")
  const worn = (l) => { const g = l && l.Asset && l.Asset.Group; return !!g && (g.Clothing === true || g.Category === "Item") && !SKIN_UNDER[g.Name]; };
  let firstWorn = layers.length; for (let i = 0; i < layers.length; i++) if (worn(layers[i])) { firstWorn = i; break; }
  let last = -1, at = 0;
  for (let i = 0; i < layers.length; i++) if (SKIN_UNDER[groupOf(layers[i])] && (groupOf(layers[i]) !== "Pussy" || i < firstWorn)) last = i;
  if (last < 0) return null;
  // (the game's picture addresses are relative, "Assets/Female3DCG/Pussy/…", with no slash in front: a pattern that
  // wanted one never matched, the gate never opened, and the belly went on last, over everything. Oct 12.)
  // (and a body STYLE's pictures live a folder deeper, "Assets/Female3DCG/Override/EchoV2/Pussy/…": read as they stood, every
  // one of them was in a slot called "Override", so on a character with a body style nothing was recognised. Found on
  // Laynie's own outfit, Oct 13.)
  // (and the Dispensary's nipple toys are drawn from the repo, "…/toys/v1/ItemNipples/…": not seen as worn, the drawn
  // breasts waited for the next worn piece and went on over them. Laynie, Nov 19: "the toys are on layer 22, the breast
  // are layer 49".)
  const slot = new RegExp(SLOT_SRC);
  return (src) => {
    const m = slot.exec(String(src)); if (!m) return false;
    // (an item's pictures can live in ANOTHER slot's folder: a corset locked on as a restraint draws from "Corset", not
    // "ItemTorso". Matched by slot name only, such a piece was never recognised and the belly went on over it. Oct 12.)
    let i = at; while (i < layers.length && groupOf(layers[i]) !== m[1] && (layers[i].Asset && layers[i].Asset.DynamicGroupName) !== m[1]) i++;
    if (i >= layers.length) return false;      // not one of the listed layers (somethin' another add-on drew): no opinion
    at = i + 1;
    return i > last;
  };
}

window.FarmBelly = { SIZES, bellyCanvas, bellyPlace, bellyPose, skinPatch, skinGate, FALLBACK };
})();
