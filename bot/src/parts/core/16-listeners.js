  /* WHAT'S IN THIS FILE (16-listeners.js)
     Hooks into the game: chat, whispers, emotes, actions, hidden messages (Companion and BC+), beeps,
     people joinin', room events.
  */
  /* ───────────── listeners ───────────── */

  /* Seen live: the game (or a mod on the bot's account) swapped its connection for a new one after the page
     loaded, and the bot kept listenin' to the old, dead one. It still sent (sendin' always goes through the
     current connection) but heard nothin': no commands, no greetings, no Companions, for an hour. So every
     heartbeat checks it's listenin' to the connection the game uses now, with its listeners still on it, and
     puts them back if not. */
  function listenersIntact(s){
    try { return typeof s.listeners !== "function" || s.listeners("ChatRoomMessage").includes(attachListeners._msgFn); } catch(e){ return true; }
  }
  /* Seen live: some players' mods add hidden extra data to the end of every beep they send, like
     cat\n\n{"messageType":"Message","messageColor":"#2B59DB"}. Taken as it came, "cat" wasn't an animal and
     an applicant was stuck on the animal question; every other answer or command by beep would carry it too.
     Only the words they typed are kept. */
  function beepText(m){
    let t = typeof m === "string" ? m : (m && typeof m === "object" && typeof m.Message === "string" ? m.Message : String(m||""));
    // a trailing {...} of mod data (with any invisible marker characters before it), as many as there are
    for (let i = 0; i < 3; i++){
      const cut = t.replace(/[\s\u200B-\u200F\uE000-\uF8FF]*\{[^{}]*"(messageType|messageColor|bceMessageType|type)"[^{}]*\}[\s\u200B-\u200F\uE000-\uF8FF]*$/, "");
      if (cut === t) break; t = cut;
    }
    return t.replace(/[\uE000-\uF8FF]/g, "").trim();
  }
  function attachListeners(){
    const s = W.ServerSocket;
    if (!s || typeof s.on !== "function") return false;
    if (attachListeners._sock === s && listenersIntact(s) && !attachListeners._force) return true;
    attachListeners._force = false;
    if (attachListeners._sock){
      warn(attachListeners._sock !== s ? "The game swapped its connection: listenin' on the new one." : "The bot's listeners were taken off the connection: puttin' them back.");
      // off the old one, so nothin' is ever heard twice
      try { for (const [ev, fn] of attachListeners._fns || []) attachListeners._sock.off(ev, fn); } catch(e){}
      state.relistened = (state.relistened || 0) + 1;
    }
    attachListeners._sock = s; attachListeners._fns = [];
    // every handler notes that somethin' came in (the heartbeat notices a long silence; see 17-heartbeat.js)
    const on = (ev, fn0) => { const fn = (...a) => { state.lastIn = Date.now(); return fn0(...a); }; s.on(ev, fn); attachListeners._fns.push([ev, fn]); return fn; };

    attachListeners._msgFn = on("ChatRoomMessage",(data)=>{
      try {
        if (!data || state.dormant) return;   // a quiet copy (see officeCheck) answers nothing
        if (data.Sender===CFG.BOT_MEMBER){
          // a Companion runnin' on the bot's own account talks to the bot like any other panel;
          // everything else from the bot is its own echo, ignored
          const own = data.Type === "Hidden" && typeof W.__farmhandOwnPanel !== "function" && readMsg(data);
          if (own && ["hello","bye","cmd","outfitSave","outfitAnswer","relayNo","sight","leadOk","leadNo","bodyFarmAsk","say"].includes(own.type)) onCompanion(own);
          return;
        }

        if (data.Type === "Hidden" && data.Content === "HypnoMsg"){ try { onHypnoMsg(data.Sender, data); } catch(e){ warn("echs:", e); } return; }   // ECHS (10uj-echs.js)
        if (data.Type === "Hidden"){
          const fm = readMsg(data);
          if (fm){ onCompanion(fm); return; }
          const bm = BCPLUS.readBCP(data);
          if (bm){ onBCPMessage(bm); return; }
          if (data.Content === "LSCGMsg"){ noteLSCG(data); return; }
          if (typeof data.Content === "string" && data.Content.startsWith("ChatRoomBot ")){
            const text = data.Content.slice("ChatRoomBot ".length).trim().replace(/^\(+/,"").replace(/\)+$/,"");
            if (!text) return;
            state.heard++; state.lastHealthy = Date.now();
            log("HEARD [/bot] "+data.Sender+": "+text.slice(0,70));
            if (handleYesNo(data.Sender, text)) return;
            handleCommand(data.Sender, text, "bot");
            return;
          }
          if (data.Content === "ChatRoomFriendRequestAdd"){
            log("Friend request from " + data.Sender);
            addFriend(data.Sender, false);
          }
          return;
        }

        if (data.Sender) state.lastSpoke.set(data.Sender, Date.now());
        // a farm line their own Companion posted for them (relayEmote): not their words, so none of the listenin' below
        const farmEcho = data.Type === "Emote" && relayEcho(data.Sender, String(data.Content || ""));
        // their own words (not a farm line their Companion posts for them, which carries a use tag): at the keyboard (11h-drone-path.js)
        if (data.Sender && !farmEcho && (data.Type === "Chat" || data.Type === "Emote" || data.Type === "Whisper") && !hasUseTag(String(data.Content || ""))) (state.ownSpoke = state.ownSpoke || new Map()).set(data.Sender, Date.now());
        // their game sayin' no to my teleport, out loud ("A teleportation attempt has been cancelled because not allowed"):
        // I stop askin' (teleportRefused, 05-map.js)
        if (data.Type === "Action" && /teleportation attempt has been cancelled/i.test(String(data.Content||"") + " " + (Array.isArray(data.Dictionary) ? data.Dictionary.map(d => d && (d.Text || d.text || "")).join(" ") : ""))){
          try { teleportRefused(data.Sender); } catch(e){ warn("teleport refused:", e); }
          return;
        }
        if (data.Type === "Activity" && data.Content === "BCPAction"){ try { onBCPAction(data); } catch(e){ warn("bc+:",e); } return; }
        if (data.Type === "Activity" && /^(Orgasm\d|OrgasmResist|OrgasmFail)/.test(String(data.Content||""))){ try { onClimax(data.Sender, String(data.Content)); } catch(e){ warn("climax:",e); } addonsEmit("climax", data.Sender, String(data.Content)); return; }
        if (data.Type === "Activity"){ try { onActivity(data); } catch(e){ warn("activity:",e); } addonsEmit("activity", data); return; }
        if ((data.Type === "Emote" || data.Type === "Chat") && !farmEcho){ try { onRoleplay(data.Sender, String(data.Content||""), data.Type); } catch(e){ warn("rp:",e); } addonsEmit("roleplay", data.Sender, String(data.Content||""), data.Type); try { trainHeard(data.Sender, String(data.Content||"")); } catch(e){ warn("lesson heard:", e); } try { stableHeard(data.Sender, String(data.Content||"")); } catch(e){ warn("supper heard:", e); } if (!hasUseTag(String(data.Content||""))) try { dpHeard(data.Sender, String(data.Content||""), data.Type); } catch(e){ warn("drone heard:", e); } }
        // the words the farm's waitin' for, heard past a gag (the plain copy BC sends along) or in a whisper to me (10ui-say.js)
        let tookWords = false;
        if (data.Type === "Chat" || data.Type === "Whisper"){ const plain = plainWordsOf(data), said = plain || (data.Type === "Whisper" ? String(data.Content||"") : ""); if (said && !/^\s*[?!.\-\/]/.test(said)) tookWords = heardWords(data.Sender, said); }
        if (data.Type!=="Chat" && data.Type!=="Whisper") return;
        if (typeof data.Content!=="string") return;
        if (tookWords && data.Type === "Whisper") return;   // the mirror box (or a parasite) took it: it's not a question for me

        state.heard++;
        state.lastHealthy = Date.now();
        if (CFG.LOG_HEARD) log("HEARD ["+data.Type+"] "+data.Sender+": "+data.Content.slice(0,70));

        const ch = data.Type==="Whisper" ? "whisper" : "chat";
        if (ch !== "chat" && handleYesNo(data.Sender, data.Content)) return;
        try { if (farmQuestion(data.Sender, data.Content, ch)) return; } catch(e){ warn("question:", e); }   // ("how do I get fed?": 14-parser.js)
        handleCommand(data.Sender, data.Content, ch);
      } catch(e){ warn("msg:",e); }
    });

    on("AccountBeep",(data)=>{
      try {
        if (!data || data.MemberNumber===CFG.BOT_MEMBER || state.dormant) return;
        if (data.BeepType) return;
        if (!data.Message) return;
        const msg = beepText(data.Message);
        if (!msg) return;
        state.lastHealthy = Date.now();
        log("BEEP from "+data.MemberNumber+": "+msg.slice(0,70));
        if (CFG.FRIEND_ON_BEEP) addFriend(data.MemberNumber, true);
        if (handleYesNo(data.MemberNumber, msg)) return;
        handleCommand(data.MemberNumber, msg, "beep");
      } catch(e){ warn("beep handler:",e); }
    });

    on("ChatRoomSyncMemberJoin",(data)=>{
      try {
        if (!data || !data.Character) return;
        const mn = data.Character.MemberNumber;
        if (mn===CFG.BOT_MEMBER) return;
        state.lastHealthy = Date.now();
        try { friendArrived(mn); } catch(e){ warn("friend check:", e); }   // (back from a drop: the friend check waits for the server's list to catch up)
        greet(mn);
        onArrive(mn);
        (state.topUp = state.topUp || new Set()).add(mn);   // back on the farm: their farm outfit's checked when their Companion says hello (10c-outfits.js)
        if (state.noMove) state.noMove.delete(mn);   // back in the room: their game gets a fresh ask (05-map.js)
        welcomeBack(mn);   // back after hours away: what they missed (10p-lookout.js)
        later(() => { try { autoContractTick(); } catch(e){ warn("auto contract:", e); } }, 1000);   // the contract their application asked for, if it's waitin' (10t-contract-watch.js)
        later(()=>deliverMail(mn), 8000);   // anything kept for them while they were away
        addonsEmit("join", mn);
        try { trainMannersJoin(mn); } catch(e){ warn("manners:", e); }   // an owner or a proprietor in: trained pets greet them (11g-train-correct.js)
        if (CFG.KEY_SYNC_ON_JOIN) later(()=>syncKeys(mn,true), CFG.KEY_JOIN_DELAY_MS);
        if (CFG.FRIEND_ON_JOIN && rec(mn)) later(()=>addFriend(mn,true), 6000);
      } catch(e){ warn("join:",e); }
    });

    on("ChatRoomSyncMemberLeave",(data)=>{ try { if (data && data.SourceMemberNumber){ markLeft(data.SourceMemberNumber); addonsEmit("leave", data.SourceMemberNumber); } } catch(e){ warn("leave:",e); } });
    // somebody moved on the map: their traps are looked at right then, not at the next heartbeat (trapMoved, 10u-traps.js)
    on("ChatRoomSyncMapData",(data)=>{ try { if (data && typeof data.MemberNumber === "number" && data.MemberNumber !== CFG.BOT_MEMBER) trapMoved(data.MemberNumber); } catch(e){ warn("move:",e); } });
    // who's friends with the bot both ways (and online): the only people a beep can reach
    on("AccountQueryResult",(d)=>{
      try {
        if (!d || d.Query !== "OnlineFriends" || !Array.isArray(d.Result)) return;
        state.mutual = { at: Date.now(), set: new Set(d.Result.map(x => x && x.MemberNumber).filter(Number.isFinite)) };
        state.where = new Map(d.Result.filter(x => x && Number.isFinite(x.MemberNumber)).map(x => [x.MemberNumber, { room: x.ChatRoomName || null }]));   // which room each is in (roam passes, 10uk-roam.js)
        for (const mn of state.mutual.set) if (L.mailbox && L.mailbox[mn]) deliverMail(mn);
      } catch(e){ warn("friends result:", e); }
    });
    on("ChatRoomSync", ()=>{ state.lastHealthy = Date.now(); later(()=>pingCompanions(false), 4000); });

    on("ChatRoomSearchResponse",(d)=>{
      log("SearchResponse:",d);
      // the server's word for it is "CannotFindRoom" (v0.9.0 waited for "RoomNotFound",
      // which never comes, so the room was never rebuilt)
      if (d==="CannotFindRoom" || d==="RoomNotFound") later(tryCreateRoom,1500);
      if (d==="JoinedRoom") later(()=>snapshotRoom(true), 5000);
      // (Nov 23) the farm's full: the room's limit keeps out even its admin. Keep tryin', and don't reload over it
      if (d==="RoomFull"){ state.roomFullAt = Date.now(); setBadge("the farm's full: waitin' for a space…","#ffc49b"); }
    });
    on("ChatRoomCreateResponse", d=>log("CreateResponse:",d));
    // a login answer that's a word, not an account, is a refusal ("InvalidNamePassword")
    on("LoginResponse", d=>{ if (typeof d === "string" && /invalid|password|banned|locked/i.test(d)) loginRefused(); else if (d && typeof d === "object"){ state.loginTried = 0; if (!d.MemberNumber || d.MemberNumber === CFG.BOT_MEMBER) loginWorked(); } });   // (Dec 8: a login that works clears a refusal)
    on("disconnect", (reason)=>{ warn("Socket disconnected."); setBadge("disconnected","#ff9b9b"); try { dropped(typeof reason === "string" ? reason : ""); } catch(e){} });
    // the server throwin' the bot off, and why (sendin' too much, the account opened elsewhere): 06b-relog.js
    on("ForceDisconnect", (why)=>{ try { dropped(typeof why === "string" ? why : ""); } catch(e){} });
    // somebody's arousal moved: a seeded strap-on's wearer at the edge pumps (10y9w-strap-seed.js)
    on("ChatRoomSyncArousal", (d)=>{ try { if (d && state.straps && state.straps.has(d.MemberNumber)) strapCheck(d.MemberNumber, Number(d.Progress)); } catch(e){ warn("strap-on:", e); } });
    // back online: log back in right away rather than at the next heartbeat (Oct 25: Opera GX freezes a background tab
    // and the reconnect lands while it's asleep)
    on("connect", ()=>{ log("Socket reconnected."); state.lastHealthy = Date.now(); state.lastLoginAttempt = 0; later(heartbeat, 2500); });

    // /office <command>: run any farm command as the bot itself (a proprietor), answers on this screen
    try {
      if (typeof W.CommandCombine === "function" && !(W.Commands||[]).some(c => c && c.Tag === "office")){
        W.CommandCombine([{ Tag:"office", Description:"<command>: run a farm command as the farm bot (proprietor), e.g. /office zone a barn",
          Action:(args)=>{ const t = String(args||"").trim(); if (!t) return selfLine("Type a farm command after /office, like /office help me or /office zone a barn."); handleCommand(CFG.BOT_MEMBER, t, "local"); } }]);
      }
    } catch(e){ warn("/office:", e); }
    attachListeners._done = true;
    log("Listeners attached (chat + beeps + friends + sync)"+(state.relistened ? ", again ("+state.relistened+")" : "")+".");
    return true;
  }

