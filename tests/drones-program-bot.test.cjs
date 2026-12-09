// THE DRONE PROGRAM ON THE FARM (Dec 9, drones step 5 batch 4: bot 11h-drone-path.js dpQuiet / dpStandbyHeard, the
// Conditioning add-on's drone run, shared/trance-drone.js). Laynie: "I love it, please go ahead ... Please proceed with
// batch four". From the plan she OK'd: "The farm runs one at the post on a quiet stretch of a shift".
//   • a quiet stretch: no job for three minutes, standin' at its post, fifteen minutes into its shift, not again for most
//     of an hour. Their ?hypno on, not restin', their own switches (but what its mouth says on shift is the program's, so
//     the "they just spoke" lull doesn't hold it back). No new job while it runs; its mouth stays shut (busy, "program")
//   • the drone set: Program Loading, Clearing the User, Every Unit and its own kind's program, Program Resumes; {unit}
//     filled; as deep as its rank, never deeper than they allow; ?hyp on a drone on shift runs the drone set too
//   • its session ends (or ?hyp stop): back to work. Any other cow on the farm never gets a drone block
//   • its number, on shift, from a proprietor or its keyholders: Standby practice, once every ten minutes; nobody else's
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando",{hypno:true}), "700":S(700,"Keeper"), "800":S(800,"Spark",{species:"pony"}), "810":S(810,"Dash",{species:"pony",hypno:true})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"trough-1":{X:20,Y:20}},
 zones:{track:{a:{X:30,Y:2},b:{X:36,Y:6},group:"track"},kennel:{a:{X:10,Y:1},b:{X:14,Y:5},group:"kennel"}},
 mods:{conditioning:{people:{"810":{max:"deep",sessions:{fun:7,deep:0,nhl:0},total:7,tier:2},"620":{max:"nhl",sessions:{fun:0,deep:0,nhl:0},total:0,tier:0}}}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(620,6,22),at(700,5,22),at(800,19,10),at(810,20,11,{Ownership:{MemberNumber:700}})];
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
const chatBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Chat',Content:text});
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const L=()=>W.FarmhandLedger();
const D=()=>W.__drones(), P=()=>W.__dpath;
const file=(mn)=>P().dpOf(mn), val=(mn,k,id)=>P().dpVal(file(mn),k,id);
const busy=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='busy');
const hyp=(k,mn,what)=>toExt(k,mn,'hypno').filter(d=>!what||d.do===what);
const voice=(k,mn)=>toExt(k,mn,'voice').map(d=>d.text);
const MIN=60000;
// ready for a quiet stretch: twenty minutes into its shift, five without a job, at its post, nothin' asked lately
// (a quick library: the drone set's names, a few lines three seconds apart, so a whole session runs in the test)
const FAST=`=== induction: Settle
pace: 1s

Easy now, {name}.

=== wake: Up
pace: 1s

Up you come.

=== induction: Program Loading
for: drone
pace: 3s

{unit}, loadin'.
Loadin' still, {unit}.

=== suggestion: Every Unit
for: drone
pace: 3s

You're a {kind}, {unit}.

=== wake: Program Resumes
for: drone
pace: 3s

Back to work, {unit}.

=== session: Drone Quiet Stretch
for: drone
induction: Program Loading
suggestion: any
wake: Program Resumes

=== session: Drone Shift End
for: drone
induction: Program Loading
wake: Program Resumes
`;
const ready=(mn)=>{ const d=D().get(mn); d.since=Date.now()-20*MIN; d.quietAt=Date.now()-5*MIN; d.progNext=0; d.prog=null; d.job=null; d.nextJob=Date.now()+3600e3; d.postAt=Date.now(); return d; };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Farmhand","Laynie","Rando","Keeper","Spark","Dash"].forEach((nm,i)=>chars[i].Name=nm);
  L().mods.conditioning.lib={text:FAST,stamp:'t1',at:Date.now()};
  eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-conditioning.user.js'),'utf8')); await wait(300);
  for (const mn of [221397,620,700,800,810]) ext(mn,'hello',{ver:'0.108.0'});
  await wait(800);
  ext(810,'drone',{on:true,kind:'pony',unit:'09'}); ext(800,'drone',{on:true,kind:'labour',unit:'07'});
  await wait(900);
  for (const d of D().values()) { d.nextJob=Date.now()+3600e3; d.postAt=Date.now(); }
  move(810,32,4);   // (on the track: a pony trainer's post)

  // ── 0. who else is on shift, for each drone's own screen ──
  let k0=sent.length; W.__droneTick(); await wait(400);
  const mt=(k,mn)=>toExt(k,mn,'drone').filter(m=>m.do==='mates');
  const m810=mt(0,810).pop(), m800=mt(0,800).pop();
  ok(m810 && JSON.stringify(m810.list)==='[{"mn":800,"unit":"07","kind":"labour"}]' && m800 && JSON.stringify(m800.list)==='[{"mn":810,"unit":"09","kind":"pony"}]', 'each drone is told who else is on shift here: its unit and kind (never itself)');
  k0=sent.length; W.__droneTick(); await wait(300);
  ok(!mt(k0,810).length, '...not again till somethin\' changes (or two minutes on)');

  // ── 1. not yet: too early in the shift, a job too lately, off its post ──
  let d=ready(810), now=Date.now();
  d.since=now-5*MIN; ok(P().dpQuiet(d,now)===false && !d.prog, 'five minutes into its shift: no program yet');
  d=ready(810); d.quietAt=now-1*MIN; ok(P().dpQuiet(d,now)===false && !d.prog, 'a job a minute ago: no program yet');
  d=ready(810); move(810,5,5); ok(P().dpQuiet(d,Date.now())===false && !d.prog, 'off its post: no program');
  move(810,32,4);
  d=ready(810); d.progNext=Date.now()+10*MIN; ok(P().dpQuiet(d,Date.now())===false && !d.prog, 'one asked for lately: not again yet');

  // ── 2. a quiet stretch: the program loads ──
  chatBy(810,'This unit is ready.');   // (its mouth on shift: the program's, so the lull doesn't hold it back)
  await wait(100);
  d=ready(810); let k=sent.length;
  const went=P().dpQuiet(d,Date.now());
  await wait(1500);
  ok(went===true && d.prog && d.prog.until>Date.now()+1.5*MIN && d.prog.until<=Date.now()+18*MIN, 'a quiet stretch at its post, twenty minutes in: the program loads (held from work till it\'s done: two minutes at the least, eighteen at most; '+(d.prog?Math.round((d.prog.until-Date.now())/MIN):0)+' min here)');
  ok(d.progNext>Date.now()+40*MIN, '...and not asked again for most of an hour');
  const bz=busy(k,810);
  ok(bz.some(m=>m.on===true&&m.why==='program'), '...its Companion told it\'s busy with the program (its mouth stays shut, its screen says so)');
  const und=hyp(k,810,'under')[0];
  ok(und && und.session==='Drone Quiet Stretch' && und.level==='fun', 'the drone set\'s session: Drone Quiet Stretch, Fun for a Trainee unit: '+JSON.stringify(und||{}).slice(0,120));
  const v1=voice(k,810);
  ok(v1[0]==="Unit 09, loadin'.", 'its first line in the farm\'s voice, its number filled in: '+(v1[0]||'').slice(0,90));
  // no new job while it runs
  d.nextJob=0; W.__droneTick(); await wait(100);
  ok(!d.job && d.prog, 'no new job while the program runs');
  // a second ask while it runs: nothin' new
  k=sent.length; ok(P().dpQuiet(d,Date.now())===true && !hyp(k,810,'under').length, '...and askin\' again while it runs starts nothin\' new');

  // ── 3. the session runs its course: back to work ──
  for (let g=0; g<30 && d.prog; g++) await wait(1000);
  const v2=voice(k,810), w2=words(k,810);
  ok(v2.includes("You're a pony trainer drone, Unit 09.") && v2.includes('Back to work, Unit 09.'), 'its kind\'s program and its wake, {kind} and {unit} filled in: '+v2.join(' / ').slice(0,160));
  ok(!d.prog && busy(k,810).some(m=>m.on===false&&m.why==='program'), 'the session\'s done: back to work (busy off), no waitin\' out the clock');
  ok(/Program loaded\. Unit 09 goes back to its post a little further down \(Fun, session 8/.test(w2), '...and told so: '+(w2.match(/🤖 Program loaded[^|]*/)||[''])[0].slice(0,120));
  ok(L().mods.conditioning.people['810'].total===8, '...and it counts as one of their sessions');

  // ── 4. its keyholder ends one early ──
  L().people['810'].hypRest=0;
  d=ready(810); P().dpQuiet(d,Date.now()); await wait(600);
  ok(d.prog, 'another quiet stretch: the program loads again');
  k=sent.length; await say(221397,'?hyp stop Dash',1200);
  ok(!d.prog && busy(k,810).some(m=>m.on===false&&m.why==='program'), '?hyp stop: the program\'s done, and it\'s back to work (busy off)');
  ok(Math.abs(d.quietAt-Date.now())<5000, '...its quiet stretch starts over');
  // restin' after it: not again by itself
  d=ready(810); ok(P().dpQuiet(d,Date.now())===false && !d.prog, 'restin\' after a session: the program doesn\'t start another by itself');

  // ── 5. deeper as its rank climbs, never deeper than they allow ──
  L().people['810'].hypRest=0;
  file(810).kinds.pony.best=2;   // (Senior unit, once made, kept)
  d=ready(810); k=sent.length; P().dpQuiet(d,Date.now()); await wait(900);
  let u2=hyp(k,810,'under')[0];
  ok(u2 && u2.level==='deep', 'a Senior unit: Deep');
  await say(221397,'?hyp stop Dash',900);
  L().people['810'].hypRest=0; L().mods.conditioning.people['810'].max='fun';
  d=ready(810); k=sent.length; P().dpQuiet(d,Date.now()); await wait(900);
  u2=hyp(k,810,'under')[0];
  ok(u2 && u2.level==='fun', '...but never deeper than they allow (?depth fun)');
  await say(221397,'?hyp stop Dash',900);
  L().people['810'].hypRest=0; L().mods.conditioning.people['810'].max='deep';

  // ── 6. no ?hypno: never ──
  d=ready(800); move(800,20,20); const dp=D().get(800); dp.post=null;
  k=sent.length; const no=P().dpQuiet(dp,Date.now()); await wait(600);
  ok(no===false && !dp.prog && !hyp(k,800,'under').length, 'a drone without ?hypno on: the program never loads by itself');

  // ── 7. their own switch: never by itself ──
  L().people['810'].hypOften='never';
  d=ready(810); ok(P().dpQuiet(d,Date.now())===false && !d.prog, 'their own "never by itself": no program');
  delete L().people['810'].hypOften;

  // ── 8. ?hyp on a drone on shift: the drone set ──
  L().people['810'].hypRest=0;
  k=sent.length; await say(221397,'?hyp Dash',1200);
  u2=hyp(k,810,'under')[0];
  ok(u2 && u2.session==='Drone Quiet Stretch', '?hyp on a drone on shift runs the drone set: '+(u2&&u2.session));
  await say(221397,'?hyp stop Dash',900);
  L().people['810'].hypRest=0;
  k=sent.length; await say(221397,'?hyp Dash fun session Drone Shift End',1200);
  u2=hyp(k,810,'under')[0];
  ok(u2 && u2.session==='Drone Shift End', '...or one of its sessions by name (Drone Shift End)');
  await say(221397,'?hyp stop Dash',900);
  // a cow off shift: never a drone block
  L().people['620'].hypRest=0;
  k=sent.length; await say(620,'?hyp me',1200);
  u2=hyp(k,620,'under')[0];
  ok(u2 && !/drone/i.test(u2.session||'') && !voice(k,620).some(t=>/\bunit\b|program/i.test(t)), 'anybody off shift: never the drone set ('+(u2&&u2.session||'the plain shape')+')');
  await say(620,'?wake',900);

  // ── 9b. a drone clocks off: the others are told ──
  let k9=sent.length; ext(800,'drone',{on:false,why:'off'}); await wait(300); W.__droneTick(); await wait(400);
  const m9=toExt(k9,810,'drone').filter(m=>m.do==='mates').pop();
  ok(m9 && Array.isArray(m9.list) && !m9.list.length, 'Spark clocks off: Dash\'s screen is told nobody else is on shift');

  // ── 9. its number, on shift: Standby practice ──
  const s0=val(810,'pony','standby');
  k=sent.length; chatBy(620,'Unit 09, over here'); await wait(300);
  ok(val(810,'pony','standby')===s0, 'its number from somebody with no say over it: no practice');
  chatBy(221397,'Unit 09. Hold.'); await wait(300);
  const s1=val(810,'pony','standby');
  ok(s1>s0, 'its number from a proprietor, on shift: Standby practice ('+s0+' → '+s1+')');
  ok(!toExt(k,810,'hypno').some(m=>m.do==='compel'), '...and never the off-shift trigger');
  chatBy(700,'unit 9'); await wait(300);
  ok(val(810,'pony','standby')===s1, '...not again for ten minutes, even from its owner');
  file(810).sbyAt=Date.now()-11*MIN;
  chatBy(700,'unit 9'); await wait(300);
  ok(val(810,'pony','standby')>s1, 'ten minutes on: its owner\'s word counts too');

  ok(!warns.some(w=>/drone|conditioning|hypno/i.test(w)), 'no errors: '+warns.filter(w=>/drone|conditioning|hypno/i.test(w)).join(' | ').slice(0,300));
  out(fails ? 'FAILED '+fails : 'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
