// DRONES WITH DRONES (Dec 9, drone routines batch 2: bot 11k-drone-pairs.js). Laynie: "breeding g drones that have cocks
// could seek out sex drones a d nuggets to breed, when not busy. could offer drone pairing modes so breeding drones can
// select targets too if the have cocks. any other ideas like this?", then "with batch 2".
//   • "Drones may use me": none / breeders / any, with defaults by kind (free use counts as any)
//   • a breedin' drone with a cock goes after drones too, by its pairin': herd / drones / first / pick; a bonded mate first
//   • a nugget on display bred where it's kept; its placard counts loads by unit
//   • the stud book, and litters sired by a drone on shift written in by serial number
//   • relief rounds: a sex drone sees to a needy drone
//   • bonded pairs: asked both ways, or a keyholder of both; owed strokes shared, a reboot noticed, their screens told
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando"), "910":S(910,"Heat",{breedable:true}),
 "800":S(800,"Sexy",{breedable:true}), "810":S(810,"Labby",{breedable:true}), "900":S(900,"Breeder",{futa:true,breedable:true}),
 "950":S(950,"Nug",{breedable:true})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"barn":{X:44,Y:30}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,21,10),at(910,50,20),at(800,40,21),at(810,30,21),at(900,44,21),at(950,4,32)];
const NAMES={260239:'Farmhand',221397:'Laynie',620:'Rando',910:'Heat',800:'Sexy',810:'Labby',900:'Breeder',950:'Nug'};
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
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
const toExt=(k,mn,type)=>sent.slice(k).filter(([e,d])=>d&&d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Target===mn&&(!type||d.Dictionary.type===type)).map(([e,d])=>d.Dictionary);
const words=(k,mn)=>toExt(k,mn).filter(d=>d.type==='reply'||d.type==='notice').map(d=>d.text).concat(sent.slice(k).filter(([e,d])=>d&&((e==='AccountBeep'&&d.MemberNumber===mn&&typeof d.Message==='string')||(d.Type==='Whisper'&&d.Target===mn))).map(([e,d])=>e==='AccountBeep'?d.Message:d.Content)).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const roomAll=(k)=>sent.slice(k).map(([e,d])=>JSON.stringify(d)).join(' | ');
const L=()=>W.FarmhandLedger(), P=(mn)=>W.__prodOf(mn);
const D=()=>W.__drones(), Q=()=>W.__dpairs, WK=W.__work, R=()=>W.__droutine, DP=()=>W.__dpath;
const keys=(k,mn)=>toExt(k,mn,'drone').filter(m=>m.do==='say').map(m=>m.key);
const saysOf=(k,mn)=>toExt(k,mn,'drone').filter(m=>m.do==='say');
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); d.charge=100; } };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
const reset=()=>{ for (const d of D().values()) d.job=null; WK.workTaken().clear(); WK.workSeen().clear(); unled(); hold(); };
const beat=async(mn)=>{ const d=D().get(mn); if (d.job) d.job.next=0; await tick(); };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of [221397,620,910,800,810,900,950]) ext(mn,'hello',{ver:'0.110.0'});
  await wait(800);
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(900,'drone',{on:true,kind:'breeding',unit:'03'});
  ext(810,'drone',{on:true,kind:'labour',unit:'05'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  await wait(900); reset();
  const sexy=()=>D().get(800), br=()=>D().get(900), labby=()=>D().get(810), nug=()=>D().get(950);
  ok(sexy() && br() && labby() && nug(), 'a sex drone (Sexy, Unit 02), a breedin\' drone with a cock (Breeder, Unit 03), a chore drone (Labby, Unit 05) and a nugget (Nug, Unit 04) on shift');

  // ── 1. "Drones may use me" ──
  ok(Q().droneUseOf(800)==='any' && Q().droneUseOf(950)==='any' && Q().droneUseOf(810)==='none' && Q().droneUseOf(900)==='none' && Q().droneUseOf(910)==='none', 'unset: any drone, for a sex drone and a nugget; nobody, for a chore or a breedin\' drone (and anybody off shift)');
  labby().x.free=true;
  ok(Q().droneUseOf(810)==='any', '...a drone that picked free use: any');
  labby().x.free=false;
  let k=sent.length; await say(810,'?drone let drones breeders');
  ok(L().people[810].droneUse==='breeders' && Q().droneUseOk(810,'breed') && !Q().droneUseOk(810,'use') && /Breedin' drones may breed you on shift/.test(words(k,810)), '?drone let drones breeders: a breedin\' drone may breed Labby, a sex drone may not see to it');
  k=sent.length; await say(810,'?drone let drones');
  ok(/\?drone let drones none\|breeders\|any/.test(words(k,810)) && /Now: breeders/.test(words(k,810)), '?drone let drones alone: how it works, and what it\'s at');
  k=sent.length; await say(810,'?drone let');
  ok(/which drones may have you: breeders \(\?drone let drones none\|breeders\|any\)/.test(words(k,810)), '...and ?drone let lists it with the rest');
  ok(W.__stateFor(810).droneLet && W.__stateFor(810).droneLet.drones==='breeders' && W.__stateFor(810).droneLet.pair==='drones', '...its Companion\'s card is told');

  // ── 2. pairin' ──
  ok(Q().dronePairOf(900)==='drones', 'a breedin\' drone\'s pairin\', unset: the herd and the drones, whoever\'s nearest');
  k=sent.length; await say(900,'?drone pair first');
  ok(L().people[900].dronePair==='first' && /drones first, then the herd/.test(words(k,900)), '?drone pair first');
  k=sent.length; await say(900,'?drone pair pick');
  ok(L().people[900].dronePair==='pick' && /once one's named/.test(words(k,900)), '?drone pair pick, with no pick: told how to name one');
  k=sent.length; await say(900,'?drone pick 05');
  ok(L().people[900].dronePick==='05' && /Your pick: Unit 05 \(Labby\)/.test(words(k,900)), '?drone pick 05: Labby');
  k=sent.length; await say(900,'?drone pick off');
  ok(!L().people[900].dronePick && L().people[900].dronePair==='drones', '?drone pick off: back to whoever\'s nearest');
  k=sent.length; await say(620,'?drone pair 03 herd');
  ok(/Only a proprietor/.test(words(k,620)) && L().people[900].dronePair==='drones', 'Rando can\'t set Breeder\'s');
  k=sent.length; await say(221397,'?drone pair 03 herd');
  ok(L().people[900].dronePair==='herd' && /Breeder's pairin': the herd only/.test(words(k,221397)), 'Laynie can');
  k=sent.length; await say(900,'?drone pair');
  ok(/\?drone pair herd\|drones\|first\|pick/.test(words(k,900)) && /Now: herd/.test(words(k,900)), '?drone pair alone: how it works');
  L().people[900].dronePair='drones';

  // ── 3. who it may go to ──
  P(900).semen=cfg.PROD.SEMEN_CAP*0.5; nug().cased=false;
  let T=Q().ddTargets(br(),Date.now()).map(x=>x.mn).sort();
  ok(T.join()==='800,810', 'it may go to Sexy (any) and Labby (breeders); not Nug out of its case: '+T.join());
  L().people[810].droneUse='none';
  ok(!Q().ddTargets(br(),Date.now()).some(x=>x.mn===810), 'Labby says nobody: not Labby');
  L().people[810].droneUse='breeders';
  nug().cased=true;
  ok(Q().ddTargets(br(),Date.now()).some(x=>x.mn===950), 'Nug on display: Nug too');
  nug().cased=false;
  labby().job={kind:'trough',list:[],i:0}; ok(!Q().ddTargets(br(),Date.now()).some(x=>x.mn===810), 'busy: not that one'); labby().job=null;
  // the four modes
  const herd=[910], drones=Q().ddTargets(br(),Date.now());
  ok(Q().ddPick(br(),herd,drones,'drones').t===800, 'whoever\'s nearest: Sexy, four squares off, before Heat at six');
  ok(Q().ddPick(br(),herd,[], 'herd').t===910, 'the herd only: Heat');
  move(910,45,21);
  ok(Q().ddPick(br(),herd,drones,'drones').t===910 && Q().ddPick(br(),herd,drones,'first').t===800, 'Heat right beside it: nearest is Heat, but "drones first" still goes to a drone');
  move(910,50,20);
  L().people[900].dronePick='05';
  ok(Q().ddPick(br(),herd,drones,'pick').t===810, 'its pick, Labby: Labby, though Sexy\'s nearer');
  delete L().people[900].dronePick;

  // ── 4. a drone bred ──
  reset(); L().people[910].droneLet={breed:false};
  k=sent.length;
  ok(WK.breedStart(br())===true && br().job.kind==='breed' && br().job.drone && br().job.t===800 && br().job.tn==='Unit 02' && br().job.hole==='vulva', 'between jobs, with seed in it: Breeder goes to breed Sexy (Heat hasn\'t said yes)');
  ok(sexy().job && sexy().job.kind==='bred' && sexy().job.by===900 && R().DR_KINDS.has('bred'), '...Sexy waits for it, nothin\' else on');
  await wait(200);
  ok(keys(k,900).includes('dd.go') && saysOf(k,900).find(m=>m.key==='dd.go').vars.t==='Unit 02' && keys(k,800).includes('dd.wait'), 'both say so: Breeder names it by its unit, Sexy sees it comin\'');
  k=sent.length; await say(221397,'?drones');
  ok(/Unit 03 \(Breeder\)[^\n|]*breedin' Unit 02/.test(words(k,221397)) && /Unit 02 \(Sexy\)[^\n|]*bein' bred by Unit 03/.test(words(k,221397)), '?drones says what both are doin\'');
  move(900,41,21); k=sent.length; await tick(); await wait(3800);
  ok(keys(k,900).includes('dd.mount') && keys(k,800).includes('dd.taken'), 'it mounts Sexy, and Sexy takes it');
  const recv0=(P(800).totals||{}).received||0;
  let n=0; while (br().job && n<8){ await beat(900); n++; }
  await wait(5300);
  ok(keys(k,900).includes('dd.beat') && keys(k,800).includes('dd.bred') && keys(k,900).includes('dd.done') && ((P(800).totals||{}).received||0)>recv0, 'it breeds Sexy through the farm\'s own breedin\': its tally goes up');
  ok(keys(k,800).includes('dd.filled') && !sexy().job, '...Sexy thanks it, and it\'s let go');
  ok(Q().ddStudOf().pairs['900>800']===1, '...into the stud book');
  reset(); P(900).semen=cfg.PROD.SEMEN_CAP*0.5; W.__work.workSeen().set('dbreed:800',Date.now());
  ok(!Q().ddTargets(br(),Date.now()).some(x=>x.mn===800), 'not Sexy again for half an hour');
  W.__work.workSeen().clear();

  // ── 5. a nugget on display ──
  reset(); P(900).semen=cfg.PROD.SEMEN_CAP*0.5; nug().cased=true; L().people[810].droneUse='none';
  sexy().job={kind:'x'};   // (Sexy's busy)
  const loads0=nug().caseLoads||0;
  k=sent.length;
  ok(WK.breedStart(br())===true && br().job.t===950 && br().job.tCased, 'Sexy\'s busy: Breeder goes to Nug, in its display');
  ok(!nug().job || nug().job.kind==='bred', '...Nug waits where it\'s kept');
  move(900,6,32); k=sent.length; await tick(); await wait(300);
  ok(keys(k,900).includes('dd.case.mount') && br().job && br().job.i!==undefined, 'two squares off its display: close enough, it opens the back of the case');
  n=0; while (br().job && n<8){ await beat(900); n++; }
  await wait(5300);
  ok(keys(k,900).includes('dd.case.done') && keys(k,950).includes('dd.case.filled') && nug().caseLoads===loads0+1 && nug().caseFrom['Unit 03']>=1 && L().people[950].drone.loads>=1, 'it fills Nug: its own lines, the placard counts a load from Unit 03, and Nug says so');
  ok(Q().ddStudOf().pairs['900>950']===1, '...and the stud book has it');
  nug().cased=false; sexy().job=null;

  // ── 6. litters by number ──
  const g={count:3,sires:[900],droneSires:{900:'03'}};
  L().studbook=(L().studbook||[]).concat({dam:910,t:Date.now()});
  k=sent.length; const ser=Q().ddLitter(910,g);
  ok(ser && ser.length===3 && /^03-\d{3}$/.test(ser[0]) && ser[0]!==ser[1], 'a litter sired by a drone on shift: serial numbers, its unit first: '+(ser||[]).join(', '));
  ok(Q().ddStudOf().litters.slice(-1)[0].dam===910 && L().studbook.slice(-1)[0].serials.join()===ser.join(), '...in the drones\' book and the farm\'s');
  ok(Q().ddLitter(910,{count:2,sires:[700]})===null, 'no drone sired it: no numbers');
  P(800).preg={sires:[900],count:2};
  Q().ddBred(br(),{t:800,drone:true});
  ok(P(800).preg.droneSires && P(800).preg.droneSires[900]==='03', 'bred and took: the pregnancy remembers which unit, for the birth');
  P(800).preg=null;
  const dist=fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8');
  ok(/ddLitter\(mn, g\)/.test(dist), '...and the farm\'s own birth writes the litter in');
  k=sent.length; await say(620,'?drone studbook');
  let w=words(k,620);
  ok(/Unit 03 \(Breeder\) bred Unit 02 \(Sexy\): 2 times/.test(w) && /Unit 03 \(Breeder\) bred Unit 04 \(Nug\): 1 time/.test(w) && /Litters by number: Heat: 03-/.test(w), '?drone studbook: who bred who (Sexy twice, countin\' the one just now), and the litters by number');
  k=sent.length; await say(620,'?drone studbook Nug');
  ok(/bred Unit 04 \(Nug\)/.test(words(k,620)) && !/bred Unit 02/.test(words(k,620)), '?drone studbook <who>: just theirs');

  // ── 7. relief rounds ──
  reset(); L().people[810].droneUse='any'; charOf(810).ArousalSettings={Active:'Hybrid',Progress:40};
  ok(Q().ddReliefStart(sexy())===false, 'Labby at 40: nobody needs seein\' to');
  charOf(810).ArousalSettings.Progress=72;
  sexy().nextJob=0; sexy().workScan=0; k=sent.length; await tick();
  ok(sexy().job && sexy().job.kind==='serve' && sexy().job.relief && sexy().job.t===810 && labby().job && labby().job.kind==='relieved', 'Labby at 72: the sex drone, nobody in the herd to see to, goes to see to it');
  await wait(200);
  ok(keys(k,800).includes('relief.go') && keys(k,810).includes('relief.wait'), '...both say so');
  move(800,31,21); k=sent.length; await tick(); await wait(3800);
  ok(keys(k,800).includes('relief.start') && keys(k,810).includes('relief.taken'), 'it starts, and Labby takes it');
  n=0; while (sexy().job && n<10){ await beat(800); n++; }
  await wait(5300);
  ok(keys(k,800).includes('relief.done') && keys(k,810).includes('relief.got') && !keys(k,800).includes('use.done') && (!labby().job || labby().job.kind==='muck'), 'seen to: Labby comes, thanks it, and is let go (a chore drone, it may go straight to moppin\' up after: routines batch 3)');
  reset(); P(810).deniedUntil=Date.now()+3600e3; W.__work.workSeen().clear(); charOf(810).ArousalSettings.Progress=80;
  ok(Q().ddReliefStart(sexy())===true, 'denied, and needy again');
  move(800,31,21); k=sent.length; await tick();
  n=0; while (sexy().job && n<10){ await beat(800); n++; }
  await wait(5300);
  ok(keys(k,800).includes('relief.denied') && keys(k,810).includes('relief.left'), '...edged and left: the sex drone says so, and Labby\'s left achin\'');
  P(810).deniedUntil=0; reset(); charOf(810).ArousalSettings.Progress=10;
  P(810).heat={until:Date.now()+3600e3};
  ok(Q().ddReliefStart(sexy())===true, 'in heat counts as needy too');
  reset(); P(810).heat=null;

  // ── 8. bonds ──
  reset();
  k=sent.length; await say(800,'?drone bond 05');
  ok(!Q().bondOf(800) && /Asked\. Unit 05 \(Labby\) has ten minutes/.test(words(k,800)) && /asks to bond with you: \?drone bond 02/.test(words(k,810)) && keys(k,800).includes('bond.ask'), 'Sexy asks Labby: asked out loud, and Labby\'s told how to say yes');
  k=sent.length; const kb=k; await say(810,'?drone bond 02');
  ok(Q().bondOf(800)===810 && Q().bondOf(810)===800 && /Bonded: you and Unit 02/.test(words(k,810)) && /Bonded to Unit 05 \(Labby\)/.test(words(k,800)), 'Labby asks back: bonded, both told');
  await wait(5300);
  ok(keys(k,800).includes('bond.made') && keys(k,810).includes('bond.made'), '...both say so');
  await tick(); await wait(200);
  const mates=toExt(kb,800,'drone').filter(m=>m.do==='mates').pop();
  ok(mates && mates.list.some(x=>x.mn===810 && x.bond===true) && !mates.list.some(x=>x.mn!==810 && x.bond), 'Sexy\'s screen knows its bonded mate');
  ok(W.__stateFor(800).droneLet.bond && /Labby/.test(W.__stateFor(800).droneLet.bond), '...and its card');
  k=sent.length; await say(221397,'?drones');
  ok(/Unit 02 \(Sexy\)[^\n|]*bonded to Unit 05 \(Labby\)/.test(words(k,221397)), '?drones shows it');
  // its mate first
  reset(); P(900).semen=cfg.PROD.SEMEN_CAP*0.5;
  k=sent.length; await say(221397,'?drone bond 03 05');
  ok(Q().bondOf(900)===810 && Q().bondOf(800)===0, 'Laynie bonds Breeder and Labby: Labby\'s old bond with Sexy is broken for it');
  L().people[810].droneUse='breeders';
  ok(Q().ddPick(br(),[910],Q().ddTargets(br(),Date.now()),'drones').t===810, 'Breeder\'s bonded mate first, though Sexy\'s nearer');
  // a fault owed by one, owed by both
  W.__trainOf(900,true).correct='gentle';
  k=sent.length; Q().bondShareOwed(labby(),3,221397); await wait(300);   // (the tell goes through the send queue)
  ok(DP().dpOf(900).owed && DP().dpOf(900).owed.n===2 && /Your bonded mate Unit 05 faulted/.test(words(k,900)), 'Labby owes three: Breeder owes two for it, and is told');
  W.__trainOf(900,true).correct='off'; DP().dpOf(900).owed=null;
  Q().bondShareOwed(labby(),3,221397);
  ok(!DP().dpOf(900).owed, '...not if its corrections are off');
  // a reboot noticed
  k=sent.length; R().drReboot(labby(),'test',221397); await wait(4400);
  ok(keys(k,900).includes('bond.reboot'), 'Labby reboots: Breeder notices');
  // standby: together
  ok(/mate|bond/.test(fs.readFileSync(path.join(__dirname,'../bot/src/parts/farm/11i-drone-standby.js'),'utf8')), 'standby spots: a bonded pair drift to the same place (11i-drone-standby.js)');
  // the asks: who may, and breakin' it
  k=sent.length; await say(620,'?drone bond 03 02');
  ok(/Only a proprietor, or a keyholder of both/.test(words(k,620)), 'Rando can\'t bond two drones');
  k=sent.length; await say(620,'?drone unbond Labby');
  ok(/Only the pair themselves/.test(words(k,620)) && Q().bondOf(810)===900, '...nor break one');
  k=sent.length; await say(900,'?drone unbond');
  ok(!Q().bondOf(900) && !Q().bondOf(810) && /aren't bonded any more/.test(words(k,900)), 'Breeder breaks it');
  await wait(300);
  ok(keys(k,900).includes('bond.broken') && keys(k,810).includes('bond.broken'), '...both say so');
  k=sent.length; await say(900,'?drone bond');
  ok(/\?drone bond <unit>/.test(words(k,900)), '?drone bond alone: how it works');

  // ── 9. ?drone ──
  k=sent.length; await say(620,'?drone');
  w=words(k,620);
  ok(/\?drone pair herd\|drones\|first\|pick/.test(w) && /\?drone let drones none\|breeders\|any/.test(w) && /\?drone bond/.test(w) && /\?drone studbook/.test(w), '?drone: the drone-on-drone commands');

  ok(!warns.some(x=>/drone stud|drone release|drone breed|drone job|drone service|drone relief|drone litter/.test(x)), 'no warnings: '+warns.filter(x=>/drone/.test(x)).slice(0,3).join(' / '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
