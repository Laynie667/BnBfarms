// DRONES MEETIN' THEIR QUOTAS (Dec 25, Laynie: "improve ... the drones ability to meet quota's and such"; bot
// 11n-drone-dairy.js and 11p-drone-visits.js).
//   • a nugget's uses and a breedin' drone's covers have a quota now, not only a sex drone's (three, and two)
//   • a breedin' drone that breeds somebody: a cover on its quota
//   • the farm's own visitor for a drone behind and unused: beats, a load where it counts, a use on its quota
//   • not when it's quiet, its limits leave nothin', it was just visited, it's not behind, or its case is shut
//   • somebody real wants it: the visitor steps aside. The safeword: the visitor goes, and nobody's sent for an hour
//   • behind: the bench sooner
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "800":S(800,"Sexy",{breedable:true,benchOn:true}), "950":S(950,"Nug",{breedable:true}),
 "900":S(900,"Breeder",{futa:true,breedable:true,fertile:true}), "610":S(610,"Daisy",{freeuse:true,breedable:true,fertile:true}),
 "820":S(820,"Prim",{gender:"male",species:"bull",limits:"no oral, no anal"})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"bench":{X:30,Y:30}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"},barn:{a:{X:70,Y:20},b:{X:75,Y:25},group:"barn"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(800,40,21),at(950,4,32),at(900,72,22),at(610,12,12),at(820,50,40)];
const NAMES={260239:'Farmhand',221397:'Laynie',800:'Sexy',950:'Nug',900:'Breeder',610:'Daisy',820:'Prim'};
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
// a line about a drone with the Companion goes out from its own Companion (an "emote" message to it), else in the room
const lines=(k,mn)=>toExt(k,mn).filter(d=>['emote','say','private','roomline'].includes(d.type)).map(d=>d.text||'').concat(sent.slice(k).filter(([e,d])=>e==='ChatRoomChat'&&d&&(d.Type==='Chat'||d.Type==='Emote')).map(([e,d])=>d.Content)).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||900); };
const L=()=>W.FarmhandLedger(), P=(mn)=>L().people[mn], PR=(mn)=>W.__prodOf(mn);
const D=()=>W.__drones(), Y=W.__ddairy;
const dr=(k,mn,what)=>toExt(k,mn,'drone').filter(m=>m.do===what);
const keys=(k,mn)=>dr(k,mn,'say').map(m=>m.key);
const held=(mn)=>Object.values(PR(mn).held||{}).reduce((a,b)=>a+b,0);
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); d.charge=100;
  d.benchNext=Date.now()+3600e3; d.stallNext=Date.now()+3600e3; d.handleAt=Date.now()+3600e3; d.checkAt=Date.now()+3600e3; d.pumpHr=Math.floor(Date.now()/3600000); } };
// behind and unused: forty minutes on shift, nothin' in it, nobody near it for ten
const behind=(d)=>{ d.since=Date.now()-40*60000; d.quotaGot=0; d.lastUseAt=Date.now()-10*60000; d.fcNext=0; d.fc=null; d.job=null; };
const runVisit=async(mn)=>{ for (let i=0;i<6 && D().get(mn).fc;i++){ W.__farmCallStep(mn); await wait(60); } };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.121.0'});
  await wait(800);
  ext(800,'drone',{on:true,kind:'sex',unit:'02'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  ext(900,'drone',{on:true,kind:'breeding',unit:'07'}); ext(820,'drone',{on:true,kind:'sex',unit:'09'});
  await wait(900); hold(); for (const d of D().values()) d.job=null;
  const sexy=()=>D().get(800), nug=()=>D().get(950), breeder=()=>D().get(900), prim=()=>D().get(820);
  ok(sexy() && nug() && breeder() && prim(), 'on shift: two sex drones (Sexy 02, Prim 09), a nugget (Nug 04), a breedin\' drone (Breeder 07)');

  // ── 1. every kind that's used has a quota ──
  ok(Y.dqOf(800,'sex').n===3 && Y.dqOf(950,'nugget').n===3 && Y.dqOf(900,'breeding').n===2, 'the farm\'s quotas: three uses for a sex drone or a nugget, two covers for a breedin\' drone');
  ok(Y.quotaKind(nug()) && Y.quotaKind(breeder()), '...the nugget and the breedin\' drone both count now');
  let k=sent.length; Y.quotaUse(950); await wait(200);
  ok(nug().quotaGot===1 && dr(k,950,'stat').some(m=>m.k==='quota' && m.s==='1/3'), 'a use of the nugget: QUOTA 1/3 on its case');
  // the breedin' drone breeds somebody: a cover
  breeder().quotaGot=0; k=sent.length; await say(900,'?cum daisy',1500);
  ok(breeder().quotaGot===1, 'the breedin\' drone breeds Daisy: one cover on its quota ('+breeder().quotaGot+')');
  breeder().quotaGot=1; k=sent.length; Y.quotaCover(900); await wait(7600);
  ok(breeder().quotaGot===2 && keys(k,900).includes('quota.met'), '...the second cover: quota met, and it says so in its own words');
  k=sent.length; await say(221397,'?drone quota 07 4');
  ok(Y.dqOf(900).n===4 && /quota as a breedin' drone: 4 covers a shift/.test(words(k,221397)) && /Laynie set your quota as a breedin' drone/.test(words(k,900)), 'Laynie sets the breedin\' drone four covers, said as covers');
  P(900).droneQuota=null;

  // ── 2. the farm's own visitor ──
  behind(sexy()); const h0=held(800), u0=(sexy().hr||{}).uses||0;
  ok(Y.quotaBehind(sexy()), 'Sexy: forty minutes on shift and nothin\': behind');
  k=sent.length; const r1=W.__farmCall(800);
  ok(r1==='called' && sexy().fc && ['vulva','butt','mouth'].includes(sexy().fc.hole), 'the farm sends one of its own ('+r1+', '+(sexy().fc&&sexy().fc.hole)+')');
  await wait(300);
  ok(/🚜/.test(lines(k,800)) && dr(k,800,'busy').some(m=>m.on===true), '...it arrives (a line about it), and the drone shows busy');
  await runVisit(800); await wait(400);
  ok(!sexy().fc && sexy().quotaGot===1 && ((sexy().hr||{}).uses||0)===u0+1, '...a few beats and it\'s done: one use on its quota and its hourly report');
  ok(sexy().fc===null && (sexy().fcHole || true) && dr(k,800,'busy').some(m=>m.on===false), '...and it\'s free again');
  const allLines=lines(k,800);
  ok((held(800)>h0) || /down its throat|swallow|tongue/.test(allLines), '...the load is held, or swallowed ('+Math.round(h0)+' -> '+Math.round(held(800))+' mL)');
  ok(!/%[a-z]/.test(allLines) && !/\b(she|her|he|him|his)\b/i.test(allLines), '...every line filled, no he or she: '+allLines.slice(0,160));
  sexy().lastUseAt=Date.now()-10*60000;
  ok(W.__farmCall(800)==='visited lately', 'not again straight away');
  ok(!/[a-z],? The (farmhand|feed|apprentice|trucker|stable|buyer|farrier|regular|inspector|driver)/.test(allLines) && /^\*?🚜 [A-Z]/.test(lines(k,800).split(' | ').find(s=>/🚜/.test(s))||''), '...capitals only where a sentence starts');

  // ── 3. when it doesn't come ──
  behind(sexy()); sexy().quotaGot=3;
  ok(W.__farmCall(800)==='not behind', 'quota met: nobody sent');
  behind(sexy()); sexy().lastUseAt=Date.now()-60000;
  ok(W.__farmCall(800)==='used lately', 'used a minute ago: nobody sent');
  behind(sexy()); P(800).quietUntil=Date.now()+3600e3;
  ok(W.__farmCall(800)==='quiet', '?quiet: nobody sent');
  P(800).quietUntil=0;
  behind(prim());
  ok(W.__farmCall(820)==='limits', 'Prim\'s limits rule out oral and anal, and nothin\' else is open: nobody sent');
  behind(nug()); nug().cased=false;
  ok(W.__farmCall(950)==='case shut', 'a nugget not open on display: nobody sent');
  behind(sexy()); sexy().job={kind:'serve',t:221397};
  ok(W.__farmCall(800)==='busy', 'a drone on a job: nobody sent');

  // ── 4. somebody real wants it: the visitor steps aside ──
  behind(sexy()); k=sent.length; W.__farmCall(800); await wait(100);
  sexy().job={kind:'serve',t:221397}; W.__farmCallStep(800); await wait(300);
  ok(!sexy().fc && sexy().quotaGot===0 && /real users come first|leaves it for whoever|somebody else wants|Somebody's come for/i.test(lines(k,800)), 'Laynie wants the drone: the visitor steps aside, nothin\' counted');
  sexy().job=null;

  // ── 6. the breedin' drone is bred by its visitor ──
  behind(breeder()); breeder().quotaGot=0; PR(900).held={}; PR(900).lastFill=null;
  k=sent.length; ok(W.__farmCall(900)==='called' && breeder().fc.hole==='vulva', 'the breedin\' drone behind on covers: the farm sends somebody to breed it, in its pussy');
  await runVisit(900); await wait(400);
  ok(breeder().quotaGot===1 && PR(900).lastFill && PR(900).lastFill.stud===-1, '...a cover on its quota, and a stranger\'s load where it can take');
  ok(/breed|bred|seed|cover/i.test(lines(k,900)), '...the finish says it was bred');

  // ── 5. the safeword ──
  behind(breeder()); W.__farmCall(900); await wait(100);
  k=sent.length; await say(900,'?safe',1200);
  W.__farmCallStep(900); await wait(200);
  ok(!breeder() || (!breeder().fc && breeder().quotaGot===0), '?safe: the visitor goes at once, nothin\' counted');
  ok(!breeder() || breeder().fcNext>Date.now()+50*60000, '...and nobody\'s sent for an hour');

  // ── 7. behind: the bench sooner ──
  hold(); behind(sexy()); sexy().idle0=Date.now()-3*60000; sexy().benchNext=0; P(800).quietUntil=0;
  ok(Y.benchStart(sexy(), Date.now()) && P(800).benched, 'behind: over the bench after three minutes idle, not six');
  ok(Y.DY.BENCH_GAP_BEHIND_MS < Y.DY.BENCH_GAP_MS && Y.DY.STALL_GAP_BEHIND_MS < Y.DY.STALL_GAP_MS, '...and back to the bench and the stalls sooner after');

  // ── 8. the lines ──
  const FL=W.__farmCallLines(); let bad=[];
  for (const [key,list] of Object.entries(FL)) for (const t of list){ if (/\b(I|me|my|she|her|he|him|his)\b/.test(t) || /[()]/.test(t) || /lactat|semen|ejaculat|genital|vagina|penis|anus/i.test(t)) bad.push(key+': '+t); }
  ok(!bad.length, 'the visitor lines: no I/me/my, no he or she, no brackets, no clinical words'+(bad.length?' '+bad.slice(0,2).join(' / '):''));
  ok(Object.values(FL).every(l=>l.length>=3), 'every pool has three lines or more');

  out(warns.filter(w=>/farm call|quota|bench|drone/i.test(w)).slice(0,5).join('\n'));
  out(fails ? fails+' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})().catch(e=>{ out('CRASH', e && e.stack || e); process.exit(1); });
