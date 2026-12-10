// THE NUGGET ON DISPLAY, AND THE SEED COLLECTORS (Dec 8, drones step 4: bot 11e-nugget.js, 11d-drone-service.js).
// Laynie: "if the teleporter goes on first, that would be good ~ and I think the case could maintain a steady supply of
// cum from the farms strangers and creatures too if the jar stock is empty. need to have the collection from futa and
// studs be part of some of the drones abilities. the important part is that nuggets have no limbs." Then "remember,
// nuggets have no cap on how many they can carry".
//   • at its post the case is asked for, and asked again till it's on; walkin' off its post, the case comes off
//   • the drip: fertility, a bigger litter, need, heat, milk, each only as its limits allow
//   • the pump: the seed jars first, oldest first, never its own, not if it said ?jarok off; then strangers or creatures,
//     as its limits allow; into the pussy, else the ass, else the mouth
//   • no cap: studs, traps and the pump all keep every drop in it; no litter or egg ceilin'
//   • ?drone look: the placard; ?drones says it's on display
//   • the milkin' drone milks a stud's cock into a jar; a sex drone that came to a stud unasked bottles the load
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Bessie"),
 "600":S(600,"Moo"), "700":S(700,"Rook",{gender:"male",species:"bull"}),
 "800":S(800,"Sexy",{breedable:true}), "900":S(900,"Breeder",{futa:true,breedable:true}),
 "950":S(950,"Nug",{breedable:true,fertile:true}),
 "960":S(960,"Picky",{breedable:true,limits:"no strangers, no animals"}),
 "970":S(970,"Knotless",{breedable:true,limits:"no knots, no horses"}),
 "980":S(980,"Lad",{gender:"male",breedable:true}),
 "985":S(985,"LadNoAnal",{gender:"male",breedable:true,limits:"no anal"}),
 "990":S(990,"Dry",{breedable:true,limits:"no heat, no lactation"}),
 "995":S(995,"NoBreed",{breedable:true,limits:"no breeding"})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"milking1":{X:40,Y:10},"barn":{X:44,Y:20}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(500,22,22),at(600,40,11),at(700,12,12),at(800,26,26),at(900,44,21),at(950,3,31),at(960,30,30),at(970,32,30),at(980,34,30),at(985,36,30),at(990,38,30),at(995,48,30)];
const NAMES={260239:'Farmhand',221397:'Laynie',500:'Bessie',600:'Moo',700:'Rook',800:'Sexy',900:'Breeder',950:'Nug',960:'Picky',970:'Knotless',980:'Lad',985:'LadNoAnal',990:'Dry',995:'NoBreed'};
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,Name:'Farmhand',FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, ChatRoomMapViewIsWall:()=>false, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8')); if (W.__cfg) W.__cfg.DRONE_VISIT_MIN=60;   // (a nugget's case open all hours here: routines batch 4's visitin' hours are tested in drones-dairy-bot)
const L=()=>W.FarmhandLedger();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
const toExt=(k,mn,type)=>sent.slice(k).filter(([e,d])=>d&&d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Target===mn&&(!type||d.Dictionary.type===type)).map(([e,d])=>d.Dictionary);
const words=(k,mn)=>toExt(k,mn).filter(d=>d.type==='reply'||d.type==='notice').map(d=>d.text).concat(sent.slice(k).filter(([e,d])=>d&&((e==='AccountBeep'&&d.MemberNumber===mn&&typeof d.Message==='string')||(d.Type==='Whisper'&&d.Target===mn))).map(([e,d])=>e==='AccountBeep'?d.Message:d.Content)).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const says=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='say');
const keys=(k,mn)=>says(k,mn).map(d=>d.key);
const cases=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='case');
const D=()=>W.__drones(), WK=W.__work, N=W.__nug;
const P=(mn)=>W.__prodOf(mn), cap=(mn)=>W.__milkCapOf(mn), room=(mn)=>W.__capacity(mn);
const held=(mn)=>{ const h=P(mn).held||{}; return (h.vulva||0)+(h.butt||0)+(h.mouth||0); };
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const free=(mn)=>{ const d=D().get(mn); d.nextJob=0; d.workScan=0; d.begAt=Date.now()+3600000; };
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600000; d.workScan=Date.now()+3600000; d.begAt=Date.now()+3600000; } };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
const beat=async(mn)=>{ const d=D().get(mn); if (d.job) d.job.next=0; await tick(); };
const wearCase=(mn,on)=>{ const c=chars.find(x=>x.MemberNumber===mn); c.Appearance=c.Appearance.filter(i=>i.Asset.Group.Name!=='ItemDevices'); if (on) c.Appearance.push({Asset:{Name:'DisplayCase',Group:{Name:'ItemDevices'}}}); };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.104.0'});
  await wait(800);

  // ── 1. on shift, into the case ──
  const k1=sent.length;   // (from clockin' in: the farm's own five-second tick may close the case before the test's does)
  ext(950,'drone',{on:true,kind:'nugget',unit:'04'}); await wait(400); hold();
  const nug=()=>D().get(950);
  ok(nug() && nug().type==='nugget', 'Nug clocks in as a nugget drone');
  ok(W.__nugget.litterMax(950)===Infinity && W.__nugget.eggMax(950)===Infinity && W.__nugget.litterMax(500)===cfg.HYPER_MAX, 'no litter or egg ceilin\' while it\'s on shift (Bessie keeps hers)');
  let k=sent.length; await tick(); for (let i=0;i<20 && !cases(k1,950).length;i++) await wait(150);   // (the case message waits its turn in the send queue behind the clock-in's)
  ok(nug().cased && cases(k1,950).some(c=>c.on===true), 'at its post in the doll display: its Companion\'s asked to close the case over it');
  for (let g=0; g<20 && !keys(k1,950).includes('case.in'); g++) await wait(100);   // (behind the farm's other news for it in the queue: who else is on shift)
  ok(keys(k1,950).includes('case.in'), '...and it says so, in its own voice');
  k=sent.length; await tick();
  ok(!cases(k,950).length, 'asked once: not asked again straight off');
  nug().caseAsk=0; k=sent.length; await tick();
  ok(cases(k,950).some(c=>c.on===true), 'the case still isn\'t on after a while: asked again');
  wearCase(950,true); nug().caseAsk=0; k=sent.length; await tick();
  ok(!cases(k,950).length, 'the case is on: left be');
  k=sent.length; await say(221397,'?drones');
  ok(/on display in its (case|jar)/.test(words(k,221397)), '?drones: on display in its case or jar');
  // off its post: the case comes off till it's back
  move(950,40,40); k=sent.length; await tick();
  ok(!nug().cased && cases(k,950).some(c=>c.on===false), 'walked off its post: out of the case');
  move(950,3,31); nug().postAt=Date.now(); unled(); k=sent.length; await tick();
  ok(nug().cased && cases(k,950).some(c=>c.on===true), 'back at its post: back in the case');

  // ── 2. the drip ──
  const now=Date.now();
  ok(P(950).boosts.fert>now && P(950).boosts.hyper>now && P(950).boosts.milk>now && P(950).heat && P(950).heat.until>now, 'the tick\'s already dripped it: fertility, a bigger litter, milk and heat');
  for (const x of ['fert','hyper','milk']) delete P(950).boosts[x];
  let got=N.nuggetDrip(nug());
  ok(['fert','hyper','milk'].every(x=>got.includes(x)), 'the drip starts what\'s run out ('+got.join(', ')+')');
  ok(P(950).boosts.fert>now+15*60000 && P(950).boostX.fert>=2, '...held a while past each top-up, and strong');
  ok(W.__potionOn(950,'needy'), '...the need tonic\'s in it');
  const fertUntil=P(950).boosts.fert;
  got=N.nuggetDrip(nug());
  ok(got.length===0 && P(950).boosts.fert>=fertUntil, 'the next drip tops up what\'s runnin\', startin\' nothin\' new');
  got=N.nuggetDrip({mn:990});
  ok(!got.includes('heat') && !got.includes('milk') && got.includes('fert'), 'limits say no heat and no lactation: no heat, no milk; the rest still drips ('+got.join(', ')+')');
  got=N.nuggetDrip({mn:995});
  ok(!got.includes('fert') && !got.includes('hyper') && !got.includes('heat'), 'limits say no breedin\': no fertility, litter or heat ('+got.join(', ')+')');

  // ── 3. the pump ──
  ok(N.caseHole(950)==='vulva' && N.caseHole(980)==='butt' && N.caseHole(985)==='mouth', 'the hole: her pussy; a lad\'s ass; a lad whose limits say no anal, his mouth');
  const t0=Date.now();
  L().jars=[{id:91,stud:700,ml:300,t:t0-2*3600000,pent:false},{id:92,stud:900,ml:200,t:t0-3600000,pent:false},{id:93,stud:950,ml:500,t:t0-3*3600000,pent:false}];
  let h0=held(950); k=sent.length;
  let r=N.nuggetPump(nug()); await wait(200);
  ok(r && r.from==='jar' && r.stud===700 && r.hole==='vulva', 'the pump: the oldest jar first, skippin\' its own (Rook\'s jar #91)');
  ok(held(950)-h0>=299 && !L().jars.some(j=>j.id===91) && L().jars.some(j=>j.id===93), '...all of it goes in, the jar\'s used up, its own jar stays on the shelf');
  ok(says(k,950).some(d=>d.key==='case.jar'&&d.vars.k===91&&/mL|L/.test(d.vars.m)), '...and it says which jar and how much');
  r=N.nuggetPump(nug());
  ok(r && r.from==='jar' && r.stud===900, 'next: Breeder\'s jar (a futa\'s seed, collected)');
  r=N.nuggetPump(nug());
  ok(r && (r.from==='stranger' || r.from==='creature'), 'the jars are dry (only its own left): a stranger or a creature ('+(r&&r.from)+')');
  L().jars.push({id:94,stud:700,ml:300,t:Date.now(),pent:false}); L().people[950].jarok=false;
  r=N.nuggetPump(nug());
  ok(r && r.from!=='jar' && L().jars.some(j=>j.id===94), 'it said ?jarok off: no jars, the shelf\'s left alone');
  L().people[950].jarok=true;
  const srcs={};
  for (let i=0;i<60;i++){ L().jars=[]; const x=N.nuggetPump(nug()); if (x) srcs[x.from]=(srcs[x.from]||0)+1; }
  ok(srcs.stranger>15 && srcs.creature>15, 'with the shelf empty it gets both, about half and half: strangers '+srcs.stranger+', creatures '+srcs.creature);
  const fromKeys=Object.keys(nug().caseFrom||{});
  ok(fromKeys.includes('jar') && fromKeys.includes('stranger') && fromKeys.some(x=>/^(the |a )/.test(x)), '...and keeps count by where it came from ('+fromKeys.slice(0,5).join(', ')+')');
  const sp=N.caseSires(960);
  ok(sp.length===0 && N.nuggetPump({mn:960})===null, 'limits say no strangers, no animals: nobody to pump in, and nothin\' happens');
  const kn=N.caseSires(970).map(s=>s.word);
  ok(!kn.some(w=>/stallion|wolf|mastiff|fox/.test(w)) && kn.includes('a stranger') && kn.includes("the breedin' bull"), 'limits say no knots, no horses: no stallion, wolf, mastiff or fox; strangers and the bull are fine ('+kn.join(', ')+')');
  L().people[950].breedable=false;
  ok(N.nuggetPump(nug())===null, 'not breedable: the pump does nothin\'');
  L().people[950].breedable=true;
  ok(N.nuggetPump({mn:995})===null, 'limits say no breedin\': the pump does nothin\'');
  // the pump runs on its own, on the tick
  const loads=nug().caseLoads; nug().pumpAt=0; L().jars=[]; await tick();
  ok(nug().caseLoads===loads+1 && nug().pumpAt>Date.now()+7*60000, 'the tick runs the pump when it\'s due, then waits 8 to 14 minutes');

  // ── 4. no cap ──
  const c950=room(950);
  ok(held(950)>c950, 'it\'s holdin\' more than it has room for ('+Math.round(held(950))+' of '+Math.round(c950)+' mL), and nothin\' spilled');
  P(950).held.vulva=c950*3; h0=held(950);
  const kept=N.trapFill(950,'vulva',200);
  ok(kept>=200 && held(950)>=h0+200, 'a trap at three times full: every drop stays, no floodin\' out ('+Math.round(kept)+' mL kept)');
  P(500).held.vulva=room(500)*1.2; const hb=held(500);
  N.trapFill(500,'vulva',200);
  ok(held(500)<hb && held(500)<=room(500)+1, '...Bessie, past full, is flooded out first and kept to her room ('+Math.round(hb)+' → '+Math.round(held(500))+' mL)');
  ok(N.holdRoom(950,5)===Infinity && N.holdRoom(500,5)===5, 'holdRoom: no ceilin\' for the nugget, the usual for anybody else');
  P(700).semen=cfg.PROD.SEMEN_CAP; h0=held(950);
  move(700,4,30);
  const dc=N.doCum(700,950,'vulva');
  ok(held(950)>h0, 'Rook breeds it past full: his load stays in ('+Math.round(held(950)-h0)+' mL)'+(dc.said.length?' · '+dc.said[0].slice(0,80):''));
  move(700,12,12);

  // ── 5. the placard ──
  k=sent.length; await say(500,'?drone look');
  const pl=words(k,500);
  ok(/ON DISPLAY/.test(pl) && /No cap/.test(pl) && /Loads this shift: \d+/.test(pl) && /seed jars/.test(pl), '?drone look: its placard, loads this shift and where from, no cap');
  k=sent.length; await say(500,'?drone look Nug');
  ok(/ON DISPLAY/.test(words(k,500)), '?drone look Nug: the same, by name');
  k=sent.length; await say(500,'?drone look Bessie');
  ok(/isn't on display/.test(words(k,500)), '?drone look at somebody who isn\'t: says so');
  ok(L().people[950].drone && L().people[950].drone.loads>=60, 'its record keeps the lifetime tally ('+(L().people[950].drone||{}).loads+' loads)');

  // ── 6. the milkin' drone milks a cock into a jar ──
  ext(600,'drone',{on:true,kind:'milking',unit:'01'}); await wait(400); hold();
  for (const mn of [500,600,800,900,950,960,970,980,985,990,995]) P(mn).milk=0;
  for (const mn of [800,900,950,980,985]) P(mn).semen=0;
  P(700).semen=cfg.PROD.SEMEN_CAP*5;
  ok(WK.seedDue(700)>=0.4 && WK.seedDue(500)===0, 'Rook\'s balls are full: due for milkin\' (Bessie\'s got none)');
  const moo=()=>D().get(600);
  L().jars=[]; unled(); free(600); k=sent.length; await tick();
  ok(moo().job && moo().job.kind==='seed' && moo().job.t===700 && keys(k,600).includes('seed.go'), 'the milkin\' drone goes to milk Rook\'s cock');
  move(600,13,12); k=sent.length; await tick();
  ok(moo().job.step==='work' && keys(k,600).includes('seed.start') && /a jar under it/.test(words(k,700)), 'beside him: hand on his cock, a jar under it, and he\'s told how to stop it');
  let n=0; while (moo().job && n<10){ await beat(600); n++; }
  await wait(400);
  const jar=(L().jars||[]).find(j=>j.stud===700);
  ok(!moo().job && jar && jar.ml>=1 && P(700).semen<1, 'it milks him dry into a jar ('+n+' beats, jar #'+(jar&&jar.id)+', '+Math.round(jar&&jar.ml||0)+' mL)');
  ok(says(0,600).some(d=>d.key==='seed.done'&&d.vars.k===(jar&&jar.id)) && /bottled as jar #/.test(words(0,700)), '...says so, and Rook\'s told which jar');
  ok(keys(0,600).includes('seed.beat'), '...a beat at a time');
  // the jar goes to the nugget next
  r=N.nuggetPump(nug());
  ok(r && r.from==='jar' && r.stud===700, 'and the nugget\'s pump takes that jar next');
  // who says no
  P(700).semen=cfg.PROD.SEMEN_CAP*5; await say(700,'?drone let milk off');
  ok(WK.seedDue(700)===0, 'Rook says ?drone let milk off: his cock\'s left be too');
  await say(700,'?drone let milk on'); L().people[700].seedMilk=false;
  ok(WK.seedDue(700)===0, '?milkable seed off: left be');
  L().people[700].seedMilk=true; P(700).deniedUntil=Date.now()+3600000;
  ok(WK.seedDue(700)===0, 'denied: left be');
  P(700).deniedUntil=0; P(700).semen=0;
  ok(WK.seedDue(700)===0, 'empty: nothin\' to milk');

  // ── 7. the sex drone bottles a stud it came to unasked ──
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); await wait(400); hold();
  const sexy=()=>D().get(800);
  await say(900,'?drone let service on');
  P(900).semen=cfg.PROD.SEMEN_CAP; P(900).heat={until:Date.now()+3600000};
  WK.workSeen().clear(); WK.workTaken().clear(); unled(); free(800); k=sent.length; await tick();
  ok(sexy().job && sexy().job.t===900 && !sexy().job.asked, 'unasked, the sex drone goes to Breeder (in heat, said yes)');
  move(800,43,21); await tick(); L().jars=[];
  const sexHeld=held(800); n=0; k=sent.length;
  while (sexy().job && n<10){ await beat(800); n++; }
  const bj=(L().jars||[]).find(j=>j.stud===900);
  ok(!sexy().job && bj && bj.ml>=1 && keys(k,800).includes('use.bottle'), 'at the end it pulls off and catches Breeder\'s load in a jar ('+Math.round(bj&&bj.ml||0)+' mL)');
  ok(held(800)<=sexHeld+0.5, '...and none of it goes in the drone');
  ok(/caught your load in a jar/.test(words(k,900)), '...Breeder\'s told');
  // asked: the load still goes in it
  P(700).semen=cfg.PROD.SEMEN_CAP; WK.workSeen().clear(); WK.workTaken().clear(); unled(); free(800); hold(); k=sent.length;
  await say(700,'?drone call');
  ok(sexy().job && sexy().job.t===700 && sexy().job.asked, 'Rook calls for it');
  move(800,13,12); await tick(); n=0; const sh=held(800); const jarsBefore=(L().jars||[]).length;
  while (sexy().job && n<10){ await beat(800); n++; }
  ok(held(800)>sh && (L().jars||[]).length===jarsBefore, '...asked for, his load goes in it, not a jar');

  // ── 8. clock off: the case comes off, the caps come back ──
  k=sent.length; ext(950,'drone',{on:false}); await wait(400);
  ok(!D().get(950) && W.__nugget.litterMax(950)===cfg.HYPER_MAX && N.holdRoom(950,5)===5, 'off shift: the ceilin\'s are back');

  ok(!warns.some(w=>/nugget|drone job|drone service/.test(w)), 'no warnings from the nugget or the drones\' work'+(warns.length?': '+warns.filter(w=>/nugget|drone/.test(w)).slice(0,2).join(' | '):''));
  out(fails?fails+' FAILED':'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR '+(e&&e.stack||e)); process.exit(1); });
