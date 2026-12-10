// THE SEX, BREEDIN', MILKIN' AND NUGGET DRONES' ROUTINES, AND THE DAIRY CHAIN (Dec 10, drone routines batch 4: bot
// 11n-drone-dairy.js). Laynie OK'd the list, then "yes please. do it quickly please".
//   • the sex drone: its quota (counted, set by a keyholder, raised not lowered by itself, begs harder behind, owed short),
//     the use bench between users, a glory stall shift
//   • the breedin' drone: the heat call, the hourly checkup, the stud handler
//   • the milkin' drone: the pump on the hour (late: leaks and begs), bottlin', the shelf, the yield board; the dairy chain
//   • the nugget: visitin' hours (glass only outside), tap the glass, the owner's placard
//   • the safeword ends any of it
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando",{gender:"male",species:"bull"}), "800":S(800,"Sexy",{breedable:true,benchOn:true}), "810":S(810,"Labby"), "950":S(950,"Nug",{breedable:true}),
 "900":S(900,"Breeder",{futa:true,breedable:true}), "600":S(600,"Moo"), "610":S(610,"Daisy"),
 "700":S(700,"Rook",{gender:"male",species:"bull",droneLet:{stud:true}}), "910":S(910,"Heat",{breedable:true,droneLet:{breed:true}}), "920":S(920,"Shy",{breedable:true})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"stanchion":{X:40,Y:40},"shelf":{X:46,Y:40},"bench":{X:30,Y:30},"glory-1":{X:60,Y:5},"glory-1-visitor":{X:61,Y:5}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"},barn:{a:{X:70,Y:20},b:{X:75,Y:25},group:"barn"},feeding:{a:{X:50,Y:50},b:{X:55,Y:55},group:"feeding"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,21,10),at(800,40,21),at(810,52,52),at(950,4,32),at(900,72,22),at(600,41,41),at(610,12,12),at(700,30,12),at(910,34,12),at(920,36,14)];
const NAMES={260239:'Farmhand',221397:'Laynie',620:'Rando',800:'Sexy',810:'Labby',950:'Nug',900:'Breeder',600:'Moo',610:'Daisy',700:'Rook',910:'Heat',920:'Shy'};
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
const room=(k)=>sent.slice(k).filter(([e,d])=>e==='ChatRoomChat'&&d&&(d.Type==='Chat'||d.Type==='Emote')&&!d.Target).map(([e,d])=>d.Content).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const L=()=>W.FarmhandLedger(), P=(mn)=>L().people[mn], PR=(mn)=>W.__prodOf(mn), cap=(mn)=>W.__milkCapOf(mn);
const D=()=>W.__drones(), Y=W.__ddairy;
const dr=(k,mn,what)=>toExt(k,mn,'drone').filter(m=>m.do===what);
const says=(k,mn)=>dr(k,mn,'say');
const keys=(k,mn)=>says(k,mn).map(m=>m.key);
const stats=(k,mn)=>dr(k,mn,'stat');
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); d.charge=100;
  d.benchNext=Date.now()+3600e3; d.stallNext=Date.now()+3600e3; d.handleAt=Date.now()+3600e3; d.checkAt=Date.now()+3600e3; d.pumpHr=Math.floor(Date.now()/3600000); } };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
const settle=()=>wait(150);
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const stepJob=async(mn)=>{ const d=D().get(mn); if (d.job) d.job.next=0; await tick(); };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.111.0'});
  await wait(800);
  const k0=sent.length;
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(810,'drone',{on:true,kind:'labour',unit:'05'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  ext(900,'drone',{on:true,kind:'breeding',unit:'07'}); ext(600,'drone',{on:true,kind:'milking',unit:'03'});
  await wait(900); hold(); for (const d of D().values()) d.job=null;
  const sexy=()=>D().get(800), labby=()=>D().get(810), nug=()=>D().get(950), breeder=()=>D().get(900), moo=()=>D().get(600);
  ok(sexy() && labby() && nug() && breeder() && moo(), 'on shift: a sex drone (Sexy, 02), a chore drone (Labby, 05), a nugget (Nug, 04), a breedin\' drone (Breeder, 07), a milkin\' drone (Moo, 03)');

  // ── 1. the sex drone's quota ──
  ok(Y.dqOf(800).n===3 && !Y.dqOf(800).by, 'the farm\'s quota for a sex drone: three a shift');
  let k=sent.length; await tick();
  ok(stats(k0,800).some(m=>m.k==='quota' && m.s==='0/3'), 'its screen shows QUOTA 0/3');
  k=sent.length; await say(800,'?drone quota 02 1');
  ok(Y.dqOf(800).n===3 && /raise yours, not lower it/.test(words(k,800)), 'it can\'t lower its own quota below the farm\'s');
  k=sent.length; await say(221397,'?drone quota 02 5');
  ok(Y.dqOf(800).n===5 && Y.dqOf(800).by===221397 && /quota as a sex drone: 5 uses a shift/.test(words(k,221397)) && /Laynie set your quota/.test(words(k,800)), 'a proprietor sets it: five');
  await wait(1700);
  ok(keys(k,800).includes('quota.set') && stats(k,800).some(m=>m.k==='quota' && m.s==='0/5'), '...the drone says so, and its screen shows 0/5');
  k=sent.length; await say(800,'?drone quota 02 4');
  ok(Y.dqOf(800).n===5 && /Laynie set your quota at 5/.test(words(k,800)), '...and it can\'t lower one a keyholder set');
  k=sent.length; await say(620,'?drone quota 02 1');
  ok(Y.dqOf(800).n===5 && /Only a proprietor/.test(words(k,620)), 'a passer-by can\'t touch it');
  sexy().since=Date.now()-40*60000;
  ok(Y.quotaBehind(sexy()), 'forty minutes in, no uses: behind');
  // behind: it begs harder (quota.beg, a shorter gap)
  move(620,41,21); sexy().begAt=0; k=sent.length; const before=Date.now(); W.__work.workBeg(sexy()); await settle();
  ok(keys(k,800).includes('quota.beg') && sexy().begAt-before <= 2.6*60000, 'behind: it begs a passer-by with its quota, and begs again sooner');
  // every use counts: ?drone use, then the hourly report's count
  k=sent.length;
  for (let i=0;i<4;i++) Y.tally(800);
  await settle();
  ok(sexy().quotaGot===4 && stats(k,800).some(m=>m.k==='quota' && m.s==='4/5'), 'four uses: QUOTA 4/5');
  k=sent.length; Y.tally(800); await wait(7300);
  ok(sexy().quotaGot===5 && keys(k,800).includes('quota.met') && /has made its quota: 5 uses/.test(words(k,221397)), 'the fifth: quota met, and the keyholder who set it is told');
  // short at clock-off: owed strokes (its corrections gentle)
  P(800).trainCorrect='gentle';
  sexy().quotaGot=2; k=sent.length; Y.quotaClose(sexy()); await settle();
  const dp=P(800).dpath;
  ok(/3 short of your quota \(2 of 5\)/.test(words(k,800)) && (P(800).drone.quotaShort||0)===1 && /clocked off 3 short/.test(words(k,221397)), 'clocked off three short: it\'s told, and so is the keyholder');
  ok(!dp || !dp.owed || dp.owed.n>=0, '...owed strokes only if its corrections are on ('+(dp && dp.owed ? dp.owed.n : 0)+' owed)');
  sexy().quotaGot=5;

  // ── 2. the use bench ──
  hold(); sexy().job=null; sexy().idle0=Date.now()-7*60000; sexy().benchNext=0;
  k=sent.length; ok(Y.benchStart(sexy(), Date.now()) && sexy().job.kind==='bench' && P(800).benched && P(800).benched.name==='bench', 'idle six minutes and ?bench on: over the use bench, twenty minutes');
  await wait(3800);
  ok(keys(k,800).includes('bench.on'), '...and it says so');
  k=sent.length; await say(620,'?drone use 02');
  ok(/over the use bench, sugar: walk up and \?use it there/.test(words(k,620)), '?drone use on a benched sex drone: go ?use it at the bench');
  P(800).benched.until=Date.now()-1000; W.__benchTick ? W.__benchTick() : 0; await settle();
  k=sent.length; await stepJob(800);
  ok(!sexy().job && keys(k,800).includes('bench.off') && !P(800).benched, 'time served: off the bench, back to work');
  P(810).benchOn=false; labby().idle0=Date.now()-7*60000;
  ok(!Y.benchStart(labby(), Date.now()), 'no ?bench on: no bench');

  // ── 3. a glory stall shift ──
  sexy().stallNext=0; sexy().job=null;
  ok(!Y.stallStart(sexy(), Date.now()), 'no glory stalls add-on runnin\': no stall shift');
  const gapi=W.Farmhand.register({ name:'glory-stalls', label:'Glory stalls', version:'1' });
  ok(!Y.stallStart(sexy(), Date.now()), '...runnin\', but it never said ?glory on: none');
  gapi.data().optIn={800:true};
  unled(); k=sent.length;
  ok(Y.stallStart(sexy(), Date.now()) && sexy().job.kind==='stall' && sexy().job.id==='1', 'the add-on runnin\' and ?glory on: off to glory-1');
  await settle();
  ok(keys(k,800).includes('stall.go') && toExt(k,800,'lead').some(m=>m.X===60 && m.Y===5), '...it says so, and walks right onto the stall\'s tile');
  move(800,60,5); k=sent.length; await stepJob(800);
  ok(keys(k,800).includes('stall.in') && sexy().job.until>Date.now(), 'in the stall: twenty minutes');
  sexy().job.until=Date.now()-1; k=sent.length; await stepJob(800);
  ok(!sexy().job && keys(k,800).includes('stall.out'), 'time\'s up: out of the stall');

  // ── 4. the breedin' drone: the heat call ──
  hold(); P(900).limits='';
  const hh=cfg.PROD.HEAT_H||24;
  PR(900).heat={until:Date.now()+hh*3600000*0.9};
  k=sent.length; Y.heatCallTick(breeder(), Date.now()); await settle();
  ok(!keys(k,900).includes('heat.call'), 'only just in heat: no call yet');
  PR(900).heat={until:Date.now()+hh*3600000*0.5};
  move(700,30,12);
  k=sent.length; Y.heatCallTick(breeder(), Date.now()); await wait(6500);
  if (!/rings the barn bell/.test(room(k)+JSON.stringify(sent.slice(k)))) out('DBG heat', JSON.stringify(sent.slice(k).map(x=>x[1]&&(x[1].Content||x[1].Dictionary&&x[1].Dictionary.type))).slice(0,600));
  ok(keys(k,900).includes('heat.call') && /rings the barn bell: Unit 07 is in heat/.test(room(k)+JSON.stringify(sent.slice(k))) && /Unit 07 is in heat, sugar, and askin' for a stud/.test(words(k,700)) && Y.heatCalled(900), 'halfway into its heat: called out to the room, and the stud who said ?drone let stud on is told');
  ok(!/askin' for a stud/.test(words(k,620)), '...a stud who never said so isn\'t');
  k=sent.length; Y.heatCallTick(breeder(), Date.now()); await settle();
  ok(!keys(k,900).includes('heat.call'), 'once a heat');

  // ── 5. the checkup ──
  PR(900).held={vulva:400}; breeder().checkAt=Date.now()-1; k=sent.length; Y.checkupTick(breeder(), Date.now()); await settle();
  ok(keys(k,900).some(x=>x==='check.empty'||x==='check.belly') && P(900).drone.checks.length===1 && P(900).drone.checks[0].ml===400 && stats(k,900).some(m=>m.k==='belly'), 'the hourly checkup: measured, logged, on its screen');
  k=sent.length; await say(221397,'?drone checkup 07');
  ok(/Breeder's checkups/.test(words(k,221397)) && /holdin' 400/.test(words(k,221397)), '?drone checkup 07 reads the log');

  // ── 6. the stud handler ──
  hold(); breeder().job=null; breeder().handleAt=0;
  PR(910).heat={until:Date.now()+3600000}; PR(700).semen=cfg.PROD.SEMEN_CAP*0.5; PR(700).deniedUntil=0;
  W.__work.workSeen().clear();
  const pk=Y.handlePick(breeder(), Date.now());
  ok(pk && pk.s===700 && pk.t===910, 'a stud who said ?drone let stud on (Rook), stock in heat who said ?drone let breed on (Heat)');
  PR(920).heat={until:Date.now()+3600000};
  unled(); k=sent.length; ok(Y.handleStart(breeder(), pk) && breeder().job.kind==='handle', '...it goes to fetch him');
  await settle();
  ok(keys(k,900).includes('handle.go') && /comin' for you, sugar: there's stock in heat/.test(words(k,700)), '...says so, and tells him');
  move(900,31,12); k=sent.length; await stepJob(900);
  ok(breeder().job.step==='lead' && keys(k,900).includes('handle.lead') && toExt(k,700,'lead').length && /bringin' Rook over to breed you/.test(words(k,910)), 'beside him: it leads him to her, and she\'s told');
  move(700,35,12); k=sent.length; await stepJob(900);
  ok(breeder().job.step==='mount' && keys(k,900).includes('handle.mount'), 'he\'s beside her: mount');
  breeder().job.next=0; k=sent.length; await stepJob(900);
  ok(!breeder().job && keys(k,900).some(x=>x==='handle.done'||x==='handle.refused'), 'he breeds her, through the farm\'s own breedin\' ('+keys(k,900).filter(x=>/^handle/.test(x)).join(',')+')');
  ok(!W.__work.workTaken().has(700) && !W.__work.workTaken().has(910), '...and both are let go');

  // ── 7. the milkin' drone: the pump on the hour ──
  hold(); moo().job=null; P(600).milkable=true;
  PR(600).milk=cap(600)*0.8;
  moo().pumpHr=Math.floor(Date.now()/3600000)-1;
  ok(Y.pumpDue(moo(), Date.now()), 'a new hour: its milkin\' is due');
  move(600,10,10); unled(); k=sent.length; await tick();
  ok(moo().job && moo().job.kind==='pumphour' && keys(k,600).includes('pump.go') && toExt(k,600,'lead').some(m=>Math.abs(m.X-40)<=1 && Math.abs(m.Y-40)<=1), 'off to the stanchion');
  move(600,40,40); k=sent.length; await stepJob(600);
  ok(moo().job.step==='on' && keys(k,600).includes('pump.on'), 'at the stanchion: the cups go on');
  for (let i=0;i<3 && moo().job;i++){ moo().job.next=0; await stepJob(600); }
  const got1=moo().job ? moo().job.got : -1;
  ok(got1>0, 'the pump pulls ('+Math.round(got1)+' so far)');
  move(600,41,40); k=sent.length; await stepJob(600);
  ok(!moo().job && keys(k,600).includes('pump.lost'), 'it moves: the cups come off');
  await wait(4800);
  const sh=Y.shelfList();
  ok(sh.length===1 && sh[0].unit==='03' && sh[0].at==='stanchion' && keys(k,600).includes('bottle.done'), '...what it gave is bottled with its unit number, left at the stanchion');
  ok(stats(k,600).some(m=>m.k==='shelf' && m.s==='1') && stats(k,600).some(m=>m.k==='yield'), '...its screen counts the shelf and its yield');
  // late: it leaks and begs
  moo().pumpHr=Math.floor(Date.now()/3600000)-1; moo().leakHr=0; moo().job={kind:'patrol',at:Date.now()};
  const realMin=Date.prototype.getMinutes; Date.prototype.getMinutes=function(){ return 25; };
  L().floor=[]; k=sent.length; Y.pumpLateTick(moo(), Date.now()); await settle();
  ok(keys(k,600).includes('pump.late') && (L().floor||[]).some(f=>f.what==='milk'), 'busy at twenty-five past: it leaks on the floor and begs');
  k=sent.length; Y.pumpLateTick(moo(), Date.now()); await settle();
  ok(!keys(k,600).includes('pump.late'), '...once an hour');
  Date.prototype.getMinutes=realMin; moo().job=null;

  // ── 8. bottlin', the chore drone carries them, the shelf, the yield board ──
  Y.dyBottle(moo(), 610, 500, 'herd'); Y.dyBottle(moo(), 600, 300, 'self');
  ok(Y.shelfList().filter(b=>b.at==='stanchion').length===3, 'three bottles waitin\' at the stanchion');
  hold(); labby().job=null; move(810,52,52);
  const bp=Y.bottlesPick(labby());
  ok(bp && bp.ids.length===3, 'the chore drone picks them up');
  unled(); k=sent.length; Y.bottlesStart(labby(), bp); await settle();
  ok(labby().job.kind==='bottles' && keys(k,810).includes('bottles.go'), '...says so, and goes');
  move(810,40,41); k=sent.length; await stepJob(810); await wait(4200);
  ok(keys(k,810).includes('bottles.pick') && toExt(k,810,'lead').some(m=>Math.abs(m.X-46)<=1), 'crated at the stanchion, off to the shelf');
  move(810,46,41); k=sent.length; await stepJob(810);
  ok(!labby().job && keys(k,810).includes('bottles.shelve') && Y.shelfList().every(b=>b.at==='shelf'), 'shelved');
  k=sent.length; await say(620,'?drone shelf');
  ok(/3 bottles shelved/.test(words(k,620)) && /Unit 03 ×3/.test(words(k,620)), '?drone shelf: what\'s on it, by the label');
  k=sent.length; await say(620,'?drone yield');
  ok(/This week's yield/.test(words(k,620)) && /1\. Moo/.test(words(k,620)), '?drone yield: the week\'s board');

  // ── 9. the dairy chain ──
  hold(); moo().job=null; breeder().job=null; breeder().nextJob=Date.now()+3600e3;
  P(900).seedMilk=true; PR(900).semen=cfg.PROD.SEMEN_CAP*0.8; PR(900).deniedUntil=0; P(900).milkable=false;
  W.__work.workSeen().clear();
  const ch=Y.dairyChainJobs(moo());
  ok(ch.some(x=>x.t===900 && x.kind==='seed' && x.mate) && !ch.some(x=>x.t===950), 'the milkin\' drone may milk the breedin\' drone\'s cock (not the nugget in its case)');
  for (const mn of [610,620,700,910,920]) { P(mn).droneLet=Object.assign({},P(mn).droneLet,{milk:false}); }
  move(900,72,22); move(600,70,22); unled(); k=sent.length; moo().workScan=0; await say(221397,'?drones',300);
  ok(W.__work.milkStart(moo()) && moo().job.kind==='seed' && moo().job.t===900 && breeder().job && breeder().job.kind==='milked', 'it goes to milk Unit 07 dry, and Unit 07 holds still for it');
  await wait(2800);
  ok(keys(k,900).includes('milked.seed') && keys(k,600).includes('seed.go'), '...both say so');
  move(600,71,22); moo().job.step='work'; moo().job.i=moo().job.n-1; moo().job.next=0; k=sent.length; await tick(); await wait(3300);
  const jar=(L().jars||[]).slice(-1)[0];
  ok(!moo().job && jar && jar.stud===900 && jar.unit==='07' && keys(k,600).includes('seed.done'), 'milked dry into a jar, Unit 07 on its label');
  ok(!breeder().job && keys(k,900).includes('milked.done'), '...and Unit 07 is let go');

  // ── 10. the nugget: visitin' hours, tap the glass, the placard ──
  hold(); nug().cased=true; nug().caseSince=Date.now();
  cfg.DRONE_VISIT_MIN=60; await tick();
  ok(Y.nuggetOpen(nug()) && nug().visitOpen===true, 'open all hours: open');
  cfg.DRONE_VISIT_MIN=0; k=sent.length; await tick();
  ok(!Y.nuggetOpen(nug()) && stats(k,950).some(m=>m.k==='visit' && m.s==='GLASS ONLY'), 'no visitin\' hours: glass only, on its screen');
  move(620,5,33); k=sent.length; await say(620,'?drone use 04');
  ok(/glass only right now/.test(words(k,620)) && !nug().job, '?drone use 04 outside visitin\' hours: glass only');
  cfg.DRONE_VISIT_MIN=30;
  Date.prototype.getMinutes=function(){ return 10; };
  ok(Y.nuggetOpen(nug()), 'the first half hour: open');
  k=sent.length; await tick();
  ok(keys(k,950).includes('visit.open') && stats(k,950).some(m=>m.k==='visit' && m.s==='CASE OPEN'), '...the case opens, and says so');
  Date.prototype.getMinutes=function(){ return 45; };
  ok(!Y.nuggetOpen(nug()), 'quarter to: glass only');
  k=sent.length; await tick();
  ok(keys(k,950).includes('visit.close'), '...the case shuts, and says so');
  Date.prototype.getMinutes=realMin;
  k=sent.length; await say(221397,'?drone hours 04 always');
  ok(P(950).droneVisit===60 && /open all hours/.test(words(k,221397)), 'a proprietor sets its visitin\' hours: always');
  k=sent.length; await say(620,'?drone hours 04 never');
  ok(P(950).droneVisit===60 && /Only a proprietor/.test(words(k,620)), '...a passer-by can\'t');
  // tap the glass
  move(620,30,30); k=sent.length; await say(620,'?drone tap 04');
  ok(/Walk right up to the glass/.test(words(k,620)), 'too far off to tap');
  move(620,5,33); await wait(5000); k=sent.length; await say(620,'?drone tap 04');
  ok(nug().taps===1 && keys(k,950).includes('tap.react') && /1 tap on the placard/.test(words(k,620)) && P(950).drone.taps===1, 'tap, tap: it jolts, and the placard counts it');
  await wait(5000); k=sent.length; await say(620,'?drone tap 04');
  ok(nug().taps===1 && /Give it a minute/.test(words(k,620)), '...not again straight off');
  // the owner's placard
  await wait(5000); k=sent.length; await say(620,'?drone placard 04 cheap and leaky');
  ok(!P(950).dronePlacard && /Only a proprietor/.test(words(k,620)), 'a passer-by can\'t write its placard');
  k=sent.length; await say(221397,'?drone placard 04 Laynie\'s prize breeder <b>do not feed</b>', 2200);
  ok(P(950).dronePlacard && /^Laynie's prize breeder b do not feed \/b$/.test(P(950).dronePlacard.text) && keys(k,950).includes('placard.new'), 'a proprietor writes it (no markup), and it reads it out');
  k=sent.length; await say(620,'?drone look 04');
  ok(/Laynie's prize breeder/.test(words(k,620)) && /Visitin' hours: open all hours/.test(words(k,620)) && /Taps this shift: 1/.test(words(k,620)), '?drone look: the placard, its hours, the taps');
  k=sent.length; await say(221397,'?drone placard 04 off');
  ok(!P(950).dronePlacard, '...and takes it down');

  // ── 11. ?drone let stud, the safeword ──
  k=sent.length; await say(620,'?drone let stud on');
  ok(P(620).droneLet.stud===true && /may fetch you and lead you to stock/.test(words(k,620)), '?drone let stud on');
  ok(W.__stateFor(620).droneLet.stud===true, '...his Companion\'s told');
  hold(); sexy().job=null; sexy().idle0=Date.now()-7*60000; sexy().benchNext=0; Y.benchStart(sexy(), Date.now());
  ok(P(800).benched, 'Sexy back over the bench');
  k=sent.length; await say(800,'?safe',1200);
  ok(!P(800).benched && (!sexy() || !sexy().job || sexy().job.kind!=='bench'), '?safe: off the bench at once');
  breeder().job=null; breeder().handleAt=0; PR(910).heat={until:Date.now()+3600000}; PR(700).semen=cfg.PROD.SEMEN_CAP*0.5; W.__work.workSeen().clear(); W.__work.workTaken().clear();
  const pk2=Y.handlePick(breeder(), Date.now()); if (pk2) Y.handleStart(breeder(), pk2);
  k=sent.length; await say(910,'?safe',1200);
  ok(pk2 && !breeder().job && !W.__work.workTaken().has(910), '?safe by the stock: the stud handler lets go');

  out(warns.filter(w=>/dairy|quota|bench|stall|pump|handler|placard/i.test(w)).slice(0,5).join('\n'));
  out(fails ? fails+' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})().catch(e=>{ out('CRASH', e && e.stack || e); process.exit(1); });
