// DAISY CHAINS (Dec 10, bot 11o-drone-chain.js). My pitch: "a breedin' drone breeds the nugget while a sex drone services
// the breeder". Laynie: "sure".
//   • who can do what to whom (breed, ride, mouth, milk), by kind and by what each said yes to
//   • the farm girl sets one off: idle drones, nose to tail, a nugget at the front where it's kept
//   • linkin' up, the beats, goin' off down the line: real loads, the stud book, the quota, the shelf
//   • the board, ?drone chain, ?drone chain off|on, a keyholder's ?drone chain go|stop
//   • somebody walkin' off, never gettin' there, the safeword, denial
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando",{gender:"male",species:"bull"}), "800":S(800,"Sexy",{breedable:true}), "810":S(810,"Labby"), "950":S(950,"Nug",{breedable:true}),
 "900":S(900,"Breeder",{futa:true,breedable:true,droneUse:'any'}), "600":S(600,"Moo")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"},barn:{a:{X:70,Y:20},b:{X:75,Y:25},group:"barn"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,21,10),at(800,12,33),at(810,9,36),at(950,4,32),at(900,10,30),at(600,14,35)];
const NAMES={260239:'Farmhand',221397:'Laynie',620:'Rando',800:'Sexy',810:'Labby',950:'Nug',900:'Breeder',600:'Moo'};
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
W.__FARMHAND_TEST__=true; W.__chainAuto=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8')); if (W.__cfg) W.__cfg.DRONE_VISIT_MIN=60;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
const toExt=(k,mn,type)=>sent.slice(k).filter(([e,d])=>d&&d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Target===mn&&(!type||d.Dictionary.type===type)).map(([e,d])=>d.Dictionary);
const words=(k,mn)=>toExt(k,mn).filter(d=>d.type==='reply'||d.type==='notice').map(d=>d.text).concat(sent.slice(k).filter(([e,d])=>d&&((e==='AccountBeep'&&d.MemberNumber===mn&&typeof d.Message==='string')||(d.Type==='Whisper'&&d.Target===mn))).map(([e,d])=>e==='AccountBeep'?d.Message:d.Content)).join(' | ');
const said=(k)=>JSON.stringify(sent.slice(k));
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const L=()=>W.FarmhandLedger(), P=(mn)=>L().people[mn], PR=(mn)=>W.__prodOf(mn), cap=(mn)=>W.__milkCapOf(mn);
const D=()=>W.__drones(), C=W.__dchain;
const dr=(k,mn,what)=>toExt(k,mn,'drone').filter(m=>m.do===what);
const keys=(k,mn)=>dr(k,mn,'say').map(m=>m.key);
const stats=(k,mn)=>dr(k,mn,'stat');
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); d.charge=100;
  d.benchNext=Date.now()+3600e3; d.stallNext=Date.now()+3600e3; d.handleAt=Date.now()+3600e3; d.checkAt=Date.now()+3600e3; d.pumpHr=Math.floor(Date.now()/3600000); } };
const idle=()=>{ for (const d of D().values()) if (!d.job) d.idle0=Date.now()-4*60000; };
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const step=async()=>{ const c=C.chainNow(); if (c) c.next=0; await tick(); };
const toSpots=()=>{ const c=C.chainNow(); for (const mn of c.m.slice(1)) if (c.spots[mn]) move(mn,c.spots[mn].X,c.spots[mn].Y); };
const homes={800:[12,33],810:[9,36],950:[4,32],900:[10,30],600:[14,35]};
const reset=()=>{ for (const [mn,[x,y]] of Object.entries(homes)) move(Number(mn),x,y); for (const d of D().values()) d.job=null; C.chainSeen().clear(); C.chainBoard().lastAt=0; W.__st().chainScan=0; hold(); idle(); };
const realRandom=Math.random;

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.112.0'});
  await wait(800);
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(810,'drone',{on:true,kind:'labour',unit:'05'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  ext(900,'drone',{on:true,kind:'breeding',unit:'07'}); ext(600,'drone',{on:true,kind:'milking',unit:'03'});
  await wait(900); hold(); for (const d of D().values()) d.job=null;
  const sexy=()=>D().get(800), labby=()=>D().get(810), nug=()=>D().get(950), breeder=()=>D().get(900), moo=()=>D().get(600);
  nug().cased=true; nug().caseSince=Date.now();
  P(950).droneBond={mn:900};   // (Breeder's bonded to Nug: it goes right behind it)
  PR(800).milk=cap(800)*0.6; PR(950).milk=0; PR(900).milk=0; PR(900).semen=cfg.PROD.SEMEN_CAP*0.9; PR(900).deniedUntil=0; PR(950).deniedUntil=0;
  ok(sexy() && labby() && nug() && breeder() && moo(), 'on shift: a sex drone (Sexy, 02), a chore drone (Labby, 05), a nugget in its case (Nug, 04), a breedin\' drone with a cock (Breeder, 07), a milkin\' drone (Moo, 03)');

  // ── 1. who can do what to whom ──
  const A=(g,t)=>C.chainActs(g,t).join(',');
  ok(A(breeder(),nug())==='breed,mouth', 'Breeder to Nug: breed it, or its mouth on it (' + A(breeder(),nug()) + ')');
  ok(A(sexy(),breeder())==='ride,mouth', 'Sexy to Breeder (who let any drone have it): ride its cock, or its mouth (' + A(sexy(),breeder()) + ')');
  ok(A(moo(),sexy())==='milk,mouth', 'Moo to Sexy: milk it first, that\'s its work (' + A(moo(),sexy()) + ')');
  ok(A(labby(),sexy())==='' && A(nug(),sexy())==='', 'a chore drone gives nothin\' (not its work), and a nugget can\'t');
  ok(A(sexy(),moo())==='', 'nothin\' to Moo: a milkin\' drone lets no drone have it unless it says so');
  P(900).droneUse='breeders';
  ok(A(sexy(),breeder())==='' && A(breeder(),nug())==='breed,mouth', 'Breeder lets only breeders have it: Sexy can\'t ride it');
  P(900).droneUse='any'; P(800).limits='no oral';
  ok(!/mouth/.test(A(sexy(),breeder())) && A(sexy(),breeder())==='ride', 'Sexy\'s oral limit: no mouth from it');
  P(800).limits='';

  // ── 2. the farm girl sets one off ──
  reset(); Math.random=()=>0.1;
  P(800).noChain=true; let k=sent.length; await tick();
  const c0=C.chainNow();
  ok(c0 && !c0.m.includes(800) && c0.m.length===3, 'Sexy said ?drone chain off: a chain of three without it ('+(c0 ? c0.m.join('>') : 'none')+')');
  C.chainEnd(c0,'error'); delete P(800).noChain; reset(); await wait(300);
  k=sent.length; await tick();
  const c=C.chainNow();
  ok(c && c.m.join('>')==='950>900>800>600', 'idle drones, a third of the time: Nug at the front (a nugget, where it\'s kept), Breeder behind it (its bonded mate), then Sexy, then Moo ('+(c ? c.m.join('>') : 'none')+')');
  ok(c && c.links.map(l=>l.act).join(',')==='breed,ride,milk' && !c.ring, '...Breeder breeds Nug, Sexy rides Breeder, Moo milks Sexy (no ring: a nugget can\'t close one)');
  ok([950,900,800,600].every(mn=>D().get(mn).job && D().get(mn).job.kind==='chain'), '...every one of them on the chain');
  await wait(9000);
  ok(/🌼/.test(said(k)) && /Unit 04/.test(said(k)), 'the farm girl calls it, in the room');
  ok(keys(k,950).includes('chain.head') && ['900','800','600'].every(mn=>keys(k,Number(mn)).includes('chain.join')), 'Nug says it\'s the front, the rest say they\'re joinin\'');
  ok([900,800,600].every(mn=>toExt(k,mn,'lead').length) && !toExt(k,950,'lead').length, 'the rest are walked over; the nugget stays where it\'s kept');
  ok(stats(k,950).some(m=>m.k==='chain' && m.s==='1/4') && stats(k,600).some(m=>m.k==='chain' && m.s==='4/4'), 'CHAIN 1/4 on Nug\'s screen, 4/4 on Moo\'s');
  k=sent.length; await tick();
  ok(C.chainNow().step==='gather', 'not there yet: still gatherin\'');
  await tick();
  ok(C.chainNow()===c, '...and no second chain on top of it');

  // ── 3. linkin' up ──
  toSpots(); k=sent.length; await tick();
  ok(c.step==='link', 'all in their places, nose to tail: linkin\' up');
  await wait(400);
  for (let i=0;i<3;i++) await step();
  await wait(3200);
  ok(keys(k,900).includes('chain.breed.on') && keys(k,950).includes('chain.breed.took'), 'Breeder mounts Nug, and Nug says so');
  ok(keys(k,800).includes('chain.ride.on') && keys(k,900).includes('chain.ride.took'), 'Sexy sinks onto Breeder\'s cock, and Breeder says so');
  ok(keys(k,600).includes('chain.milk.on') && keys(k,800).includes('chain.milk.took'), 'Moo gets its hands on Sexy\'s teats, and Sexy says so');
  ok(/chain's together|joined up|walks the length|Linked up|not a gap|proper daisy chain|shoppin' list/.test(said(k)) && /Unit 07 buried in Unit 04/.test(said(k)) && /Unit 02 ridin' Unit 07's cock/.test(said(k)) && /Unit 03 strippin' Unit 02's teats/.test(said(k)), 'the farm girl reads the chain off: who\'s in who');

  // ── 4. the beats ──
  await step();
  ok(c.step==='beat', 'linked: on to the beats');
  k=sent.length; for (let i=0;i<c.beats;i++){ Math.random=()=>[0.1,0.5,0.9][i%3]; await step(); }
  Math.random=()=>0.1;
  await wait(400);
  const bk=[950,900,800,600].flatMap(mn=>keys(k,mn));
  ok(bk.some(x=>x==='chain.mid') && bk.some(x=>/^chain\.(breed|ride|milk)\.beat$/.test(x)) && bk.some(x=>x==='chain.take.beat'), 'the beats: a middle drone gettin\' it both ways, a giver, a taker ('+[...new Set(bk)].join(',')+')');
  ok(toExt(k,800,'arouse').length>=c.beats, 'every beat works every one of them up');
  ok(c.step==='finish', 'then it goes off');

  // ── 5. goin' off down the line ──
  const sm0=PR(800).milk, bs0=(L().milkShelf||[]).length, sb0=(L().droneStud||{pairs:{}}).pairs['900>950']||0, q0=sexy().quotaGot||0, loads0=nug().caseLoads||0;
  k=sent.length;
  for (let i=0;i<4;i++) await step();
  await wait(3600);
  ok(keys(k,600).includes('chain.milk.done') && PR(800).milk<sm0 && (L().milkShelf||[]).length===bs0+1 && L().milkShelf.slice(-1)[0].unit==='03', 'from the back: Moo milks Sexy down, bottled with Unit 03 on the label');
  ok(keys(k,800).includes('chain.ride.done') && keys(k,900).includes('chain.come') && (sexy().quotaGot||0)===q0+1, 'Sexy rides Breeder to the end, Breeder comes, and it\'s a use toward Sexy\'s quota');
  ok(keys(k,900).includes('chain.breed.done') && keys(k,950).includes('chain.come'), 'then Breeder fills Nug at the front, and Nug comes');
  ok(((L().droneStud||{pairs:{}}).pairs['900>950']||0)===sb0+1 && (nug().caseLoads||0)===loads0+1, '...in the stud book, and on Nug\'s placard');
  ok(!keys(k,800).includes('chain.come'), 'Sexy was only milked: no finish for it, just achin\'');
  ok(c.step==='after', 'the whole chain spent');
  k=sent.length; await step(); await wait(9500);
  ok([950,900,800,600].every(mn=>keys(k,mn).some(x=>x==='chain.after'||x==='insp.auto.thanksire'||x==='use.clean')), 'comin\' apart: every one says its piece');
  const B=L().droneChains;
  ok(B.n===1 && B.week.n===1 && B.best && B.best.len===4 && B.best.units.join(',')==='04,07,02,03' && B.last.length===1, 'on the board: one this week, the longest yet (four)');
  ok([950,900,800,600].every(mn=>P(mn).drone && P(mn).drone.chains===1), '...and one each on their own books');
  await step();
  ok(!C.chainNow() && [950,900,800,600].every(mn=>!D().get(mn).job), 'over: back to their shifts');
  ok(stats(k,600).some(m=>m.k==='chain' && m.s===''), '...CHAIN off their screens');

  // ── 6. not again straight off ──
  hold(); idle();
  k=sent.length; await tick();
  ok(!C.chainNow(), 'no second chain straight after the first (forty minutes between)');
  L().droneChains.lastAt=0; await tick();
  ok(!C.chainNow(), '...and these four had one inside the hour');
  C.chainSeen().clear(); for (const d of D().values()) d.idle0=Date.now()-60000; await tick();
  ok(!C.chainNow(), '...and a drone has to have stood idle three minutes first');
  Math.random=()=>0.9; idle(); L().droneChains.lastAt=0; await tick();
  ok(!C.chainNow(), '...and even then the farm girl only bothers a third of the time');
  Math.random=()=>0.1;

  // ── 7. ?drone chain, on and off ──
  k=sent.length; await say(620,'?drone chain');
  ok(/Daisy chains/.test(words(k,620)) && /This week: 1/.test(words(k,620)) && /The longest: 4 drones, Unit 04, Unit 07, Unit 02, Unit 03/.test(words(k,620)), '?drone chain: the board');
  k=sent.length; await say(800,'?drone chain');
  ok(/You: in 1\./.test(words(k,800)), '...and your own count');
  k=sent.length; await say(800,'?drone chain off');
  ok(P(800).noChain===true && /out of the daisy chains/.test(words(k,800)) && W.__stateFor(800).droneLet.chain===false, '?drone chain off: out of them, and its Companion\'s told');
  k=sent.length; await say(800,'?drone chain on');
  ok(!P(800).noChain && W.__stateFor(800).droneLet.chain===true, '?drone chain on: back in');

  // ── 8. a keyholder calls one; a passer-by can't ──
  reset();
  k=sent.length; await say(620,'?drone chain go 04 07 02');
  ok(!C.chainNow() && /Only a proprietor, or a keyholder/.test(words(k,620)), 'a passer-by can\'t call a chain');
  k=sent.length; await say(221397,'?drone chain go 04 05 07');
  ok(!C.chainNow() && /won't hold: Unit 05 has nothin' it can do to Unit 04/.test(words(k,221397)), 'Laynie\'s order won\'t hold: a chore drone can\'t give');
  k=sent.length; await say(221397,'?drone chain go 04 07 02',1500);
  const c2=C.chainNow();
  ok(c2 && c2.m.join('>')==='950>900>800' && c2.by===221397 && /Chain called: Unit 04, then Unit 07, then Unit 02/.test(words(k,221397)), 'Laynie calls one, front first: Nug, Breeder, Sexy');
  ok(/Laynie/.test(said(k)) && /🌼/.test(said(k)), '...and the farm girl says it\'s on Laynie\'s say-so');
  k=sent.length; await say(620,'?drone chain stop');
  ok(C.chainNow()===c2 && /Only a proprietor, or a keyholder/.test(words(k,620)), 'a passer-by can\'t break it up');
  k=sent.length; await say(221397,'?drone chain stop',1200);
  ok(!C.chainNow() && [950,900,800].every(mn=>!D().get(mn).job) && /broken up/.test(words(k,221397)) && /🌼/.test(said(k)), 'Laynie breaks it up: everybody let go, and the farm girl says so');

  // ── 9. one never gets there; one walks off ──
  reset(); await say(221397,'?drone chain go 04 07 02',1200);
  let c3=C.chainNow(); move(900,c3.spots[900].X,c3.spots[900].Y);   // (Sexy never comes)
  c3.at=Date.now()-C.DCH.GATHER_MS-1000; k=sent.length; await tick(); await wait(1800);
  ok(!C.chainNow() && keys(k,950).includes('chain.fizzle') && !D().get(800).job, 'Sexy never gets there: too few, and Nug says it\'s off');
  reset(); await say(221397,'?drone chain go 04 07 02 03',1200);
  c3=C.chainNow(); toSpots(); await tick(); for (let i=0;i<4;i++) await step();
  ok(c3.step==='beat' && c3.m.length===4, 'four in a chain, workin\'');
  move(600,40,40); k=sent.length; await step(); await wait(300);
  ok(C.chainNow()===c3 && c3.m.join('>')==='950>900>800' && !D().get(600).job, 'Moo walks off the back: it\'s out, and the three carry on');
  move(800,40,10); k=sent.length; await step(); await wait(4000);
  ok(!C.chainNow() && keys(k,950).includes('chain.lost') && keys(k,900).includes('chain.lost') && !D().get(950).job && !D().get(900).job, 'Sexy walks off too: two left, so it\'s over, and they say so');

  // ── 10. the safeword; denial ──
  reset(); await say(221397,'?drone chain go 04 07 02',1200);
  toSpots(); await tick();
  k=sent.length; await say(900,'?safe',1500);
  ok(!C.chainNow() && [950,900,800].every(mn=>!D().get(mn).job), '?safe from Breeder: over for everybody at once');
  ok(/chain's come apart/.test(words(k,950)) && !/breaks the chain up|calls time|That'll do|claps once|say-so|on .{0,20}'s word/.test(said(k)) && !/Breeder|Unit 07/.test(words(k,950)+words(k,800)), '...the others are told quietly, and nobody says who');
  reset(); PR(950).deniedUntil=Date.now()+3600e3; PR(900).semen=cfg.PROD.SEMEN_CAP*0.9;
  await say(221397,'?drone chain go 04 07 02',1200);
  const c4=C.chainNow(); toSpots(); await tick();
  for (let i=0;i<3+c4.beats+1;i++) await step();
  k=sent.length; for (let i=0;i<3;i++) await step(); await wait(3600);
  ok(keys(k,950).includes('chain.denied') && !keys(k,950).includes('chain.come'), 'Nug\'s denied: filled, and left right at the edge');
  PR(950).deniedUntil=0; for (let i=0;i<4 && C.chainNow();i++) await step();

  Math.random=realRandom;
  out(warns.filter(w=>/chain/i.test(w)).slice(0,5).join('\n'));
  out(fails ? fails+' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})().catch(e=>{ Math.random=realRandom; out('CRASH', e && e.stack || e); process.exit(1); });
