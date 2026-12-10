// EVERY DRONE'S ROUTINES ON THE FARM (Dec 9, drone routines batch 2: bot 11j-drone-routines.js). Laynie, to the list:
// "most of that looks great. the role call seems a bit much", then "with batch 2".
//   • orders out loud from a keyholder or proprietor: kneel, attention, rise; done and acknowledged, faults, away
//   • reboots on a slip (Senior unit up, or "Reboots on a slip"), longer the second time, out of order on the third
//   • ?drone out / fix: the OUT OF ORDER sign
//   • the battery, the charger, ?drone charge
//   • the board and the Unit of the shift
//   • sync: two drones in step
//   • seniors inspect juniors (never toward a rank), and collect what's owed
//   • the handover
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando"), "700":S(700,"Keeper"), "800":S(800,"Spark"), "810":S(810,"Dash",{species:"pony"}), "950":S(950,"Nug")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"barn":{X:32,Y:26},"home":{X:34,Y:33}},
 zones:{track:{a:{X:40,Y:2},b:{X:46,Y:6},group:"track"},doll:{a:{X:2,Y:2},b:{X:6,Y:6},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,21,10),at(700,22,12),at(800,24,12),at(810,26,12,{Ownership:{MemberNumber:700}}),at(950,4,4)];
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
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const roomAll=(k)=>sent.slice(k).map(([e,d])=>JSON.stringify(d)).join(' | ');
const L=()=>W.FarmhandLedger();
const D=()=>W.__drones(), R=()=>W.__droutine, DP=()=>W.__dpath;
const dr=(k,mn,what)=>toExt(k,mn,'drone').filter(m=>m.do===what);
const keys=(k,mn)=>toExt(k,mn,'drone').filter(m=>m.do==='say').map(m=>m.key);
const leads=(k,mn)=>toExt(k,mn,'lead');
const val=(mn,k,id)=>DP().dpVal(DP().dpOf(mn,true),k,id), setv=(mn,k,id,v)=>DP().dpSetVal(DP().dpOf(mn,true),k,id,v);
const away=(mn)=>{ const s=W.__st(); (s.ownSpoke=s.ownSpoke||new Map()).set(mn,0); };
const row=(mn)=>(R().boardOf().u[mn]||{pts:0,c:{}});
const LABOUR=['designation','attention','report','standby','speech','acknowledge','kneel','count','fetch','task','gratitude'];
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.begAt=Date.now()+3600e3; d.workScan=Date.now()+3600e3; d.standNext=Date.now()+3600e3; d.seniorNext=Date.now()+3600e3; d.postAt=Date.now(); d.quietAt=Date.now(); } };
const clean=()=>{ for (const d of D().values()){ d.order=null; d.reboot=0; d.ooo=null; d.sync=null; d.job=null; d.rebootDue=false; d.charge=100; d.reboots=[]; d.slipWarnAt=0; } hold(); const s=W.__st(); if (s.droneSyncAsks) s.droneSyncAsks.clear(); };
// one inspection, beat by beat, till it's over (its program answers what's sunk in)
async function finish(mn){ const d=D().get(mn); for (let g=0; g<80 && d.job && d.job.kind==='inspect'; g++){ d.job.next=0; W.__droneTick(); await wait(70); if (d.job && d.job.open) d.job.open.until=0; } await wait(300); }

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Farmhand","Laynie","Rando","Keeper","Spark","Dash","Nug"].forEach((nm,i)=>chars[i].Name=nm);
  for (const mn of [221397,620,700,800,810,950]) ext(mn,'hello',{ver:'0.110.0'});
  await wait(800);
  ext(700,'drone',{on:true,kind:'labour',unit:'03'}); ext(800,'drone',{on:true,kind:'labour',unit:'07'});
  ext(810,'drone',{on:true,kind:'pony',unit:'09'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  await wait(900); clean();
  const spark=()=>D().get(800), keeper=()=>D().get(700), dash=()=>D().get(810), nug=()=>D().get(950);
  ok(spark() && keeper() && dash() && nug(), 'four drones clock in: Keeper (Unit 03) and Spark (Unit 07) on chores, Dash (Unit 09) a pony trainer, Nug (Unit 04) a nugget');
  ok(DP().dpOf(800).v2===1 && val(800,'labour','acknowledge')===0, 'a fresh file: the three new protocols start at nothin\' (nothin\' old to seed them from)');

  // ── 1. orders out loud ──
  let k=sent.length; chatBy(620,'Unit 07, kneel'); await wait(200);
  ok(!dr(k,800,'order').length && !spark().order, 'Rando holds no key to Spark: "Unit 07, kneel" is only words');
  k=sent.length; chatBy(221397,'Unit 07, kneel.'); await wait(200);
  let o=dr(k,800,'order')[0];
  ok(o && o.o==='kneel' && o.by==='Laynie' && o.live===false && o.stage==='hand' && o.ack==='hand' && o.ms===30000 && spark().order && R().drHeld(spark()),
    'Laynie, a proprietor: "Unit 07, kneel." An order: its Companion\'s told (kneel, by Laynie, nobody at the keyboard, nothin\' sunk in, thirty seconds), and nothin\' else moves it meanwhile');
  spark().order.until=Date.now()-1; k=sent.length; W.__droneTick(); await wait(200);
  ok(!spark().order && /Unit 07 \(Spark\)'s program hasn't got "kneel" in it yet/.test(words(k,221397)) && !row(800).c.slip, '...nobody at the keyboard and the program hasn\'t got it: Laynie\'s told, and it isn\'t a fault');
  chatBy(800,'*stands ready','Emote'); await wait(50);
  const kn0=val(800,'labour','kneel'), ak0=val(800,'labour','acknowledge');
  k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(200);
  o=dr(k,800,'order')[0];
  ok(o && o.live===true, 'Spark\'s at the keyboard now: a live order');
  charOf(800).ActivePose=['Kneel']; chatBy(800,'This unit acknowledges.'); await wait(50);
  k=sent.length; W.__droneTick(); await wait(200);
  ok(!spark().order && val(800,'labour','kneel')>kn0 && val(800,'labour','acknowledge')>ak0 && /knelt and acknowledged/.test(words(k,221397)) && row(800).c.order===1,
    'it kneels (the game\'s own pose) and says "This unit acknowledges.": done, Kneel and Acknowledge both sink, Laynie\'s told, and it\'s on the board');
  k=sent.length; chatBy(221397,'Unit 07, rise'); await wait(150);
  ok(dr(k,800,'order')[0] && dr(k,800,'order')[0].o==='rise', '"Unit 07, rise": an order too');
  charOf(800).ActivePose=[]; W.__droneTick(); await wait(150);
  ok(spark().order && spark().order.did, '...up off its knees: done, waitin\' on its acknowledgin\'');
  spark().order.until=Date.now()-1; k=sent.length; W.__droneTick(); await wait(200);
  ok(!spark().order && /got up off its knees, but never acknowledged it/.test(words(k,221397)) && /Done, but not acknowledged/.test(words(k,800)), '...never acknowledged: both told');
  k=sent.length; chatBy(221397,'Unit 07, attention!'); await wait(150);
  spark().order.until=Date.now()-1; W.__droneTick(); await wait(200);
  ok(/Fault: the order was ATTENTION, and you didn't/.test(words(k,800)) && /didn't attention\. Logged as a fault/.test(words(k,221397)) && row(800).c.slip===1, 'at the keyboard, and it doesn\'t: a fault, both told, and it comes off the board');
  charOf(800).ActivePose=[]; k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(150);
  charOf(800).ActivePose=['Kneel']; chatBy(800,'Understood. I am this unit.'); await wait(50); W.__droneTick(); await wait(200);
  ok(/knelt and acknowledged\./.test(words(k,221397)), 'a Trainee unit acknowledges in I-speak: that\'s fine below Senior unit');
  DP().dpOf(800,true).kinds.labour.best=2; charOf(800).ActivePose=[];
  k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(150);
  charOf(800).ActivePose=['Kneel']; chatBy(800,'*Understood. I acknowledge, this unit obeys.','Emote'); await wait(50); W.__droneTick(); await wait(200);
  ok(/acknowledged out of protocol/.test(words(k,221397)) && /Acknowledged out of protocol/.test(words(k,800)), 'a Senior unit acknowledges in I-speak (an emote; out loud it\'d reboot): done, and both told it was out of protocol');
  DP().dpOf(800,true).kinds.labour.best=0;
  for (const id of ['kneel','acknowledge']) setv(800,'labour',id,45);
  away(800); charOf(800).ActivePose=[];
  k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(150);
  o=dr(k,800,'order')[0];
  ok(o && !o.live && o.stage==='habit' && o.ack==='habit', 'away, with Kneel and Acknowledge a habit: its program will do both');
  charOf(800).ActivePose=['Kneel']; k=sent.length; W.__droneTick(); await wait(200);
  ok(!spark().order && /Spark\) knelt and acknowledged/.test(words(k,221397)), '...its body kneels, its program acknowledges, Laynie\'s told');
  setv(800,'labour','kneel',90); k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(150);
  ok(dr(k,800,'order')[0] && dr(k,800,'order')[0].stage==='habit', 'second nature in Kneel, but no ?hypno: only ever a habit');
  spark().order=null; charOf(800).ActivePose=[];
  k=sent.length; chatBy(700,'Unit 09, attention'); await wait(150);
  ok(dr(k,810,'order')[0] && dr(k,810,'order')[0].o==='attention' && dr(k,810,'order')[0].by==='Keeper', 'Keeper owns Dash: "Unit 09, attention" is an order');
  dash().order=null;
  spark().job={kind:'trough',list:[],i:0,leg:Date.now()}; k=sent.length; chatBy(221397,'Unit 07, kneel'); await wait(150);
  ok(!dr(k,800,'order').length && !spark().order, 'on a job: it doesn\'t hear it');
  spark().job=null;
  k=sent.length; chatBy(221397,'Unit 04, kneel'); chatBy(221397,'Unit 07, I want you to kneel down in the middle of the yard right now and then think about what you have done this whole long day today'); await wait(150);
  ok(!dr(k,950,'order').length && !dr(k,800,'order').length, 'a nugget isn\'t ordered to kneel; nor is a long speech an order');
  ok(R().drOrderHeard(800,221397,'Unit 07, please')===false, 'its number with no order in it: just its number (STANDBY)');

  // ── 2. reboots ──
  clean(); L().droneBoard=null; chatBy(800,'*ready','Emote'); await wait(50);
  k=sent.length; chatBy(800,'I want to go home.'); await wait(200);
  ok(!dr(k,800,'reboot').length && /Slip: "this unit", never I, me or my\. From Senior unit up, every slip reboots you/.test(words(k,800)), 'Spark\'s a Trainee unit: "I want to go home" out loud is a warnin\', no reboot');
  k=sent.length; chatBy(800,'My feet hurt.'); await wait(200);
  ok(!/Slip/.test(words(k,800)), '...once in ten minutes');
  spark().x.strict=true;
  k=sent.length; chatBy(800,'*I smile.','Emote'); chatBy(800,'(I need a minute)'); await wait(200);
  ok(!dr(k,800,'reboot').length && !spark().reboot, 'an emote, or out of character: never a slip');
  const sp0=val(800,'labour','speech');
  k=sent.length; chatBy(800,'I am tired.'); await wait(200);
  let rb=dr(k,800,'reboot')[0];
  ok(rb && rb.ms===30000 && !rb.again && !rb.by && R().drHeld(spark()) && row(800).c.reboot===1 && row(800).pts===-3, '"Reboots on a slip" picked: "I am tired" reboots it, thirty seconds, nothin\' moves it, and three come off the board');
  spark().reboot=Date.now()-1; R().drPre(spark(),Date.now());
  ok(!R().drHeld(spark()), '...and it\'s let go after');
  k=sent.length; chatBy(800,'I am sorry.'); await wait(200);
  rb=dr(k,800,'reboot')[0];
  ok(rb && rb.ms===60000 && rb.again, 'again inside ten minutes: a whole minute');
  spark().reboot=Date.now()-1; R().drPre(spark(),Date.now());
  k=sent.length; chatBy(800,'Leave me alone.'); await wait(1900);
  const oo=dr(k,800,'ooo')[0];
  ok(oo && oo.on && oo.mins===10 && oo.why==='reboots' && oo.by==='the farm' && spark().ooo && !dr(k,800,'reboot').length, 'a third in half an hour: out of order ten minutes instead');
  ok(/OUT OF ORDER/.test(roomAll(k)) && !/%t/.test(roomAll(k)), '...and the farm says so in the room: '+(roomAll(k).match(/[^"|]*OUT OF ORDER[^"|]*/)||[''])[0].slice(0,160));
  clean(); spark().x.strict=true;
  spark().job={kind:'trough',list:[],i:0,leg:Date.now()};
  k=sent.length; chatBy(800,'I see it.'); await wait(200);
  ok(!dr(k,800,'reboot').length && spark().rebootDue, 'on a job: it finishes that first');
  spark().job=null; k=sent.length; ok(R().drTick(spark(),Date.now())===true && dr(k,800,'reboot').length===1, '...then it reboots');
  spark().x.strict=false; clean();
  DP().dpOf(700,true).kinds.labour.best=2; chatBy(700,'*here','Emote');
  k=sent.length; chatBy(700,'I am here.'); await wait(200);
  ok(dr(k,700,'reboot').length===1, 'Keeper\'s a Senior unit: a slip reboots it, extra or no');
  DP().dpOf(700,true).kinds.labour.best=0; clean(); L().droneBoard=null;
  k=sent.length; await say(221397,'?drone reboot 07');
  rb=dr(k,800,'reboot')[0];
  ok(rb && rb.by==='Laynie' && rb.ms===30000 && /Rebootin' Unit 07/.test(words(k,221397)) && !row(800).c.reboot, '?drone reboot 07: Laynie reboots it, thirty seconds, and it\'s not on its board');
  clean(); k=sent.length; await say(620,'?drone reboot 07');
  ok(/Only a proprietor/.test(words(k,620)) && !spark().reboot, 'Rando can\'t');
  k=sent.length; await say(800,'?drone reboot 07');
  ok(/Not your own/.test(words(k,800)), '...nor can it reboot itself');

  // ── 3. out of order ──
  clean();
  k=sent.length; await say(221397,'?drone out 09 20');
  let so=dr(k,810,'ooo')[0];
  ok(so && so.on && so.mins===20 && so.by==='Laynie' && dash().ooo && R().drHeld(dash()) && /out of order for 20 minutes/.test(words(k,221397)), '?drone out 09 20: Dash is out of order twenty minutes, left where it stands');
  k=sent.length; await say(221397,'?drones');
  ok(/Unit 09 \(Dash\)[^\n|]*out of order/.test(words(k,221397)), '?drones says so');
  ok(R().drTick(dash(),Date.now())===false, '...and it starts nothin\'');
  k=sent.length; await say(221397,'?drone fix 09');
  ok(!dash().ooo && dr(k,810,'ooo').some(m=>m.on===false), '?drone fix 09: the sign comes off');
  k=sent.length; await say(700,'?drone out 09 500');
  ok(dr(k,810,'ooo')[0] && dr(k,810,'ooo')[0].mins===60, 'Keeper, its owner, can too: an hour at most');
  await say(700,'?drone fix Dash');
  k=sent.length; await say(620,'?drone out 09');
  ok(/Only a proprietor/.test(words(k,620)) && !dash().ooo, 'Rando can\'t');
  R().drOut(dash(),5,221397,'test'); dash().ooo.until=Date.now()-1; k=sent.length; R().drPre(dash(),Date.now()); await wait(100);
  ok(!dash().ooo && dr(k,810,'ooo').some(m=>m.on===false), 'its time\'s up: back in order by itself');

  // ── 4. the charger ──
  clean();
  L().spots['charging-1']={X:30,Y:12}; L().spots['charging-2']={X:30,Y:18};
  move(800,24,12); move(700,22,12); spark().charge=19;
  k=sent.length;
  ok(R().drTick(spark(),Date.now())===true && spark().job && spark().job.kind==='charge' && spark().job.spot==='charging-1' && spark().job.free, 'Spark\'s at 19%: off to the nearest charger');
  await wait(200);
  ok(keys(k,800).includes('charge.go') && leads(k,800).length>0, '...says so, and walks there');
  move(800,30,12); k=sent.length; R().drJobStep(spark()); await wait(200);
  ok(spark().job.step==='on' && dr(k,800,'charge').some(m=>m.on===true) && keys(k,800).includes('charge.start'), 'there: plugged in, its Companion knows');
  spark().job.next=0; R().drJobStep(spark());
  ok(Math.round(spark().charge)===29, '...ten percent every half minute');
  spark().charge=95; spark().job.next=0; k=sent.length; R().drJobStep(spark()); await wait(150);
  ok(!spark().job && spark().charge===100 && keys(k,800).includes('charge.done') && dr(k,800,'charge').some(m=>m.pct===100 && m.on===false), 'full: done, unplugged, back to work');
  ok(spark().nextJob<Date.now()+2*60000, '...and its next job isn\'t put off long');
  spark().charge=50; spark().chargeAt=Date.now()-60000; R().drPre(spark(),Date.now());
  ok(spark().charge<50 && spark().charge>49, 'a minute on shift: a little under one percent off');
  spark().job={kind:'trough',list:[],i:0}; let c1=spark().charge; R().drPre(spark(),Date.now());
  ok(c1-spark().charge>=2.9, 'a new job: three percent more'); spark().job=null;
  DP().dpOf(800,true).kinds.labour.best=4; spark().charge=50; spark().chargeAt=Date.now()-60000; R().drPre(spark(),Date.now());
  ok(50-spark().charge<0.5 && 50-spark().charge>0.3, 'a higher rank runs down slower'); DP().dpOf(800,true).kinds.labour.best=0;
  nug().cased=false; nug().charge=10;
  ok(R().drChargeStart(nug(),Date.now(),0)===false, 'a nugget out of its case doesn\'t go to a charger');
  nug().cased=true; k=sent.length;
  ok(R().drChargeStart(nug(),Date.now(),0)===true && nug().job.step==='on' && !leads(k,950).length, '...in its case, it charges where it\'s kept');
  nug().job=null; nug().cased=false;
  spark().charge=60; k=sent.length; await say(800,'?drone charge');
  ok(spark().job && spark().job.kind==='charge' && /goes to charge from 60%/.test(words(k,800)), '?drone charge: it sends itself');
  spark().job=null;
  k=sent.length; await say(620,'?drone charge 07');
  ok(/Only a proprietor/.test(words(k,620)) && !spark().job, 'Rando can\'t send it');
  delete L().spots['charging-1']; delete L().spots['charging-2']; spark().charge=60;
  k=sent.length; await say(221397,'?drone charge 07');
  ok(spark().job && /No charging spot's marked/.test(words(k,221397)), 'no chargin\' spot marked: at its own post, and Laynie\'s told how to mark one');
  spark().job=null;

  // ── 5. the board ──
  clean(); L().droneBoard=null; let B=R().boardOf();
  R().boardAdd(spark(),'job',3); R().boardAdd(keeper(),'insp'); R().boardAdd(keeper(),'slip'); R().boardAdd(dash(),'use');
  ok(B.u[800].pts===6 && B.u[700].pts===3 && B.u[810].pts===2, 'the board: a job or a use 2, an inspection passed 5, a fault takes 2 off');
  k=sent.length; await say(620,'?drone board');
  let w=words(k,620);
  ok(/1\. Unit 07 \(Spark, chore drone\): 6 · 3 jobs/.test(w) && /Unit 03 \(Keeper, chore drone\): 3 · 1 inspection passed, 1 fault/.test(w), '?drone board: anybody can read it, best first: '+w.slice(0,220));
  B.first=Date.now()-3*3600e3; B.named=0; k=sent.length;
  ok(R().drBoardTick(Date.now())===true, 'two hours since, two or more on the board: the Unit of the shift');
  await wait(3400);
  ok(B.top===800 && dr(k,800,'star').length===1 && keys(k,800).includes('board.top') && DP().dpOf(800).stars===1 && /Unit 07/.test(roomAll(k)), 'Spark: a star on its screen, it says so, a star on its file, and the farm says so in the room');
  ok(R().drBoardTick(Date.now())===false, '...not again for two hours');
  k=sent.length; await say(620,'?drone board'); ok(/Unit 07 \(Spark, chore drone\)[^\n]*★/.test(words(k,620)), '...and the board marks it');
  L().droneBoard=null; let B2=R().boardOf(); R().boardAdd(spark(),'job'); B2.first=Date.now()-3*3600e3;
  ok(R().drBoardTick(Date.now())===false && !B2.top, 'only one on the board: nobody named');
  L().droneBoard=null; W.__shift.droneCount(700,'jobs'); W.__shift.droneCount(700,'uses',2);
  ok(R().boardOf().u[700].c.job===1 && R().boardOf().u[700].c.use===2, 'jobs and uses counted for the hourly report go on the board too');
  L().droneBoard={day:'1999-1-1',u:{800:{unit:'07',kind:'labour',pts:50,c:{}}},first:1,named:0,top:0};
  ok(!R().boardOf().u[800], 'a new day: a clean board');

  // ── 6. sync ──
  clean(); L().droneBoard=null; move(800,24,12); move(700,22,12); away(700); chatBy(800,'*ready','Emote');
  k=sent.length; await say(800,'?drone sync 03');
  ok(spark().sync && spark().sync.lead && keeper().sync && keeper().sync.with===800 && !keeper().sync.lead && /Synced: Unit 07 leads, Unit 03 follows/.test(words(k,800)), 'Keeper\'s away: Spark asks, its program accepts. Spark leads, Keeper follows');
  let s1=dr(k,800,'sync')[0], s2=dr(k,700,'sync')[0];
  ok(s1 && s1.with===700 && s1.lead===true && s1.unit==='03' && s2 && s2.with===800 && s2.lead===false, '...both Companions told who with, and who leads');
  ok(R().drHeld(spark()) && R().drHeld(keeper()) && row(800).c.sync===1 && row(700).c.sync===1, '...no work while synced, and a point on the board each');
  spark().sync.beatAt=0; k=sent.length; R().drSyncCheck(spark(),Date.now()); await wait(100);
  ok(keys(k,800).concat(keys(k,700)).includes('sync.beat'), 'every minute or two, one of them says somethin\' in step');
  k=sent.length; await say(700,'?drone sync off');
  ok(!spark().sync && !keeper().sync && dr(k,800,'sync').some(m=>m.off) && dr(k,700,'sync').some(m=>m.off), '?drone sync off (either of them): over, both told');
  chatBy(700,'*here','Emote');
  k=sent.length; await say(800,'?drone sync 03');
  ok(!spark().sync && /Asked\. Unit 03 is at the keyboard/.test(words(k,800)) && /Unit 07 asks to sync with you/.test(words(k,700)) && keys(k,800).includes('sync.ask'), 'Keeper\'s at the keyboard: Spark asks (out loud), and Keeper\'s told how to ask back');
  k=sent.length; chatBy(700,'Sync, Unit 07.'); await wait(200);
  ok(spark().sync && spark().sync.lead && keeper().sync && !keeper().sync.lead, 'Keeper says "Sync, Unit 07": synced, and Spark leads (it asked first)');
  spark().sync.until=Date.now()-1; k=sent.length; R().drSyncCheck(spark(),Date.now()); await wait(100);
  ok(!spark().sync && !keeper().sync && keys(k,800).includes('sync.off'), 'five minutes up: the leader says so, and both go back to work');
  k=sent.length; await say(800,'?drone sync 04');
  ok(/Both have to be free/.test(words(k,800)) && !spark().sync, 'a nugget can\'t sync');
  k=sent.length; await say(620,'?drone sync 07 03');
  ok(/Only a proprietor, or a keyholder of both/.test(words(k,620)) && !spark().sync, 'Rando can\'t sync two drones');
  k=sent.length; await say(221397,'?drone sync 07 03');
  ok(spark().sync && keeper().sync, 'Laynie can');
  await say(221397,'?drone sync off 07');
  ok(!spark().sync && !keeper().sync, '...and end it');
  R().drSyncStart(spark(),keeper(),221397); ext(700,'drone',{on:false,why:'off'}); await wait(300);
  ok(!spark().sync, 'one of them clocks off: the sync\'s over');
  ext(700,'drone',{on:true,kind:'labour',unit:'03'}); await wait(500); clean();

  // ── 7. seniors inspect juniors ──
  clean(); L().droneBoard=null; move(800,24,12); move(700,14,14);
  const sp=DP().dpOf(800,true); sp.kinds.labour.best=2;
  dash().juniorAt=Date.now(); nug().juniorAt=Date.now();   // (only Keeper's a junior to it here)
  for (const id of LABOUR) setv(700,'labour',id,45);
  away(700); away(800);
  spark().since=Date.now()-30*60000; spark().quietAt=Date.now()-5*60000; spark().seniorNext=1; keeper().juniorAt=0;
  k=sent.length;
  ok(R().drSeniorTick(spark(),Date.now())===true && spark().job.kind==='inspecting' && spark().job.t===700 && keeper().job.kind==='waiting', 'Spark is a Senior unit, half an hour on, idle: it goes to inspect Keeper, a Trainee unit, who waits for it');
  await wait(4400);
  ok(keys(k,800).includes('senior.go') && keys(k,700).includes('senior.wait') && leads(k,800).length>0, '...both say so, and Spark walks over');
  const insp0=DP().dpOf(700).kinds.labour.insp||0;
  move(800,15,14); k=sent.length; R().drJobStep(spark());
  let kj=keeper().job;
  ok(kj && kj.kind==='inspect' && kj.senior===800 && kj.byName==='Unit 07' && spark().job.step==='watch', 'beside it: Keeper\'s inspection starts, by Unit 07');
  await finish(700); await wait(2000);
  ok(!keeper().job && !spark().job && keys(k,800).includes('senior.pass') && (DP().dpOf(700).kinds.labour.insp||0)===insp0, 'everything a habit: its program answers, it passes, the senior says so, and it never counts toward Keeper\'s rank');
  ok(keys(k,700).includes('insp.start') && toExt(k,700,'drone').filter(m=>m.do==='say'&&m.key==='insp.start').every(m=>m.vars.t==='Unit 07'), '...its own lines name the senior that inspected it');
  spark().seniorNext=1; spark().quietAt=Date.now()-5*60000;
  ok(R().drSeniorTick(spark(),Date.now())===false, 'Keeper was inspected by a senior inside the hour: not again yet');
  keeper().juniorAt=0; sp.kinds.labour.best=1; spark().seniorNext=1;
  ok(R().drSeniorTick(spark(),Date.now())===false, 'below Senior unit: no rounds');
  sp.kinds.labour.best=2; spark().seniorNext=1; spark().quietAt=Date.now();
  ok(R().drSeniorTick(spark(),Date.now())===false, 'just finished a job: not yet');
  // what's owed, collected by the senior's own hand
  clean(); W.__trainOf(700,true).correct='gentle';
  spark().job={kind:'inspecting',free:true,t:700,step:'watch',at:Date.now()};
  k=sent.length; R().seniorAfter(keeper(),{senior:800},2,true); await wait(150);
  ok(spark().job && spark().job.kind==='collect' && keys(k,800).includes('senior.collect'), 'faults owed, and Keeper\'s corrections on: the senior says it\'ll collect');
  await wait(4400);
  kj=keeper().job;
  ok(kj && kj.kind==='correct' && kj.n===2 && kj.by===800 && spark().job && spark().job.kind==='correcting' && spark().job.t===700, '...and does: Keeper presents, and Spark\'s the hand');
  W.__addons('safe',700); await wait(200); clean();
  W.__trainOf(700,true).correct='off';
  spark().job={kind:'inspecting',free:true,t:700,step:'watch',at:Date.now()};
  k=sent.length; R().seniorAfter(keeper(),{senior:800},2,true);
  ok(!spark().job && keys(k,800).includes('senior.fault'), 'its corrections off: the senior only notes the faults');
  W.__trainOf(700,true).correct='gentle'; sp.kinds.labour.best=0; clean();

  // ── 8. the handover ──
  clean(); L().spots['charging-1']={X:30,Y:12}; move(800,24,12); move(700,22,12);
  const ackH0=val(800,'labour','acknowledge');
  k=sent.length;
  ok(R().drHandoverIn(spark())===true, 'Spark clocks in where Keeper\'s already workin\': Keeper will brief it');
  spark().charge=15; ok(R().drChargeStart(spark(),Date.now(),0)===true, '...and Spark goes to charge');
  await wait(22500);
  ok(keys(k,800).includes('hand.give') && keys(k,700).includes('hand.take'), 'goin\' to charge: Spark hands its post to Keeper, Keeper takes it');
  ok(keys(k,700).includes('hand.brief') && keys(k,800).includes('hand.ack') && val(800,'labour','acknowledge')>ackH0, 'Keeper briefs it, Spark acknowledges (and Acknowledge sinks a little)');
  ok(R().drHandoverIn(nug())===false, 'a nugget doesn\'t get a handover');
  clean();

  // ── 9. ?drones, ?drone ──
  spark().charge=42; dash().ooo={until:Date.now()+60000,by:221397};
  k=sent.length; await say(221397,'?drones');
  w=words(k,221397);
  ok(/Unit 07 \(Spark\)[^\n|]*charge 42%/.test(w) && /Unit 09 \(Dash\)[^\n|]*out of order/.test(w), '?drones: each one\'s charge, and who\'s out of order');
  dash().ooo=null;
  k=sent.length; await say(620,'?drone');
  w=words(k,620);
  ok(/\?drone board/.test(w) && /\?drone reboot/.test(w) && /\?drone charge/.test(w) && /\?drone out/.test(w) && /\?drone sync/.test(w) && /Unit 04, kneel/.test(w), '?drone: how the new ones work');

  ok(!warns.some(x=>/drone routines|drone board|drone handover|drone sync|drone order|drone reboot|drone job/.test(x)), 'no warnings: '+warns.filter(x=>/drone/.test(x)).slice(0,3).join(' / '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
