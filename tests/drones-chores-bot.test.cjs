// THE CHORE DRONE'S AND THE TRAINERS' ROUTINES (Dec 9, drone routines batch 3: bot 11l-drone-chores.js, 11m-drone-stable.js).
// Laynie OK'd the list ("most of that looks great"), then "start the next batch".
//   • the floor: messes from traps, a sex drone's use, spilled loads; muckin' out, the sex drone's first
//   • jars: a crate carried to a drone that's low, a load spilled when it's out, full jars to a nugget's pump
//   • a nugget's glass polished; clothes brought back after a trap; footrests and tables; "Unit 05, footrest"
//   • a pony trainer: tack (bit, bridle, harness: only what's allowed), timed laps and the board, turnout
//   • a kennel trainer: walkies on the game's own leash, supper at the bowls, lock-up
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando"), "800":S(800,"Sexy"), "810":S(810,"Labby"), "950":S(950,"Nug"), "820":S(820,"Trot"), "830":S(830,"Kenny"),
 "700":S(700,"Dash",{species:"pony"}), "701":S(701,"Clip",{species:"horse"}), "710":S(710,"Biscuit",{species:"dog"}), "711":S(711,"Whiskers",{species:"cat"})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"stall":{X:80,Y:10},"bowl-1":{X:61,Y:36},"bowl-2":{X:63,Y:36}},
 zones:{track:{a:{X:10,Y:40},b:{X:16,Y:46},group:"track"},kennel:{a:{X:60,Y:30},b:{X:63,Y:33},group:"kennel"},pasture:{a:{X:70,Y:10},b:{X:75,Y:15},group:"pasture"},
  barn:{a:{X:70,Y:20},b:{X:75,Y:25},group:"barn"},doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,21,10),at(800,40,21),at(810,30,21),at(950,4,32),at(820,50,10),at(830,50,30),at(700,52,10),at(701,54,10),at(710,52,30),at(711,54,30)];
const NAMES={260239:'Farmhand',221397:'Laynie',620:'Rando',800:'Sexy',810:'Labby',950:'Nug',820:'Trot',830:'Kenny',700:'Dash',701:'Clip',710:'Biscuit',711:'Whiskers'};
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
const chatBy=(mn,text,type)=>handlers.ChatRoomMessage({Sender:mn,Type:type||'Chat',Content:text});
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const moveTo=(mn,p)=>move(mn,p.X,p.Y);
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const L=()=>W.FarmhandLedger(), P=(mn)=>L().people[mn];
const D=()=>W.__drones(), C=W.__dchores, ST=W.__dstable;
const dr=(k,mn,what)=>toExt(k,mn,'drone').filter(m=>m.do===what);
const says=(k,mn)=>dr(k,mn,'say');
const keys=(k,mn)=>says(k,mn).map(m=>m.key);
const leads=(k,mn)=>toExt(k,mn,'lead');
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); d.charge=100; } };
const settle=()=>wait(120);
const step=async(d)=>{ if (d.job){ d.job.next=0; } (d.type==='labour'?C.choreStep:ST.stableStep)(d); await settle(); };
const beside=(mn)=>{ const p=charOf(mn).MapData.Pos; return {X:p.X+1,Y:p.Y}; };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of [221397,620,800,810,950,820,830,700,701,710,711]) ext(mn,'hello',{ver:'0.110.0'});
  await wait(800);
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(810,'drone',{on:true,kind:'labour',unit:'05'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  ext(820,'drone',{on:true,kind:'pony',unit:'06'}); ext(830,'drone',{on:true,kind:'kennel',unit:'07'});
  await wait(900); hold(); for (const d of D().values()) d.job=null;
  const sexy=()=>D().get(800), labby=()=>D().get(810), nug=()=>D().get(950), trot=()=>D().get(820), kenny=()=>D().get(830);
  ok(sexy() && labby() && nug() && trot() && kenny(), 'on shift: a sex drone (Sexy, Unit 02), a chore drone (Labby, Unit 05), a nugget (Nug, Unit 04), a pony trainer (Trot, Unit 06), a kennel trainer (Kenny, Unit 07)');

  // ── 1. the floor ──
  L().floor=[];
  const f1=C.floorMess({X:30,Y:25},'mud','trap',620), f2=C.floorMess({X:31,Y:25},'cum','sex',800);
  ok(C.floorList().length===1 && f2===f1 && f1.n===2 && f1.src==='sex' && f1.by===800, 'two messes a tile apart: one bigger mess, and the sex drone\'s now');
  C.floorMess({X:10,Y:10},'milk','milk',0);
  ok(C.floorList().length===2 && C.muckPick(labby()).id===f1.id, 'spilled milk elsewhere: two on the floor, and the sex drone\'s gets mucked out first');
  C.choreWorkDone(sexy(),{kind:'serve',t:620,n:3,i:1});
  ok(C.floorList().length===2, 'a use that never finished leaves nothin\' behind');
  C.choreWorkDone(sexy(),{kind:'serve',t:620,n:3,i:3});
  const fl=C.floorList(); ok(fl.length===3 && fl[2].what==='slick' && fl[2].src==='sex' && fl[2].X===40, 'a finished use of Rando (no cock): a slick wet patch where Sexy did it');
  C.floorFromTrap(620,'slime');
  ok(C.floorList().some(f=>f.what==='slime' && f.src==='trap' && f.X===21), 'a trap\'s slime on Rando: some of it on the floor where she stood');
  for (const f of C.floorList()) f.taken=800;   // (so the farm's own tick doesn't send Labby off meanwhile)
  let k=sent.length; await say(221397,'?drone mess');
  ok(/Lyin' about the farm \(4\)/.test(words(k,221397)) && /a slick of slime/.test(words(k,221397)) && /after Unit 02/.test(words(k,221397)) && /Unit 02 is on it/.test(words(k,221397)), '?drone mess: what\'s lyin\' about, where, after whom, and who\'s on it');

  // ── 2. muckin' out ──
  L().floor=[]; C.choreTick(Date.now());
  const fm=C.floorMess({X:33,Y:21},'cum','sex',800);
  k=sent.length;
  ok(C.choreUrgent(labby(),Date.now()) && labby().job && labby().job.kind==='muck', 'a fresh mess after the sex drone: the chore drone goes right away');
  await settle();
  let s=says(k,810).find(m=>m.key==='muck.after');
  ok(s && s.vars.t==='Unit 02' && s.vars.c==='a puddle of cum' && s.vars.z, '...out loud: after Unit 02, a puddle of cum, and where');
  ok(C.floorList()[0].taken===810, '...and it\'s claimed, so no other chore drone goes for it');
  move(810,33,22); k=sent.length; await step(labby());
  ok(keys(k,810).includes('muck.start') && labby().job.step==='scrub', 'there: down and scrubbin\'');
  k=sent.length; await step(labby());
  ok(keys(k,810).includes('muck.scrub'), '...harder');
  k=sent.length; await step(labby());
  ok(keys(k,810).includes('muck.done') && !labby().job && !C.floorList().length, '...done: the floor\'s clean');
  const rep=C.choreReportBit(labby());
  ok(/^ Cleaned: a puddle of cum by /.test(rep) && C.choreReportBit(labby())==='', 'its hourly report says what it cleaned (Tidy), once');

  // ── 3. jars ──
  ok(C.choreJarTake(sexy()) && sexy().empties===5, 'a chore drone on shift: Sexy bottles a load from its own six clean jars (five left)');
  sexy().empties=2; nug().cased=false;
  let pk=C.restockPick(labby());
  ok(pk && pk.what==='empties' && pk.t===sexy(), 'down to two: Labby\'s next job is a crate for Sexy');
  k=sent.length;
  ok(C.choreStart(labby()) && labby().job.kind==='restock', '...and it goes');
  await settle(); s=says(k,810).find(m=>m.key==='restock.go');
  ok(s && s.vars.k==='6' && s.vars.t==='Unit 02', '...out loud: six jars, for Unit 02');
  ok(!C.restockPick(labby()) || C.restockPick(labby()).t!==sexy(), 'nobody else carries Sexy a crate meanwhile');
  move(810,41,21); k=sent.length; await step(labby()); await wait(3700);
  ok(sexy().empties===8 && keys(k,810).includes('restock.empties') && keys(k,800).includes('restock.got'), 'there: eight clean jars, and Sexy thanks it');
  sexy().empties=0;
  ok(!C.choreJarTake(sexy()), 'none left: no jar for the next load');
  C.choreSpill(sexy(),620,30);
  ok(C.floorList().some(f=>f.what==='seed' && f.src==='spill'), '...so it goes on the floor, for muckin\' out');
  sexy().empties=8;
  nug().cased=true; nug().carriedAt=0;
  L().jars=[{id:7,stud:620,ml:20,t:Date.now()-1000},{id:8,stud:950,ml:20,t:Date.now()-500}];
  pk=C.restockPick(labby());
  ok(pk && pk.what==='jars' && pk.t===nug() && pk.ids.join()==='7', 'Nug on display, a jar on the shelf: Labby carries it over (not Nug\'s own)');
  L().floor=[];
  k=sent.length; ok(C.choreStart(labby()) && labby().job.kind==='restock' && labby().job.what==='jars', '...and goes');
  move(810,5,32); await step(labby()); await wait(3700);
  ok(L().jars.find(j=>j.id===7).pump>0 && says(k,810).some(m=>m.key==='restock.jar'&&m.vars.k==='#7') && keys(k,950).includes('case.jar.brought'), 'at Nug\'s pump: jar #7 racked for it first, and Nug knows what that means');

  // ── 4. polish ──
  nug().polishedAt=0;
  ok(C.polishPick(labby())===nug(), 'Nug\'s glass is due a polish');
  k=sent.length; C.polishStart(labby(),nug()); await step(labby());
  ok(keys(k,810).includes('polish.go') && keys(k,810).includes('polish.start'), 'Labby fetches the polish and starts on the glass');
  await step(labby()); k=sent.length; await step(labby()); await wait(4200);
  ok(!labby().job && nug().polishedAt>0 && keys(k,810).includes('polish.done') && keys(k,950).includes('case.polished'), '...polished: and Nug\'s never been easier to see');
  ok(!C.polishPick(labby()), 'not again for a while');

  // ── 5. clothes back ──
  C.stripNoted(620,'all',['jeans','a t-shirt']);
  ok(P(620).stripped && P(620).stripped.what==='jeans and a t-shirt' && P(620).stripped.part==='all', 'a trap strips Rando: noted, and what it took');
  ok(!C.clothesDue(Date.now()).length, 'not straight away');
  P(620).stripped.free=Date.now()-11*60000;
  ok(C.clothesDue(Date.now()).join()==='620', 'ten minutes free of the trap and still bare: due');
  k=sent.length; ok(C.choreUrgent(labby(),Date.now()) && labby().job.kind==='clothes', 'Labby goes to fetch them');
  await settle(); s=says(k,810).find(m=>m.key==='clothes.go');
  ok(s && s.vars.c==='jeans and a t-shirt' && s.vars.t==='Rando', '...out loud: Rando\'s jeans and a t-shirt');
  move(810,22,10); k=sent.length; await step(labby());
  ok(keys(k,810).includes('clothes.fold'), 'beside her: it folds them');
  k=sent.length; await step(labby()); await wait(1700);
  ok(keys(k,810).includes('clothes.give') && toExt(k,620,'mark').some(m=>m.dress===true) && /brought your jeans and a t-shirt back/.test(words(k,620)), '...and dresses her: her Companion puts her own clothes back on');
  k=sent.length; await step(labby());
  ok(!labby().job && !P(620).stripped && keys(k,810).includes('clothes.done'), 'done');
  C.stripNoted(620,'lower',['a skirt']); P(620).stripped.free=Date.now()-11*60000;
  charOf(620).Appearance=[{Asset:{Name:'Skirt1',Group:{Name:'ClothLower',Clothing:true}}}];
  ok(!C.clothesDue(Date.now()).length && !P(620).stripped, 'she dressed herself meanwhile: nothin\' to bring');
  charOf(620).Appearance=[];
  k=sent.length; await say(620,'?drone clothes off');
  C.stripNoted(620,'all',['jeans']); P(620).stripped.free=Date.now()-11*60000;
  ok(P(620).noClothesBack && !C.clothesDue(Date.now()).length && /stay bare till you dress yourself/.test(words(k,620)), '?drone clothes off: she stays bare till she dresses herself');
  P(620).stripped=null;

  // ── 6. furniture ──
  C.choreTick(Date.now()); W.__st().stillAt.get(221397).since=Date.now()-5*60000; W.__st().stillAt.get(620).since=Date.now()-5*60000;
  ok(C.furnPick(labby(),Date.now())===221397, 'Laynie, a proprietor, sat still five minutes: footrest time (not Rando: she holds no key to it)');
  k=sent.length; ok(C.choreUrgent(labby(),Date.now()) && labby().job.kind==='furniture' && !labby().job.table, 'Labby comes over');
  moveTo(810,labby().job.pt); await step(labby());
  ok(labby().job.step==='down' && dr(k,810,'pose').some(m=>m.pose&&m.pose.full==='AllFours') && keys(k,810).includes('furn.down') && /footrest/.test(words(k,221397)), '...down on all fours beside her (the game\'s own pose), and she\'s told');
  ok(C.choreWords(labby().job)==='a footrest for Laynie', '?drones: "a footrest for Laynie"');
  move(221397,25,10); C.choreTick(Date.now()); k=sent.length; await step(labby());
  ok(!labby().job && keys(k,810).includes('furn.up') && dr(k,810,'pose').some(m=>m.pose&&m.pose.lower==='BaseLower'), 'she gets up and goes: so does it');
  W.__st().stillAt.get(221397).since=Date.now()-5*60000;
  ok(!C.furnPick(labby(),Date.now()), 'not the same one again for half an hour');
  k=sent.length; await say(221397,'?drone furniture off');
  ok(P(221397).noFurniture && /won't come and be your footrest/.test(words(k,221397)), '?drone furniture off');
  ok(W.__stateFor(221397).droneLet.furniture===false && W.__stateFor(221397).droneLet.clothes===true && W.__stateFor(221397).droneLet.kennel===true, '...her Companion\'s Chores and trainers card is told (clothes back and the kennel trainers still on)');
  k=sent.length; await say(620,'?drone table');
  ok(!labby().job && /No chore drone on shift that you may order/.test(words(k,620)), 'Rando holds no key: ?drone table gets her nothin\'');
  k=sent.length; await say(221397,'?drone table 05 15');
  ok(labby().job && labby().job.table && labby().job.by===221397 && Math.abs(labby().job.until-Date.now()-15*60000)<5000 && /comin' to be your table, 15 minutes/.test(words(k,221397)), '?drone table 05 15: Labby, a table beside Laynie for fifteen minutes');
  k=sent.length; await say(221397,'?drone table off');
  ok(!labby().job && keys(k,810).includes('table.up'), '?drone table off lets it up');
  hold();
  k=sent.length; chatBy(221397,'Unit 05, footrest'); await wait(300);
  ok(dr(k,810,'order').some(m=>m.o==='furniture'), '"Unit 05, footrest": an order, out loud, to a chore drone');
  k=sent.length; chatBy(221397,'Unit 02, footrest'); await wait(300);
  ok(!dr(k,800,'order').some(m=>m.o==='furniture'), '...but a sex drone\'s no furniture');
  for (const d of D().values()) d.order=null;

  // ── 7. tack ──
  ST.ST.TACK_GAP_MS=80;
  let j={kind:'train',t:700,a:'pony',path:'pony'}; trot().job=j;
  k=sent.length; let ms=ST.stableTack(trot(),j); await wait(700);
  const g=P(700).gear||{};
  ok(ms>0 && g.gag && g.gag.label==="Trainin' Bit" && g.gag.items[0]==='HarnessPonyBits' && g.gag.only && g.gag.src==='tack', 'Dash\'s lesson: the bit first (the game\'s pony bit)');
  ok(g.gag2 && g.gag2.label==='Show Bridle' && g.gag2.items[0]==='PonyGag' && JSON.stringify(g.gag2.rec)==='{"g":1,"b":1,"r":1,"t":1}', '...the show bridle: its own gag off, blinkers, reins, a plume');
  ok(g.torso && g.torso.label==='Pony Harness' && g.torso.src==='tack', '...and the harness');
  ok(['tack.bit','tack.bridle','tack.harness','tack.done'].every(x=>keys(k,820).includes(x)) && /tacked you up: trainin' bit, show bridle, pony harness/.test(words(k,700)), 'Trot says each, and Dash is told what\'s on and when it comes off');
  ok(ST.stableTack(trot(),j)===0 && trot().sess && trot().sess.ponies[700], 'tacked already: nothin\' to do; Dash is in this session');
  j={kind:'train',t:701,a:'horse',path:'pony'}; trot().job=j;
  ext(701,'hello',{ver:'0.110.0',noSlots:['blind']}); await wait(200);
  ST.stableTack(trot(),j); await wait(700);
  ok(P(701).gear.gag2 && P(701).gear.gag2.rec.b===0, 'Clip left blindfolds off: the bridle without blinkers');
  delete P(701).gear; P(701).limits='no gags please';
  ST.stableTack(trot(),j); await wait(700);
  ok(P(701).gear && !P(701).gear.gag && !P(701).gear.gag2 && P(701).gear.torso, 'gags in their limits: no bit, no bridle, only the harness');
  delete P(701).gear; P(701).limits='';
  ext(701,'hello',{ver:'0.110.0',off:{gear:true}}); await wait(200);
  k=sent.length; ST.stableTack(trot(),j); await wait(1700);
  ok(!Object.keys(P(701).gear||{}).length && keys(k,820).includes('tack.none'), '"Farm can put real gear on me" off: tacked up in words');
  ext(701,'hello',{ver:'0.110.0'}); await wait(200);
  trot().job=null;

  // ── 8. laps ──
  const marks=ST.lapMarks();
  ok(marks && marks.length===4 && marks[0].X===11 && marks[0].Y===41 && marks[2].X===15 && marks[2].Y===45, 'the track\'s four corners, a tile in');
  k=sent.length;
  ok(ST.stableAfterLesson(trot(),{t:700,a:'pony'}) && trot().job && trot().job.kind==='laps', 'the lesson\'s done: a lap of the track');
  await settle();
  ok(keys(k,820).includes('laps.go') && leads(k,700).length && W.__st().stableOn.get(700)===820, '...Dash led to the start line, and the farm knows Trot has Dash out');
  moveTo(700,marks[0]); k=sent.length; await step(trot());
  j=trot().job; ok(j.step==='run' && keys(k,820).includes('laps.start'), 'at the line: go');
  for (const i of [1,2,3]){ moveTo(700,marks[i]); await step(trot()); }
  ok(says(k,820).filter(m=>m.key==='laps.mark').map(m=>m.vars.k).join()==='1,2,3', 'each marker called');
  j.start=Date.now()-83000; moveTo(700,marks[0]); k=sent.length; await step(trot());
  ok(!trot().job && says(k,820).some(m=>m.key==='laps.time'&&m.vars.k==='1:23') && L().laps[0].mn===700 && /Your first on the board, 1st on the farm/.test(words(k,700)), 'back at the line: 1:23, Dash\'s first on the board');
  const lap=async(ago)=>{ ST.lapsStart(trot(),700,'pony'); moveTo(700,marks[0]); await step(trot()); for (const i of [1,2,3]){ moveTo(700,marks[i]); await step(trot()); } trot().job.start=Date.now()-ago; moveTo(700,marks[0]); await step(trot()); };
  k=sent.length; await lap(61000); await wait(4700);
  ok(L().laps[0].ms<62000 && L().laps[0].runs===2 && keys(k,820).includes('laps.best') && /Your best yet \(it was 1:23\)/.test(words(k,700)), 'a faster lap: 1:01, a new best');
  k=sent.length; await lap(50000-1);
  ok(L().laps[0].ms<51000 && L().laps[0].runs===3 && /Your best yet \(it was 1:01\)/.test(words(k,700)), '...and 0:50: better again');
  ST.lapsStart(trot(),700,'pony'); moveTo(700,marks[0]); await step(trot());
  trot().job.markAt=Date.now()-41000; move(700,20,20); k=sent.length; await step(trot());
  ok(trot().job && trot().job.led && keys(k,820).includes('laps.slow') && leads(k,700).length, 'stalled forty seconds: led on');
  for (const i of [1,2,3]){ moveTo(700,marks[i]); await step(trot()); }
  const before=L().laps[0].ms; k=sent.length; moveTo(700,marks[0]); await step(trot());
  ok(keys(k,820).includes('laps.led') && L().laps[0].ms===before && /not on the board/.test(words(k,700)), '...and a led lap isn\'t on the board');
  k=sent.length; await say(620,'?laps');
  ok(/THE LAP BOARD/.test(words(k,620)) && /1\. Dash: 0:50/.test(words(k,620)), '?laps: the board');
  k=sent.length; await say(700,'?laps me');
  ok(/Your best lap: 0:50, 1st on the farm, 3 clean laps run/.test(words(k,700)), '?laps me');
  ok(W.__stateFor(700).droneLet.lap==='0:50' && W.__stateFor(620).droneLet.lap==='', '...and his Companion\'s card shows it (Rando\'s has none)');
  k=sent.length; await say(620,'?drone laps');
  ok(/THE LAP BOARD/.test(words(k,620)), '?drone laps too');

  // ── 9. turnout ──
  delete trot().sess.ponies[701];
  ok(P(700).gear && P(700).gear.gag, 'Dash is still in his tack');
  W.__st().leads.clear();   // (the lap's walks, done with)
  trot().sess.at=Date.now()-46*60000; trot().nextJob=0;
  ok(ST.stableStart(trot(),Date.now()) && trot().job.kind==='turnout' && !trot().sess, 'forty-five minutes in: the session\'s over, turnout');
  k=sent.length; await step(trot());
  ok(trot().job.step==='fetch' && keys(k,820).includes('turnout.go'), 'Trot fetches Dash');
  moveTo(820,beside(700)); await step(trot());
  ok(trot().job.step==='walk', '...takes his reins');
  moveTo(700,trot().job.dest); k=sent.length; await step(trot());
  ok(!Object.values(P(700).gear||{}).some(x=>x.src==='tack') && keys(k,820).includes('turnout.untack') && /Turned out/.test(words(k,700)), 'in the stalls: untacked');
  k=sent.length; await step(trot());
  ok(!trot().job && keys(k,820).includes('turnout.done'), 'turnout done');
  ST.lapsStart(trot(),700,'pony'); ST.stableSafe(700);
  ok(!trot().job && ST.stableResting(700) && !ST.lapsStart(trot(),700,'pony') && ST.stableTack(trot(),{t:700,a:'pony'})===0, 'a safeword mid-lap: the lap\'s over, and no tack or laps for him for an hour');
  hold();

  // ── 10. walkies ──
  ok(ST.petPath(710)==='pup' && ST.petPath(711)==='kitty' && ST.petPath(620)==='', 'Biscuit\'s a pup and Whiskers a kitty by kind; Rando\'s neither');
  await say(710,'?path pup');
  chatBy(710,'*wags'); chatBy(711,'*mrrp'); await wait(100);
  ok(ST.petFree(710,Date.now()) && ST.petFree(711,Date.now()), 'both at the keyboard and free');
  P(711).walkedAt=Date.now();
  ok(ST.walkPick(kenny(),Date.now())===710, 'Whiskers just had walkies: Biscuit\'s turn');
  ST.ST.CLIP_MS=40;
  k=sent.length; ok(ST.walkStart(kenny(),710) && kenny().job.kind==='walkies' && kenny().job.stops.length===3, 'walkies: three stops, then home');
  ok(!ST.petFree(710,Date.now()), '...and nobody else takes Biscuit meanwhile');
  moveTo(830,beside(710)); await step(kenny()); await wait(200);
  ok(P(710).gear.collar && P(710).gear.collar.label==='Walkies Collar' && P(710).gear.leash && P(710).gear.leash.label==='Walkies Lead' && keys(k,830).includes('walk.clip'), 'no collar or leash of her own: the farm clips a collar and a lead on (real gear on)');
  ok(dr(k,830,'leash').some(m=>m.t===710&&m.on===true), '...and Kenny\'s Companion takes the game\'s own leash');
  j=kenny().job;
  for (let i=0;i<4;i++){
    const stop=j.step==='home'?null:j.stops[j.i]; j.next=0; ST.stableStep(kenny()); await settle();
    const pt=(j.step==='home'?j.home:j.stops[j.i]).pt; moveTo(830,pt); move(710,pt.X+1,pt.Y); j.next=0; ST.stableStep(kenny()); await settle();
    if (!kenny().job) break;
  }
  await wait(6300);
  ok(['walk.pasture','walk.barn','walk.track'].every(x=>keys(k,830).includes(x)), 'the pasture, the barn and the track');
  ok(!kenny().job && keys(k,830).includes('walk.home') && keys(k,830).includes('walk.done'), 'home to the kennels: done');
  ok(dr(k,830,'leash').some(m=>m.t===710&&m.on===false) && !P(710).gear.collar && !P(710).gear.leash, 'unclipped: the leash let go, the collar and lead off');
  ok(W.__trainOf(710).paths.pup.cues.heel.v>0 && /kept to heel the whole way, and that counts toward your Heel/.test(words(k,710)), 'kept to heel the whole way: it counts toward her Heel');

  // ── 11. supper ──
  hold(); P(710).supperAt=0; P(711).supperAt=0; P(711).walkedAt=0;
  chatBy(710,'*wags'); chatBy(711,'*mrrp'); await wait(100);
  ok(ST.supperPick(Date.now()).sort().join()==='710,711', 'feedin\' time: both pets due their supper');
  k=sent.length; const took=ST.stableSupperCall([710,711,620]);
  ok(took.has(710) && took.has(711) && !took.has(620) && kenny().job && kenny().job.kind==='supper', 'Kenny\'s free: the pets go to its bowls, not the trough (Rando still does)');
  await settle();
  ok(keys(k,830).includes('supper.call') && /Supper's at the kennel bowls/.test(words(k,710)), 'it calls them, and they\'re told how to eat');
  j=kenny().job;
  moveTo(710,j.pets[0].bowl); charOf(710).ActivePose=['Kneel']; moveTo(711,j.pets[1].bowl);
  k=sent.length; await step(kenny());
  ok(j.pets[0].ate && P(710).supperAt>0 && keys(k,830).includes('supper.eat') && W.__trainOf(710).paths.pup.cues.sit.v>0, 'Biscuit kneels at her bowl: she eats, and it counts toward her Sit');
  chatBy(711,'*sniffs at the food','Emote'); await step(kenny());
  ok(!j.pets[1].ate, 'Whiskers only sniffs at it: not eatin\'');
  j.until=0; k=sent.length; await step(kenny()); await wait(7800);
  ok(!kenny().job && keys(k,830).includes('supper.miss') && keys(k,830).includes('supper.done') && /No supper for you/.test(words(k,711)), 'time\'s up: Whiskers goes without');
  charOf(710).ActivePose=[];
  ok(ST.supperStart(kenny(),[711]), 'another go for Whiskers');
  moveTo(711,kenny().job.pets[0].bowl); chatBy(711,'*laps at the bowl, tail curled','Emote'); k=sent.length; await step(kenny());
  ok(keys(k,830).includes('supper.eat') && !kenny().job, 'she laps at the bowl (said, not posed): that counts');

  // ── 12. lock-up ──
  hold();
  ok(kenny().sess && kenny().sess.pets[710] && kenny().sess.pets[711], 'Biscuit and Whiskers in Kenny\'s session');
  P(711).limits='no cages or kennels'; kenny().sess.at=Date.now()-46*60000;
  ok(ST.stableStart(kenny(),Date.now()) && kenny().job.kind==='lockup', 'the session\'s over: lock-up');
  const lock=async(mn)=>{ await step(kenny()); moveTo(830,beside(mn)); await step(kenny()); moveTo(mn,kenny().job.pt); await step(kenny()); };
  k=sent.length; await lock(kenny().job.list[0]===710?710:711);
  const first=kenny().job.list[0];
  if (first===710) ok(P(710).gear.device && P(710).gear.device.label==='Lock-up Kennel' && P(710).gear.device.items[0]==='Kennel' && P(710).gear.device.rec.d===1 && keys(k,830).includes('lockup.in') && /Locked in the kennel for 15 minutes/.test(words(k,710)), 'Biscuit: into the game\'s kennel, fifteen minutes');
  else ok(!P(711).gear || !P(711).gear.device, 'Whiskers first: kennels in her limits, so no kennel');
  k=sent.length; await lock(first===710?711:710); await step(kenny());
  ok((P(710).gear||{}).device && !((P(711).gear||{}).device) && !kenny().job, 'both put away: Biscuit in the kennel, Whiskers (kennels in her limits) told to stay');
  ok(words(0,711).includes('told you to stay'), 'Whiskers is told why there\'s no door');
  k=sent.length; await say(710,'?safe',1200);
  ok(!(P(710).gear||{}).device && ST.stableResting(710) && !ST.petFree(710,Date.now()) && !W.__st().stableOn.has(710), '?safe in the kennel: out at once, and the trainers leave her be for an hour');
  k=sent.length; await say(711,'?drone kennel off');
  ok(P(711).noKennel && !ST.petFree(711,Date.now()) && /leave you be now/.test(words(k,711)), '?drone kennel off: the kennel trainers leave her be');

  // ── 13. clockin' off ──
  ST.ST.TACK_GAP_MS=60; trot().job={kind:'train',t:701,a:'horse',path:'pony'}; ST.stableTack(trot(),trot().job); await wait(600); trot().job=null;
  ok(Object.values(P(701).gear||{}).some(x=>x.src==='tack'), 'Clip tacked up');
  W.__st().stableOn.set(700,820); W.__lead(700,{X:3,Y:3});   // (Dash out on a lead with Trot, half way somewhere)
  k=sent.length; ext(820,'drone',{on:false,why:'off'}); await wait(400);
  ok(!Object.values(P(701).gear||{}).some(x=>x.src==='tack') && /untacked you where you stand/.test(words(k,701)), 'Trot clocks off: a farmhand untacks Clip where he stands');
  ok(toExt(k,700,'leadStop').length===1 && ![...W.__st().leads.values()].some(l=>l.mn===700) && !W.__st().stableOn.has(700), '...and Dash, on Trot\'s lead, stops where he is: no walkin\' on, no fetchin\' back later');
  ext(810,'drone',{on:false,why:'off'}); await wait(300); sexy().empties=0;
  ok(C.choreJarTake(sexy()), 'no chore drone on shift: the farm\'s hands keep the shelf stocked, and there\'s always a jar');

  ok(!warns.some(w=>/drone (chores|stable|floor|tack|after lesson|supper)/.test(w)), 'no errors along the way'+(warns.length?': '+warns.filter(w=>/drone/.test(w)).slice(0,2).join(' / '):''));
  out(fails?'FAILURES: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
