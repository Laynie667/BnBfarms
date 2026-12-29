  /* WHAT'S IN THIS FILE (11q-drone-fault-gear.js)
     DRONE FAULT GEAR (Dec 29, Laynie's list: "a few drone 'punishment' gear pieces"). A drone that fails an inspection
     (two slips or more) or miscounts its strokes in a correction is put in fault gear for a while, on top of whatever it
     owes, and the day's faults stack. (A correction that lapses is the hand that stopped, not the drone: nothin' for it.)
       • the first: a Fault Collar, a steel band with a red lamp and red letters, FAULTY (drawn by words on gear)
       • the second: and a Compliance Bit, so there are no more wrong words out of it
       • the third and on: and a Correction Hood, sealed at the collar. It works blind till it's learned
     Each piece stays CFG.DRONE_FAULT.MIN minutes from its latest fault. Real gear, so only on a drone that's switched
     "Farm can put real gear on me" on (their Companion does the wearin', 10y-farm-gear.js), never on one whose
     corrections are off (its own pick) or ruled out by its limits, and its SAFEWORD takes it off at once, as ever.
  */
  if (!CFG.DRONE_FAULT) CFG.DRONE_FAULT = { MIN: 30, INSPECT_SLIPS: 2 };
  const FAULT_GEAR = [
    { slot: "collar", label: "Fault Collar", items: ["SlenderSteelCollar", "LeatherCollar"], color: "#2A2A2E",
      desc: "A narrow steel band locked snug round the unit's throat, cold and plain, with a little red lamp at the front that blinks once for every fault on its record. Red letters across the front read: FAULTY. It comes off when the unit has earned it, not before." },
    { slot: "gag", label: "Compliance Bit", items: ["BitGag", "HarnessBallGag1"], color: "#121214",
      desc: "A hard rubber bit buckled tight behind the head, pressin' the tongue flat. No protocol, no wrong words, no words at all: only drool and the odd muffled hum. A unit that can't count right has no call to be talkin'." },
    { slot: "hood", label: "Correction Hood", items: ["LatexHood"], color: "#121214",
      desc: "Black latex pulled down over the whole head and sealed at the collar, smooth and shiny and blank. Nothin' gets in but air and orders. A unit with three faults in a day works blind till it's learned." },
  ];
  const FAULT_LINES = {
    1: ["🤖 The farm girl snaps a Fault Collar round %u's throat. Red letters, FAULTY, and a little red lamp that blinks for every slip on its record.",
        "🤖 Click: a narrow steel Fault Collar locks round %u's neck. Its red lamp blinks once. Everybody in the barn can read what it says.",
        "🤖 %u gets its Fault Collar. Cold steel, red letters, FAULTY. It wears that till it's earned its way out of it."],
    2: ["🤖 Second fault today. A Compliance Bit goes in %u's mouth and buckles behind its head: no more wrong words out of this one for a while.",
        "🤖 %u's protocol can wait. A hard rubber bit is pressed between its teeth and strapped tight, and its lamp blinks twice.",
        "🤖 Two faults. %u gets the Compliance Bit to go with its collar, and drools round it in silence."],
    3: ["🤖 Three faults in a day. A black latex Correction Hood goes down over %u's head and seals at the collar. Units that can't see can't slip.",
        "🤖 %u's lamp blinks and blinks. The Correction Hood comes down, smooth and blank, and seals tight: it works blind now.",
        "🤖 That's three. %u's head disappears into shiny black latex. It'll get its orders. It won't need to see."],
  };
  // a drone slipped: inspect (a failed inspection, n slips) or correct (n miscounts)
  function droneFaultGear(d, why, n){
    if (!d || !d.mn) return 0;
    const mn = d.mn;
    if (corrMode(mn) === "off" || corrLocked(mn)) return 0;   // (its own pick, or its limits)
    const p = dpOf(mn, true), day = dayKey(), F = CFG.DRONE_FAULT;
    if (!p.faultDay || p.faultDay.day !== day) p.faultDay = { day, n: 0 };
    p.faultDay.n++;
    const k = Math.min(FAULT_GEAR.length, p.faultDay.n);
    let put = 0;
    for (let i = 0; i < k; i++){ const g = FAULT_GEAR[i]; if (gearOn(mn, g.slot, g.label, g.desc, F.MIN, "fault", Object.assign({ quiet: true }, g))) put++; }
    if (put){ saveLedger(); syncCompanions(true); }
    const u = droneUnitName(d.unit), real = put > 0 && gearAllowed(mn);   // (on them for real: their Companion puts it on)
    if (real && charFor(mn)) emote(pickFor(mn, "dfault:" + k, FAULT_LINES[k]).replace(/%u/g, u), mn);
    tell(mn, "🤖 Fault gear: " + FAULT_GEAR.slice(0, k).map(g => g.label).join(", ") + ", for " + F.MIN + " minutes. Faults today: " + p.faultDay.n + ", from " + (why === "inspect" ? "a failed inspection" + (n ? " with " + n + " slips" : "") : (n ? n + " " : "") + "miscount" + (n === 1 ? "" : "s") + " in a correction") + "." +
      (real ? "" : put ? " Your Companion's \"Farm can put real gear on me\" is off, so it's only on your record." : " Your \"Gear the farm leaves off me\" list keeps it off, so it's only on your record."));   // (no round brackets: a whisper turns them square)
    audit(BOTMN(), "DRONE_FAULT", mn + " " + why + " " + p.faultDay.n);
    return put;
  }
  if (W.__FARMHAND_TEST__) Object.assign(W, { __droneFaultGear: (mn, why, n) => { const d = dronesNow().get(mn); return d ? droneFaultGear(d, why, n) : -1; } });
