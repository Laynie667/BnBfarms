/* WHAT'S IN THIS FILE (cbmode.js)
   COLOUR-BLIND MODE (Dec 1, Laynie, from what Hypno Reverie does: "a color blind mode (as individual user preference)").
   Each player's own setting (Settings → The farm's trance), on this computer only, and nobody else's to change: the
   farm's trance screens (the visor, its afterimage, a peek into somebody else's, the trance's own look and the pull's
   nudges) are recoloured for red-blind, green-blind or blue-yellow eyes, or turned to greys with the contrast kept.
   Colours that would look the same to them are pushed apart again (daltonization: what those eyes see, worked out with
   Machado, Oliveira and Fernandes 2009, and the difference shifted into colours they can tell apart). What's drawn on
   the game's own canvas for them (the glow and the spiral eyes over somebody under) goes through the same sum (cbColour).
*/
const W = window;
export const CB_MODES = ["", "protan", "deutan", "tritan", "mono"];
export const CB_NAMES = { "": "Off", protan: "Red-blind", deutan: "Green-blind", tritan: "Blue-yellow", mono: "No colour" };
export const CB_LONG = { protan: "protanopia: reds and greens run together, reds look dark", deutan: "deuteranopia, the most common: reds and greens run together",
  tritan: "tritanopia: blues and greens, and yellows and pinks, run together", mono: "no colour at all: greys, with the contrast kept" };
// what those eyes see (Machado et al. 2009, severity 1), rows of r', g', b'
const SIM = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
// where what they'd miss goes instead (red-green: into brightness and blue; blue-yellow: into red and green)
const SHIFT = { protan: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]], deutan: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]], tritan: [[1, 0, 0.7], [0, 1, 0.7], [0, 0, 0]] };
const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// the whole recolourin' as one 3×3: M = I + SHIFT·(I − SIM)
export function cbMatrix(mode) {
  if (mode === "mono") { const l = [0.2126, 0.7152, 0.0722], k = 1.15, o = (1 - k) / 2; return { m: [l.map((v) => v * k), l.map((v) => v * k), l.map((v) => v * k)], off: o }; }
  if (!SIM[mode]) return null;
  const err = I.map((r, i) => r.map((v, j) => v - SIM[mode][i][j])), sh = mul(SHIFT[mode], err);
  return { m: I.map((r, i) => r.map((v, j) => v + sh[i][j])), off: 0 };
}
// one colour [r, g, b] (0-255) through it
export function cbColour(rgb, mode) {
  const M = cbMatrix(mode); if (!M) return rgb;
  const c = rgb.map((v) => v / 255), cl = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  return M.m.map((r) => cl(r[0] * c[0] + r[1] * c[1] + r[2] * c[2] + M.off));
}
// "rgba(255,170,230,.4)" → the same, recoloured
export const cbCss = (css, mode) => { if (!mode) return css; const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(String(css)); if (!m) return css; const c = cbColour([+m[1], +m[2], +m[3]], mode); return "rgba(" + c.join(",") + "," + (m[4] == null ? 1 : m[4]) + ")"; };
// the farm's trance screens, recoloured by one SVG filter
const SCREENS = ["#fhc-visor", "#fhc-visor-after", "#fhc-visor-wm", "#fhc-visor-on", "#fhc-peek", "#fhc-nudge", "#fhc-hyp"];
let now = "";
export function cbApply(mode) {
  mode = CB_MODES.includes(mode) ? mode : "";
  const d = W.document; if (!d || !d.body) return;
  let svg = d.getElementById("fhc-cb-svg"), st = d.getElementById("fhc-cb-css");
  if (!mode) { if (svg) svg.remove(); if (st) st.remove(); now = ""; return; }
  if (mode === now && svg && st) return;
  const M = cbMatrix(mode), row = (r) => r.map((v) => v.toFixed(5)).join(" ") + " 0 " + M.off.toFixed(5);
  const values = [row(M.m[0]), row(M.m[1]), row(M.m[2]), "0 0 0 1 0"].join("  ");
  if (!svg) { svg = d.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "fhc-cb-svg"; svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; d.body.appendChild(svg); }
  svg.innerHTML = '<filter id="fhc-cb" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + values + '"/></filter>';
  if (!st) { st = d.createElement("style"); st.id = "fhc-cb-css"; d.head.appendChild(st); }
  st.textContent = SCREENS.join(",") + "{filter:url(#fhc-cb)!important}";
  now = mode;
}
export const cbNow = () => now;
