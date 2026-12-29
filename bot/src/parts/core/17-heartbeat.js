  /* WHAT'S IN THIS FILE (17-heartbeat.js)
     The heartbeat: every 20 seconds, everything that runs on its own (milk fillin', gear, heat, teasin',
     voice, goin' home, keepin' the Companions in sync).
  */
  /* ───────────── heartbeat ───────────── */

  // THE BOT'S OWN CHAT LOG, KEPT SHORT (Laynie, Nov 7: "even with the admin powers off, the ram usage is spikin' way up
  // again", on the bot's tab only). The game never trims its chat log by itself (only its Cut button does), and the bot's
  // tab runs all day with thousands of lines an hour: every one of them stayed on the page. /farmmem's page number didn't
  // see it (that's the scripts' memory, not the page's). The bot hears everything from the connection, never from this
  // log, so only the last CFG.CHATLOG_KEEP lines are kept: oldest first, the current room's divider stays.
  function trimChatLog(){
    const log = W.document && W.document.getElementById && W.document.getElementById("TextAreaChatLog");
    if (!log || log.childElementCount <= CFG.CHATLOG_KEEP) return 0;
    const seps = log.querySelectorAll(".chat-room-sep"), keep = seps.length ? seps[seps.length - 1] : null;
    let n = 0;
    while (log.childElementCount > CFG.CHATLOG_KEEP){
      let el = log.firstElementChild;
      if (el === keep) el = keep.nextElementSibling;   // (the room's own divider: what's after it goes instead, like the game's Cut)
      if (!el) break;
      el.remove(); n++;
    }
    return n;
  }

  function heartbeat(){
    try {
      if (typeof W.ServerSend!=="function"){ setBadge("game not found","#ff9b9b"); watchdog(); return; }
      attachListeners();
      // a busy room and not a sound from the game for 20 minutes: listen again, just in case (harmless if all's well)
      const others = (W.ChatRoomCharacter||[]).filter(c => c.MemberNumber !== CFG.BOT_MEMBER).length;
      if (others && inRoom() && Date.now() - (state.lastIn || Date.now()) > 20*60000 && Date.now() - (state.relistenAt||0) > 20*60000){
        state.relistenAt = Date.now(); warn("Nothin' heard from the game for 20 minutes with folks in the room: listenin' again.");
        attachListeners._force = true; attachListeners();
      }
      if (!state.lastIn) state.lastIn = Date.now();

      // one farm office: the wrong account, or a second copy, stays quiet (and never logs in or walks into the room).
      // Checked before loggin' in since Dec 8: the copy in charge keeps its hold while it's reconnectin', and a spare
      // never knocks it off (06-login.js)
      if (!officeCheck()){
        setBadge(state.dormant === "account" ? "off: not the bot's account" : state.dormant === "nogame" ? "off: no game on this page" : spareWords(lockRead()), "#ffc49b");
        return;
      }
      if (!isLoggedIn()){ setBadge("logging in…","#ffc49b"); tryLogin(); watchdog(); return; }
      if (!inRoom()){ setBadge("joining room…","#ffc49b"); tryEnterRoom(); watchdog(); return; }
      // healthy
      state.lastHealthy = Date.now();
      state.reloading = false;
      if (state.droppedAt){ try { droppedBack(); } catch(e){ warn("drop:", e); } }   // back after a drop: written down, a long one told (06b-relog.js)
      else if (!state.dropsMended){ state.dropsMended = true; try { dropsMend(); } catch(e){ warn("drops:", e); } }   // (one a reload cut short)

      const admin = botIsAdmin();
      let fl = 0; try { fl = (W.Player.FriendList||[]).length; } catch(e){}
      const oc = forcedStaff().length;
      setBadge("on duty — "+Object.values(L.people).filter(r => r.roles && r.roles.length).length+" reg · "+fl+" friends · "+oc+" on call"+
               (admin?"":" ⚠️NOT ADMIN"), admin ? "#b8ff9b" : "#ffc49b");

      keepalive();
      runWaiting(); pump();        // safety net: waitin' commands and messages move even if a timer was lost
      // who's online and friends both ways: every 2 minutes, or every minute while a summonable pet is out (Oct 27)
      if (Date.now() - (state.lastMutualAsk||0) > (roamWatching() ? 60000 : 120000)){ state.lastMutualAsk = Date.now(); askMutual(); }
      nudge();
      expireHerdClaims();
      snapshotRoom(false);

      for (const [mn,pc] of state.pendingClaims)
        if (Date.now() - pc.at > CFG.CLAIM_ASK_TIMEOUT_MIN*60000) state.pendingClaims.delete(mn);

      if (CFG.KEY_SYNC_ENABLED && admin && Date.now()-state.lastFullSync > CFG.KEY_RESYNC_MIN*60000){
        syncAllPresent(true);
      }

      // (voiceTick retired Oct 19: the herd's voice lines are gone; Tease Me came back Oct 23, 10uh-teaseme.js)
      try { teaseMeTick(); } catch(e){ warn("tease:", e); }
      try { echsTick(); } catch(e){ warn("echs:", e); }
      try { updatesTick(); } catch(e){ warn("updates:", e); }   // my own scripts behind GitHub's newest (17b-updates.js)
      try { roamTick(); } catch(e){ warn("roam:", e); }
      try { strapTick(); } catch(e){ warn("strap-on:", e); }
      try { hookedTick(); } catch(e){ warn("hooked:", e); }   // a taste for it fades, or turns to cravin' (10y2f-hooked.js)
      try { flavourTick(); } catch(e){ warn("flavours:", e); }   // flavoured gags (10y2g-flavours.js)
      try { cathTick(); } catch(e){ warn("catheter:", e); }   // a valve shut a while: they feel it (10y2h-catheter.js)
      try { morphTick(); } catch(e){ warn("morph:", e); }   // a morphin' draught at work (10l4-morph.js)   // a seeded strap-on's wearer at the edge (10y9w-strap-seed.js)
      try { nurseryTick(); } catch(e){ warn("nursery:", e); }
      try { shotsMoreTick(); } catch(e){ warn("shots more:", e); }
      try { featsTick(); } catch(e){ warn("feats:", e); }
      try { trimChatLog(); } catch(e){ warn("chat log trim:", e); }
      rutTick();
      quotaTick();
      prodTick();
      milkingStallTick();
      gearTick();
      homeTick();
      lifeTick();
      ribbonTick(); potionTick(); dareTick(); penTick(); benchTick(); lingerTick(); contractWatchTick(); trapTick(); parasiteTick(); symbioteTick(); farmLookTick(); friendCheckTick(); awayTick(); tempOutfitTick(); tileCareTick(); seasonTick(); trapDayTick();   // ribbons, potions, dares, the corral (10l, 10m), the use bench (10o)
      workTick();
      if (Date.now() - (state.wlTick||0) > 5*60000){ state.wlTick = Date.now(); whitelistSync(true); }   // the room whitelist follows the books
      leadTick();                  // people being led who never arrived get teleported after all
      ambientTick();               // two animals near each other share a moment now and then
      addonsEmit("tick");          // add-on scripts (10f-addons.js)
      for (const [mn,a] of state.arrivals) if (Date.now() > a.until) state.arrivals.delete(mn);
      if (Date.now() - (state.lastSync||0) > 60000){ state.lastSync = Date.now(); syncCompanions(); }

      const cutoff = Date.now()-CFG.APPLY_TIMEOUT_MIN*60000;
      for (const [mn,s] of state.sessions){
        if (CFG.APPLY_TIMEOUT_MIN > 0 && (s.last || s.started) < cutoff){
          state.sessions.delete(mn);
          reply(mn,"Your paperwork timed out, sugar. Say ?apply whenever you'd like to start fresh!", s.ch);
        }
      }
      const gcut = Date.now()-CFG.GREET_COOLDOWN_MIN*120000;
      for (const [k,v] of state.greeted) if (v<gcut) state.greeted.delete(k);

    } catch(e){ warn("heartbeat:",e); watchdog(); }
  }

