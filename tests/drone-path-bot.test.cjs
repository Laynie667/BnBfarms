// THE DRONES' OWN PATHS ON THE FARM (Dec 9, drones step 5 batch 3: bot 11h-drone-path.js, shared/dronepath.js, the drone's
// lines in shared/drone.js). Laynie: "sounds good, knock it out dear~ fill any gaps, and dont make it too easy or short".
//   • a file for every drone, a rank for each kind (Trainee unit … Empty unit): hours on shift, work done, inspections
//     passed, protocols sunk in; the top three need ?hypno and conditioning (or corruption); a rank once made is kept
//   • ?drone rank: its own (or its keyholders') full file; anybody else sees the rank alone
//   • ?drone inspect: at the keyboard it answers each protocol itself (30 s apiece); a habit its body starts, second
//     nature its body does (only with ?hypno on and tier 1); away, its program answers what's sunk in, and can't what
//     isn't; from Senior unit every answer in protocol; faults owed as strokes; one passed inspection every half hour counts
//   • ?drone correct: presents, counts every stroke in protocol; by hand (rump and thighs only), its program counts when
//     it's away, or a trainer drone's hand; wrong or no count adds one, three at most; limits, its own pick, three a day, ?safe
//   • its number, off shift: Model unit, Designation second nature, ?hypno on: give in or fight it; never too often, never
//     away, never snoozed
//   • hypno sinks the rawest protocols; a protocol nobody works slips
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "600":S(600,"Biscuit",{species:"pup"}), "610":S(610,"Pippa",{species:"kitty",limits:"no spanking, nothing that causes pain"}),
 "620":S(620,"Rando"), "700":S(700,"Keeper"), "800":S(800,"Spark",{species:"pony"}), "810":S(810,"Dash",{species:"pony",hypno:true}), "900":S(900,"Kenny")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"trough-1":{X:20,Y:20}},
 zones:{track:{a:{X:30,Y:2},b:{X:36,Y:6},group:"track"},kennel:{a:{X:10,Y:1},b:{X:14,Y:5},group:"kennel"}},
 mods:{conditioning:{people:{"810":{max:"deep",sessions:{fun:7,deep:0,nhl:0},total:7,tier:2}}}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(600,21,10,{Ownership:{MemberNumber:700}}),at(610,22,10),at(620,6,22),at(700,5,22),at(800,19,10),at(810,20,11),at(900,23,10)];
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
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
const toExt=(k,mn,type)=>sent.slice(k).filter(([e,d])=>d&&d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Target===mn&&(!type||d.Dictionary.type===type)).map(([e,d])=>d.Dictionary);
const words=(k,mn)=>toExt(k,mn).filter(d=>d.type==='reply'||d.type==='notice').map(d=>d.text).concat(sent.slice(k).filter(([e,d])=>d&&((e==='AccountBeep'&&d.MemberNumber===mn&&typeof d.Message==='string')||(d.Type==='Whisper'&&d.Target===mn))).map(([e,d])=>e==='AccountBeep'?d.Message:d.Content)).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const emoteBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Emote',Content:text});
const chatBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Chat',Content:text});
const act=(src,tgt,group,name)=>handlers.ChatRoomMessage({Sender:src,Type:'Activity',Content:'ChatOther-'+group+'-'+name,Dictionary:[{SourceCharacter:src},{TargetCharacter:tgt},{FocusGroupName:group},{ActivityName:name}]});
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const says=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='say');
const roomSaid=(k)=>sent.slice(k).filter(([e,d])=>e==='ChatRoomChat'&&d&&(d.Type==='Emote'||d.Type==='Chat'||d.Type==='Action')).map(([e,d])=>String(d.Content||'')+' '+JSON.stringify(d.Dictionary||'')).join(' | ');
const D=()=>W.__drones(), P=()=>W.__dpath, T=(mn)=>W.__trainOf(mn);
const file=(mn)=>P().dpOf(mn), val=(mn,k,id)=>P().dpVal(file(mn),k,id), setv=(mn,k,id,v)=>P().dpSetVal(P().dpOf(mn,true),k,id,v);
const TAG='⁠⁣⁢⁣⁡⁠';   // (a use tag: a farm line their Companion posts for them)
// (routines batch 2: acknowledge, kneel and count are every drone's now, after speech)
// (routines batch 3: Furniture, Polish, Tidy for a chore drone; Lead, Tack, Praise for a pony trainer; Heel, Stay, Leash for a kennel trainer)
const KENNEL=['designation','attention','report','standby','speech','acknowledge','kneel','count','click','reward','correct','heel','stay','leash','pupil','gratitude'];
const LABOUR=['designation','attention','report','standby','speech','acknowledge','kneel','count','fetch','furniture','polish','tidy','task','gratitude'];
const PONY=['designation','attention','report','standby','speech','acknowledge','kneel','count','drill','inspect','correct','lead','tack','praise','pupil','gratitude'];
const freeze=()=>{ for (const d of D().values()) { d.nextJob=Date.now()+3600e3; d.postAt=Date.now(); } };
// one inspection, answer by answer: ans[id] is what it says, or a function; nothin' there is silence (or stillness)
async function inspect(dmn, by, ans, opts){
  const unit=D().get(dmn).unit; const k=sent.length;
  await say(by,'?drone inspect '+unit, 400);
  const d=D().get(dmn), seen=[];
  for (let g=0; g<60 && d.job && d.job.kind==='inspect'; g++){
    d.job.next=0; W.__droneTick(); await wait(80);
    const o=d.job && d.job.open; if (!o || seen.includes(o)) continue;
    seen.push(o);
    const a=(ans||{})[o.id];
    if (typeof a==='function') await a(o, d); else if (typeof a==='string') chatBy(dmn, a);
    await wait(40);
    if (opts && opts.stopAt===o.id) break;
    if (d.job && d.job.open===o) o.until=0;
  }
  await wait(300);
  return k;
}

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Farmhand","Laynie","Biscuit","Pippa","Rando","Keeper","Spark","Dash","Kenny"].forEach((nm,i)=>chars[i].Name=nm);
  for (const mn of [221397,600,610,620,700,800,810,900]) ext(mn,'hello',{ver:'0.107.0'});
  await wait(800);

  // ── 1. clockin' in: a file, a rank ──
  let k=sent.length;
  ext(600,'drone',{on:true,kind:'kennel',unit:'04'}); ext(800,'drone',{on:true,kind:'labour',unit:'07'});
  ext(610,'drone',{on:true,kind:'labour',unit:'05'}); ext(900,'drone',{on:true,kind:'kennel',unit:'12'});
  ext(810,'drone',{on:true,kind:'pony',unit:'09'});
  await wait(900); freeze();
  const rk=toExt(k,600,'drone').find(m=>m.do==='rank');
  ok(rk && rk.rank===0 && rk.name==='Trainee unit', 'clockin\' in: its rank for the kind goes to its Companion (Trainee unit)');
  ok(file(600) && file(600).unit==='04' && file(600).kind==='kennel' && file(600).kinds.kennel && !file(620), '...and the farm opens a file on it: its unit, its kind (nobody who never worked a shift has one)');

  // ── 2. ?drone rank ──
  k=sent.length; await say(600,'?drone rank');
  let w=words(k,600);
  ok(/You're Trainee unit as a kennel trainer drone, Unit 04/.test(w) && /Unit needs protocols averagin' 15 \(now 0\), 3 hours on shift \(now 0\), 15 jobs done \(now 0\)/.test(w), '?drone rank: its rank, and what the next one needs: '+w.slice(0,220));
  ok(/Designation: 0 \(by hand\)/.test(w) && /Request a pupil: 0 \(by hand\)/.test(w) && /Click: 0/.test(w), '...every protocol it has as a kennel drone, and how deep each is');
  k=sent.length; await say(620,'?drone rank Biscuit');
  w=words(k,620);
  ok(/Biscuit is Trainee unit/.test(w) && !/Protocols average/.test(w), 'anybody else asks: the rank, nothin\' more');
  k=sent.length; await say(700,'?drone rank 04');
  ok(/Protocols average/.test(words(k,700)), '...its owner sees its whole file');
  k=sent.length; await say(620,'?drone rank');
  ok(/never worked a shift as a drone/.test(words(k,620)), 'never been a drone: nothin\' on file');

  // ── 3. hours, and a little sinkin' in every ten minutes ──
  let d6=D().get(600);
  d6.dpAt=Date.now()-61000; P().dpTick(d6);
  ok(Math.abs(file(600).kinds.kennel.ms-61000)<3000, 'a minute on shift goes on its hours');
  const ms0=file(600).kinds.kennel.ms; d6.dpAt=Date.now()-3600e3; P().dpTick(d6);
  ok(file(600).kinds.kennel.ms-ms0<=121000, '...never more than two minutes at a go (a stall or a restart gets no free hours)');
  d6.dpTickAt=Date.now()-11*60000; P().dpTick(d6);
  ok(val(600,'kennel','designation')===0.3 && val(600,'kennel','standby')===0.3 && val(600,'kennel','click')===0.2 && val(600,'kennel','pupil')===0 && val(600,'kennel','speech')===0 && val(600,'kennel','gratitude')===0,
    'ten minutes on shift: the plain protocols and its kind\'s work sink a little; speech, gratitude and beggin\' don\'t');

  // ── 4. work ──
  W.__shift.droneCount(600,'jobs');
  ok(file(600).kinds.kennel.jobs===1 && val(600,'kennel','click')===1.2 && val(600,'kennel','gratitude')===0.3 && val(600,'kennel','pupil')===0, 'a job done: counted, its kind\'s own protocols sink, a little gratitude');
  W.__shift.droneCount(600,'uses');
  ok(file(600).kinds.kennel.jobs===2 && val(600,'kennel','pupil')===0.8 && val(600,'kennel','gratitude')===0.8, 'bein\' used: work too, and the beggin\' and the gratitude sink');
  W.__shift.droneReport(D().get(600));
  ok(val(600,'kennel','report')===1.8, 'the hourly report sinks Report');
  W.__shift.droneCount(620,'jobs');
  ok(!file(620), '...nobody off shift gets a file from it');

  // ── 5. a rank ──
  for (const id of KENNEL) setv(600,'kennel',id,20);
  file(600).kinds.kennel.ms=3*3600e3; file(600).kinds.kennel.jobs=15;
  k=sent.length; P().dpRankCheck(600,'kennel'); await wait(5600);
  ok(says(k,600).some(m=>m.key==='rank.up' && m.vars.r==='Unit') && toExt(k,600,'drone').some(m=>m.do==='rank' && m.rank===1 && m.name==='Unit'), 'made Unit: the drone says so, and its Companion knows');
  w=words(k,600);
  ok(/You've made Unit as a kennel trainer drone/.test(w) && /Next is Senior unit: protocols averagin' 30 \(now 20\), 10 hours on shift \(now 3\), 60 jobs done \(now 15\), 2 inspections passed \(now 0\)/.test(w), '...and told what Senior unit needs: '+w.slice(0,260));
  ok(/Unit 04|Biscuit/.test(roomSaid(k)+JSON.stringify(toExt(k,600).filter(m=>!['drone','reply','notice'].includes(m.type)))), '...the farm notes it out loud (by its own Companion, as an emote about it)');
  for (const id of KENNEL) setv(600,'kennel',id,0);
  ok(P().dpRank(600,'kennel')===1, 'a rank once made is kept, even when its protocols slip');
  // the middle: Senior unit, then the gate at Model unit
  for (const id of KENNEL) setv(600,'kennel',id,55);
  Object.assign(file(600).kinds.kennel, { ms: 25*3600e3, jobs: 150, insp: 5 });
  k=sent.length; P().dpRankCheck(600,'kennel'); await wait(5600);
  ok(P().dpRank(600,'kennel')===2 && file(600).kinds.kennel.best===2, 'everything Model unit asks but ?hypno: it stops at Senior unit');
  w=words(k,600);
  ok(/You've made Senior unit/.test(w) && /every answer in an inspection is in protocol/.test(w) && /Next is Model unit: \?hypno on and conditioning tier 1, or corruption 30/.test(w), '...told: in protocol from here, and Model unit needs ?hypno on and conditionin\' (or corruption)');
  setv(600,'kennel','click',78); W.__shift.droneCount(600,'jobs'); W.__shift.droneCount(600,'jobs');
  ok(val(600,'kennel','click')===79, 'without ?hypno nothin\' sinks past 79: practice alone never makes second nature');
  k=sent.length; await say(620,'?drones');
  ok(/Unit 04 \(Biscuit\): Senior unit, kennel trainer drone/.test(words(k,620)) && /Unit 07 \(Spark\): Trainee unit, chore drone/.test(words(k,620)), '?drones shows each one\'s rank');

  // ── 6. ?drone inspect: who may ──
  k=sent.length; await say(620,'?drone inspect 04');
  ok(/Only a proprietor, or Biscuit's own owner or lovers/.test(words(k,620)) && !D().get(600).job, 'Rando can\'t inspect it');
  k=sent.length; await say(600,'?drone inspect 04');
  ok(/Not your own inspect/.test(words(k,600)), 'nor can it inspect itself');
  k=sent.length; await say(221397,'?drone inspect Rando');
  ok(/That's not a drone on shift/.test(words(k,221397)), 'only a drone on shift');
  k=sent.length; await say(221397,'?drone inspect');
  ok(/\?drone inspect <who or unit number>/.test(words(k,221397)), '?drone inspect alone: how it works');

  // ── 7. an inspection at the keyboard, gone wrong ──
  for (const id of KENNEL) setv(600,'kennel',id,20);
  setv(600,'kennel','reward',50);   // (a habit)
  chatBy(600,'*wags at nobody in particular');
  let habitSeen=null;
  k=await inspect(600,700,{
    designation: async()=>{ chatBy(600,'*The spirals in Unit 04\'s visor slow. "Unit 04, reportin\' for inspection."'+TAG); await wait(30); chatBy(600,'I am Unit 04.'); },
    attention: async()=>{ charOf(600).ActivePose=['BackBoxTie','BaseLower']; },
    report: 'This unit is functional and awaitin\' a task.',
    standby: async()=>{ move(600,21,11); W.__droneTick(); await wait(60); },
    speech: 'This unit serves the farm.',
    acknowledge: 'This unit acknowledges.',
    kneel: async()=>{ charOf(600).ActivePose=['Kneel']; },
    count: 'One. Two. Three. Four. Five. This unit has counted.',
    click: '~click~',
    reward: async(o)=>{ await wait(1700); const hm=toExt(k,600,'hypno').find(m=>m.do==='habit'); habitSeen=hm; if (hm) emoteBy(600,'*'+hm.text); },
    correct: 'This unit is ready.',
    heel: 'Heel. This unit calls the pet in to its side.',
    leash: 'This unit clips the leash to the collar ring.',
    gratitude: 'This unit thanks you.',
  });
  await wait(2600);
  let ks=says(k,600).map(m=>m.key);
  ok(ks[0]==='insp.start' && ks.filter(x=>x==='insp.call').length===16, 'Keeper (its owner) inspects Unit 04: it reports for inspection, and the program calls all sixteen protocols');
  ok(toExt(k,600,'drone').some(m=>m.do==='own' && m.on===true) && toExt(k,600,'drone').some(m=>m.do==='own' && m.on===false), 'the program stops fixin\' its words while it\'s inspected (and starts again after)');
  ok(habitSeen && /Reward/.test(habitSeen.text) && !habitSeen.pose, 'Reward is a habit: its body starts it for it (its own emote, by its Companion)');
  w=words(k,700);
  ok(/Unit 04 \(Biscuit\)'s inspection: Designation ✗, Attention ✓, Report ✓, Standby ✗, Speech ✓, Acknowledge ✓, Kneel ✓, Count ✓, Click ✓, Reward ✓ its program, Correct ✗, Heel ✓, Stay ✓, Leash ✓, Request a pupil · not programmed yet, Gratitude ✓/.test(w),
    'the sheet to its inspector: in I-speak at Senior unit is a fault, a drone line isn\'t its answer, movin\' in Standby is a fault, its body\'s own start isn\'t the answer either, silence on a habit is the program\'s, silence on the rest isn\'t learned: '+w.slice(0,400));
  ok(/Not passed: 1 protocol it hasn't learned yet/.test(w) && /It owes 3: \?drone correct 04/.test(w), '...not passed, and it owes three (Gentle: one a fault)');
  ok(file(600).owed && file(600).owed.n===3 && file(600).owed.by===700 && file(600).kinds.kennel.insp===5, '...owed on its file, and no inspection counted');
  ok(val(600,'kennel','designation')===16 && val(600,'kennel','attention')===28 && val(600,'kennel','reward')===51 && val(600,'kennel','standby')===16, 'a fault sets a protocol back; a pass by hand sinks it 8; the program\'s answer, 1');
  w=words(k,600);
  ok(/INSPECTION, by Keeper/.test(w) && /You're a Senior unit: every answer in protocol/.test(w) && /Fault: Designation, out of protocol/.test(w) && /Fault: Standby, you moved/.test(w) && /Inspection over: 3 faults, 1 not programmed yet\. You owe 3 strokes\. You're Senior unit\./.test(w),
    'the drone told: what\'s comin\', each fault, and how it went');
  ok(!D().get(600).job, '...and it\'s back to its shift');

  // ── 8. an inspection done right: it counts (once every half hour) ──
  move(600,21,10);
  const RIGHT={ designation:'This unit is Unit 04.', attention:async()=>{ charOf(600).ActivePose=['BackBoxTie','BaseLower']; }, report:'Unit 04: operational, awaitin\' a task.',
    speech:'This unit trains the pets.', acknowledge:'Acknowledged. This unit complies.', kneel:async()=>{ charOf(600).ActivePose=['Kneel']; }, count:'One, two, three, four, five. Counted.', click:'*clicks: ~click~', reward:'Good pup. This unit has a treat.', correct:'A firm no, and a swat.', heel:'Heel. Close, at this unit\'s side.', leash:'*Unit 04 clips the leash to the collar ring with a snap.', pupil:'This unit begs for a pet to train, please.', gratitude:'This unit thanks you, Laynie.' };
  charOf(600).ActivePose=[];
  k=await inspect(600,221397,RIGHT);
  w=words(k,221397);
  ok(/Designation ✓, Attention ✓, Report ✓, Standby ✓, Speech ✓, Acknowledge ✓, Kneel ✓, Count ✓, Click ✓, Reward ✓, Correct ✓, Heel ✓, Stay ✓, Leash ✓, Request a pupil ✓, Gratitude ✓/.test(w) && /Passed, and it counts toward its rank/.test(w) && file(600).kinds.kennel.insp===6, 'every protocol answered in protocol: passed, and it counts (Laynie, a proprietor)');
  ok(says(k,600).some(m=>m.key==='insp.clean'), '...the drone says so');
  charOf(600).ActivePose=[];
  k=await inspect(600,221397,RIGHT);
  ok(/Passed \(one inspection every half hour counts toward a rank\)/.test(words(k,221397)) && file(600).kinds.kennel.insp===6, 'another straight after passes, but doesn\'t count');

  // ── 9. away from the keyboard: the program answers what's sunk in ──
  k=await inspect(800,221397,{}); await wait(1700);
  w=words(k,221397);
  ok(/Unit 07 \(Spark\)'s inspection: Designation · not programmed yet/.test(w) && /Not passed: 14 protocols it hasn't learned yet/.test(w) && !/owes/.test(w), 'Spark\'s away: nothin\'s sunk in, so nothin\' can answer. No faults, nothin\' owed, not passed');
  ok(says(k,800).filter(m=>m.key==='insp.unprog').length===14, '...its program says so, fourteen times');
  for (const id of LABOUR) setv(800,'labour',id,45);
  k=await inspect(800,221397,{}); await wait(1700);
  w=words(k,221397);
  ok(/Designation ✓ its program, Attention ✓ its program/.test(w) && /Passed, and it counts/.test(w) && file(800).kinds.labour.insp===1, 'everything a habit: its program answers every one, passed, and it counts');
  ks=says(k,800).map(m=>m.key);
  ok(['insp.auto.designation','insp.auto.attention','insp.auto.report','insp.auto.standby','insp.auto.speech','insp.auto.acknowledge','insp.auto.kneel','insp.auto.count','insp.auto.fetch','insp.auto.furniture','insp.auto.polish','insp.auto.tidy','insp.auto.task','insp.auto.gratitude','insp.away'].every(x=>ks.includes(x)) && toExt(k,800,'drone').some(m=>m.do==='pose' && m.pose.upper==='BackBoxTie') && toExt(k,800,'drone').some(m=>m.do==='pose' && m.pose.lower==='Kneel') && toExt(k,800,'drone').some(m=>m.do==='pose' && m.pose.full==='AllFours'),
    '...each in the program\'s own words, and the game\'s pose for Attention, for Kneel and for Furniture (all fours); "away" at the end');
  ok(val(800,'labour','fetch')===46, '...and the program\'s answer sinks each a point');

  // ── 10. second nature: only with ?hypno on ──
  chatBy(810,'*paws at the track');
  setv(810,'pony','designation',85);
  k=await inspect(810,221397,{},{stopAt:'attention'});
  let j=D().get(810).job;
  ok(j && j.res[0] && j.res[0].id==='designation' && j.res[0].how==='second', 'Dash has ?hypno on and conditionin\': a second-nature Designation, its body says it before it can think');
  await wait(2700);
  ok(says(k,810).some(m=>m.key==='insp.auto.designation') && /Designation: your body did it before you could think about it/.test(words(k,810)), '...told its body did it');
  W.__addons('safe',810); await wait(200);
  ok(!D().get(810).job && toExt(k,810,'drone').some(m=>m.do==='own' && m.on===false), '?safe: the inspection stops at once');
  setv(600,'kennel','designation',85);
  chatBy(600,'*sits');
  k=await inspect(600,221397,{},{stopAt:'designation'});
  j=D().get(600).job;
  ok(j && j.open && j.open.id==='designation' && j.open.stage==='habit', 'Biscuit without ?hypno: the same 85 is only ever a habit (its body starts it, it finishes)');
  W.__addons('safe',600); await wait(200);
  setv(600,'kennel','designation',20);

  // ── 11. ?drone correct ──
  k=sent.length; await say(221397,'?drone correct 05');
  ok(/limits rule corrections out/.test(words(k,221397)) && !D().get(610).job, 'Pippa\'s limits say no spanking: nothin\' lands');
  k=sent.length; await say(620,'?drone correct 04');
  ok(/Only a proprietor/.test(words(k,620)), 'Rando can\'t');
  chatBy(600,'*waits');
  k=sent.length; await say(700,'?drone correct 04', 1500);
  j=D().get(600).job;
  ok(j && j.kind==='correct' && j.n===3 && j.live && j.by===700, 'Keeper collects what it owes: three, by hand');
  ok(toExt(k,600,'drone').some(m=>m.do==='pose' && m.pose.upper==='BackBoxTie') && says(k,600).some(m=>m.key==='cor.present' && m.vars.k==='Three' && m.vars.t==='Keeper'), '...it presents, and says how many it\'s owed');
  ok(/presents for 3/.test(words(k,700)) && /CORRECTION: 3 strokes from Keeper/.test(words(k,600)), '...both told how it goes');
  act(221397,600,'ItemButt','Spank'); act(700,600,'ItemArms','Spank'); act(700,600,'ItemButt','Tickle');
  ok(j.landed===0, 'somebody else\'s spank, one on its arms, a tickle: none of them count');
  k=sent.length; act(700,600,'ItemButt','Spank'); await wait(100);
  ok(j.landed===1 && j.wait && j.wait.n===1 && toExt(k,600,'rosy').length===1, 'Keeper\'s spank on its rump: one, the rosy rear, and it has to count it');
  chatBy(600,'One. This unit thanks you.'); await wait(50);
  ok(j.i===1 && j.self===1 && !j.wait && !j.faults, '"One. This unit thanks you.": counted, in protocol');
  k=sent.length; act(700,600,'ItemLegs','Slap'); await wait(50); chatBy(600,'Three!'); await wait(50);
  ok(j.i===2 && j.extra===1 && j.faults===1 && says(k,600).some(m=>m.key==='cor.lost') && /Wrong count: that was two, and one more's added/.test(words(k,600)), 'a slap on the thigh, counted wrong: one more');
  k=sent.length; act(700,600,'ItemButt','SpankItem'); await wait(50); chatBy(600,'Three. I thank you.'); await wait(50);
  ok(j.i===3 && j.extra===2 && j.faults===2 && /out of protocol.*one more's added/.test(words(k,600)), 'the crop, counted in I-speak at Senior unit: a fault, and one more');
  k=sent.length; act(700,600,'ItemButt','Spank'); await wait(50); j.wait.until=0; W.__droneTick(); await wait(100);
  ok(j.i===4 && j.extra===3 && j.prog===1 && says(k,600).some(m=>m.key==='cor.count' && m.vars.k==='Four') && /No count: the program said it for you, and one more's added/.test(words(k,600)), 'no count in time: its program says it, and one more');
  k=sent.length; act(700,600,'ItemButt','Spank'); await wait(50); chatBy(600,'Two.'); await wait(50);
  ok(j.i===5 && j.extra===3 && /Wrong count: that was five\./.test(words(k,600)), 'three added is the most: a wrong count now is only a fault');
  k=sent.length; act(700,600,'ItemButt','Spank'); await wait(50); chatBy(600,'Six. This unit thanks you.'); await wait(3800);
  ok(!D().get(600).job && says(k,600).some(m=>m.key==='cor.done' && m.vars.t==='Keeper'), 'six: done, and it thanks Keeper');
  ok(W.__trainCorr.setsToday(T(600))===1 && !file(600).owed, '...a counted set for today, and nothin\' owed now');
  ok(/took 6 and counted every one \(1 by its program\)\. 3 more were added for its counts\./.test(words(k,700)) && /Correction over: 6 strokes, 3 counted by you, 4 faults\./.test(words(k,600)), '...both told how it went');
  ok(toExt(k,600,'drone').some(m=>m.do==='own' && m.on===false), '...and its program fixes its words again');
  act(700,600,'ItemButt','Spank');
  ok(!D().get(600).job, 'a spank after is just a spank');
  // away: its program counts
  k=sent.length; await say(221397,'?drone correct 07 2');
  j=D().get(800).job;
  ok(j && j.kind==='correct' && j.n===2 && !j.live, 'Spark\'s away: two, and its program will count');
  act(221397,800,'ItemButt','Spank'); await wait(1400); act(221397,800,'ItemButt','Spank'); await wait(1400); await wait(1700);
  ok(!D().get(800).job && says(k,800).filter(m=>m.key==='cor.count').map(m=>m.vars.k).join()==='One,Two' && says(k,800).some(m=>m.key==='cor.done'), '...it counts both, in its own voice, and thanks her');
  // a trainer drone's hand
  k=sent.length; await say(221397,'?drone correct 07 1 trainer');
  j=D().get(800).job;
  const tr=j && j.tr && D().get(j.tr);
  ok(tr && [600,900,810].includes(tr.mn) && tr.job && tr.job.kind==='correcting' && tr.job.t===800, 'with "trainer": a free kennel trainer comes to do it');
  j.next=0; W.__droneTick(); await wait(150);
  const sw=toExt(k,tr.mn,'drone').find(m=>m.do==='swat');
  ok(sw && sw.t===800 && ['ItemButt','ItemLegs'].includes(sw.act.group) && ['Spank','SpankItem'].includes(sw.act.name) && sw.key==='set.stroke', '...its Companion runs the game\'s own spank on Spark, rump or thighs');
  act(tr.mn,800,sw.act.group,sw.act.name); await wait(1400); await wait(1700);
  ok(!D().get(800).job && !tr.job && says(k,800).some(m=>m.key==='cor.done'), '...it lands, Spark\'s program counts it, and both go back to work');
  // its own pick, three a day, a lapse, ?safe
  T(800).correct='off';
  k=sent.length; await say(221397,'?drone correct 07');
  ok(/switched off, its own pick/.test(words(k,221397)), 'Spark switched its corrections off: nothin\' lands');
  T(800).correct='gentle'; T(800).sets.n=3;
  k=sent.length; await say(221397,'?drone correct Spark');
  ok(/had its 3 counted sets today/.test(words(k,221397)), 'three counted sets a day, at most');
  chatBy(600,'*waits again');
  k=sent.length; await say(221397,'?drone correct 04 2');
  j=D().get(600).job; j.last=Date.now()-130000; W.__droneTick(); await wait(150);
  ok(!D().get(600).job && /correction lapsed after 0/.test(words(k,221397)) && says(k,600).some(m=>m.key==='cor.lapse'), 'nothin\' lands for two minutes: it lapses');
  k=sent.length; await say(221397,'?drone correct unit 04 2');
  ok(D().get(600).job && D().get(600).job.kind==='correct', 'again ("unit 04" finds it too)');
  W.__addons('safe',600); await wait(150);
  ok(!D().get(600).job && toExt(k,600,'drone').some(m=>m.do==='own' && m.on===false), '?safe ends it at once');

  // ── 12. its number, off shift ──
  ext(810,'drone',{on:false,why:'off'}); await wait(300);
  const p8=P().dpOf(810,true); p8.kinds.pony.best=3; setv(810,'pony','designation',85);
  chatBy(810,'*stretches'); await wait(50);
  ok(P().dpTriggerWhy(810,p8,Date.now())==='', 'Dash: Model unit, Designation second nature, ?hypno on, conditionin\' tier 2, at the keyboard, off shift: its number can reach it');
  k=sent.length; chatBy(221397,'Unit 09, over here.'); await wait(150);
  let cm=toExt(k,810,'hypno').find(m=>m.do==='compel' && m.id==='drone:unit');
  ok(cm && cm.by===221397 && cm.instructions[0].arguments.options.pose.upper==='BackBoxTie' && /Unit 09/.test(cm.instructions[0].arguments.options.text), 'Laynie says "Unit 09": it comes to attention, its number in its mouth (give in or fight it)');
  k=sent.length; chatBy(221397,'Unit 09!'); await wait(100);
  ok(!toExt(k,810,'hypno').length, '...not again for ten minutes');
  p8.trigAt=0;
  k=sent.length; chatBy(221397,'unit 90 and unit 9000'); chatBy(810,'This is Unit 09.'); chatBy(900,'*Unit 09 is called.'+TAG); await wait(100);
  ok(!toExt(k,810,'hypno').length, 'another number, its own mouth, a farm line: nothin\'');
  const why=(f)=>{ const keep={}; const r=W.FarmhandLedger().people[810]; for (const x of ['hypno','hypSnooze']) keep[x]=r[x]; f(r); const y=P().dpTriggerWhy(810,p8,Date.now()); Object.assign(r,keep); return y; };
  ok(why(r=>r.hypno=false)==='hypno' && why(r=>r.hypSnooze=Date.now()+3600e3)==='snooze', '?hypno off, or snoozed: never');
  setv(810,'pony','designation',70); ok(P().dpTriggerWhy(810,p8,Date.now())==='designation', 'Designation not second nature yet: never'); setv(810,'pony','designation',85);
  p8.kinds.pony.best=2; ok(P().dpTriggerWhy(810,p8,Date.now())==='rank', 'below Model unit: never'); p8.kinds.pony.best=3;
  W.__st().ownSpoke.set(810,Date.now()-6*60000); ok(P().dpTriggerWhy(810,p8,Date.now())==='away', 'away from the keyboard: never'); chatBy(810,'*back');
  ext(810,'drone',{on:true,kind:'pony',unit:'09'}); await wait(200); freeze(); ok(P().dpTriggerWhy(810,p8,Date.now())==='on shift', 'on shift: never'); ext(810,'drone',{on:false,why:'off'}); await wait(200);
  p8.trigBy=221397;
  k=sent.length; ext(810,'hypnoEvent',{ev:'fired',id:'drone:unit',resisted:false}); await wait(150);
  ok(val(810,'pony','designation')===88 && val(810,'pony','attention')===3 && /Dash came to attention at Unit 09/.test(words(k,221397)), 'it gave in: Designation and Attention sink deeper, and whoever said it is told');
  k=sent.length; ext(810,'hypnoEvent',{ev:'fired',id:'drone:unit',resisted:true}); await wait(150);
  ok(val(810,'pony','designation')===85 && /You fought it off/.test(words(k,810)), 'it fought it: Designation slips 3');

  // ── 13. hypno sinks it, and second nature counts toward a tier ──
  for (const id of PONY) setv(810,'pony',id,10);
  setv(810,'pony','drill',3); setv(810,'pony','gratitude',5); setv(810,'pony','designation',85);
  k=sent.length; let planted=P().dpPlant(810,'deep'); await wait(4700);
  ok(planted.join()==='drill,gratitude' && val(810,'pony','drill')===19 && val(810,'pony','gratitude')===21 && /drill|Drill/.test(words(k,810)), 'a finished session sinks its two rawest protocols, twice as fast as practice: '+planted.join());
  ok(P().dpPlant(810,'nhl').length===3, '...No human left: three');
  ok(P().dpSecondCount(810)===0, 'one second-nature protocol is half of one');
  setv(810,'pony','attention',90); ok(P().dpSecondCount(810)===1, '...two count as one toward a conditioning tier');
  W.FarmhandLedger().people[810].drone.last.at=Date.now()-4*86400e3;
  ok(P().dpPlant(810,'deep').length===0, 'no shift in three days: hypno leaves its programmin\' be');
  const dist=fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8');
  ok(/trainSecondCount\(mn\) \+ dpSecondCount\(mn\)/.test(dist) && /const a\d* = trainPlant\(mn, level\);\s*try\s*\{\s*dpPlant\(mn, level\)/.test(dist), 'Conditionin\' reaches both, through the add-on api');

  // ── 14. what nobody works slips ──
  const old=Date.now()-6*86400e3, kp=file(600).kinds.kennel.p;
  kp.click={v:50,at:old}; kp.reward={v:41,at:old}; kp.correct={v:85,at:old}; kp.pupil={v:30,at:old};
  k=sent.length; P().dpFadeTick();
  ok(kp.click.v===47 && kp.reward.v===38 && kp.correct.v===85 && kp.pupil.v===30, 'five days unworked: a habit slips 3 a day; second nature and by-hand ones don\'t');
  ok(/Your "Reward" protocol has gone rusty/.test(words(k,600)), '...one that drops below a habit: told');
  P().dpFadeTick();
  ok(kp.click.v===47, '...once a day, not every ten minutes');

  // ── 15. what its Companion shows; another kind ──
  const s6=P().dpState(600);
  ok(s6 && s6.kind==='kennel' && s6.rankName==='Senior unit' && s6.nextName==='Model unit' && s6.protos.length===16 && s6.cap===79 && s6.trigger===false && s6.protocolAt==='Senior unit' && s6.triggerAt==='Model unit', 'its programmin\' for the Companion: kind, rank, next, every protocol, the cap');
  ok(W.__stateFor(600).dronePath && W.__stateFor(600).dronePath.rankName==='Senior unit', '...goes out with the farm\'s sync');
  k=sent.length; ext(600,'drone',{on:true,kind:'pony',unit:'04'}); await wait(400); freeze();
  const rk2=toExt(k,600,'drone').find(m=>m.do==='rank');
  ok(rk2 && rk2.rank===0 && P().dpState(600).kind==='pony' && P().dpState(600).kinds.some(x=>x.k==='kennel' && x.rankName==='Senior unit'), 'switched to pony: a pony\'s rank of its own (Trainee unit), the kennel rank kept');
  ok(val(600,'pony','designation')===val(600,'kennel','designation') && val(600,'pony','drill')===0, '...the plain protocols go with it, the kind\'s own start over');

  ok(!warns.some(x=>/drone path|drone stroke|drone heard|drone number/.test(x)), 'no warnings: '+warns.filter(x=>/drone/.test(x)).slice(0,3).join(' / '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
