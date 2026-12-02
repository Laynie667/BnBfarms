/* WHAT'S IN THIS FILE (hypsound.js)
   TRANCE SOUNDS (Dec 1, Laynie, on what to take from Hypno Reverie: "the background sounds and music would be cool",
   "Sounds made from the main thread would be good, like the bell").
   • A bed of sound under a trance: rain, brown noise, pink noise, the sea, a warm drone, singin' bowls, a summer night
     out in the pasture (crickets and a little wind). The visor's crafter picks one; a session's own look can too.
   • Bells: the cowbell, a little bell, a deep bell. The cowbell rings with "good cow" (or whatever good animal they are)
     every time the farm says it, so before long the bell alone does it (BELL, trance.js).
   • Everything's made on a thread of its own (a Worker), never the page's, so nothin' stalls while it's made; each is
     made once and kept. Without Workers in the browser it's made here instead, once, a moment after it's wanted.
   • The beat rides inside the music: under the drone or the bowls, the right ear hears the same music pitched up by the
     beat (headphones), so there's no bare test tone. Under rain or noise there's nothin' to pitch, so the farm's own
     beat (trance.js) plays as it always has.
   • Never loud: the trance sound level (Settings), times the game's own volume. Off till they say yes: the first time a
     trance has a sound they're asked, once (Settings → The farm's trance → Trance sounds, any time after).
*/
const W = window;
export const BEDS = ["rain", "roof", "brown", "pink", "ocean", "drone", "bowls", "pasture"];
export const BED_NAMES = { rain: "rain", roof: "rain on the barn roof", brown: "brown noise", pink: "soft noise", ocean: "the sea", drone: "a warm drone", bowls: "singin' bowls", pasture: "a night in the pasture" };
export const BELLS = ["cow", "small", "deep"];
export const BELL_NAMES = { cow: "the cowbell", small: "a little bell", deep: "a deep bell" };
const TONAL = { drone: 110, bowls: 196 };            // the note the beat's worked out from (the right ear's raised by it)
const BED_LVL = { rain: 0.55, roof: 0.6, brown: 0.5, pink: 0.35, ocean: 0.6, drone: 0.45, bowls: 0.6, pasture: 0.5 };
const BELL_LVL = { cow: 0.55, small: 0.4, deep: 0.6 };

// ── makin' the sounds: one self-contained function, so the very same code runs on the Worker ──
// (kind, sampleRate) → Float32Array, mono. Beds loop without a seam; bells are one strike.
export function makeSound(kind, sr) {
  const TAU = Math.PI * 2;
  let seed = 0x2545f491;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000000) / 1000000; };
  const white = () => rnd() * 2 - 1;
  const norm = (a, peak) => { let m = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > m) m = v; } if (m > 0) { const k = peak / m; for (let i = 0; i < a.length; i++) a[i] *= k; } return a; };
  // made a little long, and the extra faded over the start, so it loops without a click
  const seamless = (a, n) => { const out = new Float32Array(n), x = a.length - n; for (let i = 0; i < n; i++) out[i] = a[i]; for (let i = 0; i < x; i++) { const k = i / x; out[i] = a[n + i] * (1 - k) + a[i] * k; } return out; };
  const brown = (n) => { const a = new Float32Array(n); let b = 0; for (let i = 0; i < n; i++) { b = (b + 0.02 * white()) / 1.02; a[i] = b * 3.5; } return a; };
  const pink = (n) => { const a = new Float32Array(n); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) { const w = white(); b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; a[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; } return a; };
  const lowpass = (a, hz) => { const k = 1 - Math.exp(-TAU * hz / sr); let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] = y; } return a; };
  const highpass = (a, hz) => { const k = 1 - Math.exp(-TAU * hz / sr); let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] -= y; } return a; };
  const secs = (s) => Math.round(s * sr);
  // a struck thing, added into a from sample `at` (wrappin' round the end when `wrap`): partials [hz, level, seconds to
  // die away], each a ringin' tone turned a step at a time (no sin or exp per sample: quick)
  const strikeInto = (a, at, parts, wrap) => {
    const n = a.length;
    for (const [f, amp, d] of parts) {
      const len = Math.min(wrap ? n : n - at, Math.round(d * 6 * sr)), k = Math.exp(-1 / (d * sr)), w = TAU * f / sr, c = Math.cos(w) * k, s = Math.sin(w) * k;
      let re = amp, im = 0;
      for (let i = 0; i < len; i++) { const j = at + i; a[wrap ? j % n : j] += im; const r2 = re * c - im * s; im = re * s + im * c; re = r2; }
    }
  };
  // a bell, struck at the start, softly brought to nothin' at the end (no click), with a moment's attack
  const bell = (secsLong, parts, attack) => { const n = Math.round(secsLong * sr), a = new Float32Array(n); strikeInto(a, 0, parts, false);
    const at = Math.max(1, Math.round(attack * sr)), tail = Math.round(0.4 * sr);
    for (let i = 0; i < at; i++) a[i] *= i / at;
    for (let i = 0; i < tail; i++) a[n - 1 - i] *= i / tail;
    return a; };
  const X = 0.75;   // (the seconds faded over the start of a loop)
  if (kind === "brown") return norm(seamless(brown(secs(12 + X)), secs(12)), 0.5);
  if (kind === "pink") return norm(seamless(highpass(pink(secs(12 + X)), 60), secs(12)), 0.5);
  // RAIN (Dec 2, Laynie: "the rain one doesnt really sound like rain that much": it was a hiss with a few ticks in it,
  // static more than rain; then, of the next try, "both rains have some odd metallic sounds in them": each drop rang a
  // little tone, and a pure tone rings like metal). Rain is thousands of little drops a second, each a short soft tick of
  // noise where it lands, nothin' that rings: far ones faint, short and bright, near ones fuller and duller; over the wash
  // of all of them together and a low rumble. "roof": the same rain on the barn roof, a duller patter, and drips off the
  // eaves (a soft thud, not a plink).
  // one drop, added into a at sample `at`: a burst of noise coloured round fc (a broad, gentle filter, so it never rings),
  // dyin' away over tau seconds
  const drop = (a, at, fc, amp, tau) => {
    const len = Math.min(a.length - at, Math.round(tau * 5 * sr)), k = Math.exp(-1 / (tau * sr)), F = 2 * Math.sin(Math.PI * Math.min(fc, sr / 6) / sr), q = 1.4;
    let low = 0, band = 0, e = amp;
    for (let i = 0; i < len; i++) { const x = white() * e; low += F * band; const high = x - low - q * band; band += F * high; a[at + i] += band + high * 0.25; e *= k; }
  };
  if (kind === "rain" || kind === "roof") {
    const L = 14, n = secs(L + X), roof = kind === "roof", a = new Float32Array(n);
    const wash = highpass(lowpass(pink(n), roof ? 4500 : 8000), roof ? 250 : 500), rumble = lowpass(brown(n), roof ? 300 : 200);
    for (let i = 0; i < n; i++) { const t = i / sr; a[i] = wash[i] * (0.32 + 0.06 * Math.sin(TAU * t / 7)) + rumble[i] * (roof ? 0.9 : 0.55); }
    // the drops: far ones faint, short and bright; near ones fuller and duller (on the roof: duller all round)
    const count = Math.round(L * (roof ? 1400 : 1100));
    for (let d = 0; d < count; d++) {
      const at = Math.floor(rnd() * (n - 2)), near = rnd() < (roof ? 0.1 : 0.06);
      const fc = roof ? (near ? 700 + rnd() * 900 : 1400 + rnd() * 2200) : (near ? 1500 + rnd() * 1800 : 3500 + rnd() * 5000);
      const amp = near ? 0.25 + rnd() * 0.35 : 0.03 + Math.pow(rnd(), 3) * 0.15;
      drop(a, at, fc, amp * (roof ? 0.7 : 1), near ? 0.003 + rnd() * 0.005 : 0.0008 + rnd() * 0.0018);
    }
    // off the eaves: a fat drip now and then, a soft thud into a puddle
    if (roof) for (let s = rnd() * 0.6; s < L; s += 0.45 + rnd() * 0.9) drop(a, secs(s), 350 + rnd() * 250, 0.5 + rnd() * 0.3, 0.012 + rnd() * 0.012);
    return norm(seamless(highpass(a, 80), secs(L)), 0.5);
  }
  if (kind === "ocean") {
    // a wave every 10 seconds: the roar swells and breaks, a hiss at the top of it
    const n = secs(20 + X), deep = lowpass(brown(n), 700), hiss = highpass(pink(n), 900), a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr, s = 0.5 - 0.5 * Math.cos(TAU * t / 10), env = 0.2 + 0.8 * Math.pow(s, 1.6), crest = Math.pow(Math.max(0, s - 0.6) / 0.4, 2);
      a[i] = deep[i] * env + hiss[i] * 0.5 * crest;
    }
    return norm(seamless(a, secs(20)), 0.55);
  }
  if (kind === "drone") {
    // A and E, slow breathin' swells; every rate a whole number of times in the 12 seconds, so it loops on its own
    const L = 12, n = secs(L), a = new Float32Array(n), P = [[110, 1, 1], [165, 0.55, 2], [220, 0.45, 3], [330, 0.18, 1], [440, 0.08, 2]];
    for (let i = 0; i < n; i++) { const t = i / sr; let v = 0; for (const [f, amp, m] of P) v += amp * (0.75 + 0.25 * Math.sin(TAU * m * t / L)) * Math.sin(TAU * f * t); a[i] = v; }
    return norm(a, 0.45);
  }
  if (kind === "bowls") {
    // a bowl struck every 8 seconds, each ringin' long; the tails carry round into the start, so the loop's exact
    const L = 24, n = secs(L), a = new Float32Array(n);
    const bowl = (f) => [[f, 1, 9], [f + 0.6, 0.5, 9], [f * 2.71, 0.45, 5], [f * 2.71 + 0.9, 0.2, 5], [f * 5.12, 0.18, 2.5], [f * 8.2, 0.07, 1.4]];
    for (const [s, f] of [[0, 196], [8, 147], [16, 220]]) strikeInto(a, secs(s), bowl(f), true);
    return norm(a, 0.5);
  }
  if (kind === "pasture") {
    // a summer night: a little wind in the grass, and two crickets that don't keep time with each other
    const n = secs(16 + X), wind = lowpass(brown(n), 400), a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / sr; a[i] = wind[i] * (0.5 + 0.5 * Math.sin(TAU * t / 8 + 1)) * 0.6; }
    for (const [hz, every, lvl] of [[4400, 0.62, 0.05], [4900, 0.83, 0.035]]) {
      for (let s = rnd() * every; s < 16; s += every * (0.85 + rnd() * 0.3)) {
        if (rnd() < 0.15) continue;   // (a missed chirp now and then)
        for (let p = 0; p < 3; p++) { const at = secs(s + p * 0.03), len = secs(0.018); for (let i = 0; i < len && at + i < n; i++) a[at + i] += lvl * Math.sin(TAU * hz * i / sr) * Math.sin(Math.PI * i / len); }
      }
    }
    return norm(seamless(a, secs(16)), 0.45);
  }
  // bells: one strike each
  if (kind === "bell:cow") {
    const P = [];
    for (const f of [562, 845]) for (const [h, lv] of [[1, 1], [3, 0.33], [5, 0.18]]) P.push([f * h, lv * (f === 562 ? 1 : 0.8), 0.16 / Math.sqrt(h)]);
    P.push([280, 0.5, 0.07]);   // (the clonk of it)
    return norm(lowpass(bell(1.6, P, 0.002), 6000), 0.8);
  }
  if (kind === "bell:small") { const f = 2093; return norm(bell(2.5, [[f, 1, 0.9], [f * 2.76, 0.45, 0.5], [f * 5.4, 0.2, 0.3], [f + 3, 0.5, 0.9]], 0.001), 0.6); }
  if (kind === "bell:deep") { const f = 130.8; return norm(bell(8, [[f, 1, 4], [f * 2, 0.6, 3], [f * 2.76, 0.4, 2], [f * 4.07, 0.25, 1.5], [f * 5.4, 0.15, 1], [f + 0.7, 0.5, 4]], 0.004), 0.75); }
  return new Float32Array(1);
}

// ── playin' them ──
let host = null;   // { prefs(), setPref(k, v), toChat(text, colour) }
const S = { ac: null, master: null, cache: new Map(), worker: undefined, waiting: new Map(), seq: 0, bed: null, want: "", beat: 0, asked: false };
export function initSound(h) { host = h; }
export const soundOn = () => !!(host && host.prefs().tranceSound);
function level() {
  const p = Number(host && host.prefs().tranceSoundVol), pct = p > 0 ? Math.min(100, p) : 25;
  const a = W.Player && W.Player.AudioSettings, bc = a && Number.isFinite(Number(a.Volume)) ? Math.max(0, Math.min(1, Number(a.Volume))) : 1;
  return 0.6 * (pct / 100) * bc;
}
function audio() {
  if (S.ac) return S.ac;
  const AC = W.AudioContext || W.webkitAudioContext; if (!AC) return null;
  try { S.ac = new AC(); S.master = S.ac.createGain(); S.master.gain.value = level(); S.master.connect(S.ac.destination); } catch (e) { S.ac = null; return null; }
  return S.ac;
}
const WORKER_SRC = () => "const makeSound = " + makeSound.toString() + ";\nonmessage = (e) => { const d = e.data, a = makeSound(d.kind, d.sr); postMessage({ id: d.id, sr: d.sr, a }, [a.buffer]); };";
function worker() {
  if (S.worker !== undefined) return S.worker;
  try {
    const url = W.URL.createObjectURL(new W.Blob([WORKER_SRC()], { type: "text/javascript" }));
    S.worker = new W.Worker(url);
    S.worker.onmessage = (e) => { const f = S.waiting.get(e.data.id); if (f) { S.waiting.delete(e.data.id); f(e.data.a, e.data.sr); } };
    S.worker.onerror = () => { S.worker = null; for (const [, f] of S.waiting) f(null); S.waiting.clear(); };
  } catch (e) { S.worker = null; }
  return S.worker;
}
// the sound as the browser plays it, made once (a promise)
function sound(kind) {
  if (S.cache.has(kind)) return S.cache.get(kind);
  const ac = audio(); if (!ac) return Promise.resolve(null);
  const p = new Promise((res) => {
    const done = (a, sr) => { if (!a) { S.cache.delete(kind); res(null); return; } try { const b = ac.createBuffer(1, a.length, sr || ac.sampleRate); b.copyToChannel(a, 0); res(b); } catch (e) { res(null); } };
    const w = worker();
    if (w) { const id = ++S.seq; S.waiting.set(id, done); try { w.postMessage({ id, kind, sr: ac.sampleRate }); return; } catch (e) { S.waiting.delete(id); } }
    setTimeout(() => { try { done(makeSound(kind, ac.sampleRate), ac.sampleRate); } catch (e) { done(null); } }, 50);   // (no Worker: made here, once)
  });
  S.cache.set(kind, p); return p;
}
const wake = () => { try { if (S.ac && S.ac.state === "suspended") S.ac.resume().catch(() => {}); } catch (e) { /* fine */ } };
function fadeOut(b, secs) {
  if (!b || !S.ac) return;
  const t = S.ac.currentTime;
  try { b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(b.g.gain.value, t); b.g.gain.linearRampToValueAtTime(0, t + secs); } catch (e) { /* gone */ }
  setTimeout(() => { try { b.L.stop(); b.R.stop(); b.g.disconnect(); } catch (e) { /* gone */ } }, (secs + 0.3) * 1000);
}
// a bed under the trance ("" for none); the one before fades out under it
export function bedOn(kind) {
  kind = BEDS.includes(kind) ? kind : "";
  S.want = kind;
  if (!kind) { bedOff(3); return; }
  if (S.bed && S.bed.kind === kind) return;
  if (!soundOn()) { askOnce(BED_NAMES[kind]); return; }
  sound(kind).then((buf) => {
    if (!buf || S.want !== kind || !soundOn() || (S.bed && S.bed.kind === kind)) return;
    const ac = S.ac; wake();
    const g = ac.createGain(), m = ac.createChannelMerger(2), L = ac.createBufferSource(), R = ac.createBufferSource();
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(BED_LVL[kind] || 0.5, ac.currentTime + 4);
    m.connect(g); g.connect(S.master);
    L.buffer = buf; R.buffer = buf; L.loop = true; R.loop = true;
    L.connect(m, 0, 0); R.connect(m, 0, 1);
    const tonal = TONAL[kind] || 0;
    L.start(0); R.start(0, tonal ? 0 : buf.duration / 2);   // (noise: each ear from a different place in it, so it's wide)
    const old = S.bed; S.bed = { kind, g, L, R, tonal };
    if (old) fadeOut(old, 3);
    beatTo(S.beat);
  });
}
export function bedOff(secs) { S.want = ""; const b = S.bed; S.bed = null; if (b) fadeOut(b, secs == null ? 3 : secs); }
export const bedNow = () => (S.bed ? S.bed.kind : "");
// does the bed carry the beat itself (a drone or bowls): then the farm's own beat tones stay quiet (trance.js)
export const bedCarries = () => !!(S.bed && S.bed.tonal);
export function beatTo(hz) {
  S.beat = Number(hz) > 0 ? Math.max(1, Math.min(30, Number(hz))) : 0;
  const b = S.bed; if (!b || !b.tonal || !S.ac) return;
  try { b.R.playbackRate.setTargetAtTime(S.beat ? (b.tonal + S.beat) / b.tonal : 1, S.ac.currentTime, 0.8); } catch (e) { /* fine */ }
}
// a bell: one strike
export function ring(kind) {
  kind = BELLS.includes(kind) ? kind : "cow";
  if (!soundOn()) return false;
  sound("bell:" + kind).then((buf) => {
    if (!buf || !S.ac) return; wake();
    const s = S.ac.createBufferSource(), g = S.ac.createGain();
    s.buffer = buf; g.gain.value = BELL_LVL[kind] || 0.5; s.connect(g); g.connect(S.master); s.start();
    s.onended = () => { try { g.disconnect(); } catch (e) { /* fine */ } };
  });
  return true;
}
export function soundLevel() { if (S.ac && S.master) try { S.master.gain.setTargetAtTime(level(), S.ac.currentTime, 0.5); } catch (e) { /* fine */ } }
export function soundStop() { bedOff(1); }
// get the next one ready ahead of time (so it's made before it's needed: a visor's own bed when it goes on)
export function soundReady(kind) { if (soundOn() && (BEDS.includes(kind) || /^bell:/.test(kind))) sound(kind); }

// the first time a trance has a sound and they haven't said: asked, once a page load, in a little box (the click is also
// what lets the browser play it)
function askOnce(what) {
  if (S.asked || !host || host.prefs().tranceSoundAsked) return;
  S.asked = true;
  const d = W.document; if (!d || !d.body) return;
  const box = d.createElement("div"); box.id = "fhc-sound-ask";
  box.style.cssText = "position:fixed;left:50%;bottom:14%;transform:translateX(-50%);z-index:10001;max-width:min(380px,calc(100vw - 32px));background:#140c1c;border:1px solid rgba(198,139,230,.6);border-radius:10px;padding:12px 14px;color:#eedcf8;font:14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6)";
  const p = d.createElement("div"); p.textContent = "🔊 This trance comes with sound (" + what + "). Let trance sounds play? Headphones are best. Settings → The farm's trance changes it any time.";
  const row = d.createElement("div"); row.style.cssText = "display:flex;gap:8px;justify-content:flex-end;margin-top:10px";
  const mk = (label, yes) => { const b = d.createElement("button"); b.type = "button"; b.textContent = label;
    b.style.cssText = "background:" + (yes ? "#7b3fa8" : "#2a1d33") + ";color:#fff;border:1px solid #6b4b80;border-radius:6px;padding:5px 12px;cursor:pointer";
    b.onclick = () => { box.remove(); host.setPref("tranceSoundAsked", true); if (yes) { host.setPref("tranceSound", true); audio(); wake(); const k = S.want; S.want = ""; if (k) bedOn(k); } };
    return b; };
  row.append(mk("Not now", false), mk("Yes, let it play", true)); box.append(p, row); d.body.appendChild(box);
  setTimeout(() => { try { box.remove(); } catch (e) { /* gone */ } }, 60000);
}
if (W.__FARMHAND_TEST__) W.__hypSound = { S, makeSound, askOnce };
