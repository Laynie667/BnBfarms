  /* WHAT'S IN THIS FILE (10b3-deed-shifts.js)
     SHIFTS FROM THE DEED (Dec 25). Somebody's Deed says when they clock in and out of a shift, and as what:
     • a livestock shift: staff are turned out to pasture for it (keys put away, stock till it ends), as ?pasture does
     • a farmhand shift: staff go on duty for it (keys out), as ?onduty does
     • a drone shift: their Companion's drone card runs it, as ever; the farm only keeps it on the board
     When it ends, they're put back just as they were. ?shifts shows who's on shift, and as what.
     • DRESSED FOR IT (Dec 25, shifts part two; on unless the shift says not): the farm puts them in their stock outfit
       (by species and gender) or the farmhand uniform as the shift starts, and their own clothes back on after, its
       padlocks opened. A drone shift keeps the drone card's own uniform.
     The Deed keeps the time (only while they're on: offline is never an offence) and what leaving early means.
       deedShift { on: true, kind, until, name, dress } / { on: false, why }  → deedShiftOk { on, kind, said }
  */
  const SHIFT_KINDS = { stock: "livestock", hand: "farmhand", drone: "drone" };
  function shiftsNow(){ return state.deedShifts || (state.deedShifts = new Map()); }
  function deedShiftFrom(mn, m){
    if (!mn || mn === CFG.BOT_MEMBER) return;
    const r = L.people[mn];
    if (!r){ enqueue(makeMsg("deedShiftOk", { on: false, said: "You're not on the farm's books, sugar: a shift needs you on them." }, mn)); return; }
    const S = shiftsNow(), was = S.get(mn);
    if (m.on === false){
      if (!was && !r.shiftWas && !r.shiftDressed) return;   // (the farm girl reloaded mid-shift: what to put back is on their record)
      S.delete(mn);
      if (r.shiftWas){
        const w = r.shiftWas; r.shiftWas = null;
        r.onDuty = w.onDuty; r.pastureStock = w.pastureStock;
        if (!w.hadStock) r.roles = r.roles.filter(x => x !== ROLE.LIVESTOCK);
        else if (!r.roles.includes(ROLE.LIVESTOCK)) r.roles.push(ROLE.LIVESTOCK);
        syncKeys(mn, true);
      }
      const k = was ? was.kind : "";
      // their own clothes back on, the farm's padlocks opened
      if (r.shiftDressed){ r.shiftDressed = null; if (hasCompanion(mn)) enqueue(makeMsg("outfitBack", { why: "shift's over", farmLocks: true }, mn)); }
      saveLedger(); audit(mn, "SHIFT_OFF", k+" "+String(m.why || "").slice(0, 20));
      enqueue(makeMsg("deedShiftOk", { on: false, kind: k, said: "Shift's done, "+plainName(mn)+". You're yourself again: "+roleString(mn)+"." }, mn));
      return;
    }
    const kind = SHIFT_KINDS[m.kind] ? String(m.kind) : "", until = Number(m.until) || 0;
    if (!kind) return;
    const staff = isStaff(mn) || r.roles.includes(ROLE.FARMHAND);
    if (!was && !r.shiftWas && (kind === "stock" || kind === "hand") && staff){   // (a shift said again after the farm girl reloaded: already switched)
      // remember just how they were, to put them back after
      r.shiftWas = { onDuty: r.onDuty, pastureStock: r.pastureStock, hadStock: r.roles.includes(ROLE.LIVESTOCK) };
      if (kind === "stock"){ if (r.onDuty !== false) r.pastureStock = !r.roles.includes(ROLE.LIVESTOCK); r.onDuty = false; if (!r.roles.includes(ROLE.LIVESTOCK)) r.roles.push(ROLE.LIVESTOCK); }
      else { r.onDuty = true; if (r.pastureStock === true) r.roles = r.roles.filter(x => x !== ROLE.LIVESTOCK); r.pastureStock = false; }
      syncKeys(mn, true);
    }
    // dressed for it: their stock outfit, or the farmhand uniform (once a shift: not again if the farm girl reloaded)
    let dressed = "";
    if (!was && m.dress === true && !r.shiftDressed && (kind === "stock" || kind === "hand") && hasCompanion(mn)){
      const slot = kind === "stock" ? outfitSlotFor(mn) : (uniformSlotFor(mn) || (L.outfits["uniform:farmhand"] ? "uniform:farmhand" : null));
      if (slot && !offerOutfit(mn, slot, "your " + SHIFT_KINDS[kind] + " shift", true)){ r.shiftDressed = slot; dressed = slotLabel(slot); }
    }
    S.set(mn, { kind, since: was ? was.since : Date.now(), until: until || (was ? was.until : 0), name: String(m.name || (was ? was.name : "") || "").slice(0, 40) });
    saveLedger(); if (!was) audit(mn, "SHIFT_ON", kind);
    const said = kind === "stock" ? (staff ? "On shift as livestock, "+plainName(mn)+". Keys are put away till it's done. Moo." : "On shift as livestock, "+plainName(mn)+". Mind the trough.")
      : kind === "hand" ? (staff ? "On shift as a farmhand, "+plainName(mn)+". Keys out: "+keyString(mn)+"." : "On shift as a farmhand, "+plainName(mn)+"? You're not staff, sugar, so I'll just keep you on the board.")
      : "On shift as a drone, "+plainName(mn)+". Your drone card has the rest.";
    if (!was) enqueue(makeMsg("deedShiftOk", { on: true, kind, said: said + (dressed ? " Into your " + dressed + " with you; your own clothes come back after." : "") }, mn));
  }
  function shiftsText(){
    const S = shiftsNow(); if (!S.size) return "Nobody's on a Deed shift just now.";
    return "🕰️ ON SHIFT\n" + [...S.entries()].map(([mn, s]) => "• "+plainName(mn)+" ("+mn+"): "+SHIFT_KINDS[s.kind]+(s.name ? " · "+s.name : "")+(s.until ? ", till "+new Date(s.until).toUTCString().slice(17, 22)+" server time" : "")).join("\n");
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __deedShift: (mn, m) => deedShiftFrom(mn, m), __shiftsText: () => shiftsText() });
