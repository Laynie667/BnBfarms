  /* WHAT'S IN THIS FILE (10t-contract-watch.js)
     Contracts keep ?signed honest, and new approvals have 48 hours to sign one.
     • When somebody signs a farm contract the bot offered (BC+ tells us), their record is marked signed. When
       their last farm contract ends (runs out, is released, or BC+ no longer lists it), it's marked unsigned.
       ?signed still works by hand for anything else.
     • Everybody approved from now on (stock and guests, not staff) has CFG.CONTRACT_GRACE_H (48) hours to sign a
       farm contract. Reminders at 24 and 4 hours left, to them and to staff. If none is signed in time they're
       taken off the books and off the room whitelist, like ?unregister. People approved before this aren't touched.
     • (Dec 25) Approved as stock with a whole application (name, species, length, depth), the contract they asked for
       goes out by itself: autoContractTick.
  */
  function hasSignedContract(mn){ contractsLedger(); return L.contracts.some(x => x.mn === mn && x.status === "signed" && (!x.until || x.until > Date.now())); }
  // a farm contract was signed: the record says so, and the clock stops
  function contractSignedNow(mn){
    const r = rec(mn); if (!r) return;
    r.contractSigned = true; r.contractAuto = true;
    if (r.contractBy){ delete r.contractBy; delete r.contractWarned; }
    saveLedger(); audit(CFG.BOT_MEMBER, "CONTRACT", mn+" signed (auto)");
  }
  // a farm contract ended: unsigned, if it was their last
  function contractEndedNow(mn){
    const r = rec(mn); if (!r || hasSignedContract(mn)) return;
    if (r.contractSigned){ r.contractSigned = false; saveLedger(); audit(CFG.BOT_MEMBER, "CONTRACT", mn+" unsigned (contract ended)"); }
  }
  function contractWatchTick(){
    const now = Date.now();
    if (now - (state.cwAt || 0) < 60000) return;
    state.cwAt = now;
    contractsLedger();
    // signed contracts that ran out
    for (const x of L.contracts){
      if (x.status === "signed" && x.until && x.until <= now){ x.status = "ended"; x.endedAt = now; saveLedger(); contractEndedNow(x.mn); }
    }
    try { renewTick(); } catch(e){ warn("renew:", e); }   // a day left: another? (10y9t-renewals.js)
    try { deedContractTick(); } catch(e){ warn("deed contracts:", e); }
    try { autoContractTick(); } catch(e){ warn("auto contract:", e); }   // the farm's Deeds: copies, a missin' Deed, pleas (10b2-deed-contracts.js)
    // new approvals that haven't signed
    for (const [k, r] of Object.entries(L.people)){
      if (!r.contractBy) continue;
      const mn = parseInt(k, 10);
      if (hasSignedContract(mn) || r.contractSigned){ delete r.contractBy; delete r.contractWarned; saveLedger(); continue; }
      let left = r.contractBy - now;
      // (Dec 25: the books came back from a few days before, and nineteen people whose time ran out days ago were taken
      // off in one go) run out over a day ago means I wasn't watchin' when it did: a fresh day and a reminder, not the door
      if (left < -24*3600000){
        r.contractBy = now + 24*3600000; r.contractWarned = {}; left = r.contractBy - now; saveLedger();
        audit(CFG.BOT_MEMBER, "CONTRACT_CLOCK", mn+" (time ran out unseen; another day)");
      }
      r.contractWarned = r.contractWarned || {};
      for (const h of [24, 4]){
        if (left <= h*3600000 && left > 0 && !r.contractWarned[h]){
          r.contractWarned[h] = now; saveLedger();
          tell(mn, "📜 "+plainName(mn)+", you've got about "+h+" hours left to sign a farm contract. Without one, I'll have to take you off the books. Say ?contract and I'll show you just where to sign it, or ask staff.");
          notifyStaff("📜 "+plainName(mn)+" ("+mn+") has about "+h+" hours left to sign a farm contract, or they come off the books.", true);
        }
      }
      if (left <= 0) unbookUnsigned(mn);
    }
  }
  // THE CONTRACT THEIR APPLICATION ASKED FOR, SENT BY ITSELF (Laynie, Dec 25: "when a application is properly filled out,
  // with preferred name, species, time, and depth ~ the bot auto sends the contract"). Once they're approved as stock it
  // goes out right away if they're here, or once they've been back on the farm twenty seconds (time for their Deed to
  // say hello, so it can go as a Deed). Staff still approve who joins. Anything that stops it, staff are told once.
  function autoContractTick(){
    const now = Date.now(), seen = state.autoSeen || (state.autoSeen = {});
    for (const k of Object.keys(seen)) if (!charFor(+k)) delete seen[k];
    contractsLedger();
    try { deedFaultRedo(); } catch(e){ warn("Deed fault redo: "+e); }
    try { owedReleaseTick(); } catch(e){ warn("owed release: "+e); }   // (Dec 29) a release asked for while they were away (10b-contracts.js)
    for (const x of L.contracts){
      if (x.status !== "prepared" || !x.auto || !charFor(x.mn)) continue;
      if (L.contracts.some(y => y.mn === x.mn && (y.releaseOwed || y.status === "releasing"))) continue;   // the old one comes off first
      if (!seen[x.mn]){ seen[x.mn] = now; later(() => autoContractTick(), 21000); continue; }
      if (now - seen[x.mn] < 20000) continue;
      x.auto = false;   // (once: a second go is staff's, with ?contract offer)
      const d = BCPLUS.DURATIONS.find(y => y.min === x.durationMin);
      const err = d ? offerContract(x.by || CFG.BOT_MEMBER, x.tpl, x.mn, d.key) : "I don't know how long it was for.";
      saveLedger();
      if (err) notifyStaff("📜 I couldn't send "+plainName(x.mn)+" "+(x.redoOf ? "\""+x.title+"\" again" : "the contract their application asked for ("+x.title+")")+": "+err, true);
      else if (x.redoOf){
        audit(CFG.BOT_MEMBER, "CONTRACT_AUTO", x.mn+" "+x.title+" (again, after the Deed fault)");
        tell(x.mn, "📜 About \""+x.title+"\": the farm's own paperwork tore it up a few seconds after you signed it, sugar. That was a fault, not anybody lettin' you go. Here it is again, the same as before: sign it in your Deed if you still want it.");
        if (x.by && x.by !== CFG.BOT_MEMBER && x.by !== x.mn) tell(x.by, "📜 Sent "+plainName(x.mn)+" \""+x.title+"\" again: the one the farm's Deed ended by mistake right after they signed.");
      }
      else if (x.queued){
        audit(CFG.BOT_MEMBER, "CONTRACT_AUTO", x.mn+" "+x.title+" (waited for them)");
        if (x.by && x.by !== CFG.BOT_MEMBER && x.by !== x.mn) tell(x.by, "📜 "+plainName(x.mn)+" is back, so I've sent them \""+x.title+"\""+(d ? " ("+d.label+")" : "")+", the one you left waitin' for them.");
      }
      else { audit(CFG.BOT_MEMBER, "CONTRACT_AUTO", x.mn+" "+x.title); if (x.by && x.by !== CFG.BOT_MEMBER && x.by !== x.mn) tell(x.by, "📜 Sent "+plainName(x.mn)+" the contract their application asked for ("+x.title+")."); }
    }
  }
  // off the books for never signing (same as ?unregister, by the bot)
  function unbookUnsigned(mn){
    const r = rec(mn); if (!r) return;
    const nm = plainName(mn);   // (Dec 29) before they come off the books: after, all that's left of the name is "#"+number
    if (CFG.PROPRIETORS.includes(mn) || isStaff(mn)) { delete r.contractBy; saveLedger(); return; }
    for (const k in L.people){ const p = L.people[k]; if ((p.herds||[]).some(h => h.leader === mn)) p.herds = p.herds.filter(h => h.leader !== mn); }
    L.archive[mn] = JSON.parse(JSON.stringify(r));
    delete L.people[mn];
    saveLedger(); audit(CFG.BOT_MEMBER, "UNREGISTER", mn+" (no contract within "+CFG.CONTRACT_GRACE_H+"h)");
    try { pushKeys(mn, [], true); } catch(e){}
    whitelistSync(true);
    beep(mn, "📜 No farm contract was signed in your first "+CFG.CONTRACT_GRACE_H+" hours, "+nm+", so I've taken you off the books and the room's whitelist. Your paperwork's kept safe in the drawer. Apply again any time you're ready to sign, sweetie.");
    notifyStaff("📜 "+(/^#\d+$/.test(nm) ? nm : nm+" ("+mn+")")+" never signed a contract, so they're off the books and the whitelist now. Their paperwork's archived.", true);
  }
