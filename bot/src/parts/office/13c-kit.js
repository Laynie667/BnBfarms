  /* WHAT'S IN THIS FILE (13c-kit.js)
     THE FARM KIT (Laynie, Dec 28: "for people that apply, is there anyway we could add messages that the bot sends with
     links to the scripts they need, if they dont have them? maybe something that directs them to our launchers too?
     That only sends once or when asked."). Once somebody's application is in, I tell them what they're missin' for the
     farm (the Companion, the Deed, the Dispensary, LSCG for the trances) and where to get each, and about the BC Client,
     which has them all in one list. That goes once and never again; ?kit shows the whole lot any time, with a ✓ on what
     they've already got, and staff can send it to somebody with ?kit <name>.
  */
  /* ───────────── THE FARM KIT ───────────── */

  const KIT_RAW = "https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/";
  const KIT_CLIENT = "https://github.com/Laynie667/bc-client/releases/latest";
  const KIT_PAGE = "https://github.com/Laynie667/BnBfarms#install";

  // what they run that I can see from here: the Companion, the Deed and the Dispensary say hello in the room, and LSCG
  // shows on them. Somebody I can't see (a beep from another room) gets the whole list.
  function kitHas(mn){
    const C = charFor(mn), c = state.companions.get(mn), r = rec(mn);
    let deed = false, disp = false;
    try { deed = !!deedNowMap()[mn]; } catch(e){ /* not heard */ }
    if (!deed && r && Date.now() - (r.deedSeen || 0) < 14 * 86400000) deed = true;
    try { disp = dispMap().has(mn); } catch(e){ /* not heard */ }
    return { seen: !!C, companion: hasCompanion(mn), deed, disp, lscg: !!(C && C.LSCG), client: !!(c && c.client) };
  }

  // the kit, in words. all: every piece, a ✓ on what they've got (asked for); otherwise only what's missin' ("" when
  // nothin' is)
  function kitText(mn, all){
    const h = kitHas(mn), have = " ✓ you've got it";
    const pieces = [];
    if (all || !h.companion) pieces.push("🌾 THE FARMHAND COMPANION, the one you need"+(h.companion ? have : "")+
      "\nYour farm panel: your record, your herd, your contract, and a button for near everything I do."+
      (h.companion ? "" : "\nGet Tampermonkey for your browser first (tampermonkey.net), then open this and press Install:\n"+KIT_RAW+"farmhand-companion.user.js"));
    if (all || !h.deed) pieces.push("📜 THE FARMHAND'S DEED, for your contract, rules and keyholders"+(h.deed ? have : "")+
      (h.deed ? "" : "\n"+KIT_RAW+"farmhand-deed.user.js"));
    if (all || !h.disp) pieces.push("💉 THE FARMHAND'S DISPENSARY, doses from crafted things anywhere in the club, if you want 'em"+(h.disp ? have : "")+
      (h.disp ? "" : "\n"+KIT_RAW+"farmhand-dispensary.user.js"));
    if (all || !h.lscg) pieces.push("🌀 LSCG, for the farm's trances and a good deal of the gear's tricks"+(h.lscg ? have : "")+
      (h.lscg ? "" : "\nIt isn't ours: it's in FUSAM's add-on list (and the BC Client's)."));
    if (!pieces.length) return "";
    const launcher = h.client
      ? "🖥️ You're playin' in the BC Client already, so it's easier still: its Add-ons list has every one of these, a tick each."
      : "🖥️ OR SKIP TAMPERMONKEY: our own launcher, the BC Client, plays the club in its own window (Windows, Mac, Linux, Android) "+
        "and has every one of these in its Add-ons list, a tick each. Several accounts at once, too:\n"+KIT_CLIENT;
    return "🧺 YOUR FARM KIT, "+plainName(mn)+"\n"+
      (all ? "" : (h.seen ? "Here's what you're missin' for the farm" : "Here's what the farm runs on (skip whatever you've got already)")+
                  ". Every piece is free and keeps itself up to date.\n")+
      "\n"+pieces.join("\n\n")+"\n\n"+launcher+
      "\n\nNo clickable link? Copy it into your browser. Every piece, explained: "+KIT_PAGE+
      (all ? "" : "\nI'll only send this the once. Say ?kit any time to see it again.");
  }

  // after an application: the once, and only when there's somethin' missin'
  function kitAfterApply(mn, s){
    L.kitSent = L.kitSent || {};
    if (L.kitSent[mn]) return;
    const text = kitText(mn, false);
    if (!text) return;
    L.kitSent[mn] = Date.now(); saveLedger();
    appSay(mn, text, s);
  }

  // ?kit · staff: ?kit <name> sends it to them
  function kitCommand(c){
    const who = c.args[0] && isStaff(c.sender) ? resolveTarget(c.args[0]) : 0;
    if (c.args[0] && isStaff(c.sender)){
      if (!who){ c.R("Send the kit to who, sugar? ?kit and their name or member number."); return; }
      whisper(who, kitText(who, true));
      c.R("🧺 Sent "+plainName(who)+" the farm kit"+(charFor(who) ? "." : " (they're not here, so it went by beep or waits for 'em)."));
      return;
    }
    c.R(kitText(c.sender, true));
  }
  addCommand("kit install links launcher scripts", { topic: "joining", private: true, interview: true, run: (c) => kitCommand(c) });
