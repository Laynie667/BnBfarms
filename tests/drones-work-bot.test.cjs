// THE WORKING DRONES (Dec 8, drones step 3: bot 11d-drone-service.js, shared/drone.js). Laynie: "Milking drones do both.
// They travel to livestock over 40% full and milk them. When they milk themselves, it's a very public milking and
// self-pleasure routine." Then "lets also proceed on the other types".
//   • ?drone let: what the drones may do unasked (milk on, service and breed off till said)
//   • the milkin' drone: the fullest cow over 40% who lets it, milked down by hand, counted to her; walkin' off stops it;
//     nobody due, it milks itself at its post and cums; the stall leaves it be
//   • the sex drone: ?drone call, its own limits pick the hole; a tongue for whoever has no cock; their load goes in it;
//     unasked only to stock who said ?drone let service on and are worked up
//   • the breedin' drone: begs studs walkin' past; breeds only the stock in heat who said ?drone let breed on
//   • a sex drone on shift says yes to bein' bred: no askin'
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Bessie"), "510":S(510,"Clover"), "530":S(530,"Daisy"),
 "600":S(600,"Moo"), "700":S(700,"Rook",{gender:"male",species:"bull"}), "710":S(710,"Ash"),
 "720":S(720,"Pent",{breedable:true}), "730":S(730,"Shy",{breedable:true}),
 "800":S(800,"Sexy",{breedable:true,limits:"no anal"}), "900":S(900,"Breeder",{futa:true,breedable:true}),
 "910":S(910,"Heat",{breedable:true}), "920":S(920,"HeatNo",{breedable:true})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"milking1":{X:40,Y:10},"barn":{X:44,Y:20}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(500,22,22),at(510,26,22),at(530,30,22),at(600,40,11),at(700,12,12),at(710,14,14),at(720,16,16),at(730,18,18),at(800,4,32),at(900,44,21),at(910,50,20),at(920,52,20)];
const NAMES={260239:'Farmhand',221397:'Laynie',500:'Bessie',510:'Clover',530:'Daisy',600:'Moo',700:'Rook',710:'Ash',720:'Pent',730:'Shy',800:'Sexy',900:'Breeder',910:'Heat',920:'HeatNo'};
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
const arousal=(k,mn)=>toExt(k,mn,'arouse');
const D=()=>W.__drones(), WK=W.__work;
const P=(mn)=>W.__prodOf(mn), cap=(mn)=>W.__milkCapOf(mn);
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const free=(mn)=>{ const d=D().get(mn); d.nextJob=0; d.workScan=0; d.begAt=Date.now()+3600000; };
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600000; d.workScan=Date.now()+3600000; d.begAt=Date.now()+3600000; } };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
// beat it along: every beat that's due, now
const beat=async(mn)=>{ const d=D().get(mn); if (d.job) d.job.next=0; await tick(); };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.102.0'});
  await wait(800);

  // ── 1. ?drone let ──
  let k=sent.length; await say(500,'?drone let');
  ok(/over 40% full[^:]*: yes/.test(words(k,500)) && /worked up: no/.test(words(k,500)) && /in heat: no/.test(words(k,500)), '?drone let: milkin\'s on, servicin\' and breedin\' are off till she says');
  k=sent.length; await say(510,'?drone let milk off');
  ok(L().people[510].droneLet.milk===false && /leave you to the stall/.test(words(k,510)), 'Clover: ?drone let milk off');
  await say(720,'?drone let service on'); await say(910,'?drone let breed on');
  ok(L().people[720].droneLet.service===true && L().people[910].droneLet.breed===true, 'Pent lets the sex drones come to her; Heat lets the breedin\' drones breed her');
  k=sent.length; await say(700,'?drone');
  ok(/\?drone call/.test(words(k,700)) && /\?drone let/.test(words(k,700)), '?drone tells about call and let');

  // ── 2. clock in ──
  ext(600,'drone',{on:true,kind:'milking',unit:'01'}); ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(900,'drone',{on:true,kind:'breeding',unit:'03'});
  await wait(400); hold();
  ok(D().get(600).type==='milking' && D().get(800).type==='sex' && D().get(900).type==='breeding', 'a milkin\', a sex and a breedin\' drone clock in');

  // ── 3. the milkin' drone milks the herd ──
  for (const [mn,f] of [[500,0.7],[510,0.9],[530,0.6],[600,0.2]]){ P(mn).milk=cap(mn)*f; }
  for (const mn of [700,900]) P(mn).semen=0;   // (step 4: full balls get milked too, into a jar: drones-nugget.test.cjs. Here, the teats)
  ok(WK.milkDue(500)>0.6 && WK.milkDue(510)===0 && WK.milkDue(600)===0, 'due: Bessie at 70%; not Clover (she said no), not Moo at 20%');
  unled(); free(600); k=sent.length; await tick();
  const moo=()=>D().get(600);
  ok(moo().job && moo().job.kind==='milk' && moo().job.t===500, 'Moo goes for Bessie, the fullest that lets it (Clover\'s fuller, but said no)');
  ok(says(k,600).some(d=>d.key==='milk.go'&&d.now===true&&d.vars.t==='Bessie'), '...out of its own mouth, right away');
  const before=P(500).milk, dayBefore=(P(500).mday||{}).ml||0;
  move(600,23,22); k=sent.length; await tick();
  ok(moo().job.step==='work' && keys(k,600).includes('milk.start') && /hands on your teats/.test(words(k,500)) && /\?drone let milk off/.test(words(k,500)), 'beside her: hands on, and Bessie\'s told how to stop it, the first time');
  ok(/drone/.test(String(W.__farmBusy(500)||'')), '...she\'s busy with the farm while it milks her: no trap grabs her mid-milkin\'');
  let n=0; while (moo().job && n<8){ await beat(600); n++; }
  ok(!moo().job && n>=4 && !W.__farmBusy(500), 'it milks her a beat at a time ('+n+' beats) and finishes, and she\'s free again');
  const keep=cap(500)*0.25;
  ok(Math.abs(P(500).milk-keep)<2 && P(500).milk<before, 'down to a quarter, like the stall leaves her ('+Math.round(P(500).milk)+' of '+Math.round(cap(500))+' mL)');
  ok(((P(500).mday||{}).ml||0)-dayBefore>=before-keep-2, '...and it\'s counted to her day like the stall\'s');
  k=sent.length; await wait(300);
  ok(says(0,600).some(d=>d.key==='milk.done'&&/mL|L/.test(d.vars.m)) && /milked you down/.test(words(0,500)), 'done: how much, in its own words, and Bessie\'s told');
  ok(says(0,600).filter(d=>d.key==='milk.beat').every(d=>/mL|L/.test(d.vars.m)), '...every beat says how much is in the pail');
  // she walks off
  unled(); free(600); await tick();
  ok(moo().job && moo().job.t===530, 'next: Daisy (Bessie\'s done, Clover said no)');
  move(600,31,22); await tick(); move(530,5,5); k=sent.length; await beat(600);
  ok(!moo().job && keys(k,600).includes('milk.lost'), 'Daisy walks off mid-milkin\': it stops');
  // nobody due: it milks itself, at its post, for everybody
  P(600).milk=cap(600)*0.8; unled(); free(600); k=sent.length; await tick();
  ok(moo().job && moo().job.kind==='selfmilk' && keys(k,600).includes('self.go'), 'nobody left due and it\'s full: it goes to milk itself');
  move(600,40,11); k=sent.length; await tick(); await tick();
  ok(moo().job.step==='work' && keys(k,600).includes('self.start'), 'at its post: it bares itself to the room');
  const ownBefore=P(600).milk; n=0; k=sent.length;
  while (moo().job && n<10){ await beat(600); n++; }
  ok(!moo().job && keys(k,600).includes('self.beat') && keys(k,600).includes('self.cum') && P(600).milk<ownBefore, 'it milks itself and cums with the let-down ('+n+' beats)');
  ok(arousal(k,600).some(a=>a.add===100), '...for real: its own arousal goes over');
  // the stall leaves it be
  P(600).milk=cap(600)*0.8; W.__ms(); W.__ms(); W.__ms();
  ok(!P(600).stall, 'standin\' at the stall, the stall leaves a milkin\' drone on shift to milk itself');

  // ── 4. the sex drone ──
  ok(JSON.stringify(WK.sexHoles(800))==='["vulva","mouth"]', 'Sexy\'s limits say no anal: pussy and mouth');
  k=sent.length; await say(700,'?drone call ass');
  ok(/limits rule out its ass/.test(words(k,700)) && !D().get(800).job, 'Rook calls for its ass: its limits say no, and what it can offer');
  P(700).semen=W.__cfg.PROD.SEMEN_CAP*0.3; unled(); k=sent.length; await say(700,'?drone call');
  const sexy=()=>D().get(800);
  ok(sexy().job && sexy().job.kind==='serve' && sexy().job.t===700 && sexy().job.hole==='vulva' && /on its way/.test(words(k,700)), '?drone call: it comes to Rook and offers its pussy');
  const heldBefore=(P(800).held||{}).vulva||0;
  move(800,13,12); k=sent.length; await tick();
  ok(keys(k,800).includes('use.start'), 'beside him: it presents itself');
  n=0; while (sexy().job && n<8){ await beat(800); n++; }
  ok(!sexy().job && keys(k,800).filter(x=>x==='use.pussy').length>=3 && keys(k,800).includes('use.finish'), 'he uses its pussy, then it finishes him');
  ok(arousal(k,700).some(a=>a.add===100), '...for real: Rook goes over');
  ok(((P(800).held||{}).vulva||0)>heldBefore, '...and his load stays in it (a sex drone on shift says yes to bein\' bred)');
  // somebody without a cock
  unled(); free(800); hold(); k=sent.length; await say(710,'?drone call');
  ok(sexy().job && sexy().job.t===710 && sexy().job.hole===null, 'Ash calls: no cock, so it\'ll use its tongue');
  move(800,15,14); await tick(); n=0; k=sent.length;
  while (sexy().job && n<8){ await beat(800); n++; }
  ok(keys(k,800).includes('use.lick'), '...and it does');
  // unasked: only who said yes, and only worked up
  P(720).heat={until:Date.now()+3600000}; P(730).heat={until:Date.now()+3600000};
  unled(); free(800); k=sent.length; await tick();
  ok(sexy().job && sexy().job.t===720 && !sexy().job.asked && /\?drone let service off/.test(words(k,720)), 'unasked, it goes to Pent (in heat, said yes), not Shy (in heat, never said)');
  sexy().job=null; WK.workTaken().clear();

  // ── 5. the breedin' drone ──
  const br=()=>D().get(900);
  move(700,45,21); br().begAt=0; k=sent.length; await tick();
  ok(says(k,900).some(d=>d.key==='breed.beg'&&d.vars.t==='Rook'), 'Rook walks past the breedin\' drone: it begs him for his seed');
  move(700,12,12); P(900).semen=W.__cfg.PROD.SEMEN_CAP*0.3;   // (somethin' in its own balls to breed with)
  P(910).heat={until:Date.now()+3600000}; P(920).heat={until:Date.now()+3600000};
  unled(); free(900); k=sent.length; await tick();
  ok(br().job && br().job.kind==='breed' && br().job.t===910 && /\?drone let breed off/.test(words(k,910)), 'it goes to breed Heat (in heat, said yes), not HeatNo');
  const recvBefore=(P(910).totals||{}).received||0;
  move(900,49,20); k=sent.length; await tick();
  ok(keys(k,900).includes('breed.mount'), 'it mounts her');
  n=0; while (br().job && n<6){ await beat(900); n++; }
  ok(keys(k,900).includes('breed.done') && ((P(910).totals||{}).received||0)>recvBefore, 'and breeds her, through the farm\'s own breedin\': her tally goes up');
  // she isn't breedable any more: it's refused
  L().people[910].breedable=false; WK.workSeen().clear(); unled(); free(900); hold(); free(900);
  L().people[900].dronePair='herd';   // (its pairin' on the herd only: the drones it may breed are drones-pairs-bot.test.cjs)
  ok(!WK.breedStart(br()), 'not breedable: the breedin\' drone leaves her be');
  delete L().people[900].dronePair;
  ok(WK.breedStart(br()) && br().job && br().job.drone && br().job.t===800 && D().get(800).job && D().get(800).job.kind==='bred', '...its pairin\' left as it is (the herd and the drones): it goes to breed Sexy, a sex drone on shift, instead (routines batch 2)');
  br().job=null; D().get(800).job=null; W.__st().droneWorkOn && W.__st().droneWorkOn.clear();

  // ── 6. ?drones ──
  k=sent.length; free(600); P(600).milk=cap(600)*0.8; WK.workSeen().clear(); hold(); free(600); await tick(); await say(221397,'?drones');
  ok(/milkin'/.test(words(k,221397)) && /Sex drone/i.test(words(k,221397)), '?drones says what each is doin\'');

  ok(!warns.some(w=>/drone job|drone beg|drone service|drone breed/.test(w)), 'no warnings from the drones\' work'+(warns.length?': '+warns.filter(w=>/drone/.test(w)).slice(0,2).join(' | '):''));
  out(fails?fails+' FAILED':'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR '+(e&&e.stack||e)); process.exit(1); });
