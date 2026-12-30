/* THE FITS, SAVED (studio/web/fit-store.js, Nov 23; the suggestion box's #44, Laynie: "fitting in background, and keeping
   saved might help alot"). The drawn body fits every worn piece to her breasts and belly once and keeps it, but only for
   as long as the page is open: every reload, every relog, it all had to be fitted again, and that's the freeze. This
   keeps the fitted drawings in the browser's own saved space (IndexedDB, on this computer only, nothin' sent anywhere),
   so the next time the page opens they're ready.

   window.FarmFitStore({ stamp, maxMB, preloadMB, days }) makes one. The body engine (body-engine.js) is handed it as
   host.store and asks it two things: take(name) (a fitted drawing saved under that name, or undefined) and keep(name,
   drawing, where) (save this one). The names are the engine's own, what a drawing is made from.
     stamp      the drawing code's version and the game's (the Companion's: a fingerprint of the drawing files, built in,
                and GameVersion). Anything saved under another stamp is thrown away unread: a change to how pieces are
                fitted, or a game update, starts fresh, so nothing is ever drawn from an old fit.
     maxMB      how much it may keep on disk, all told (the oldest-used go first past it)
     preloadMB  how much of it is opened up when the page starts, most recently used first (the rest waits on disk)
     days       a fit not used in this long is thrown away
   Plus what the engine has learned about the pieces somebody wears, by whose body it is: learnedFor(id), saveLearned(id, o).
   Nothin' here ever stops the drawing: a browser without the space, a full disk, a private window, it just doesn't save.
   IN THE BC CLIENT (Dec 20, Laynie: "drawing out of the game page"): the client keeps the fits instead, once for every
   account on the computer (its fitstore.js, through window.__bccAgent.fits). Three accounts in one room used to fit the
   very same characters three times; now what one fits, the others find, even while they're all open (the client says
   when another account kept some, and they're brought in). A fit's name never holds who wears it. What's learned about
   somebody's pieces stays in each account's own space, as before. Anywhere else, nothin' changes.
*/
(() => {
"use strict";
const DB_NAME = "farmhand-fits", DB_VER = 1;
// the same short name the engine makes (hashKey in body-engine.js): the full name is kept with each and checked too
const hashKey = (s) => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
const idle = (f) => { try { if (typeof window.requestIdleCallback === "function") { window.requestIdleCallback(f, { timeout: 3000 }); return; } } catch (e) { /* not this browser */ } setTimeout(f, 200); };
const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const done = (tx) => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); });

window.FarmFitStore = function (opts) {
  const o = Object.assign({ stamp: "", maxMB: 160, preloadMB: 48, pullMB: 16, days: 21 }, opts || {});
  const S = { db: null, ready: false, off: false, mem: new Map(), learned: new Map(), queue: [], busy: false, bytes: 0, count: 0,
    taken: 0, kept: 0, waiting: [], touched: new Set(), why: "", seen: 0, pulled: 0 };
  // the client's shared store, when it's there (BC Client)
  const C = (() => { try { const f = window.__bccAgent && window.__bccAgent.fits; return f && f.version === 1 && typeof f.list === "function" ? f : null; } catch (e) { return null; } })();
  const offWith = (why) => { S.off = true; S.why = String(why && (why.name && why.name !== "Error" ? why.name : why.message) || why || "off").slice(0, 80); S.queue.length = 0; };
  const whenReady = (f) => { if (S.ready) { try { f(); } catch (e) { /* theirs */ } } else S.waiting.push(f); };
  const nowReady = () => { S.ready = true; for (const f of S.waiting.splice(0)) { try { f(); } catch (e) { /* theirs */ } } };

  // ── opening it, and bringing the most recent fits in ──
  // (newest first, up to a budget of memory; a fit that won't open is handed back to be thrown away)
  async function bring(recs, budgetMB, blobOf, bad) {
    let open2 = 0;
    for (const r of recs) {
      if (S.mem.has(r.h)) continue;
      if (r.f) { S.mem.set(r.h, { k: r.k, f: true, born: Date.now() }); continue; }
      if (open2 + ((r.w || 0) * (r.ht || 0) * 4) > budgetMB * 1e6) continue;
      try {
        const blob = await blobOf(r); if (!blob) continue;
        const bmp = await createImageBitmap(blob); open2 += bmp.width * bmp.height * 4;
        S.mem.set(r.h, { k: r.k, bmp, tx: r.tx, ty: r.ty, mx: r.mx, my: r.my, ww: r.ww, wh: r.wh, born: Date.now() });
      } catch (e) { if (bad) bad(r); }
    }
  }
  // (Dec 23, Laynie: "The clothing is off to the left a bit it looks like, on the launcher") the client's list is names
  // and sizes only; where each fitted piece goes (tx, ty, mx, my, ww, wh) comes with the piece itself. Read off the list,
  // every fit brought back after a reload was drawn with no placing at all: up and to the left of the body.
  const PLACE = ["tx", "ty", "mx", "my", "ww", "wh"];
  const fromClient = (r) => C.get(o.stamp, r.h).then((g) => {
    if (!g || !g.png) return null;
    for (const k of PLACE) if (g[k] !== undefined) r[k] = g[k];
    return new Blob([g.png], { type: "image/png" });
  });
  (async () => {
    try {
      const idb = window.indexedDB; if (!idb && !C) throw new Error("no saved space in this browser");
      let all = [], lr = [];
      if (idb) {
        try {
          const open = idb.open(DB_NAME, DB_VER);
          open.onupgradeneeded = () => { const db = open.result;
            if (!db.objectStoreNames.contains("fits")) db.createObjectStore("fits", { keyPath: "h" }).createIndex("at", "at");
            if (!db.objectStoreNames.contains("learned")) db.createObjectStore("learned", { keyPath: "id" }); };
          S.db = await req(open);
          S.db.onversionchange = () => { try { S.db.close(); } catch (e) { /* fine */ } offWith("closed"); };
          const tx = S.db.transaction(["fits", "learned"], "readonly");
          if (!C) all = await req(tx.objectStore("fits").getAll());
          lr = await req(tx.objectStore("learned").getAll());
        } catch (e) { if (!C) throw e; S.db = null; }   // (in the client, the fits don't need it)
      }
      for (const r of lr) if (r && r.stamp === o.stamp && r.o) S.learned.set(r.id, r.o);
      if (C) {
        const list = await C.list(o.stamp, 0);
        for (const r of list) { S.count++; S.bytes += r.bytes || 0; S.seen = Math.max(S.seen, r.put || 0); }
        await bring(list, o.preloadMB, fromClient);
        C.onNew((stamp) => { if (stamp === o.stamp) pullSoon(); });
        // (an account's own old copies, from before the client kept them: no longer needed)
        if (S.db) { try { const wt = S.db.transaction("fits", "readwrite"); wt.objectStore("fits").clear(); await done(wt); } catch (e) { /* fine */ } }
      } else {
        const cut = Date.now() - o.days * 86400000, stale = [], fresh = [];
        for (const r of all) (r && r.stamp === o.stamp && r.at > cut ? fresh : stale).push(r);
        fresh.sort((a, b) => b.at - a.at);
        for (const r of fresh) { S.count++; S.bytes += r.bytes || 0; }
        await bring(fresh, o.preloadMB, (r) => r.blob || null, (r) => stale.push(r));   // (one that won't open: gone)
        if (stale.length) { const wt = S.db.transaction("fits", "readwrite"), st = wt.objectStore("fits"); for (const r of stale) st.delete(r.h); await done(wt).catch(() => {}); }
      }
      // what wasn't asked for within ten minutes of coming in goes back to disk only (it's memory)
      setInterval(() => { const cut = Date.now() - 600000; for (const [h, e] of S.mem) if (e.bmp && e.born < cut) { try { e.bmp.close(); } catch (er) { /* fine */ } S.mem.delete(h); } }, 120000);
      nowReady();
    } catch (e) { offWith(e); nowReady(); }
  })();
  // another account kept some fits (the client said so): bring the new ones in, a little at a time
  let pullT = null;
  function pullSoon() {
    if (pullT || S.off || !C) return;
    pullT = setTimeout(async () => {
      pullT = null;
      try {
        const list = await C.list(o.stamp, S.seen);
        for (const r of list) { S.seen = Math.max(S.seen, r.put || 0); if (!S.mem.has(r.h)) { S.count++; S.bytes += r.bytes || 0; } }
        const before = S.mem.size;
        await bring(list, o.pullMB, fromClient);
        S.pulled += S.mem.size - before;
      } catch (e) { /* next time */ }
    }, 1500);
  }

  // ── a fit, if it's saved ──
  function take(k) {
    if (!S.ready || typeof k !== "string") return undefined;
    const h = hashKey(k), e = S.mem.get(h); if (!e || e.k !== k) return undefined;
    S.mem.delete(h); S.touched.add(h); S.taken++; touchSoon();
    if (e.f) return false;
    const c = document.createElement("canvas"); c.width = e.bmp.width; c.height = e.bmp.height;
    try { c.getContext("2d").drawImage(e.bmp, 0, 0); } catch (er) { return undefined; } finally { try { e.bmp.close(); } catch (er) { /* fine */ } }
    return { cv: c, tx: e.tx, ty: e.ty, mx: e.mx, my: e.my, ww: e.ww, wh: e.wh };
  }
  // ── a fit, saved (in the page's quiet moments, one at a time) ──
  function keep(k, cv, where) {
    if (S.off || typeof k !== "string") return;
    if (S.queue.length >= 400) return;   // (a flood: the rest are fitted again next time, that's all)
    S.queue.push([k, cv, where || {}]); if (!S.busy) { S.busy = true; idle(next); }
  }
  async function next() {
    try {
      while (S.queue.length && !S.off) {
        if (!S.db && !C) { if (!S.ready) { await new Promise((r) => whenReady(r)); continue; } break; }
        if (C && !S.ready) { await new Promise((r) => whenReady(r)); continue; }
        const [k, cv, w] = S.queue.shift(), h = hashKey(k), at = Date.now();
        let rec;
        if (cv === false) rec = { h, k, stamp: o.stamp, at, f: true, bytes: 0 };
        else {
          const blob = await new Promise((ok) => { try { cv.toBlob((b) => ok(b), "image/png"); } catch (e) { ok(null); } });   // (a picture from a site that didn't give leave to read it can't be saved: fine)
          if (!blob) continue;
          rec = { h, k, stamp: o.stamp, at, f: false, tx: w.tx || 0, ty: w.ty || 0, mx: w.mx, my: w.my, ww: w.ww || cv.width, wh: w.wh || cv.height, w: cv.width, ht: cv.height, bytes: blob.size, blob };
        }
        if (C) {
          const png = rec.blob ? new Uint8Array(await rec.blob.arrayBuffer()) : null;
          delete rec.blob; delete rec.stamp;
          if (!(await C.put(o.stamp, rec, png))) continue;
          S.seen = Math.max(S.seen, at);
          S.kept++; S.count++; S.bytes += rec.bytes;
          await new Promise((r) => idle(r));
          continue;
        }
        const tx = S.db.transaction("fits", "readwrite"); tx.objectStore("fits").put(rec); await done(tx);
        S.kept++; S.count++; S.bytes += rec.bytes;
        if (S.bytes > o.maxMB * 1e6) await prune();
        await new Promise((r) => idle(r));   // (one a quiet moment)
      }
    } catch (e) { if (e && e.name === "QuotaExceededError") offWith(e); }
    finally { S.busy = false; if (S.queue.length && !S.off) { S.busy = true; idle(next); } }
  }
  // past the room it's allowed: the ones used longest ago go, down to three quarters
  async function prune() {
    const tx = S.db.transaction("fits", "readwrite"), st = tx.objectStore("fits"), cur = st.index("at").openCursor();
    const goal = o.maxMB * 1e6 * 0.75;
    await new Promise((ok) => { cur.onsuccess = () => { const c = cur.result; if (!c || S.bytes <= goal) return ok(); S.bytes -= c.value.bytes || 0; S.count--; c.delete(); c.continue(); }; cur.onerror = () => ok(); });
    await done(tx).catch(() => {});
  }
  // the ones used again: marked used now, so they're the last to go
  let touchT = null;
  function touchSoon() { if (touchT || S.off) return; touchT = setTimeout(async () => { touchT = null; const hs = [...S.touched]; S.touched.clear(); if (C && hs.length) { try { await C.touch(o.stamp, hs); } catch (e) { /* fine */ } return; } if (!S.db || !hs.length) return;
    try { const tx = S.db.transaction("fits", "readwrite"), st = tx.objectStore("fits"); for (const h of hs) { const g = st.get(h); g.onsuccess = () => { const r = g.result; if (r) { r.at = Date.now(); st.put(r); } }; } await done(tx); } catch (e) { /* fine */ } }, 30000); }

  // ── what's been learned about somebody's pieces ──
  const learnedFor = (id) => S.learned.get(String(id)) || null;
  async function saveLearned(id, obj) {
    if (S.off || !S.db || !obj) return;
    S.learned.set(String(id), obj);
    try { const tx = S.db.transaction("learned", "readwrite"); tx.objectStore("learned").put({ id: String(id), stamp: o.stamp, at: Date.now(), o: obj }); await done(tx); } catch (e) { if (e && e.name === "QuotaExceededError") offWith(e); }
  }
  // ── for /farmmem, and for startin' over ──
  const stats = () => ({ on: !S.off && (!!S.db || !!C), ready: S.ready, why: S.why, count: S.count, mb: Math.round(S.bytes / 1e5) / 10, open: S.mem.size, taken: S.taken, kept: S.kept, waiting: S.queue.length,
    shared: !!C, pulled: S.pulled });
  async function clear() {
    for (const e of S.mem.values()) if (e.bmp) { try { e.bmp.close(); } catch (er) { /* fine */ } }
    S.mem.clear(); S.learned.clear(); S.queue.length = 0; S.bytes = 0; S.count = 0;
    if (C) { try { await C.clear(o.stamp); } catch (e) { /* fine */ } }
    if (!S.db) return;
    try { const tx = S.db.transaction(["fits", "learned"], "readwrite"); tx.objectStore("fits").clear(); tx.objectStore("learned").clear(); await done(tx); } catch (e) { /* fine */ }
  }
  return { take, keep, learnedFor, saveLearned, whenReady, ready: () => S.ready, stats, clear, hashKey };
};
})();
