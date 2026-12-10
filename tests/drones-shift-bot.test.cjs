// YOUR SHIFT, YOUR WAY, ON THE FARM (Dec 8, drones step 5: bot 11f-drone-shift.js, with 11b/11d/11e).
// Laynie: "Alexia and I might choose to be drones too, so might be nice to choose or switch which type we are - maybe
// with more degrading settings and options while we are on shift". The farm's half:
//   • a drone's extras and its nugget display come with its hello; a kind switch keeps its shift (clock, counts)
//   • free use: yes to any stud and to stock's ?milk/?edge/?drain, for the shift only; ?drone use; it begs passers-by
//   • denied on shift: held at the edge, and let go after (unless somebody held them longer meanwhile)
//   • tally marks on the board; the hourly report
//   • ?drone assign: keyholders only, hardcore too, never your own hardcore shift
//   • a nugget used where it's kept, in its case's own lines; its jar told to fill; the placard says jar or case
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Bessie",{breedable:true}),
 "600":S(600,"Moo",{breedable:true}), "700":S(700,"Rook",{gender:"male",species:"bull"}),
 "800":S(800,"Plain",{breedable:true}),
 "950":S(950,"Nug",{breedable:true}),
 "999":S(999,"Stranger")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"milking1":{X:40,Y:10},"barn":{X:44,Y:20}},
 zones:{doll:{a:{X:2,Y:30},b:{X:6,Y:34},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(500,22,22),at(600,40,11,{Ownership:{MemberNumber:700}}),at(700,12,12),at(800,26,26),at(950,3,31),at(999,48,30)];
const NAMES={260239:'Farmhand',221397:'Laynie',500:'Bessie',600:'Moo',700:'Rook',800:'Plain',950:'Nug',999:'Stranger'};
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
const D=()=>W.__drones(), WK=W.__work, N=W.__nug, X=W.__shift;
const P=(mn)=>W.__prodOf(mn);
const held=(mn)=>{ const h=P(mn).held||{}; return (h.vulva||0)+(h.butt||0)+(h.mouth||0); };
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600000; d.workScan=Date.now()+3600000; d.begAt=Date.now()+3600000; } };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
const beat=async(mn)=>{ const d=D().get(mn); if (d.job) d.job.next=0; await tick(); };
const wear=(mn,name)=>{ const c=chars.find(x=>x.MemberNumber===mn); c.Appearance=c.Appearance.filter(i=>i.Asset.Group.Name!=='ItemDevices'); if (name) c.Appearance.push({Asset:{Name:name,Group:{Name:'ItemDevices'}}}); };
const logged=(a)=>(L().log||[]).filter(e=>e.a===a);

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>c.Name=NAMES[c.MemberNumber]);
  for (const mn of Object.keys(NAMES).map(Number).filter(n=>n!==260239)) ext(mn,'hello',{ver:'0.105.0'});
  await wait(800);

  // ── 1. the extras and the display come with the hello ──
  ext(600,'drone',{on:true,kind:'labour',unit:'12',x:{free:true,tally:true,report:true,bogus:true,stamp:'USE ME'},display:'small'}); await wait(300); hold();
  const moo=()=>D().get(600);
  ok(moo() && moo().x.free && moo().x.tally && moo().x.report && !moo().x.bogus && moo().x.stamp==='USE ME', 'Moo clocks in with its extras: free use, tally marks, the report and its stamp (nothin\' the farm doesn\'t know)');
  ok(moo().display==='small', '...and the display it picked for a nugget');
  ext(800,'drone',{on:true,kind:'labour',unit:'20',display:'teacup'}); await wait(300); hold();
  ok(D().get(800).display==='jar' && D().get(800).x && !Object.keys(D().get(800).x).length, 'a drone that never picked: no extras, and the jar');
  ext(600,'drone',{on:true,kind:'labour',unit:'12'}); await wait(200);
  ok(moo().x.free && moo().display==='small', 'a hello that doesn\'t say keeps what it had');

  // ── 2. another kind, same shift ──
  const since=moo().since; moo().hr.uses=2;
  ext(600,'drone',{on:true,kind:'pony',unit:'12',x:moo().x}); await wait(300); hold();
  ok(moo().type==='pony' && moo().since===since && moo().hr.uses===2, 'Moo switches to a pony drone: same shift, same clock, the hour\'s count kept');
  ok(logged('DRONE_KIND').some(e=>e.d==='labour > pony') && !logged('DRONE_ON').some(e=>/pony/.test(e.d)), '...written down as a reassignment, not a new shift');

  // ── 3. free use ──
  ok(X.breedConsent(700,600) && !X.breedConsent(700,800), 'free use: any stud may breed Moo without askin\', not Plain (no free use)');
  ok(X.stockPlayOk(999,600) && !X.stockPlayOk(999,800), '...and stock may ?milk, ?edge or ?drain it');
  ok(X.tallyOn(600) && !X.tallyOn(800), 'its tally marks go on the board, like ?tally on');
  // it offers itself to whoever walks by
  move(600,20,11); let k=sent.length; moo().begAt=0; WK.workBeg(moo()); await wait(200);
  ok(keys(k,600).includes('free.offer'), 'a free-use pony drone offers itself to whoever walks by');
  D().get(800).begAt=0; move(800,21,10); k=sent.length; WK.workBeg(D().get(800)); await wait(200);
  ok(!keys(k,800).length, '...a labour drone without free use doesn\'t');

  // ── 4. ?drone use ──
  k=sent.length; await say(700,'?drone use Plain');
  ok(/isn't free use/.test(words(k,700)) && !D().get(800).job, 'Rook can\'t just use a drone that didn\'t pick free use');
  k=sent.length; await say(700,'?drone use Moo pussy');
  ok(moo().job && moo().job.kind==='serve' && moo().job.t===700 && moo().job.hole==='vulva' && moo().job.free && /comin' over to be used/.test(words(k,700)), '?drone use Moo pussy: it comes over to be used, in the hole Rook picked');
  ok(keys(k,600).includes('use.go'), '...and says so, from the sex drone\'s book (any kind can say it now)');
  move(600,13,12); const h0=held(600); k=sent.length; await tick();
  ok(keys(k,600).includes('use.start'), 'beside Rook: it starts');
  for (let i=0;i<4;i++) await beat(600);
  ok(!moo().job && held(600)>h0, 'four beats, and Rook\'s load is in it');
  ok(moo().hr.uses>=3, '...counted for the hourly report (a use, not a job)');
  ok((moo().hr.jobs||0)===0, '...and bein\' used isn\'t counted as a job');
  unled(); hold();

  // ── 5. the hourly report ──
  k=sent.length; moo().reportAt=1; await tick();
  const rep=says(k,600).find(d=>d.key==='report');
  ok(rep && Number(rep.vars.k)>=3 && /ml|L/.test(rep.vars.m) && /jobs/i.test(rep.vars.t), 'the hour\'s up: Moo reports how many times it was used, what it took, and its work');
  ok(moo().hr.uses===0 && moo().reportAt>Date.now()+59*60000, '...and a new hour starts');
  k=sent.length; moo().reportAt=1; await tick();
  ok(keys(k,600).includes('report.none'), 'nobody used it all hour: it says so');
  k=sent.length; D().get(800).reportAt=1; await tick();
  ok(!keys(k,800).some(x=>/^report/.test(x)), 'a drone that didn\'t pick the report: no report');

  // ── 6. denied on shift ──
  P(800).deniedUntil=0;
  ext(800,'drone',{on:true,kind:'labour',unit:'20',x:{denied:true}}); await wait(200); hold(); await tick();
  ok(P(800).deniedUntil>Date.now()+9*60000, 'Plain picks denied on shift: the farm holds it at the edge');
  P(800).deniedUntil=Date.now()+60000; await tick();
  ok(P(800).deniedUntil>Date.now()+9*60000, '...and keeps it topped up');
  ext(800,'drone',{on:true,kind:'labour',unit:'20',x:{}}); await wait(200); await tick();
  ok(!(P(800).deniedUntil>Date.now()), 'switched off: let off the edge');
  ext(800,'drone',{on:true,kind:'labour',unit:'20',x:{denied:true}}); await wait(200); await tick();
  const longer=Date.now()+5*3600000; P(800).deniedUntil=longer;
  ext(800,'drone',{on:false}); await wait(300);
  ok(!D().get(800) && P(800).deniedUntil===longer, 'somebody held Plain five hours meanwhile: clockin\' off leaves that be');
  P(800).deniedUntil=Date.now()+2*3600000; const was=P(800).deniedUntil;
  ext(800,'drone',{on:true,kind:'labour',unit:'20',x:{denied:true}}); await wait(200); hold(); await tick();
  ext(800,'drone',{on:false}); await wait(300);
  ok(P(800).deniedUntil===was, 'denied two hours before the shift: still two hours after it');

  // ── 7. ?drone assign ──
  k=sent.length; await say(999,'?drone assign Moo milking');
  ok(/Only a proprietor/.test(words(k,999)) && !toExt(k,600,'drone').some(d=>d.do==='kind'), 'a stranger can\'t reassign Moo');
  k=sent.length; await say(700,'?drone assign Moo milking');
  const ka=toExt(k,600,'drone').find(d=>d.do==='kind');
  ok(ka && ka.kind==='milking' && ka.by==='Rook' && /rewritten/.test(words(k,700)), 'Rook, Moo\'s owner, makes it a milkin\' drone: its Companion is told, and by who');
  ok(logged('DRONE_ASSIGN').some(e=>e.by===700 && /600 pony > milking/.test(e.d)), '...written down');
  k=sent.length; await say(221397,'?drone assign Moo dairy');
  ok(toExt(k,600,'drone').some(d=>d.do==='kind' && d.kind==='milking'), 'a proprietor can too, by the mask word');
  k=sent.length; await say(700,'?drone assign Moo teapot');
  ok(/Kinds:/.test(words(k,700)), 'a kind nobody knows: the help');
  ext(600,'drone',{on:true,kind:'pony',unit:'12',hard:true,x:moo().x}); await wait(200); hold();
  k=sent.length; await say(600,'?drone assign Moo sex');
  ok(/hardcore/.test(words(k,600)) && !toExt(k,600,'drone').some(d=>d.do==='kind'), 'nobody reassigns their own hardcore shift');
  k=sent.length; await say(600,'?drone release Moo');
  ok(/Not your own shift/.test(words(k,600)) && D().get(600), '...or lets themselves go from it');
  k=sent.length; await say(700,'?drone assign Moo sex');
  ok(toExt(k,600,'drone').some(d=>d.do==='kind' && d.kind==='sex'), 'its keyholder can, hardcore and all');

  // ── 8. a nugget, used where it's kept ──
  ext(950,'drone',{on:true,kind:'nugget',unit:'04',display:'jar'}); await wait(300); hold();
  const nug=()=>D().get(950);
  await tick(); wear(950,'GlassJar'); nug().pumpAt=Date.now()+3600000; await tick();
  ok(nug().cased && X.caseShownBy(950)==='jar', 'Nug in the glass jar: on display');
  k=sent.length; await say(221397,'?drone look Nug');
  ok(/glass jar/.test(words(k,221397)) && /\?drone use/.test(words(k,221397)), 'the placard says the glass jar, and how to use it');
  wear(950,'DisplayCase'); k=sent.length; await say(221397,'?drone placard 04');
  ok(/In the display case/.test(words(k,221397)), '...a case, if that\'s what it\'s in');
  wear(950,'GlassJar');
  k=sent.length; await say(221397,'?drone use Nug');
  ok(/for fillin'/.test(words(k,221397)) && !nug().job, 'no cock: a nugget on display isn\'t for that, the sex drones are');
  move(700,30,20); k=sent.length; await say(700,'?drone use Nug');
  ok(nug().job && nug().job.cased && nug().job.hole==='vulva' && /Walk right up to its jar/.test(words(k,700)), 'Rook asks to use Nug: it can\'t come to him, so he\'s told to walk up to its jar');
  const pos0=JSON.stringify(chars.find(c=>c.MemberNumber===950).MapData.Pos);
  await tick();
  ok(JSON.stringify(chars.find(c=>c.MemberNumber===950).MapData.Pos)===pos0 && !(W.__st().leads && W.__st().leads.has && W.__st().leads.has(950)), '...and it stays put');
  move(700,4,30); const n0=held(950); k=sent.length; await tick();
  ok(keys(k,950).includes('case.use.start'), 'he walks up: the display opens, in its own words');
  k=sent.length; for (let i=0;i<4;i++) await beat(950);
  ok(keys(k,950).includes('case.use.beat') && keys(k,950).includes('case.use.finish') && !keys(k,950).includes('use.pussy'), '...used right where it\'s kept, in the case\'s lines');
  ok(held(950)>n0 && toExt(k,950,'drone').some(d=>d.do==='fill'), 'his load\'s in it, and its jar\'s told to fill');
  await wait(6300);
  ok(keys(k,950).includes('case.use.done'), '...and it goes back on display');
  // the pump fills the jar and counts as a use
  const u0=nug().hr.uses; k=sent.length; const pr=N.nuggetPump(nug()); await wait(300);
  ok(pr && toExt(k,950,'drone').some(d=>d.do==='fill') && nug().hr.uses===u0+1, 'the pump: the jar fills, and it\'s a use like any other');

  // ── 9. ?drones ──
  k=sent.length; await say(221397,'?drones');
  ok(/free use \(\?drone use\)/.test(words(k,221397)) && /on display in its jar/.test(words(k,221397)), '?drones says who\'s free use, and that Nug\'s in its jar');

  out(warns.filter(w=>/drone|nugget|shift/i.test(w)).length ? 'warnings: '+warns.filter(w=>/drone|nugget|shift/i.test(w)).join(' / ') : 'no warnings');
  ok(!warns.some(w=>/drone|nugget|shift/i.test(w)), 'no warnings from the drones');
  out(fails ? fails+' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})();
