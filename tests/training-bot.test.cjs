// TRAINING PATHS ON THE FARM (Dec 8, drones step 2: bot 11c-training.js, shared/training.js). Laynie: "training paths for
// ponies, kittens, puppies and the like, built on their hypno conditioning and corruption levels"; her answers: pony, pup,
// kitty and a cow path; second nature only with ?hypno on; cues only on the farm; the drones give the lessons; habit fades
// without practice; a keyholder can put them on a path. And "breeding nuggets should have no pregnancy caps while that
// drone visor is on".
//   • ?path: none yet (a suggestion for their kind), joinin', an owner settin' it, a stranger can't, off, rest
//   • a kennel trainer on shift fetches a pup on its path, walks them to the kennel, drills cues out of its own mouth
//   • by hand: an emote with the word passes; nothin' misses; stay, heel; the lesson ends and rests them
//   • habit: their Companion starts it (and that start isn't them finishin' it); capped at 79 without ?hypno
//   • second nature (?hypno on, tier 1+): the farm's give-in-or-fight; givin' in passes, fightin' it off costs
//   • ?safe ends a lesson; a habit nobody drills slips; ranks, and the body way past rank 3
//   • a breedin' nugget on shift: no litter cap, no egg cap
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Bessie"), "600":S(600,"Biscuit",{species:"pup"}), "700":S(700,"Keeper"), "800":S(800,"Spark",{species:"pony"}),
 "810":S(810,"Dash",{species:"pony",hypno:true}), "820":S(820,"Nugget",{fertile:true}), "830":S(830,"Brood",{fertile:true,broodWomb:true}),
 "900":S(900,"Kenny"), "999":S(999,"Stranger")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"trough-1":{X:20,Y:20}},
 zones:{track:{a:{X:30,Y:2},b:{X:36,Y:6},group:"track"},kennel:{a:{X:10,Y:1},b:{X:14,Y:5},group:"kennel"}},
 mods:{conditioning:{people:{"810":{max:"deep",sessions:{fun:7,deep:0,nhl:0},total:7,tier:2}}}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(500,22,22),at(600,3,20,{Ownership:{MemberNumber:700}}),at(700,5,22),at(800,26,4),at(810,22,12),at(820,24,24),at(830,25,25),at(900,12,3),at(999,16,16)];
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
const emoteBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Emote',Content:text});
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const pos=(mn)=>chars.find(c=>c.MemberNumber===mn).MapData.Pos;
const says=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='say');
const hyp=(k,mn,what)=>toExt(k,mn,'hypno').filter(d=>!what||d.do===what);
const T=(mn)=>W.__trainOf(mn), PR=(mn,p)=>T(mn).paths[p];
const lesson=(mn)=>W.__lessons().get(mn);
const D=()=>W.__drones();
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };   // (the walk to the kennel keeps them 'busy with the farm' 95 s)
// the open cue's own way of bein' done
function doIt(mn, o, drone){
  const c=o.cue;
  if (c.check==='heel'){ const p=pos(drone); move(mn,p.X+1,p.Y); return; }
  if (c.check==='stay') return;
  if (c.check==='speak'){ emoteBy(mn,'*'+'Biscuit lets out a happy woof.'); return; }
  emoteBy(mn,'*Biscuit does it: '+c.words[0]+', just like that.');
}

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Laynie","Bessie","Biscuit","Keeper","Spark","Dash","Nugget","Brood","Kenny","Stranger"].forEach((nm,i)=>chars[i+1].Name=nm); chars[0].Name='Farmhand';
  for (const mn of [221397,500,600,700,800,810,820,830,900,999]) ext(mn,'hello',{ver:'0.101.0'});
  await wait(800);

  // ── 1. ?path ──
  let k=sent.length; await say(600,'?path');
  ok(/not on a trainin' path yet/.test(words(k,600)) && /\?path pup/.test(words(k,600)), 'Biscuit, a pup, isn\'t on a path: the farm girl says which paths there are, and that hers is the pup path');
  k=sent.length; await say(600,'?path pup');
  ok(T(600) && T(600).path==='pup' && T(600).by===600 && /pup path: Stray/.test(words(k,600)), '?path pup: she\'s on it, a Stray for now');
  k=sent.length; await say(999,'?path Biscuit kitty');
  ok(T(600).path==='pup' && /owner or a lover/.test(words(k,999)), 'a stranger can\'t put her on another path');
  k=sent.length; await say(700,'?path Biscuit kitty');
  ok(T(600).path==='kitty' && T(600).by===700 && /kitty path/.test(words(k,600)), 'her owner can: Keeper puts her on the kitty path, and she\'s told');
  k=sent.length; await say(700,'?path Biscuit pup');
  ok(T(600).path==='pup' && PR(600,'kitty'), '...and back on the pup path; the kitty path\'s progress is kept');
  k=sent.length; await say(600,'?path rest 3');
  ok(T(600).restUntil>Date.now()+2.9*3600000 && /3 hours/.test(words(k,600)), '?path rest 3: the drones leave her be three hours');
  await say(600,'?path ready');
  ok(!(T(600).restUntil>Date.now()), '?path ready: back on their list');
  await say(810,'?path pony');
  ok(T(810).path==='pony', 'Dash goes on the pony path');
  const st=W.__trainState(600);
  ok(st.path==='pup' && st.rankName==='Stray' && st.cues.length===11 && st.cues.every(c=>c.v===0&&c.stage==='hand') && st.cap===79, 'what her Companion gets: the pup path, Stray, eleven cues all by hand (held poses and the beg, step 5), cues stop at 79 (no ?hypno)');
  ok(W.__trainState(500).path==='' && W.__trainState(500).suggest==='cow' && W.__trainState(500).paths.length===4, 'Bessie, not on a path: the four paths, the cow path suggested');

  // ── 2. a kennel trainer fetches her ──
  ext(900,'drone',{on:true,kind:'kennel',unit:'04'}); await wait(300);
  const kenny=()=>D().get(900);
  ok(kenny() && kenny().type==='kennel', 'Kenny clocks in as a kennel trainer (Unit 04)');
  await wait(5600);   // (walked to its post first)
  kenny().nextJob=0; await say(600,'*wags');   // (she's been talkin': at the keyboard)
  k=sent.length; await tick();
  ok(kenny().job && kenny().job.kind==='train' && kenny().job.t===600 && kenny().job.path==='pup' && lesson(600), 'Kenny\'s next job: a lesson for Biscuit, the only pup on the path and at the keyboard');
  ok(says(k,900).some(d=>d.key==='train.go'&&d.now===true&&d.vars.t==='Biscuit'&&d.vars.a==='pup'), '...out of its own mouth, right away: off to fetch her ("pup")');
  ok(/lesson/.test(String(W.__farmBusy(600)||'')), '...she\'s busy with the farm now: no traps or reins in the middle of a lesson');
  ok(kenny().job.cues.length>=3 && kenny().job.cues.length<=4, '...three or four cues for the lesson: '+kenny().job.cues.join(' '));
  // beside her
  move(900,4,20); k=sent.length; await tick(); await wait(2800);
  ok(says(k,900).some(d=>d.key==='train.take') && kenny().job.step==='walk', 'beside her: it clips a leash on');
  const ld=toExt(k,600,'lead');
  ok(ld.length && ld[0].X>=10 && ld[0].X<=14 && ld[0].Y>=1 && ld[0].Y<=5 && /Unit 04/.test(ld[0].why), '...and walks her to the kennel ('+JSON.stringify(ld[0]||{})+')');
  move(600,11,2); move(900,12,2); k=sent.length; await tick();
  ok(says(k,900).some(d=>d.key==='train.start') && kenny().job.step==='drill', 'in the kennel: the lesson begins');

  // ── 3. by hand ──
  kenny().job.next=0; k=sent.length; await tick();
  let o=lesson(600).open;
  ok(o && o.stage==='hand' && says(k,900).some(d=>d.key==='train.cue'&&d.vars.c===o.cue.say), 'the first cue: "'+(o&&o.cue.say)+'", by hand');
  const id1=o.id; let k2=sent.length;
  if (o.cue.check==='stay'){ o.until=Date.now()-1; await tick(); } else { doIt(600,o,900); if (o.cue.check==='heel'){ o.until=Date.now()-1; await tick(); } }
  ok(!lesson(600).open && PR(600,'pup').cues[id1].v===10 && says(k2,900).some(d=>d.key==='train.pass'), 'she does it: a pass, ten points into "'+o.cue.say+'", and the drone\'s click and praise');
  ok(W.__trainState(600).cues.find(c=>c.id===id1).v===10, '...her Companion shows it');
  // a miss
  kenny().job.next=0; await tick(); o=lesson(600).open;
  if (o.cue.check==='stay'){ move(600,13,3); }   // (a stay she breaks)
  if (o.cue.check==='heel'){ move(600,10,5); move(900,14,1); }
  const id2=o.id, was2=(PR(600,'pup').cues[id2]||{}).v||0; k2=sent.length;
  o.until=Date.now()-1; await tick();
  ok(says(k2,900).some(d=>d.key==='train.miss') && PR(600,'pup').cues[id2].v===Math.max(0,was2-4), 'she does nothin\' with "'+o.cue.say+'": a miss, the drone\'s word on it, and a little taken back');
  // the habit text, the emote that isn't about the cue
  // the lesson ends
  kenny().job.i=kenny().job.cues.length; kenny().job.next=0; k=sent.length; await tick();
  ok(says(k,900).some(d=>d.key==='train.done') && !lesson(600) && !kenny().job && PR(600,'pup').lessons===1 && PR(600,'pup').last>Date.now()-5000, 'the lesson\'s done: dismissed, one lesson on her record, rested from now');
  kenny().nextJob=0; await tick();
  ok(!kenny().job, '...and Kenny doesn\'t take her again straight off (twenty minutes\' rest)');

  // ── 4. habit ──
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:50,at:Date.now()};
  PR(600,'pup').last=0; kenny().nextJob=0; unled(); await say(600,'*pants');
  await tick(); ok(kenny().job && kenny().job.t===600, 'a new lesson, every cue at 50: habit');
  move(900,12,3); await tick(); await wait(2800); move(600,11,3); await tick();
  // a word cue for this one
  kenny().job.cues=['sit']; kenny().job.i=0; kenny().job.next=0; k=sent.length; await tick();
  o=lesson(600).open; await wait(2100);
  const hb=hyp(k,600,'habit');
  ok(o && o.stage==='habit' && hb.length===1 && /Biscuit/.test(hb[0].text) && hb[0].pose && hb[0].pose.lower==='Kneel', '"Sit" is habit: her Companion\'s told to start it, kneelin\', with a line of her body beginnin\' it');
  emoteBy(600,'*'+hb[0].text);
  ok(lesson(600).open && lesson(600).open.id==='sit', '...that line, posted as her own, isn\'t her finishin\' it');
  emoteBy(600,'*Biscuit plants her bottom and sits, tail swishin\'.');
  ok(!lesson(600).open && PR(600,'pup').cues.sit.v===57, '...she finishes it: seven more (habit\'s slower goin\')');
  // the cap without ?hypno
  PR(600,'pup').cues.sit.v=76; kenny().job.cues=['sit','sit']; kenny().job.i=1; kenny().job.next=0; await tick();
  emoteBy(600,'*Biscuit sits.');
  ok(PR(600,'pup').cues.sit.v===79, 'without ?hypno a cue stops at 79: habit, never second nature');
  kenny().job.next=0; await tick();   // (the lesson's done)

  // ── 5. ?safe ──
  PR(600,'pup').last=0; kenny().nextJob=0; unled(); await say(600,'*yips'); await tick();
  ok(lesson(600), 'another lesson starts');
  W.__addons('safe',600);
  ok(!lesson(600) && !kenny().job, '?safe: the lesson\'s over at once, Kenny\'s let go of the job');

  // ── 6. second nature (Dash: ?hypno on, conditioning tier 2) ──
  ext(800,'drone',{on:true,kind:'pony',unit:'03'}); await wait(300);
  const spark=()=>D().get(800);
  for (const c of W.__trainState(810).cues) PR(810,'pony').cues[c.id]={v:85,at:Date.now()};
  ok(W.__trainState(810).cap===100, 'Dash has ?hypno on and tier 2: her cues can go all the way');
  spark().nextJob=0; unled(); await say(810,'*stamps'); await tick();
  ok(spark().job && spark().job.t===810 && spark().job.path==='pony', 'the pony trainer takes Dash');
  move(800,23,12); await tick(); await wait(2800); move(810,31,3); move(800,32,3); await tick();
  spark().job.cues=['halt','trot']; spark().job.i=0; spark().job.next=0; k=sent.length; await tick(); await wait(1700);
  o=lesson(810).open;
  const cp=hyp(k,810,'compel');
  ok(o && o.stage==='second' && cp.length===1 && cp[0].id==='train:pony:halt' && cp[0].by===800 && /Unit 03 says "Halt"/.test(cp[0].why) && cp[0].instructions[0].type==='farmhand-train.trick' && /Dash/.test(cp[0].instructions[0].arguments.options.text),
    '"Halt" is second nature: it reaches in like the farm\'s triggers, from Unit 03, with a line of her doin\' it');
  emoteBy(810,'*'+cp[0].instructions[0].arguments.options.text);
  ok(lesson(810).open, '...her own line of it doesn\'t settle it: her answer does');
  k=sent.length; ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:halt',name:'Halt',resisted:false}); await wait(300);
  ok(!lesson(810).open && PR(810,'pony').cues.halt.v===90 && says(k,800).some(d=>d.key==='train.auto'), 'she gives in: a pass, five more, the trainer\'s pleased');
  spark().job.next=0; k=sent.length; await tick(); await wait(1700);
  ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:trot',name:'Trot',resisted:true}); await wait(300);
  ok(PR(810,'pony').cues.trot.v===82 && says(k,800).some(d=>d.key==='train.fought'), 'she fights "Trot" off: three back, resistance logged');
  L().people['810'].hypno=false; spark().job.cues.push('gallop'); spark().job.next=0; await tick();
  ok(lesson(810).open && lesson(810).open.stage==='habit', 'with ?hypno off, a second-nature cue is only habit');
  L().people['810'].hypno=true; lesson(810).open.until=0; await tick();

  // ── 7. ranks, and the two ways up ──
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:35,at:Date.now()};
  let s6=W.__trainState(600);
  ok(s6.rank===2 && s6.rankName==='Heeler', 'cues averagin\' 35: a Heeler (rank 3)');
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:50,at:Date.now()};
  s6=W.__trainState(600);
  ok(s6.rank===2 && /hypno on and conditioning tier 1, or corruption 30/.test(s6.next), '...averagin\' 50 isn\'t enough past rank 3 without the mind way or the body way: '+s6.next);
  L().people['600'].corr=35;
  ok(W.__trainState(600).rank===3 && W.__trainState(600).rankName==='Good dog', '...corruption 35 is the body way: a Good dog');
  // a rank gained in a lesson is told
  L().people['600'].corr=0;
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:11.5,at:Date.now()};
  PR(600,'pup').best=0; PR(600,'pup').last=0; kenny().nextJob=0; unled(); await say(600,'*waits'); await tick();
  move(900,12,4); await tick(); await wait(2800); move(600,11,4); await tick();
  kenny().job.cues=['sit']; kenny().job.i=0; kenny().job.next=0; await tick(); await wait(2100);
  k=sent.length; emoteBy(600,'*Biscuit sits right down.'); await wait(6600);
  ok(PR(600,'pup').best===1 && /moved on, sugar: House-broke/.test(words(k,600)), 'a pass that lifts her average past 12: she\'s told she\'s made House-broke');
  ok(sent.slice(k).some(([e,d])=>d&&(d.Type==='Emote'||d.Type==='Action'||d.Type==='Hidden')&&/House-broke/.test(JSON.stringify(d))), '...and the farm hears of it');
  kenny().job.next=0; await tick();

  // ── 8. a habit nobody drills slips ──
  const day=86400000;
  PR(600,'pup').cues.beg={v:50,at:Date.now()-4*day};
  W.__trainFade();
  ok(PR(600,'pup').cues.beg.v===46, 'a habit left four days slips back four');
  W.__trainFade();
  ok(PR(600,'pup').cues.beg.v===46, '...only once a day');
  PR(600,'pup').cues.beg.v=41; PR(600,'pup').cues.beg.fade=Date.now()-day-1; k=sent.length; W.__trainFade(); await wait(300);
  ok(PR(600,'pup').cues.beg.v===37 && /gone rusty/.test(words(k,600)), '...below habit she\'s told it\'s gone rusty');
  PR(600,'pup').cues.speak={v:90,at:Date.now()-30*day}; W.__trainFade();
  ok(PR(600,'pup').cues.speak.v===90, 'second nature stays, however long');
  PR(600,'pup').cues.paw={v:30,at:Date.now()-30*day}; W.__trainFade();
  ok(PR(600,'pup').cues.paw.v===30, 'and a by-hand cue doesn\'t slip');

  // ── 8b. hypno does its share (Conditioning, through the add-on api) ──
  ok(W.__trainSecond(810)===11, 'Dash has eleven pony cues gone second nature: Conditioning counts each as two sessions toward a tier ('+W.__trainSecond(810)+')');
  const before=JSON.parse(JSON.stringify(PR(810,'pony').cues)); k=sent.length;
  const planted=W.__trainPlant(810,'nhl'); await wait(3400);
  ok(planted.length===3 && planted.includes('gallop') && planted.includes('trot') && planted.every(id=>PR(810,'pony').cues[id].v===Math.min(100,before[id].v+10)) && /sank in deeper/.test(words(k,810)),
    'a No human left session sinks three of her rawest cues deeper (a lesson under: double), and she\'s told: '+planted.join(' '));
  ok(W.__trainPlant(600,'fun').length===2, 'a fun session sinks two');

  // ── 9. ?path off ──
  k=sent.length; await say(600,'?path off');
  ok(T(600).path==='' && PR(600,'pup').cues.beg && /stays in you/.test(words(k,600)), '?path off: off it, everything learned kept');

  // ── 10. a breedin' nugget on shift: no pregnancy caps ──
  const N=W.__nugget;
  ok(N.litterMax(820)===cfg.HYPER_MAX && N.eggMax(820)===cfg.EGG_MAX && !N.noCaps(820), 'Nugget, not on shift: the farm\'s caps, a litter of '+cfg.HYPER_MAX+', '+cfg.EGG_MAX+' eggs');
  ext(820,'drone',{on:true,kind:'nugget',unit:'09'}); await wait(300);
  ok(N.noCaps(820) && N.litterMax(820)===Infinity && N.eggMax(820)===Infinity, 'on shift as a breedin\' nugget: no litter cap, no egg cap');
  const now=Date.now();
  W.__prodOf(820).preg={since:now-3*day,due:now+20*day,sires:[600],count:cfg.HYPER_MAX,warned:false,kind:'cow'};
  const r1=W.__roll(820,600,300);
  ok(r1==='more' && W.__prodOf(820).preg.count===cfg.HYPER_MAX+1, 'carryin\' a full litter three days along, the same stud again: it takes, and the litter goes past '+cfg.HYPER_MAX+' ('+r1+', '+W.__prodOf(820).preg.count+')');
  W.__prodOf(830).preg={since:now-3*day,due:now+20*day,sires:[600],count:cfg.HYPER_MAX,warned:false,kind:'cow'};
  W.__roll(830,600,300);
  ok(W.__prodOf(830).preg.count===cfg.HYPER_MAX, 'a Brood Womb that isn\'t a nugget on shift still stops at '+cfg.HYPER_MAX);
  L().people['820'].fertile=false;
  ok(W.__roll(820,600,300)===null, 'her own Fertile switch off: nothin\' takes, nugget or not');
  ext(820,'drone',{on:false,why:'off'}); await wait(300);
  ok(!N.noCaps(820) && N.litterMax(820)===cfg.HYPER_MAX, 'off shift: the caps are back');

  ok(!warns.some(w=>/lesson|trainin|drones:/.test(w)), 'no errors: '+warns.filter(w=>/lesson|trainin|drones:/.test(w)).join(' | '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
