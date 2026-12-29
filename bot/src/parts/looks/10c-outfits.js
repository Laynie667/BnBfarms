  /* WHAT'S IN THIS FILE (10c-outfits.js)
     Outfits and uniforms: slots by species × gender, fallbacks, who holds the keys to farm locks,
     offerin' an outfit to someone's Companion, savin' one a proprietor is wearin'. Dress me with a player's own look
     ticked (their Companion keeps it, Dec 3), and the contract's tack back over it.
  */
  /* ═══════════ OUTFITS & UNIFORMS ═══════════
     A proprietor dresses themselves (clothes, restraints, and locks on whatever should be locked) and
     saves it from their Companion. I keep it in the ledger and offer it to folks' Companions:
     "Put on your farm outfit? Yes / Not now". They put it on themselves, so the game always allows it,
     and every lock that was in the saved outfit becomes a high security padlock keyed to the farm.

     Slots: "cow|female" (species|gender), "cow|*", "*|femboy", "stock" (anybody), "uniform:farmhand",
     "uniform:mandated", "uniform:herdmaster", "uniform:proprietor", "special:<name>". */
  const OUTFIT_MAX_CHARS = 60000;
  function outfitsLedger(){
    L.outfits = L.outfits || {};
    L.outfitRules = Object.assign({ onApprove: true, onClockIn: true, changeBack: true, keys: "staff" }, L.outfitRules || {});
  }
  // the gender an outfit goes by: what they told us, else what their body says
  function genderOf(mn){ const r = rec(mn) || {}; return r.gender || (r.futa ? "futa" : hasVulva(mn) ? "female" : "male"); }
  function outfitSlotFor(mn){
    outfitsLedger();
    // smart match (Oct 26): a kitty's record says "kitty", a saved slot may say "kitt" or "cat", the farm's kit is "kitt"
    const r = rec(mn) || {}, raw = String(r.species || "").toLowerCase().trim(), g = genderOf(mn);
    const key = speciesKeyOf(raw), kit = FARM_OUTFITS.outfitSpeciesOf(raw);
    const names = [...new Set([raw, key, kit, key === "kitt" ? "kitty" : null, key === "kitt" ? "cat" : null].filter(Boolean))];
    const saved = names.map(sp => sp+"|"+g).concat(names.map(sp => sp+"|*"), ["*|"+g]).find(k => L.outfits[k]);
    return saved || (kit && farmOutfit("farm:"+kit+"|"+g) ? "farm:"+kit+"|"+g : null) || (L.outfits.stock ? "stock" : null);
  }
  // the farm's own starter outfit for a species and gender (shared/farm-outfits.js, Oct 22): fills every slot no proprietor
  // has dressed yet, and a proprietor's own saved outfit always wins. "farm:cow|female" → { data, items, locks }
  function farmOutfit(slot){
    const m = /^farm:([a-z]+)\|([a-z]+)$/.exec(String(slot || "")); if (!m) return null;
    const pieces = FARM_OUTFITS.outfitPieces(m[1], m[2]); if (!pieces || !W.LZString) return null;
    const items = pieces.map(p => ({ Group: p.Group, Name: p.Name, Color: p.Color, Property: p.Property ? JSON.parse(JSON.stringify(p.Property)) : {}, locked: !!p.locked }));
    return { data: W.LZString.compressToBase64(JSON.stringify({ v: 1, items })), items: items.length, locks: items.filter(i => i.locked).length, farm: true };
  }
  function uniformSlotFor(mn){
    outfitsLedger();
    const order = isProprietor(mn) ? ["proprietor","herdmaster","farmhand"] : hasRole(mn, ROLE.HERDMASTER) ? ["herdmaster","farmhand"]
                : isMandated(mn) ? ["mandated","farmhand"] : ["farmhand"];
    return order.map(x => "uniform:"+x).find(k => L.outfits[k]) || null;
  }
  // who holds the keys to a farm lock on them
  function outfitKeysFor(mn){
    outfitsLedger();
    const leader = herdLeaderOf(mn), owners = CFG.PROPRIETORS.slice();
    const staff = Object.keys(L.people).map(Number).filter(m => isStaff(m));
    const k = L.outfitRules.keys === "owners" ? owners : L.outfitRules.keys === "leader" ? (leader ? [leader] : owners) : staff.concat(leader ? [leader] : []);
    return Array.from(new Set(k.concat([CFG.BOT_MEMBER]))).filter(m => m !== mn).slice(0, 100);
  }
  // "cow female" → cow|female · "cow any" → cow|* · "any femboy" → *|femboy · "stock" · "farmhand" → uniform:farmhand · "luxury" → special:luxury
  function outfitSlotFrom(words){
    const w = words.map(x => String(x).toLowerCase()).filter(Boolean);
    if (!w.length) return null;
    if (w[0] === "stock" || w[0] === "default") return "stock";
    if (["farmhand","mandated","herdmaster","proprietor"].includes(w[0])) return "uniform:"+w[0];
    if (w[0] === "special" && w[1]) return "special:"+w[1].replace(/[^a-z0-9_-]/g,"");
    if (w.length >= 2){
      const sp = w[0] === "any" ? "*" : speciesFrom(w[0]), g = w[1] === "any" ? "*" : w[1];
      if (sp && (g === "*" || GENDERS.includes(g)) && !(sp === "*" && g === "*")) return sp+"|"+g;
    }
    if (/^[a-z][a-z0-9_-]{1,19}$/.test(w[0]) && !speciesFrom(w[0])) return "special:"+w[0];
    return null;
  }
  // a farm starter outfit goes by its own name (Oct 25): "farm:cow|female" → "Dairy Darling outfit"
  const farmParts = (k) => k.slice(5).split("|");
  const farmName = (k) => FARM_OUTFITS.outfitName(...farmParts(k));
  const outfitDescFor = (k) => /^farm:/.test(String(k || "")) ? FARM_OUTFITS.outfitDesc(...farmParts(k)) || "" : "";
  const slotLabel = (k) => k.startsWith("farm:") ? (farmName(k) ? farmName(k)+" outfit" : "farm "+farmParts(k).map(x => x === "kitt" ? "kitty" : x).join(" · ")+" outfit") : k === "stock" ? "Any new stock" : k.startsWith("uniform:") ? k.slice(8)+" uniform" : k.startsWith("special:") ? k.slice(8)
                         : k.split("|").map(x => x === "*" ? "any" : x).join(" · ");

  function offerOutfit(mn, slot, why, auto){
    outfitsLedger();
    const o = slot && (L.outfits[slot] || farmOutfit(slot));
    if (!o) return "There's no outfit saved for that, sugar. ?outfit shows what's saved.";
    if (!hasCompanion(mn)){
      // they still hear about it, so nothin' happens behind their back
      tell(mn, "👗 The farm has your "+slotLabel(slot)+" ready"+(why ? " ("+why+")" : "")+". The Companion can put it on you in one tap; without it, staff can help you dress by hand.");
      return plainName(mn)+" isn't runnin' the Companion, so I can't hand 'em an outfit. I've told 'em it's ready, and they can dress by hand.";
    }
    enqueue(makeMsg("outfit", { slot, label: slotLabel(slot), desc: outfitDescFor(slot), data: o.data, keys: outfitKeysFor(mn), why: why || "", auto: !!auto, id: ++companionSeq }, mn));
    audit(CFG.BOT_MEMBER, "OUTFIT_OFFER", mn+" "+slot);
    return "";
  }
  // the outfit a new contract owes them: on now if their Companion's here, else when it next says hello (07-send.js)
  function contractOutfitNow(mn){
    const r = rec(mn), o = r && r.outfitOwed;
    if (!o || r.contractDressedAt || r.ownOutfit){ if (r && o) { r.outfitOwed = null; saveLedger(); } return; }
    if (Date.now() - o.at > 7*24*3600000){ r.outfitOwed = null; saveLedger(); return; }   // a week on, let it go
    if (!hasCompanion(mn)){
      if (!o.told){ o.told = true; saveLedger(); tell(mn, "👗 Your new contract comes with the "+slotLabel(o.slot)+". Turn on the Companion and it goes on you the moment it's back, or staff can help you dress by hand."); }
      return;
    }
    if (o.sentAt && Date.now() - o.sentAt < 60000) return;   // already on its way
    if ((o.sends||0) >= 3){ r.outfitOwed = null; saveLedger(); return; }   // three tries and no answer: staff can ?outfit offer by hand
    o.sentAt = Date.now(); o.sends = (o.sends||0) + 1; saveLedger();
    const err = offerOutfit(mn, o.slot, "It goes with your new contract", true);
    if (err){ r.outfitOwed = null; saveLedger(); notifyStaff("👗 Couldn't dress "+plainName(mn)+" for their contract: "+err, false); }
  }
  // BOUND ON SIGNING, IN THEIR OWN CLOTHES (Nov 24, the suggestion box's #66, Kitty Sera: "the farm should still bind new
  // livestock on contract signing, even if their clothing remains with 'keep outfit'"; Laynie: "livestock should be bound
  // upon signing… for those with the keep outfit option, they need comparable restraints… by contract level"). Somebody on
  // ?ownoutfit keeps their own clothes, and the restraints of their kind's farm outfit go on over them, padlocked, as many
  // as the contract's level calls for:
  //   fun   the collar and what hangs off it, and the nose ring: marked as stock, nothin' that binds
  //   deep  that, and the harness, cuffs, mittens, the petsuit's paws, rope, boots, clamps and the leash
  //   nhl   every restraint the outfit has: the gag and chastity too
  // Only into EMPTY spots (outfits.js topUpOutfit): an owner's collar, or anythin' else already on them, is never swapped out.
  const BIND_GROUPS = {
    fun: ["ItemNeck", "ItemNeckAccessories", "ItemNose"],
    deep: ["ItemNeck", "ItemNeckAccessories", "ItemNose", "ItemNipples", "ItemTorso", "ItemArms", "ItemHands", "ItemLegs", "ItemFeet", "ItemBoots", "ItemNeckRestraints"],
    nhl: null,   // (every Item spot in the outfit)
  };
  function bindGroupsFor(level, items){
    const all = [...new Set((items || []).map(it => it && it.Group).filter(g => /^Item/.test(String(g || ""))))];
    const want = Object.prototype.hasOwnProperty.call(BIND_GROUPS, level) ? BIND_GROUPS[level] : BIND_GROUPS.deep;
    return want ? all.filter(g => want.includes(g)) : all;
  }
  function contractBindNow(mn){
    const r = rec(mn), o = r && r.bindOwed; if (!o) return;
    if (!r.ownOutfit || Date.now() - o.at > 7*24*3600000){ r.bindOwed = null; saveLedger(); return; }   // (dressed whole after all, or a week on: let it go)
    if (!hasCompanion(mn)){
      if (!o.told){ o.told = true; saveLedger(); tell(mn, "🔗 Your new contract binds you, sugar, over your own clothes. Turn on the Companion and the farm's tack goes on you the moment it's back, or staff can bind you by hand."); }
      return;
    }
    if (o.sentAt && Date.now() - o.sentAt < 60000) return;   // already on its way
    if ((o.sends||0) >= 3){ r.bindOwed = null; saveLedger(); return; }
    outfitsLedger();
    const oo = o.slot && (L.outfits[o.slot] || farmOutfit(o.slot)); if (!oo || !oo.data){ r.bindOwed = null; saveLedger(); return; }
    let items = []; try { items = (JSON.parse(W.LZString.decompressFromBase64(String(oo.data))) || {}).items || []; } catch(e){ r.bindOwed = null; saveLedger(); return; }
    const groups = bindGroupsFor(o.level, items); if (!groups.length){ r.bindOwed = null; saveLedger(); return; }
    o.sentAt = Date.now(); o.sends = (o.sends||0) + 1; saveLedger();
    enqueue(makeMsg("outfit", { slot: o.slot, label: slotLabel(o.slot), data: oo.data, keys: outfitKeysFor(mn), auto: true, topup: groups, bind: o.level, id: ++companionSeq }, mn));
    audit(CFG.BOT_MEMBER, "CONTRACT_BIND_SENT", mn+" "+o.level+" "+groups.length);
  }
  // BACK ON THE FARM, DRESSED AGAIN (Nov 23; Laynie: "also reapplying their farm outfits upon them returning, if contracted
  // and anything is missing"). Somebody under a contract, dressed for it once (contractDressedAt), comes back to the farm:
  // any piece of their farm outfit whose spot is EMPTY on them goes back on (padlocked like the first time). A spot with
  // somethin' else in it is left be (they, staff or a keyholder put that there: Oct 23, "whatever staff change stays
  // changed"). Their own outfit (?ownoutfit) and a temporary one (the outfit wheel) are never topped up.
  function outfitTopUp(mn){
    const r = rec(mn); if (!r || r.ownOutfit || !r.contractDressedAt || r.tempOutfit || !hasCompanion(mn)) return false;
    contractsLedger(); if (!L.contracts.some(x => x.mn === mn && x.status === "signed" && (!x.until || x.until > Date.now()))) return false;
    outfitsLedger();
    const slot = r.contractSlot || outfitSlotFor(mn), o = slot && (L.outfits[slot] || farmOutfit(slot)); if (!o || !o.data) return false;
    let items = []; try { items = (JSON.parse(W.LZString.decompressFromBase64(String(o.data))) || {}).items || []; } catch(e){ return false; }
    const C = charFor(mn); if (!C || !Array.isArray(C.Appearance)) return false;
    const worn = new Set(C.Appearance.map(a => a && a.Asset && a.Asset.Group && a.Asset.Group.Name).filter(Boolean));
    // (only what my own game can see: an add-on's piece I don't have, SCE's skirt or its second slots, would look missin'
    // every time they came home, Dec 3)
    const missing = [...new Set(items.filter(botKnows).map(it => it && it.Group).filter(g => g && !worn.has(g)))];
    if (!missing.length) return false;
    enqueue(makeMsg("outfit", { slot, label: slotLabel(slot), data: o.data, keys: outfitKeysFor(mn), auto: true, topup: missing.slice(0, 40), id: ++companionSeq }, mn));
    audit(CFG.BOT_MEMBER, "OUTFIT_TOPUP_SENT", mn+" "+missing.length);
    return true;
  }
  // whether my own game has this piece (an add-on's, SCE's or Echo's, only if it's loaded here too). No game to ask: yes
  function botKnows(it){
    if (!it || !it.Group || !it.Name) return false;
    if (typeof W.AssetGet !== "function") return true;
    try { return !!W.AssetGet("Female3DCG", it.Group, it.Name); } catch(e){ return true; }
  }
  // YOUR OWN LOOKS (Dec 3; Laynie: a player "had to load into the outfit from their wardrobe, then had to use the dressme
  // button to get the full outfit they want, with no way to save it"). Their Companion keeps up to three looks, clothes and
  // gear together, on their own account (extension/src/looks.js): I never see what's in them. One ticked for Dress me:
  // ?dressme asks their Companion to put that on (a uniform on shift comes first), and under a signed contract the
  // contract's tack goes back on over it, as deep as the contract, padlocked, into the empty spots (the same as somebody who
  // brought their own outfit: contractBindNow above). A look can't get anybody out of their tack.
  const lookSaidAt = new Map();
  const companionLook = (mn) => { const c = state.companions && state.companions.get(mn); return !!(c && c.look && hasCompanion(mn)); };
  function dressLook(mn){
    enqueue(makeMsg("look", { id: ++companionSeq }, mn));
    audit(CFG.BOT_MEMBER, "LOOK_ASKED", String(mn));
  }
  function lookBind(mn){
    const r = rec(mn); if (!r || !hasCompanion(mn)) return false;
    contractsLedger();
    const x = L.contracts.find(c => c.mn === mn && c.status === "signed" && (!c.until || c.until > Date.now())); if (!x) return false;
    const level = ["fun", "deep", "nhl"].includes(x.depth) ? x.depth : "deep";
    outfitsLedger();
    const slot = r.contractSlot || (r.bindOwed && r.bindOwed.slot) || outfitSlotFor(mn), o = slot && (L.outfits[slot] || farmOutfit(slot)); if (!o || !o.data) return false;
    let items = []; try { items = (JSON.parse(W.LZString.decompressFromBase64(String(o.data))) || {}).items || []; } catch(e){ return false; }
    const groups = bindGroupsFor(level, items.filter(botKnows)); if (!groups.length) return false;
    enqueue(makeMsg("outfit", { slot, label: slotLabel(slot), data: o.data, keys: outfitKeysFor(mn), auto: true, topup: groups, bind: level, look: true, id: ++companionSeq }, mn));
    audit(CFG.BOT_MEMBER, "LOOK_BIND_SENT", mn+" "+level+" "+groups.length);
    return true;
  }
  // a proprietor's Companion sent what they're wearin'
  function saveOutfit(mn, m){
    if (!isProprietor(mn)){ toCompanion(mn, "Savin' farm outfits is for the proprietors, sugar.", "reply"); return; }
    const slot = String(m.slot || ""), data = String(m.data || "");
    if (!/^(stock|uniform:[a-z]+|special:[a-z0-9_-]{2,20}|[a-z*][a-z0-9 _*-]{0,30}\|[a-z*]+)$/.test(slot)){ toCompanion(mn, "That's not a slot I know, sugar.", "reply"); return; }
    if (!data || data.length > OUTFIT_MAX_CHARS){ toCompanion(mn, "That outfit came through empty or too big to keep, hon.", "reply"); return; }
    outfitsLedger();
    L.outfits[slot] = { data, items: Math.max(0, m.items|0), locks: Math.max(0, m.locks|0), by: mn, at: Date.now() };
    saveLedger(); audit(mn, "OUTFIT_SAVE", slot);
    toCompanion(mn, "👗 Saved "+slotLabel(slot)+": "+(m.items|0)+" pieces"+((m.locks|0) ? ", "+(m.locks|0)+" locked" : "")+".", "reply");
    later(() => syncCompanions(true), 500);
  }
  // their Companion tells me what happened, so staff and the room know
  function outfitAnswer(mn, m){
    try { tempOutfitAnswer(mn, m); } catch(e){ warn("temp outfit:", e); }   // the outfit wheel, the Wrong Barn (10un-outfit-wheel.js)
    if (m.answer === "look"){   // they put on one of their own looks (dressLook above, or the Wear button on their panel)
      audit(mn, "LOOK_WORN", String(m.worn|0));
      if ((m.worn|0) <= 0) return;
      if (onMap(mn) && Date.now() - (lookSaidAt.get(mn) || 0) > 120000){ lookSaidAt.set(mn, Date.now()); emote("👗 "+plainName(mn)+" changes into a look of their own."); }   // (once in a while, however often they change)
      try { lookBind(mn); } catch(e){ warn("look bind:", e); }
      return;
    }
    if (m.answer === "topped" && m.bind){   // bound on signing, in their own clothes (contractBindNow above); or back over their own look (lookBind)
      const r = rec(mn); if (r){ r.bindOwed = null; r.contractBoundAt = Date.now(); saveLedger(); }
      audit(mn, m.look ? "LOOK_BOUND" : "CONTRACT_BOUND", String(m.bind)+" "+(m.worn|0));
      if (onMap(mn) && (m.worn|0) > 0) emote(m.look
        ? "🔗 "+plainName(mn)+" can wear what they like, but they're under contract, and the farm girl buckles the farm's tack back on over it: "+(m.worn|0)+" piece"+((m.worn|0) === 1 ? "" : "s")+(m.locks ? ", every one padlocked" : "")+". Stock's stock, whatever it wears."
        : "🔗 "+plainName(mn)+" keeps their own clothes, but the contract's signed, and the farm girl buckles the farm's tack on over them: "+(m.worn|0)+" piece"+((m.worn|0) === 1 ? "" : "s")+(m.locks ? ", every one padlocked" : "")+". Stock's stock, whatever it wears.");
      return;
    }
    if (m.answer === "topped"){   // a top-up on their return: only what was missin' (outfitTopUp below)
      audit(mn, "OUTFIT_TOPUP", String(m.slot||"")+" "+(m.worn|0));
      // (Dec 28, seen live: somebody droppin' and comin' back every minute heard it every minute) the outfit goes back on every time; the room hears once in 10 minutes
      state.toppedSaid = state.toppedSaid || new Map(); const saidAt = state.toppedSaid.get(mn) || 0;
      if (onMap(mn) && (m.worn|0) > 0 && Date.now() - saidAt > 600000 && state.toppedSaid.set(mn, Date.now())) emote("👗 The farm girl tuts and puts "+plainName(mn)+" back in their farm outfit: "+(["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][m.worn|0] || (m.worn|0))+" piece"+((m.worn|0) === 1 ? "" : "s")+" they'd come home without"+(m.locks ? ", padlocked back on" : "")+".");
      return;
    }
    if (m.answer === "worn"){
      audit(mn, "OUTFIT_WORN", String(m.slot||""));
      { const r = rec(mn); if (r && r.outfitOwed && r.outfitOwed.slot === String(m.slot||"")){ r.outfitOwed = null; r.contractDressedAt = Date.now(); r.contractSlot = String(m.slot||""); saveLedger(); } }
      if (onMap(mn)) emote("👗 "+plainName(mn)+(String(m.slot||"").startsWith("sub:") ? " tries on an outfit somebody sent the farm" : " changes into "+(String(m.slot||"").startsWith("uniform:") ? "their farm uniform" : /^farm:/.test(String(m.slot||"")) && farmName(String(m.slot)) ? "the "+farmName(String(m.slot)) : "their farm outfit"))+(m.locks ? ", and the padlocks click shut" : "")+".");   // (sub: a submission, tried on: 10q2-submissions.js)
    } else if (m.answer === "declined") audit(mn, "OUTFIT_DECLINED", String(m.slot||""));
    else if (m.answer === "back") audit(mn, "OUTFIT_BACK", "");
    else if (m.answer === "failed"){
      // the game wouldn't take it: they're NOT marked dressed, staff hear why, and it stays owed for one more go
      audit(mn, "OUTFIT_FAILED", String(m.slot||"")+" "+String(m.why||"").slice(0,120));
      const r = rec(mn);
      notifyStaff("👗 "+plainName(mn)+"'s Companion couldn't put on "+slotLabel(String(m.slot||""))+": "+String(m.why||"no reason given").slice(0,160)+". ?outfit offer "+plainName(mn)+" to try again.", false);
      if (r && r.outfitOwed && r.outfitOwed.slot === String(m.slot||"")){ r.outfitOwed.tries = (r.outfitOwed.tries||0) + 1; if (r.outfitOwed.tries >= 2) r.outfitOwed = null; else r.outfitOwed.sentAt = 0; saveLedger(); }
    }
  }


  // ?ownoutfit on|off: they bring their own outfit, and keep the look they came in when they sign a contract
  function ownOutfitCommand(sender, args, R){
    const r = rec(sender); if (!r){ R("You need to be on the books first, sugar."); return; }
    const a = String(args[0] || "").toLowerCase();
    if (a !== "on" && a !== "off"){ R("👗 Bring your own outfit is "+(r.ownOutfit ? "ON: the farm won't dress you for a contract, you keep your own look" : "off: your first contract dresses you in the farm's outfit for your kind")+". ?ownoutfit on|off."); return; }
    r.ownOutfit = a === "on"; saveLedger(); syncCompanions(true);
    R(r.ownOutfit ? "👗 Bring your own outfit: ON. Sign a contract and you stay in the look you came in. Staff can still offer you one, and you can say no."
                  : "👗 Bring your own outfit: off. "+(r.contractDressedAt ? "You've had your farm outfit already, so nothin' changes unless staff offer you one." : "Your first contract dresses you in the farm's outfit for your kind."));
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __outfitSlot: (m) => outfitSlotFor(m), __contractOutfit: (m) => contractOutfitNow(m), __outfitTopUp: (m) => outfitTopUp(m),
    __contractBind: (m) => contractBindNow(m), __bindGroups: (lv, items) => bindGroupsFor(lv, items) });

  // its commands, written in the command book (01b-commands.js); the big switch no longer lists them
  addCommand("ownoutfit myoutfit",       { topic: "outfits", run: (c) => ownOutfitCommand(c.sender, c.args, c.R) });   // bring your own outfit
