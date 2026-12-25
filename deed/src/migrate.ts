/* WHAT'S IN THIS FILE (migrate.ts)
   TAKIN' OVER FROM THE DISPENSARY. The first time the Deed starts on an account, it reads the Dispensary's save on
   that account (whether the Dispensary's loaded or not) and brings over your keyholders, the keys you hold for
   others, whether you're farm stock, and your hardcore if it's on, with its dates and its log. After that, on every
   start: hardcore switched on in the Dispensary somewhere the Deed wasn't (another browser) is taken over too, as long
   as it was switched on after the Deed's own last ended.
   The Dispensary keeps its copy, and while the Deed's here it leaves the keys to the Deed.
*/
import { W, me, isMember } from "./game";
import { MAX_KEYS, DAY, CHECK_DAYS } from "./config";
import { st, save } from "./store";
import { now } from "./clock";
import { add } from "./ledger";
import { clip, oneLine } from "./text";

const T = 4e12;
const num = (v: unknown, lo: number, hi: number): number => (typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
interface DispSave {
  keys: number[]; stock: boolean;
  hard: { on: boolean; since: number; until: number; checkAt: number; log: { t: number; by: number; what: string }[] };
  wards: Record<string, { name: string; until: number; due: number; seen: number; checked: number; asked: number }>;
}
export function readDispensary(): DispSave | null {
  try {
    const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings.FarmhandDispensary;
    if (typeof raw !== "string" || !raw || !W.LZString) return null;
    const txt = W.LZString.decompressFromBase64(raw), d = txt ? JSON.parse(txt) : null;
    if (!d || typeof d !== "object") return null;
    const H = d.hard && typeof d.hard === "object" ? d.hard : {};
    const out: DispSave = {
      keys: Array.isArray(d.keys) ? [...new Set((d.keys as unknown[]).filter(isMember))].slice(0, MAX_KEYS) : [],
      stock: d.stock === true,
      hard: { on: H.on === true, since: num(H.since, 0, T), until: num(H.until, 0, T), checkAt: num(H.checkAt, 0, T),
        log: Array.isArray(H.log) ? (H.log as unknown[]).filter((l): l is Record<string, unknown> => !!l && typeof l === "object").slice(-50)
          .map((l) => ({ t: num(l.t, 0, T), by: Math.round(num(l.by, 0, 1e9)), what: clip(l.what, 200) })) : [] },
      wards: {},
    };
    if (d.wards && typeof d.wards === "object") {
      for (const [k, x] of Object.entries(d.wards as Record<string, unknown>).slice(0, 50)) {
        if (!/^\d{1,9}$/.test(k) || !x || typeof x !== "object") continue;
        const o = x as Record<string, unknown>;
        out.wards[k] = { name: oneLine(o.name, 40), until: num(o.until, 0, T), due: num(o.due, 0, T), seen: num(o.seen, 0, T), checked: num(o.checked, 0, T), asked: num(o.asked, 0, T) };
      }
    }
    return out;
  } catch (e) { return null; }
}

// what came over, in words (empty: nothin' to bring)
export function takeOver(): string[] {
  const S = st(), D = readDispensary(), said: string[] = [];
  const first = !S.moved;
  if (D && first) {
    let n = 0;
    for (const k of D.keys) if (k !== me() && !S.keys.includes(k) && S.keys.length < MAX_KEYS) { S.keys.push(k); n++; }
    if (n) said.push(n + " keyholder" + (n === 1 ? "" : "s"));
    let w = 0;
    for (const [k, x] of Object.entries(D.wards)) if (!S.wards[k]) { S.wards[k] = Object.assign({}, x, { deed: false }); w++; }
    if (w) said.push(w + " key" + (w === 1 ? "" : "s") + " you hold");
    if (D.stock && !S.stock) { S.stock = true; said.push("your place on the farm's books"); }
  }
  // hardcore: on in the Dispensary, off here, and switched on after the Deed's own last one ended
  if (D && D.hard.on && !S.hard.on && D.hard.since > S.hard.ended && D.hard.since > S.hard.since) {
    const H = D.hard, t = now();
    // an end date can't be further off than the longest there is
    const until = H.until ? Math.min(H.until, Math.max(H.since, H.checkAt) + CHECK_DAYS * DAY) : 0;
    if (!(until && until <= t)) {
      S.hard = { on: true, since: H.since, until, checkAt: H.checkAt || H.since, ended: S.hard.ended };
      for (const l of H.log) S.ledger.push({ t: l.t, by: l.by, k: "move", what: "(Dispensary) " + l.what });
      S.ledger.sort((a, b) => a.t - b.t);
      said.push("your hardcore" + (until ? ", endin' on the same date" : ", with no end date"));
    }
  }
  if (first) S.moved = now();
  if (said.length) add(me(), "move", "brought over from the Dispensary: " + said.join(", "), true);
  else if (first) save(true);
  return said;
}
