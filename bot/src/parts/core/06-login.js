  /* WHAT'S IN THIS FILE (06-login.js)
     Friends, loggin' the bot in, findin' or rebuildin' the farm room, the on-screen badge, and the hooks
     the tests use.
  */
  /* ═══════════ FRIENDS ═══════════ */

  // on the BOT's friend list (that's what lets their beeps reach the bot)
  function isFriend(mn){
    try { return (W.Player.FriendList||[]).includes(mn); } catch(e){ return false; }
  }
  // Can a beep from the bot actually reach them? The server only delivers a beep if THEY have the bot on
  // THEIR friend list. The server's "OnlineFriends" answer lists exactly the people who are friends both
  // ways and online, so the bot asks for it every minute (askMutual) and trusts that.
  function canBeep(mn){
    const m = state.mutual;
    if (m && Date.now() - m.at < 5*60000) return m.set.has(mn);
    return false;   // not heard from the server yet: don't guess, a lost beep is a silent failure
  }
  function askMutual(){ try { W.ServerSend("AccountQuery", { Query:"OnlineFriends" }); } catch(e){ warn("friends query:", e); } }

  function findCommand(tag){
    try {
      return (W.Commands||[]).find(x =>
        x && x.Tag && x.Tag.toLowerCase().replace(/^\//,"") === tag.toLowerCase());
    } catch(e){ return null; }
  }

  function addFriend(mn, quiet){
    if (!CFG.AUTO_FRIEND || !mn || mn === CFG.BOT_MEMBER) return false;
    try { if (mn === W.Player.MemberNumber) return false; } catch(e){ return false; }
    if (isFriend(mn)) return false;

    let ok = false;
    try {
      const cmd = findCommand("friendlistadd");
      if (cmd && typeof cmd.Action === "function"){
        cmd.Action(String(mn), "/friendlistadd " + mn, [String(mn)]);
        ok = true; log("addFriend via /friendlistadd → " + mn);
      }
    } catch(e){ warn("friend route 1:", e); }

    if (!ok){
      try {
        if (typeof W.ChatRoomListUpdate === "function"){
          W.ChatRoomListUpdate(W.Player.FriendList, true, mn, "FriendRequest", false);
          ok = true; log("addFriend via ChatRoomListUpdate → " + mn);
        }
      } catch(e){ warn("friend route 2:", e); }
    }

    if (!ok){
      try {
        if (!Array.isArray(W.Player.FriendList)) W.Player.FriendList = [];
        W.Player.FriendList.push(mn);
        W.ServerSend("AccountUpdate", { FriendList: W.Player.FriendList });
        ok = true; warn("addFriend via raw AccountUpdate → " + mn);
      } catch(e){ warn("friend route 3:", e); }
    }

    if (ok && !quiet){
      later(()=>beep(mn,
        "🌾 You're on the farm office's friend list now, " + plainName(mn) + "! 💕\n\n" +
        "Beep me any time, from anywhere on the property — wedged in a corner, " +
        "hogtied, muzzled, it don't matter one bit. I read gag-talk just fine, sweetie.\n\n" +
        "🔴 Beep 'safe' and everything stops.\nBeep 'help' for everything else."), 1500);
    }
    return ok;
  }

  /* ───────────── credentials & badge ───────────── */

  function getCreds(){ return { user:GM_getValue("bnb_user",""), pass:GM_getValue("bnb_pass","") }; }
  /* (Dec 26, Laynie: "need to fix the bots login info thing so i can enter the info into it. Currently, i keep having to
     login by hand.") THE LOGIN FORM IS THE BOT'S OWN. It used the browser's prompt() boxes, and the BC Client has none
     (prompt() throws there), so "set bot login" did nothing and the bot never had a login to use. Now it's a little form
     on the page, opened from the badge or the menu, the same in every browser and in the client. Enter saves, Esc
     closes, and keys typed in it never reach the game. Once saved, the bot logs straight in if it's on a login screen. */
  function promptCreds(){
    const doc = W.document;
    const open = doc.getElementById("bnb-login-form");
    if (open){ try { open.querySelector("input").focus(); } catch(e){} return; }
    const had = getCreds();
    const box = doc.createElement("div"); box.id = "bnb-login-form";
    box.style.cssText = ["position:fixed","top:34px","left:4px","z-index:2147483647","background:rgba(20,15,10,.95)",
      "color:#ffd98a","font:13px/1.5 sans-serif","padding:10px 12px","border:1px solid #8a6a3a","border-radius:6px",
      "width:270px","box-shadow:0 4px 14px rgba(0,0,0,.5)"].join(";");
    const line = (t, css) => { const d = doc.createElement("div"); d.textContent = t; if (css) d.style.cssText = css; box.appendChild(d); return d; };
    line("🌾 The farm bot's login", "font-weight:bold;margin-bottom:6px");
    const field = (label, type, value, hint) => {
      line(label, "font-size:12px;opacity:.85");
      const i = doc.createElement("input");
      i.type = type; i.value = value || ""; i.spellcheck = false;
      i.autocomplete = type === "password" ? "new-password" : "off";
      if (hint) i.placeholder = hint;
      i.style.cssText = "width:100%;box-sizing:border-box;margin:2px 0 8px;padding:4px 6px;border-radius:4px;border:1px solid #8a6a3a;background:#fff8ea;color:#222;font:13px sans-serif";
      box.appendChild(i); return i;
    };
    const u = field("Account name (the one you log in with)", "text", had.user);
    const p = field("Password", "password", "", had.pass ? "one is saved: type it only to change it" : "");
    const msg = line("", "font-size:12px;color:#ff9b9b;min-height:1em");
    const row = doc.createElement("div"); row.style.cssText = "display:flex;gap:6px;justify-content:flex-end;margin-top:4px"; box.appendChild(row);
    const button = (t, fn, strong) => {
      const b = doc.createElement("button"); b.type = "button"; b.textContent = t;
      b.style.cssText = "cursor:pointer;padding:3px 10px;border-radius:4px;border:1px solid #8a6a3a;font:12px sans-serif;" + (strong ? "background:#ffd98a;color:#2a1d0c;font-weight:bold" : "background:#3a2c18;color:#ffd98a");
      b.addEventListener("click", fn); row.appendChild(b); return b;
    };
    const close = () => { try { box.remove(); } catch(e){} };
    const save = () => {
      const user = u.value.trim(), pass = p.value;
      if (!user){ msg.textContent = "The account name, please."; u.focus(); return; }
      if (!pass && !(had.pass && user === had.user)){ msg.textContent = "And its password."; p.focus(); return; }
      GM_setValue("bnb_user", user);
      if (pass) GM_setValue("bnb_pass", pass);
      GM_setValue("bnb_login_bad", "");   // a new login gets tried
      state.loginTried = 0; state.lastLoginAttempt = 0;
      close();
      if (onLoginScreen()){ setBadge("login saved: loggin' in…"); try { tryLogin(); } catch(e){ warn(e); } }
      else setBadge("login saved ✓ (used next time the bot logs in)", "#b6f0a0");
    };
    if (had.user || had.pass) button("Forget it", () => { GM_setValue("bnb_user",""); GM_setValue("bnb_pass",""); close(); setBadge("no login saved — click me","#ff9b9b"); });
    button("Cancel", close);
    button("Save", save, true);
    // keys typed here are the form's: the game never sees them (no chat, no login-screen Enter)
    for (const ev of ["keydown", "keyup", "keypress"]) box.addEventListener(ev, (e) => {
      e.stopPropagation();
      if (ev !== "keydown") return;
      if (e.key === "Enter"){ e.preventDefault(); save(); }
      else if (e.key === "Escape"){ e.preventDefault(); close(); }
    });
    doc.body.appendChild(box);
    try { (had.user ? p : u).focus(); } catch(e){}
  }
  function clearCreds(){ GM_setValue("bnb_user",""); GM_setValue("bnb_pass",""); W.alert("Cleared."); }

  function statusText(){
    const c = getCreds();
    let fl = "-";
    try { fl = (W.Player.FriendList||[]).length; } catch(e){}
    const mins = Math.round((Date.now()-state.lastHealthy)/60000);
    return "Farmhand v"+VERSION+"\n" +
      "\nGame found:   " + (typeof W.ServerSend === "function") +
      "\nFarm office:  " + (() => { const l = lockRead(); return !l ? "nobody holds it" : l.id === INSTANCE_ID ? "this tab" : "another copy (" + (l.where || "somewhere") + ", heard " + Math.round((Date.now() - l.at) / 1000) + " s ago)"; })() +
      "\nLogged in:    " + isLoggedIn() +
      "\nIn room:      " + inRoom() +
      "\nRoom admin:   " + botIsAdmin() +
      "\nTimer:        " + (state.worker ? "worker ✅" : "setInterval ⚠️") +
      "\nLast healthy: " + mins + " min ago" +
      "\nDrops:        " + dropsText() +
      "\nFriends:      " + fl +
      "\nHeard msgs:   " + state.heard +
      "\nCompanions:   " + companionCount() +
      "\nSend queue:   " + state.queue.length + (state.urgent.length ? " (+"+state.urgent.length+" urgent)" : "") +
      "\nMap saved:    " + (L && L.roomSnapshot ? new Date(L.roomSnapshot.at).toLocaleString() : "not yet") +
      "\nRegistered:   " + Object.keys(L?L.people:{}).length +
      "\nOn call:      " + forcedStaff().length +
      "\nPending apps: " + (L?L.applications.length:0) +
      "\nUser saved:   " + (c.user ? "yes ("+c.user+")" : "NO");
  }

  function exportLedger(){
    const txt = JSON.stringify(L,null,2);
    console.log(TAG+" ===== LEDGER BACKUP BEGIN ====="); console.log(txt);
    console.log(TAG+" ===== LEDGER BACKUP END =====");
    try {
      const blob = new Blob([txt],{type:"application/json"});
      const a = W.document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bnb-ledger-"+new Date().toISOString().slice(0,10)+".json";
      a.click();
    } catch(e){ warn("download:",e); }
    return "Ledger exported.";
  }

  try {
    GM_registerMenuCommand("Farmhand: set bot login", promptCreds);
    GM_registerMenuCommand("Farmhand: clear bot login", clearCreds);
    GM_registerMenuCommand("Farmhand: status", ()=>W.alert(statusText()));
    GM_registerMenuCommand("Farmhand: run the farm from this tab", takeOffice);
    GM_registerMenuCommand("Farmhand: export ledger", exportLedger);
    GM_registerMenuCommand("Farmhand: resync all keys", ()=>W.alert("Synced "+syncAllPresent(true)+" people."));
    GM_registerMenuCommand("Farmhand: friend everyone registered", ()=>{
      let n = 0;
      for (const mn in L.people) if (addFriend(parseInt(mn,10), true)) n++;
      W.alert("Friended "+n+" new. Total: "+(W.Player.FriendList||[]).length);
    });
    GM_registerMenuCommand("Farmhand: force reload", ()=>W.location.reload());
  } catch(e){ warn("menu:",e); }

  W.FarmhandSetLogin = promptCreds;
  W.FarmhandStatus   = ()=>{ console.log(statusText()); return statusText(); };
  W.FarmhandExport   = exportLedger;
  W.FarmhandLedger   = ()=>L;
  // the tests in tests/ peek inside through these; the live game never sets __FARMHAND_TEST__
  if (W.__FARMHAND_TEST__) Object.assign(W, { __st:()=>state, __cfg:CFG, __heartbeat:()=>heartbeat(), __pt:prodTick, __qt:quotaTick,__quotaOf:(m,d)=>quotaOf(m,d), __lt:leashTick, __ms:milkingStallTick, __vt:voiceTick, __sync:syncCompanions, __gt:gearTick, __ht:homeTick, __addons:(h, ...a)=>addonsEmit(h, ...a), __addonLine:(k, i)=>addonLine(k, i), __theyOf:(t)=>theyOf(t), __stateFor:(mn)=>stateFor(mn), __leadTick:()=>leadTick(), __ambient:()=>ambientTick(), __about:(t)=>aboutWhom(t), __announce:(t)=>announce(t), __emote:(t,who)=>emote(t,who), __wl:()=>whitelistSync(true), __mutualEvery:()=>roamWatching() ? 60000 : 120000, __reply:(mn,t,ch)=>reply(mn,t,ch), __office:()=>officeCheck(), __namesHere:(t)=>namesHere(t), __speciesCheck:(t)=>QUESTIONS.find(q=>q.key==="species").check(t), __genderCheck:(t)=>QUESTIONS.find(q=>q.key==="gender").check(t), __attach:()=>attachListeners(), __tryLogin:()=>tryLogin(), __beepText:(m)=>beepText(m), __nameOnce:(t,mn)=>nameOnce(t,mn), __buildContract:(n,mn,d)=>buildContract(contractTemplate(n),mn,d), __potionTick:()=>potionTick(), __penTick:()=>penTick(), __trapTick:()=>trapTick(), __rateLetsBy:(m,k)=>rateLetsBy(m,k), __corrupt:(m,n)=>corrupt(m,n), __under:(m)=>underOf(m), __goUnder:(m,n)=>goUnder(m,n), __lend:()=>state.lend, __keepTick:()=>keepersTick(), __body:(m)=>bodyOf(m), __drainMilk:(m,n)=>drainMilk(m,n), __farmLookTick:()=>farmLookTick(), __givePotion:(m,id,by)=>givePotion(m,id,by), __commands:COMMANDS, __commandClash:COMMAND_CLASH, __lines:()=>({ SEASON_LINES, TRAP_LINES, TOY_LINES, ANTHRO_LINES, MORE_LINES, EXTRA_LINES, VARIANT_LINES, BENCH_LINES, BROOD_LINES, CURSE_LINES, KEEP_LINES, UDDER_LINES, CORR_LINES, RANK_LINES, PARASITE_LINES, PARASITE_MORE, GEAR_LINES, FX_LINES, SHOT_LINES, INTENSITY_BY_TRAP, STALL_TRAITS, STALL_PEAK, FX_MORE, FX_OFF, FX_BITS, MORE_KEEP, MORE_UDDER, STALL_STORY, STALL_MORE, STALL_MORE_TRAITS, SCENES, TAIL_BITS }), __prodOf:(m)=>prodOf(m), __shape:(m)=>shapeFor(m), __pickFor:(m,k,l)=>pickFor(m,k,l), __bodyWords:(m,t)=>bodyWords(m,t), __strainGear:(m)=>strainGear(m), __strainSerums:(m)=>strainSerums(m), __strainParts:(s,n)=>strainParts(s,n), __tFill:(t,m,v)=>tFill(t,m,v), __conceive:(m,s,a,b,h)=>rollConception(m,s,a,b,h), __birth:(m)=>giveBirth(m), __milkCapOf:(m)=>milkCap(m), __udderTick:()=>{ state.udderAt = 0; uddersTick(); }, __wordsFor:(m,t)=>wordsFor(m,t), __overdue:(m)=>overdueStage(m), __milkCum:(m)=>stallClimax(m), __intSev:(m,s)=>intensitySev(m,s), __denyBeat: (m, t) => denyBeat(m, t), __capStarts: (t) => capStarts(t), __intTail:(m,k)=>intensityTail(m,5,6,k), __holes:(m)=>holesFor(m), __album:(m)=>albumFor(m, 60), __holeTook:(m,h,a)=>holeTook(m,h,a), __dreamTheme:(m)=>dreamTheme(m), __eggsWorth:(t,n)=>eggsWorth(t,n), __rank:(m)=>rankX(m), __broodBook:(m)=>broodBook(m), __belly:(m)=>bellyStage(m), __happening:(m)=>happeningFor(m), __gearOn:(m,s,l,d,x)=>gearOn(m,s,l,d,x), __heard:(mn,t)=>trapHeard(mn,t), __parasiteTick:()=>parasiteTick(), __parts:(m)=>parasiteParts(rec(m).parasite), __climax:(m)=>parasiteClimax(m), __nurse:(a,b)=>parasiteNurse(a,b), __parasiteChance:(m)=>parasiteChance(m), __kiss:(a,f,s,t)=>parasiteKiss(a,f,s,t), __load:(s,m,h,x)=>parasiteLoad(s,m,h,x), __shot:(t,by,text,how)=>applyShot(t,by,text,how), __slow:(mn)=>slowOf(mn), __milkRate:(mn)=>milkRate(mn), __benchTick:()=>benchTick(), __roll:(m,s,a,b)=>rollConception(m,s,a,b), __contractTick:()=>{ state.cwAt=0; contractWatchTick(); }, __titledName:(mn)=>titledName(mn), __lingerTick:()=>lingerTick(), __ribbonTick:()=>ribbonTick(), __dareTick:()=>dareTick(), __potionOn:(mn,id)=>potionOn(mn,id), __milkRate:(mn)=>milkRate(mn), __addonLine:(k,i)=>addonLine(k,i), __lineInfo:(m,x)=>lineInfo(m,x), __gearSense:(m)=>gearSense(m), __symTick:()=>symbioteTick(), __symBond:(m,k,h)=>symBond(m,k,h), __symFed:(m,h,x)=>symbioteFed(m,h,x), __capacity:(m)=>capacity(m), __symLines:()=>SYM_LINES, __newTrapLines:()=>NEW_TRAP_LINES, __farmGear:(m)=>farmGearFor(m), __mazeTick:()=>mazeTick(), __symSpread:(a,b,k,h)=>symSpread(a,b,k,h), __symGear:(m)=>symGear(m), __farmSets:()=>({ TRAP_GEAR, TRAP_KINDS, CURSES, SUIT_STAGES, SUIT_COLOR, MESS, MESS_BY_TRAP, SYM_GEAR, WILD_KITS }), __messShelf:()=>MESS_SHELF, __broodTick:()=>broodTick(), __teaseTick:()=>teaseMeTick(), __echsTick:()=>echsTick(), __roamTick:()=>{ state.roamTickAt = 0; roamTick(); }, __teaseLine:(m)=>teaseLine(m), __teaseCtx:(m)=>teaseContexts(m).map(c=>c[0]) });
  W.FarmhandSyncKeys = ()=>syncAllPresent(true);
  W.FarmhandFriends  = ()=>W.Player.FriendList;
  W.FarmhandAddFriend= (mn)=>addFriend(mn, false);
  W.FarmhandOnCall   = ()=>forcedStaff();

  function makeBadge(){
    if (!CFG.SHOW_BADGE || state.badge) return;
    const d = W.document.createElement("div");
    d.textContent = "🌾 Farmhand: starting…";
    d.style.cssText = ["position:fixed","top:4px","left:4px","z-index:2147483647",
      "background:rgba(20,15,10,.88)","color:#ffd98a","font:12px/1.4 monospace",
      "padding:5px 9px","border:1px solid #8a6a3a","border-radius:5px",
      "cursor:pointer","user-select:none","max-width:320px"].join(";");
    d.title = "Click: set login • Shift+Click: status";
    d.addEventListener("click", ev => ev.shiftKey ? W.alert(statusText()) : promptCreds());
    W.document.body.appendChild(d);
    state.badge = d;
  }
  function setBadge(t,c){ if(!state.badge) return; state.badge.textContent="🌾 "+t; state.badge.style.color=c||"#ffd98a"; }

  /* ───────────── probes / login / room ───────────── */

  /* ONE FARM OFFICE. The bot only runs as the bot's own account (CFG.BOT_MEMBER), and only one copy at a
     time: copies in other tabs or browsers on this computer check in through a shared lock, and the ones
     that aren't in charge stay quiet (no answers, no saves). Otherwise a second copy, holding an older copy
     of the books, answers commands and saves over the real books: people "vanish" from the ledger. */
  const INSTANCE_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const LOCK_KEY = "bnb_office_lock", LOCK_FRESH_MS = 45000;
  /* (Dec 8, Laynie: "make sure the bots relog is more robust for the Opera GX browser") THE OFFICE IS HELD FROM THE
     START, logged in or not. It used to be checked only once a copy was logged in, so a second copy logged in first,
     knockin' the first one off (the server lets an account in once), and the two kicked each other about. And a copy
     mid-reconnect didn't keep its hold, so a spare tab took over every time the line went. Now the copy in charge keeps
     its hold every heartbeat, whatever it's doin', and a copy that isn't in charge never logs in: it stands by. So a
     second tab of the game left open is a SPARE: if the first one dies (a crash, Opera puttin' it to sleep, a reload that
     lands on the browser's error page) its hold goes stale in 45 seconds and the spare logs in and runs the farm. */
  /* (Dec 10, Laynie: "im only running one tab, but it says its the spare?") ONLY THE GAME'S OWN PAGE HOLDS THE OFFICE. The
     script runs on every page of the game's sites, so another page there (the site's front page, the forum, a frame, a
     window left open in another Opera GX workspace or the sidebar) held the office with no game in it, and the real tab
     stood by as the spare with the farm shut. Now a page with no game never holds it, the script stays out of frames
     (@noframes), the hold says where it is (the spare's badge shows it), and "Farmhand: run the farm from this tab" in the
     userscript menu takes it over at once. */
  function gameHere(){
    try { if (W.self && W.top && W.self !== W.top) return false; } catch(e){ return false; }   // (a frame: never)
    return typeof W.ServerSend === "function";
  }
  function placeHere(){
    try {
      const l = W.location, m = /^[a-z]+:\/\/([^/?#]+)([^?#]*)/i.exec(String(l && l.href || ""));   // (host and path: never the query)
      return String(m ? m[1] + m[2] : (l && l.host || "") + (l && l.pathname || "")).slice(0, 80) || "another page";
    } catch(e){ return "another page"; }
  }
  function lockRead(){ try { return JSON.parse(GM_getValue(LOCK_KEY, "null")); } catch(e){ return null; } }
  function spareWords(l){
    const ago = l && l.at ? Math.max(0, Math.round((Date.now() - l.at) / 1000)) : 0;
    return "spare: another copy runs the farm" + (l && l.where ? " (" + l.where + ", heard " + ago + " s ago)" : "") + ". Userscript menu › Farmhand: run the farm from this tab";
  }
  // the userscript menu: this tab takes the office now; the other copy sees it and stands by within a heartbeat
  function takeOffice(){
    if (!gameHere()){ W.alert("There's no game on this page, so the farm can't run from it. Use the tab with Bondage Club open."); return; }
    try { GM_setValue(LOCK_KEY, JSON.stringify({ id: INSTANCE_ID, at: Date.now(), where: placeHere(), took: true })); } catch(e){}
    log("Took the farm office by hand (the userscript menu).");
    W.alert("This tab runs the farm now. The other copy stands by within a few seconds; if it was logged in as the bot, it gets knocked off when this one logs in.");
  }
  function lockLetGo(){ try { const l = lockRead(); if (l && l.id === INSTANCE_ID) GM_setValue(LOCK_KEY, "null"); } catch(e){} }
  function officeCheck(){
    // wrong account: never run (and never hold the office: the spare or the real one needs it)
    let me = 0; try { me = W.Player && W.Player.MemberNumber; } catch(e){}
    if (me && me !== CFG.BOT_MEMBER){
      if (state.dormant !== "account"){ state.dormant = "account"; lockLetGo(); warn("This is account "+me+", not the farm bot ("+CFG.BOT_MEMBER+"). The Farmhand Bot script stays off here."); }
      return false;
    }
    // no game on this page (or a frame): never hold the office
    if (!gameHere()){
      if (state.dormant !== "nogame"){ state.dormant = "nogame"; lockLetGo(); warn("No game on this page: the Farmhand Bot stays off here and leaves the office to the game's tab."); }
      return false;
    }
    // another copy is in charge: stay quiet
    const lock = lockRead(), now = Date.now();
    if (lock && lock.id !== INSTANCE_ID && now - lock.at < LOCK_FRESH_MS){
      if (state.dormant !== "copy"){ state.dormant = "copy"; warn("Another copy of the Farmhand Bot is already running the farm (" + (lock.where || "another tab or browser") + "). This one stands by, and takes over if that one goes quiet, or now from the userscript menu: Farmhand: run the farm from this tab."); }
      return false;
    }
    // we're in charge (again): if we were quiet, re-read the books first so nothing newer is lost
    if (state.dormant){ const was = state.dormant; state.dormant = null; if (was === "copy"){ loadLedger(); log("Took over the farm office; re-read the books."); } }
    try { GM_setValue(LOCK_KEY, JSON.stringify({ id: INSTANCE_ID, at: now, where: placeHere() })); } catch(e){}
    return true;
  }
  // leavin' (a reload, the tab closed): let go of the office so the page that comes back, or the spare, has it at once
  try { W.addEventListener("pagehide", () => lockLetGo()); } catch(e){}
  // a person typin' in the game's login boxes (a key pressed there, or somethin' pasted): tryLogin leaves them be a while
  const LOGIN_TYPING_MS = 90000;
  try {
    const typed = (e) => { try { const id = e && e.target && e.target.id; if (id === "InputName" || id === "InputPassword") state.loginTypedAt = Date.now(); } catch(err){} };
    for (const ev of ["keydown", "input", "paste"]) W.document.addEventListener(ev, typed, true);
  } catch(e){}

  // On the game's Relog screen (after a disconnect: the game keeps who you were but you're not signed in) the bot
  // isn't logged in either, whatever Player still says (Oct 25, Opera GX: the bot sat there tryin' to join its room).
  function onLoginScreen(){ try { return W.CurrentScreen === "Relog" || W.CurrentScreen === "Login"; } catch(e){ return false; } }
  function isLoggedIn(){ try { return !!(W.Player && W.Player.MemberNumber) && !onLoginScreen(); } catch(e){ return false; } }
  function serverUp(){ try { return W.ServerIsConnected !== false; } catch(e){ return true; } }
  function currentRoomName(){
    try {
      if (W.ChatRoomData && W.ChatRoomData.Name) return W.ChatRoomData.Name;
      if (W.ChatRoomName) return W.ChatRoomName;
    } catch(e){}
    return "";
  }
  function inRoom(){
    try {
      if (!Array.isArray(W.ChatRoomCharacter) || !W.ChatRoomCharacter.length) return false;
      return currentRoomName().toLowerCase() === CFG.ROOM_NAME.toLowerCase();
    } catch(e){ return false; }
  }
  function socketAlive(){
    try { return !!(W.ServerSocket && W.ServerSocket.connected !== false); } catch(e){ return false; }
  }

  /* Seen live: the saved login was out of date, and the bot tried it every 20 seconds, refused every time
     (that's how accounts get locked), writin' into the login boxes while somebody was typin' there. Now a
     refused login is remembered (a fingerprint of it, never the password) and not tried again until the saved
     login is changed; nobody's typin' gets overwritten; and repeated tries slow down. */
  const credPrint = (user, pass) => { let h = 5381; for (const ch of String(user)+"\n"+String(pass)) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return String(h); };
  // (Oct 25: the game's LoginDoLogin wants the name and password handed to it; the bot used to call it bare, so it sent
  // no login at all, the game said "InvalidNamePassword", and the bot wrote off its own good login as refused. Any
  // fingerprint saved before 0.48.1 may be that mistake, so it's cleared once.)
  if (GM_getValue("bnb_login_bad_fix", "") !== "0.48.1"){ GM_setValue("bnb_login_bad", ""); GM_setValue("bnb_login_bad_fix", "0.48.1"); }
  // (Dec 8) a refusal isn't for good any more. The server can say no while it's comin' back up, and one "no" kept the farm
  // shut till somebody logged the bot in by hand. Now the same login is tried again after 10 minutes, then 20, 40, and
  // every hour after that (slow enough that a wrong one never gets the account locked), and any login that works
  // clears it. The mark: { p: a fingerprint, never the password; at: when; n: how many in a row }.
  function loginBad(){
    const v = GM_getValue("bnb_login_bad", ""); if (!v) return null;
    try { const o = JSON.parse(v); if (o && typeof o === "object" && o.p) return o; } catch(e){}
    return { p: String(v), at: 0, n: 1 };   // (a mark from before Dec 8: just the fingerprint)
  }
  const loginBadWait = (b) => Math.min(60, 10 * Math.pow(2, Math.max(0, ((b && b.n) || 1) - 1))) * 60000;
  function loginWorked(){ if (GM_getValue("bnb_login_bad", "")) GM_setValue("bnb_login_bad", ""); }
  function loginRefused(){
    const { user, pass } = getCreds();
    if (!user || !pass || !state.loginSent || Date.now() - state.lastLoginAttempt > 20000) return;   // only a reply to the bot's own try, with the login really in it, counts
    const print = credPrint(user, pass), was = loginBad(), b = { p: print, at: Date.now(), n: was && was.p === print ? (was.n || 1) + 1 : 1 };
    GM_setValue("bnb_login_bad", JSON.stringify(b));
    warn("The game refused the saved login (wrong name or password, or the server's not right yet). Tryin' it again in "+Math.round(loginBadWait(b)/60000)+" minutes; log in by hand, or click the 🌾 badge and save the right one, any time.");
  }
  function tryLogin(){
    const { user, pass } = getCreds();
    if (!user || !pass){ setBadge("no login saved — click me","#ff9b9b"); return; }
    const bad = loginBad();
    if (bad && bad.p === credPrint(user, pass) && Date.now() - (bad.at || 0) < loginBadWait(bad)){
      const at = new Date((bad.at || 0) + loginBadWait(bad)), hm = String(at.getHours()).padStart(2, "0")+":"+String(at.getMinutes()).padStart(2, "0");
      setBadge("saved login refused: tryin' again at "+hm+" (or log in by hand)","#ff9b9b"); return;
    }
    // a copy that isn't in charge never logs in: it would knock the one that is off (Dec 8, officeCheck)
    { const l = lockRead(); if (l && l.id !== INSTANCE_ID && Date.now() - l.at < LOCK_FRESH_MS){ setBadge(spareWords(l),"#ffc49b"); return; } }
    const now = Date.now();
    // the bot's account was opened somewhere else: they get a few minutes before it's taken back (06b-relog.js)
    if (state.dupUntil > now){ setBadge("the bot's account was opened somewhere else: takin' it back in "+Math.ceil((state.dupUntil-now)/60000)+" min","#ffc49b"); return; }
    // no connection: a login sent now goes nowhere (and isn't counted). The game reopens a dropped line by itself, but
    // not one the server threw off (R134 closes that one for good): the bot opens it again (06b-relog.js)
    if (!serverUp()){ if (!reopen()) setBadge("waitin' for the server to come back…","#ffc49b"); return; }
    if (now - state.lastLoginAttempt < (state.loginTried >= 3 ? 120000 : 15000)) return;   // after three tries, every two minutes
    // somebody's typin' in the login boxes: leave them be. (Dec 8, Laynie: "usually, when i come home and she is down, her
    // tab is on BC's login page". The game puts the cursor in the name box by itself when that page loads, and the bot
    // took a cursor sittin' there for somebody typin': after every watchdog reload it waited, for hours, for nobody.
    // Now only keys really pressed in those boxes in the last LOGIN_TYPING_MS count.)
    if (now - (state.loginTypedAt || 0) < LOGIN_TYPING_MS){ setBadge("waitin' while somebody logs in…"); return; }
    state.lastLoginAttempt = now; state.loginTried++; state.loginSent = false;
    const relog = (() => { try { return W.CurrentScreen === "Relog"; } catch(e){ return false; } })();
    const name = relog && W.Player && W.Player.AccountName ? W.Player.AccountName : user;
    setBadge((relog ? "loggin' back in" : "logging in")+"… ("+state.loginTried+")");
    // a try the game is still sat on (no answer came) would block every new one
    try { if (W.LoginSubmitted && typeof W.LoginStatusReset === "function") W.LoginStatusReset(); } catch(e){}
    try {
      const n = W.document.getElementById("InputName"), p = W.document.getElementById("InputPassword");
      if (n) n.value = name; if (p) p.value = pass;
      if (typeof W.LoginDoLogin === "function"){ W.LoginDoLogin(name, pass); state.loginSent = true; return; }   // the Relog screen and the login screen both go through this
    } catch(e){ warn(e); }
    try { W.ServerSend("AccountLogin",{ AccountName:name, Password:pass }); state.loginSent = true; } catch(e){ warn(e); }
  }

  function tryEnterRoom(){
    const now = Date.now();
    if (now - state.lastRoomAttempt < 12000) return;
    state.lastRoomAttempt = now;
    setBadge("joining room…");
    try { W.ServerSend("ChatRoomJoin",{ Name: CFG.ROOM_NAME }); } catch(e){ warn(e); }
  }

  // Remember the live room (map, bans, settings) so a rebuild brings the farm back whole.
  function snapshotRoom(force){
    if (!inRoom()) return;
    const now = Date.now();
    if (!force && now - state.lastSnapshot < CFG.ROOM_SNAPSHOT_MIN*60000) return;
    state.lastSnapshot = now;
    try {
      const d = W.ChatRoomData;
      if (!d) return;
      const snap = {
        Description:d.Description, Background:d.Background, Limit:d.Limit,
        Language:d.Language, Space:d.Space, BlockCategory:d.BlockCategory,
        Ban:d.Ban, Whitelist:d.Whitelist, Visibility:d.Visibility, Access:d.Access,
        Custom:d.Custom, MapData:d.MapData
      };
      const json = JSON.stringify(snap);
      if (L.roomSnapshot && JSON.stringify(L.roomSnapshot.room) === json) return;
      L.roomSnapshot = { at:now, room:JSON.parse(json) };
      saveLedger();
      dbg("room snapshot saved"+(d.MapData && d.MapData.Type ? " (map: "+d.MapData.Type+")" : ""));
    } catch(e){ warn("snapshotRoom:", e); }
  }

  function tryCreateRoom(){
    setBadge("rebuilding room…");
    const s = (L.roomSnapshot && L.roomSnapshot.room) || {};
    log("Rebuilding room: "+CFG.ROOM_NAME+(s.MapData ? " (with saved map)" : " (NO saved map)"));
    const visibility = s.Visibility || (CFG.ROOM_PRIVATE?["Admin"]:["All"]);
    const access = s.Access || ["All"];
    const data = {
      Name:CFG.ROOM_NAME,
      Description: s.Description || CFG.ROOM_DESC,
      Background: s.Background || CFG.ROOM_BG,
      Limit: s.Limit || CFG.ROOM_LIMIT,
      Language: s.Language || "EN",
      Space: s.Space || "",
      Private: !visibility.includes("All"), Locked: !access.includes("All"),
      Visibility: visibility, Access: access,
      Admin: CFG.ROOM_ADMINS.slice(),
      Ban: Array.isArray(s.Ban) ? s.Ban : [],
      BlockCategory: Array.isArray(s.BlockCategory) ? s.BlockCategory : [],
      Game:""
    };
    if (Array.isArray(s.Whitelist)) data.Whitelist = s.Whitelist;
    if (s.Custom) data.Custom = s.Custom;
    if (s.MapData) data.MapData = s.MapData;
    try { W.ServerSend("ChatRoomCreate", data); } catch(e){ warn(e); }
  }

