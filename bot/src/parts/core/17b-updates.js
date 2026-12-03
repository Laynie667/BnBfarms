  /* WHAT'S IN THIS FILE (17b-updates.js)
     A NEWER ONE'S OUT, AND THE SETUP CHECK (Dec 2; Laynie: "setup check, yes. update nudge, yes").
     • Every few hours I read dist/versions.json on GitHub, the newest of each script, written by the build. If my own
       scripts on this PC are behind (me, my add-ons, the Companion on my tab), the folk in CFG.UPDATE_TELL are told once
       for each new version: Tampermonkey only looks about once a day. An old Companion on the farm is told by the newest
       I know of, mine or GitHub's (07-send.js).
     • ?setup <who>, proprietors only: their Companion sends back its setup check (setup.js), that list and nothin' else,
       and they're told who looked. Never the diagnostic logs: those are Laynie's alone.
  */
  if (CFG.UPDATE_TELL === undefined) CFG.UPDATE_TELL = [221397];
  const UPD = { latest: null, at: 0, last: 0, err: "" };
  const VERSIONS_URL = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/versions.json";
  function verNewer(a, b){
    const p = String(a||"").split(".").map(Number), q = String(b||"").split(".").map(Number);
    if (p.length !== 3 || q.length !== 3 || p.some(n => !Number.isFinite(n)) || q.some(n => !Number.isFinite(n))) return false;
    for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return p[i] > q[i];
    return false;
  }
  // the newest Companion I know of: the one I came out with, or a newer one on GitHub
  function companionNewest(){ const g = UPD.latest && UPD.latest["farmhand-companion.user.js"]; return g && verNewer(g, COMPANION_VERSION) ? g : COMPANION_VERSION; }
  // what's runnin' on this PC, by its file
  function botScripts(){
    const out = [{ file: "farmhand-bot.user.js", label: "the bot", have: VERSION }];
    for (const a of ADDONS.values()) if (!a.only) out.push({ file: "farmhand-"+a.name+".user.js", label: a.label, have: a.version });
    if (typeof W.__farmhandCompanion === "string") out.push({ file: "farmhand-companion.user.js", label: "the Companion on my tab", have: W.__farmhandCompanion });
    return out;
  }
  function botBehind(){ return UPD.latest ? botScripts().filter(s => verNewer(UPD.latest[s.file], s.have)).map(s => Object.assign({ now: UPD.latest[s.file] }, s)) : []; }
  async function updatesRead(){
    try {
      const r = await W.fetch(VERSIONS_URL+"?t="+Math.floor(Date.now()/600000), { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
      if (!r || !r.ok) throw new Error("GitHub answered "+(r ? r.status : "nothin'"));
      const j = await r.json(); if (!j || typeof j !== "object") throw new Error("not a list of versions");
      UPD.latest = j; UPD.at = Date.now(); UPD.err = "";
    } catch(e){ UPD.err = String((e && e.message) || e); }
    return botBehind();
  }
  function updatesTell(list){
    const told = L.updatesTold || (L.updatesTold = {}), fresh = list.filter(b => told[b.file] !== b.now);
    if (!fresh.length) return;
    for (const b of fresh) told[b.file] = b.now;
    saveLedger();
    const text = "🌾 My scripts on the bot's PC are behind: "+fresh.map(b => b.label+" is "+b.have+", "+b.now+" is out").join("; ")+
                 ". On my PC click the Tampermonkey icon, then Check for userscript updates, then reload my page.";
    log("updates: "+text);
    for (const mn of CFG.UPDATE_TELL){
      if (hasCompanion(mn)) toCompanion(mn, text, "notice");
      else if (canBeep(mn)) send("AccountBeep", { MemberNumber: mn, BeepType: "", Message: text });
    }
  }
  // from the heartbeat: a couple of minutes after I start, then every six hours
  function updatesTick(){
    const now = Date.now();
    if (!UPD.last){ UPD.last = now - 6*3600000 + 120000; return; }
    if (now - UPD.last < 6*3600000) return;
    UPD.last = now;
    updatesRead().then(updatesTell).catch(e => warn("updates:", e));
  }

  // ?setup <who>: their setup check, from their Companion
  const SETUP_WAIT_MS = 20000;
  function setupCommand(sender, args, R){
    if (!isProprietor(sender)) return R("That one's for the proprietors, sugar. Your own setup check is in your Companion: Settings › 🩺 Setup check.");
    const t = resolveTarget((args || []).join(" "));
    if (!t) return R("?setup <who>: what, on their end, could stop the farm workin' for them, from their Companion. They're told you looked.");
    if (!hasCompanion(t)) return R(plainName(t)+" hasn't a Companion talkin' to me here, hon, so there's no setup check to ask for.");
    const id = Date.now().toString(36)+Math.random().toString(36).slice(2, 6);
    (state.setupAsks || (state.setupAsks = new Map())).set(id, { asker: sender, t, at: Date.now() });
    enqueue(makeMsg("setupAsk", { id, by: plainName(sender) }, t), true);
    audit(sender, "SETUP_ASK", String(t));
    R("🩺 Askin' "+plainName(t)+"'s Companion for their setup check. They'll be told you looked.");
    later(() => { const a = state.setupAsks.get(id); if (!a) return; state.setupAsks.delete(id); setupSay(sender, "🩺 "+plainName(t)+"'s Companion didn't answer. It may be older than the setup check, or they've gone."); }, SETUP_WAIT_MS);
  }
  addCommand("setup", { topic: "records", staff: true, private: true, run: (c) => setupCommand(c.sender, c.args, c.R) });
  // (in their panel; a whisper has no round brackets in it)
  function setupSay(mn, text){ if (hasCompanion(mn)) toCompanion(mn, text, "reply"); else whisper(mn, text.replace(/\s*\(([^)]*)\)/g, ", $1")); }
  function setupAnswer(mn, m){
    const asks = state.setupAsks; const a = asks && asks.get(String(m.id || ""));
    if (!a || a.t !== mn) return;   // not one I asked for, or not from who I asked
    asks.delete(String(m.id));
    const lines = Array.isArray(m.lines) ? m.lines.map(x => String(x).slice(0, 400)).slice(0, 30) : [];
    setupSay(a.asker, "🩺 "+plainName(mn)+"'s setup check:\n"+(lines.length ? lines.join("\n") : "nothin' came back"));
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __updates: UPD, __updatesRead: updatesRead, __updatesTell: updatesTell, __botBehind: botBehind, __companionNewest: companionNewest });
