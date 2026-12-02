  /* WHAT'S IN THIS FILE (10q2-submissions.js)
     SUBMISSIONS (Dec 1, Laynie: "I would love to have a way for my users to submit outfit designs, crafts and the like to
     the bot for review, or to improve the traps and wild traps", then "should go by me first", and "yes please" to all
     four kinds at once). Anybody on the farm sends, from their Companion (Settings → 📬 Feedback and submissions):
       • an outfit: what they're wearin' (clothes and restraints; never their body, never a picture), and the restraints
         in it made into a wild trap kit by their Companion (each piece in its gear slot, under its craft name)
       • a craft: one of their crafted items
       • a trap idea: its name, where, how it catches, what it puts on them, how they get out, a few of its lines
       • lines: for a trap, the wild traps, the milkin' stalls, the pens, the bench, or feedin' time
     Nothin' is used till a proprietor says yes (the Dashboard's 📬 Submissions, or ?submit). Then:
       • an outfit: a wild trap kit (barn, pasture or receiving: SUB_AREAS), or a farm outfit (a special, by name)
       • a craft: farm gear a wild trap puts on now and then in its slot (SUB_GEAR_CHANCE), under its own name
       • a trap idea: on the list to be built (?submit export, for Claude)
       • lines: said at their moment now and then (subSay, SUB_LINE_CHANCE), alongside the farm's own
     Credit only if they ticked it ("made by", "a design by"). CFG.SUBMIT_PER_DAY each a day. Kept in the ledger
     (L.subs, L.subKits, L.subGear, L.subLines), never on GitHub. ?submit no / back tells them, with a note if there is one.
  */
  const SUB_KINDS = { outfit: "👗", craft: "🧵", trap: "🪤", lines: "📝" };
  const SUB_STATUS = { open: "waitin'", yes: "accepted ✅", back: "sent back for changes", no: "not this time", off: "taken out of use" };
  const SUB_AREAS = ["barn", "pasture", "receiving"];
  const SUB_SLOTS = ["plug","dildo","belt","cups","leash","gag","gag2","funnel","lips","arms","ropeArms","legs","feet","ropeFeet","torso","tag","gloves","socks","suit","suitLower","bra","hat","boots","device","hood","mitts","hands","chestbra","ears","horns","tail","cloak","collar","blind","earplugs","nose","addon"];
  const SUB_POOLS = { "trap:any": "any trap, as it lets go", wild: "the wild traps", milking: "the milkin' stalls", pen: "the pens", bench: "the breedin' bench", feeding: "feedin' time" };
  const SUB_GEAR_CHANCE = 0.25, SUB_LINE_CHANCE = { trap: 0.5, wild: 0.4, milking: 0.3, pen: 0.4, bench: 0.4, feeding: 0.5 };
  const subStr = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  function subsLedger(){ L.subs = L.subs || []; L.subSeq = L.subSeq || 0; L.subKits = L.subKits || {}; L.subGear = L.subGear || []; L.subLines = L.subLines || {}; return L.subs; }
  // every trap kind there is, for a line meant for one trap
  function subTrapKinds(){ const out = new Set(); try { for (const k of Object.keys(TRAP_KINDS)) out.add(k); } catch(e){} try { for (const k of Object.keys(MORE_TRAPS)) out.add(k); } catch(e){} return Array.from(out).sort(); }
  const subPoolOk = (p) => !!SUB_POOLS[p] || (/^trap:[a-z0-9_-]{2,30}$/.test(p) && subTrapKinds().includes(p.slice(5)));
  function subPoolName(p){ return SUB_POOLS[p] || (p.startsWith("trap:") ? "the " + p.slice(5) + " trap" : p); }
  // one gear piece, the way the wild traps put them on (10y-farm-gear.js gearOn), checked
  function subPiece(x){
    if (!x || typeof x !== "object" || !SUB_SLOTS.includes(x.slot)) return null;
    const items = (Array.isArray(x.items) ? x.items : []).map(String).filter(n => /^[A-Za-z0-9_]{2,40}$/.test(n)).slice(0, 3);
    if (!items.length) return null;
    const p = { slot: x.slot, label: subStr(x.label, 28) || items[0], items, desc: subStr(x.desc, 160) };
    if (typeof x.color === "string" && /^#[0-9a-fA-F]{6}$/.test(x.color)) p.color = x.color;
    if (typeof x.opt === "string" && /^[A-Za-z0-9_]{1,30}$/.test(x.opt)) p.opt = x.opt;
    if (x.rec && typeof x.rec === "object") { const rr = {}; for (const [k, v] of Object.entries(x.rec)) if (/^[a-z]{1,3}$/.test(k) && Number.isInteger(v) && v >= 0 && v < 40) rr[k] = v; if (Object.keys(rr).length) p.rec = rr; }
    return p;
  }
  // what their Companion sent, checked and kept
  function subFrom(mn, m){
    const r = rec(mn), list = subsLedger(), kind = String(m.kind || "");
    const no = (t) => toCompanion(mn, "📬 " + t, "reply");
    if (!SUB_KINDS[kind]) return no("That's not somethin' I know how to take, sugar.");
    if (!r && !charFor(mn)) return no("You'll need to be on the farm to send that, sugar.");
    const today = list.filter(s => s.mn === mn && Date.now() - s.t < 86400000).length;
    if (today >= (CFG.SUBMIT_PER_DAY || 5) && !isStaff(mn)) return no("You've sent " + today + " today already, sugar. Thank you! Try again tomorrow.");
    const title = subStr(m.title, 60), x = m.x && typeof m.x === "object" ? m.x : {}, s = { id: 0, t: Date.now(), mn, name: plainName(mn), kind, title, credit: m.credit === true, note: subStr(m.note, 400), status: "open", x: {} };
    if (kind === "outfit"){
      const data = String(x.data || "");
      if (!data || data.length > OUTFIT_MAX_CHARS) return no("That outfit came through empty or too big to keep, sugar.");
      const kit = (Array.isArray(x.kit) ? x.kit : []).slice(0, 18).map(subPiece).filter(Boolean);
      s.x = { data, items: Math.max(0, x.items|0), locks: Math.max(0, x.locks|0), kit, want: SUB_AREAS.includes(String(x.want).replace(/^wild:/, "")) ? "wild:" + String(x.want).replace(/^wild:/, "") : x.want === "outfit" ? "outfit" : "" };
      if (!s.title) s.title = "an outfit";
    } else if (kind === "craft"){
      const p = subPiece({ slot: x.slot, label: x.name, items: [x.item], desc: x.desc, color: x.color, opt: x.opt, rec: x.rec });
      if (!p) return no("I can't read that craft, sugar: it has to be a restraint or a piece of gear the farm puts on (a gag, a harness, a collar, cuffs, a hood…).");
      s.x = { piece: p, group: subStr(x.group, 30) };
      if (!s.title) s.title = p.label;
    } else if (kind === "trap"){
      s.x = { where: ["barn", "pasture", "receiving", "anywhere"].includes(x.where) ? x.where : "anywhere", catches: subStr(x.catches, 400), puts: subStr(x.puts, 400), out: subStr(x.out, 300),
        lines: (Array.isArray(x.lines) ? x.lines : []).map(l => subStr(l, 300)).filter(l => l.length >= 8).slice(0, 8) };
      if (!s.title || !(s.x.catches || s.x.puts)) return no("Give the trap a name, and say how it catches them or what it does, sugar.");
    } else {
      const pool = String(x.pool || "");
      const lines = (Array.isArray(x.lines) ? x.lines : []).map(l => subStr(l, 300).replace(/[()]/g, "")).filter(l => l.length >= 8).slice(0, 6);
      if (!subPoolOk(pool)) return no("Pick where the lines go, sugar.");
      if (!lines.length) return no("Write at least one line (a sentence or two), sugar.");
      s.x = { pool, lines };
      if (!s.title) s.title = lines.length + " line" + (lines.length === 1 ? "" : "s") + " for " + subPoolName(pool);
    }
    s.id = ++L.subSeq; list.push(s);
    if (list.length > 400) L.subs = list.slice(-400);
    saveLedger(); audit(mn, "SUBMIT", "#" + s.id + " " + kind);
    no(SUB_KINDS[kind] + " Thank you, " + plainName(mn) + "! That's #" + s.id + ". The proprietors look at every one before it's used, and I'll tell you what comes of it.");
    for (const p of CFG.PROPRIETORS) tell(p, SUB_KINDS[kind] + " New submission #" + s.id + " from " + s.name + ": " + s.title + " (the Dashboard's 📬 Submissions, or ?submit " + s.id + ")");
    later(() => syncCompanions(true), 500);
  }
  // a short word on what's in one, for the lists
  function subSummary(s){
    const x = s.x || {};
    if (s.kind === "outfit") return x.items + " piece" + (x.items === 1 ? "" : "s") + (x.locks ? ", " + x.locks + " locked" : "") + (x.kit.length ? " · as a wild kit: " + x.kit.map(p => p.label).join(", ") : " · no restraints for a wild kit") + (x.want ? " · they'd like it as " + (x.want === "outfit" ? "a farm outfit" : "a " + x.want.slice(5) + " wild kit") : "");
    if (s.kind === "craft") return x.piece.label + " (" + x.piece.items[0] + ", " + x.piece.slot + ")" + (x.piece.desc ? ": " + x.piece.desc : "");
    if (s.kind === "trap") return "where: " + x.where + (x.catches ? " · catches: " + x.catches : "") + (x.puts ? " · puts on: " + x.puts : "") + (x.out ? " · out: " + x.out : "") + (x.lines.length ? " · lines: " + x.lines.join(" / ") : "");
    return "for " + subPoolName(x.pool) + ": " + x.lines.join(" / ");
  }
  const subLine = (s) => "#" + s.id + " " + SUB_KINDS[s.kind] + " " + s.name + " · " + s.title + " · " + SUB_STATUS[s.status] + (s.use ? " (" + s.use + ")" : "");
  // the proprietors' state (the Dashboard), and each sender's own
  function subsState(mn){
    const list = subsLedger();
    if (isProprietor(mn)) return { all: list.slice(-60).reverse().map(s => ({ id: s.id, t: s.t, name: s.name, mn: s.mn, kind: s.kind, title: s.title, credit: s.credit, note: s.note, status: s.status, reply: s.reply || "", use: s.use || "",
      sum: subSummary(s).slice(0, 900), want: (s.x && (s.x.want || s.x.pool)) || "", kit: s.kind === "outfit" ? s.x.kit.length : 0 })), pools: Object.keys(SUB_POOLS).concat(subTrapKinds().map(k => "trap:" + k)) };
    const mine = list.filter(s => s.mn === mn).slice(-10).reverse().map(s => ({ id: s.id, kind: s.kind, title: s.title, status: s.status, reply: s.reply || "", use: s.use || "" }));
    return mine.length ? { mine } : null;
  }
  // ── accepted, and put to use ──
  function subUse(s, where){
    const x = s.x, credit = s.credit ? s.name : "";
    if (s.kind === "outfit"){
      if (/^special:[a-z0-9_-]{2,20}$/.test(where)){
        outfitsLedger(); L.outfits[where] = { data: x.data, items: x.items, locks: x.locks, by: s.mn, at: Date.now(), sub: s.id };
        return { ok: true, use: where.replace(":", " ") + " outfit" };
      }
      const area = where.replace(/^wild:/, "");
      if (!SUB_AREAS.includes(area)) return { ok: false, why: "an outfit goes in as wild:barn, wild:pasture, wild:receiving, or special:<name>" };
      if (!x.kit.length) return { ok: false, why: "there are no restraints in it to make a wild kit of" };
      (L.subKits[area] = L.subKits[area] || []).push({ id: s.id, name: s.title, by: s.mn, credit, pieces: x.kit });
      return { ok: true, use: "a " + area + " wild kit" };
    }
    if (s.kind === "craft"){ L.subGear.push({ id: s.id, by: s.mn, credit, piece: x.piece }); return { ok: true, use: "wild trap gear (" + x.piece.slot + ")" }; }
    if (s.kind === "trap") return { ok: true, use: "to be built" };
    const pool = where && subPoolOk(where) ? where : x.pool;
    (L.subLines[pool] = L.subLines[pool] || []).push(...x.lines.map(text => ({ id: s.id, by: s.mn, credit, text })));
    return { ok: true, use: "lines for " + subPoolName(pool) };
  }
  // taken back out of use (?submit off <n>)
  function subUnuse(s){
    subsLedger();
    for (const a of Object.keys(L.subKits)) L.subKits[a] = L.subKits[a].filter(k => k.id !== s.id);
    L.subGear = L.subGear.filter(g => g.id !== s.id);
    for (const p of Object.keys(L.subLines)) L.subLines[p] = L.subLines[p].filter(l => l.id !== s.id);
    for (const k of Object.keys(L.outfits || {})) if (L.outfits[k] && L.outfits[k].sub === s.id) delete L.outfits[k];
  }
  // the wild kits for a place, the farm's own and the ones accepted (10z8-wild-traps.js wildKitFor)
  function subKitsFor(area){
    subsLedger();
    return (L.subKits[area] || []).map(k => ({ name: k.name, sub: k.id, pieces: k.pieces.map(p => Object.assign({}, p)),
      tell: "%n is left in " + k.name + (k.credit ? ", a design by " + k.credit : "") + ": " + k.pieces.map(p => p.label).slice(0, 6).join(", ") + (k.pieces.length > 6 ? " and more" : "") + "." }));
  }
  // now and then a wild trap's piece is one somebody crafted (10z8-wild-traps.js wildGear)
  function subGearFor(slot){
    subsLedger();
    const all = L.subGear.filter(g => g.piece.slot === slot); if (!all.length || Math.random() >= SUB_GEAR_CHANCE) return null;
    const g = all[Math.floor(Math.random() * all.length)];
    return Object.assign({}, g.piece, { desc: (g.piece.desc + (g.credit ? " Made by " + g.credit + "." : "")).trim() });
  }
  // a line somebody wrote, for this moment (or none)
  function subLinePick(pool){ subsLedger(); const a = L.subLines[pool] || []; return a.length ? pickFresh("sub:" + pool, a.map(l => l.text)) : null; }
  function subSay(pool, mn, chance){
    const p = chance == null ? (SUB_LINE_CHANCE[pool.split(":")[0]] || 0.3) : chance;
    if (!mn || Math.random() >= p) return false;
    const t = subLinePick(pool); if (!t) return false;
    later(() => { try { if (charFor(mn)) emote("✨ " + tFill(t, mn), mn); } catch(e){ warn("sub line:", e); } }, 2500);
    return true;
  }
  // a trap's story: now and then one of the lines somebody wrote for it, just before its end (10u-traps.js trapRun)
  function subTrapBeats(kind, beats){
    if (!Array.isArray(beats) || beats.length < 2 || Math.random() >= SUB_LINE_CHANCE.trap) return beats;
    const t = subLinePick("trap:" + kind) || subLinePick("trap:any"); if (!t) return beats;
    return beats.slice(0, -1).concat([[t]], [beats[beats.length - 1]]);
  }
  // a proprietor tries a submitted outfit on (the Dashboard's "Try it on"): offered like any farm outfit
  function subWear(mn, m){
    if (!isProprietor(mn)) return;
    const s = subsLedger().find(x => x.id === (m.id|0)); if (!s || s.kind !== "outfit") return;
    enqueue(makeMsg("outfit", { slot: "sub:" + s.id, label: "submission #" + s.id + ": " + s.title, desc: "From " + s.name + ". Change back from your panel when you're done lookin'.", data: s.x.data, keys: [mn], why: "tryin' it on", auto: false, id: ++companionSeq }, mn));
  }
  // ?submit …
  function submitCommand(c){
    const { sender, args, R } = c, sub = String(args[0] || "").toLowerCase(), list = subsLedger();
    if (!sub || sub === "help"){ R("📬 Send the farm an outfit, a craft, a trap idea or lines from your Companion: ⚙ Settings → 📬 Feedback and submissions. The proprietors look at every one before it's used. ?submit mine shows yours."); return; }
    if (sub === "mine"){ const mine = list.filter(s => s.mn === sender).slice(-12); R(mine.length ? "📬 WHAT YOU'VE SENT\n" + mine.map(s => subLine(s) + (s.reply ? "\n   ↳ " + s.reply : "")).join("\n") : "📬 You haven't sent anything yet, sugar."); return; }
    if (!isProprietor(sender)){ R("📬 ?submit mine shows what you've sent, sugar. Sendin' is from your Companion: ⚙ Settings → 📬 Feedback and submissions."); return; }
    if (sub === "list"){ const all = String(args[1] || "") === "all", rows = list.filter(s => all || s.status === "open"); R(rows.length ? "📬 SUBMISSIONS" + (all ? "" : ", waitin'") + " (" + rows.length + ")\n" + rows.slice(-30).map(subLine).join("\n") + "\n?submit <n> · ?submit yes|back|no|off|del <n> [where] [note]" : "📬 Nothin' " + (all ? "" : "waitin' ") + "in the submissions, sugar."); return; }
    if (sub === "export"){ R(list.length ? "📬 EVERY SUBMISSION (" + list.length + ")\n" + list.map(s => subLine(s) + " [" + s.mn + "]\n   " + subSummary(s) + (s.note ? "\n   their note: " + s.note : "") + (s.reply ? "\n   ↳ " + s.reply : "")).join("\n") : "📬 No submissions yet."); return; }
    const idArg = /^#?\d+$/.test(sub) ? sub : args[1], id = parseInt(String(idArg || "").replace("#", ""), 10), s = list.find(x => x.id === id);
    if (!s){ R("There's no submission #" + (idArg || "?") + ", sugar. ?submit list shows them."); return; }
    if (/^#?\d+$/.test(sub)){ R("📬 " + subLine(s) + "\n" + subSummary(s) + (s.note ? "\nTheir note: " + s.note : "") + "\nFrom " + s.name + " (" + s.mn + "), " + new Date(s.t).toLocaleString() + (s.credit ? ", wants credit" : "")); return; }
    if (sub === "del" || sub === "delete"){ subUnuse(s); L.subs = list.filter(x => x !== s); saveLedger(); audit(sender, "SUBMIT_DEL", "#" + id); R("🗑️ Submission #" + id + " is gone."); later(() => syncCompanions(true), 300); return; }
    if (!["yes", "accept", "back", "no", "off"].includes(sub)){ R("?submit yes|back|no|off|del <n> [where] [note]"); return; }
    let rest = args.slice(2), where = "";
    if (sub === "yes" || sub === "accept"){
      if (rest[0] && /^(wild:[a-z]+|special:[a-z0-9_-]+|trap:[a-z0-9_-]+|wild|milking|pen|bench|feeding|gear|build)$/i.test(rest[0])){ where = rest[0].toLowerCase(); rest = rest.slice(1); }
      if (!where) where = s.kind === "outfit" ? (s.x.want && s.x.want !== "outfit" ? s.x.want : "") : s.kind === "lines" ? s.x.pool : "";
      if (s.kind === "outfit" && !where){ R("📬 Where does #" + id + " go? ?submit yes " + id + " wild:barn|wild:pasture|wild:receiving, or special:<name> for a farm outfit."); return; }
      if (s.status === "yes") subUnuse(s);
      const u = subUse(s, where);
      if (!u.ok){ R("📬 Can't use #" + id + " that way: " + u.why + "."); return; }
      s.use = u.use;
    }
    if (sub === "off"){ subUnuse(s); s.use = ""; }
    const note = rest.join(" ").trim().slice(0, 300);
    s.status = sub === "accept" ? "yes" : sub; s.reply = note || s.reply || ""; s.by = sender; s.at = Date.now();
    saveLedger(); audit(sender, "SUBMIT_" + s.status.toUpperCase(), "#" + id + (s.use ? " " + s.use : ""));
    if (s.status !== "off"){
      const what = { outfit: "outfit", craft: "craft", trap: "trap idea", lines: "lines" }[s.kind];
      tell(s.mn, s.status === "yes" ? "✅ Your " + what + " #" + id + " (" + s.title + ") was accepted, " + s.name + "! It's in use as " + s.use + "." + (note ? " They said: " + note : "")
        : s.status === "back" ? "📬 About your " + what + " #" + id + ", " + s.name + ": the proprietors would like a change before it's used." + (note ? " They said: " + note : "") + " Send it again when it's ready."
        : "📬 About your " + what + " #" + id + ", " + s.name + ": the proprietors looked, and it won't be used this time." + (note ? " They said: " + note : ""));
    }
    R("📬 #" + id + " is " + SUB_STATUS[s.status] + (s.use ? " (" + s.use + ")" : "") + (s.status !== "off" ? ", and " + s.name + " has been told." : "."));
    later(() => syncCompanions(true), 300);
  }
  addCommand("submit submissions", { topic: "feedback", private: true, run: (c) => submitCommand(c) });
  if (W.__FARMHAND_TEST__) W.__subs = { subFrom: (mn, m) => subFrom(mn, m), kits: (a) => subKitsFor(a), gear: (s) => subGearFor(s), say: (p, mn, ch) => subSay(p, mn, ch), beats: (k, b) => subTrapBeats(k, b), state: (mn) => subsState(mn), CH: SUB_LINE_CHANCE };
