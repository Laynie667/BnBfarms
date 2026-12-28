// BREEDIN', DEC 25 (Laynie: "improve breeding"): the fixes from the breedin' survey
//   • no natural heat while carryin' (a Brood Womb still cycles); it comes back after the birth
//   • the breedin' drones and the stud handler leave stock that's carryin' alone (carriedFull)
//   • ?quiet holds labour: it won't start, and one under way stands still
//   • the sire hears of a birth, and of an unseen catch, wherever they are
//   • ?belly <who> respects ?checkup off (staff and the sire may still ask)
//   • ?season off ends the heat the season gave them, and no other
//   • stud bookings drop off: two weeks unmet, or a day after the pair met
//   • the news is said fresh: "It took!" and the daily showin' come from pools
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[],breedable:true,fertile:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Moo",{naturalHeat:true}), "510":S(510,"Bea",{naturalHeat:true,broodWomb:true}), "520":S(520,"Shy"),
 "600":S(600,"Hana",{futa:true}), "700":S(700,"Rex",{species:"bull",gender:"male"})
},applications:[],archive:{},log:[],stuckLog:[],spots:{"trough-1":{X:5,Y:5}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X,Y},PrivateState:{}},Appearance:[]});
const chars=[at(260239,1,1),at(221397,20,20),at(500,5,5),at(510,8,8),at(520,12,12),at(600,30,30)];   // (Rex is away)
const NAMES={221397:'Laynie',500:'Moo',510:'Bea',520:'Shy',600:'Hana'};
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,500,510,520,600,700]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, ChatRoomMapViewIsWall:()=>false, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger(), P=(mn)=>L().people[mn], PR=(mn)=>W.__prodOf(mn);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const beepsTo=(k,mn)=>sent.slice(k).filter(([e,d])=>e==='AccountBeep'&&d.MemberNumber===mn).map(([e,d])=>d.Message).join(' | ');
const whispers=(k,mn)=>sent.slice(k).filter(([e,d])=>d&&d.Target===mn&&d.Type==='Whisper').map(([e,d])=>d.Content).concat(beepsTo(k,mn)?[beepsTo(k,mn)]:[]).join(' | ');
const room=(k)=>sent.slice(k).filter(([e,d])=>e==='ChatRoomChat'&&d&&d.Type==='Emote').map(([e,d])=>d.Content).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const mutual=()=>{ W.__st().mutual={at:Date.now(),set:new Set([221397,500,510,520,600,700])}; };
const DAY=86400000;

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>{ if (NAMES[c.MemberNumber]) c.Name=NAMES[c.MemberNumber]; });
  eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-breeding.user.js'),'utf8')); await wait(300);
  const BD=()=>L().mods['breeding'];
  for (const mn of [500,510,520,600]) await say(mn,'?stats',300);
  mutual(); const now=Date.now();

  // ── 1. heat waits while they're carryin' ──
  PR(500).preg={since:now-DAY, due:now+3*DAY, sires:[600], count:1}; PR(500).heat=null; PR(500).nextHeatAt=now-1000;
  PR(510).preg={since:now-DAY, due:now+3*DAY, sires:[600], count:1}; PR(510).heat=null; PR(510).nextHeatAt=now-1000;
  W.__pt(); await wait(200);
  ok(!PR(500).heat, 'Moo is carryin\': no natural heat, though it was due');
  ok(!!PR(510).heat, '...Bea has a Brood Womb: her heat comes as it always did'.replace('her ','their '));
  ok(W.__carriedFull(500)===true && W.__carriedFull(510)===false && W.__carriedFull(520)===false, 'carriedFull: Moo yes, Bea no (Brood Womb), Shy no (not carryin\')');

  // ── 2. ?quiet holds labour ──
  PR(500).preg.due=now-1000; P(500).quietUntil=Date.now()+3600e3;
  W.__pt(); await wait(200);
  ok(!PR(500).labour, 'due, but ?quiet: no labour yet');
  P(500).quietUntil=0; let k=sent.length; W.__pt(); await wait(300);
  ok(!!PR(500).labour, '...quiet over: the water breaks');
  const u0=PR(500).labour.until; P(500).quietUntil=Date.now()+3600e3;
  W.__pt(); await wait(400); W.__pt(); await wait(100);
  ok(PR(500).labour.until>u0+300, 'quiet in the middle of it: the labour holds still ('+(PR(500).labour.until-u0)+' ms added)');
  P(500).quietUntil=0;

  // ── 3. the sire hears ──
  PR(500).preg.sires=[700]; PR(500).labour.until=Date.now()-1; PR(500).labour.next=Date.now()+1e6; mutual();
  k=sent.length; W.__pt(); await wait(800);
  ok(!PR(500).preg && /Your get's born, sugar: Moo just delivered .*every one of 'em yours/.test(beepsTo(k,700)), 'Moo births Rex\'s calf: Rex, away, hears of it ('+beepsTo(k,700).slice(0,90)+')');
  ok(!beepsTo(k,600), '...Hana, not a sire this time, hears nothin\'');
  k=sent.length; mutual(); W.__sireTold(520, 700, "new", "a jar of their seed"); await wait(400);
  ok(/Your seed took, sugar: Shy is carryin' your .* now, from a jar of their seed/.test(beepsTo(k,700)), 'a jar of Rex\'s took in Shy: Rex hears, wherever they are');
  k=sent.length; W.__sireTold(520, 600, "new", ""); await wait(400);
  ok(!beepsTo(k,600) && !whispers(k,600), '...a sire standin\' on the farm saw it: no extra word');
  W.__sireTold(520, -1, "new", ""); ok(true, '...a stranger\'s load: nobody to tell (no crash)');

  // ── 4. heat comes back after the birth ──
  PR(500).heat=null; PR(500).nextHeatAt=Date.now()-1000; W.__pt(); await wait(200);
  ok(!!PR(500).heat, 'birthed: Moo\'s natural heat comes back');

  // ── 5. ?belly and ?checkup off ──
  PR(520).preg={since:now-DAY, due:now+3*DAY, sires:[600], count:1};
  await say(520,'?checkup off');
  k=sent.length; await say(510,'?belly shy');
  ok(/Shy keeps that to themselves, sugar/.test(whispers(k,510)) && !/sired by/.test(whispers(k,510)), 'Shy said ?checkup off: Bea can\'t read Shy\'s belly');
  k=sent.length; await say(600,'?belly shy');
  ok(/sired by/.test(whispers(k,600)), '...the sire can');
  k=sent.length; await say(221397,'?belly shy');
  ok(/sired by/.test(whispers(k,221397)), '...and so can staff');
  k=sent.length; await say(520,'?belly');
  ok(/sired by/.test(whispers(k,520)), '...and Shy, their own');

  // ── 6. ?season off ends the season's heat ──
  BD().optIn[510]=true; BD().week=BD().week||{}; BD().week.heated=Object.assign(BD().week.heated||{}, {510:true}); PR(510).heat={until:Date.now()+3600e3, by:-1};
  BD().optIn[520]=true; BD().week.heated[520]=false; PR(520).heat={until:Date.now()+3600e3, by:221397};
  await say(510,'?season off'); await say(520,'?season off');
  ok(!PR(510).heat, '?season off: the heat the season gave Bea ends');
  ok(!!PR(520).heat, '...a heat from somewhere else stays');

  // ── 7. stud bookings drop off ──
  BD().bookings=[{id:1,stud:600,dam:510,by:221397,at:Date.now()-15*DAY,told:0},{id:2,stud:600,dam:520,by:221397,at:Date.now()-2*DAY,told:Date.now()-25*3600e3},{id:3,stud:700,dam:510,by:221397,at:Date.now(),told:0}];
  W.__addons('tick'); await wait(200);
  ok(BD().bookings.length===1 && BD().bookings[0].id===3, 'bookings: two weeks unmet, gone; met yesterday, gone; today\'s stays ('+BD().bookings.map(b=>b.id)+')');

  // ── 8. the news, said fresh ──
  const T=W.__tookLines();
  ok(['new','extra','jar','show'].every(x=>T[x].length>=5), 'took/extra/jar/show pools: five or more each');
  const bad=[].concat(...Object.values(T)).filter(l=>/\b(she|her|he|him|his)\b/i.test(l)||/[()]/.test(l)||/lactat|semen|uterus|womb/i.test(l));
  ok(!bad.length, '...no he/she, brackets, clinical words or wombs: '+bad.slice(0,2).join(' / '));
  PR(520).showSaid=0; PR(520).preg.since=Date.now()-4*DAY; k=sent.length; W.__pt(); await wait(400);
  await wait(600);
  // (on a map, a line about somebody goes to the ones who can see them: here Shy and the sire, Hana)
  const show=sent.slice(k).filter(([e,d])=>e==='ChatRoomChat'&&d&&(d.Type==='Emote'||(d.Type==='Whisper'&&d.Target===520))).map(([e,d])=>d.Content).find(c=>/Hana's calf/.test(c))||'';
  ok(/Shy/.test(show) && /Hana's calf/.test(show) && !/%[a-z]/.test(show), 'the daily showin\' line: '+show.slice(0,120));

  // ── (Dec 28, seen live) twins: the words follow how many they're carryin' ──
  { const pr = PR(520); pr.preg = { since: Date.now(), due: Date.now() + 3*86400000, sires: [700], count: 2, warned: false, kind: 'cow' };
    const lines = new Set(); for (let i = 0; i < 80; i++) lines.add(W.__birthLine('water', 520));
    const all = [...lines].join(' | ');
    ok(!/calves (is|has)\b/.test(all) && /calves (are|have)\b/.test(all), 'twins: "the calves are comin\'", never "the calves is"', all.slice(0, 300));
    pr.preg.count = 1; const one = new Set(); for (let i = 0; i < 80; i++) one.add(W.__birthLine('water', 520));
    ok(/calf (is|has)\b/.test([...one].join(' | ')) && !/calf (are|have)\b/.test([...one].join(' | ')), '...and one calf "is"');
    pr.preg.count = 2; let k = sent.length; await say(520, 'stats', 1500);
    ok(/carryin' 2 calves/.test(whispers(k, 520)), '?stats: "carryin\' 2 calves" (it said "calf" whatever the count)', whispers(k, 520).slice(0, 200));
    pr.preg.count = 1; await wait(5200); k = sent.length; await say(520, 'stats', 1500);
    ok(/carryin' a calf/.test(whispers(k, 520)), '...and "carryin\' a calf" for one');
    delete pr.preg;
    const src = ['carrying.js', 'index.js', 'more-lines.js', 'more-lines-2.js'].map(f => { try { return fs.readFileSync(path.join(__dirname, '../addons/breeding', f), 'utf8'); } catch (e) { return ''; } }).join('\n');
    const bad = src.match(/%litter% (is|has|wants|was|kicks|moves|needs|keeps|shifts|settles|takes|makes|gets|stirs)\b/gi) || [];
    ok(!bad.length, 'no breeding add-on line puts a one-of-them verb after %litter% (it can be "the piglets")', bad.join(', ')); }
  out(warns.filter(w=>/heat|labour|birth|sire|belly|season|book|took/i.test(w)).slice(0,5).join('\n'));
  out(fails ? fails+' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})().catch(e=>{ out('CRASH', e && e.stack || e); process.exit(1); });
