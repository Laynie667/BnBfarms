// CORRECTIONS, MANNERS, HELD POSES, BEGGING AND ANIMAL SPEECH ON THE FARM (Dec 8, drones step 5 batch 2: bot
// 11g-train-correct.js, 11c-training.js, shared/training.js). Laynie: "Do what feels right, completely and fill in the
// gaps as you please"; what she said yes to: corrections Gentle by default for anyone on a path, told the first time how
// to change it, Firm only by their pick, spank/paddle/crop/impact/pain limits switch them off; the chest and udders a
// tick-box, off by default; never the face, head or neck; only in a lesson; a counted set for fightin' a cue, three a day;
// a rosy rear that fades over an hour; manners from the middle ranks, owner or proprietor comin' in, one every 10 minutes
// at most; animal speech at the top rank, its own switch, off by default.
//   • ?path corrections / chest / sounds, and limits that lock them
//   • a miss: the drone's word, then the game's own spank from the drone's own hands (Gentle: the hand; Firm: the crop),
//     the rear and thighs only; the rosy rear goes to the pupil's Companion; the first one tells them how to change it
//   • a held pose: said, then held; movin' off it is a sloppy pose, a tap on the thigh (or the chest, with the tick-box)
//   • a beg: in words or sounds, and a treat line
//   • fightin' a cue on Firm: a counted set, counted out loud, a wrong count starts over, twice at most; three a day,
//     then two swats; Gentle: two swats
//   • manners: a thank you after a correction (or one more, at most every 10 minutes); kneelin' when an owner or a
//     proprietor comes in (or bein' on their knees); a slip owed at the next lesson
//   • limits: no swats at all, no rosy rear; ?safe ends a set at once
//   • the rank they've made stays theirs
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "600":S(600,"Biscuit",{species:"pup"}), "610":S(610,"Pippa",{species:"kitty",limits:"no spanking, nothing that causes pain"}),
 "630":S(630,"Tess",{species:"pup",limits:"leave my nipples alone"}), "700":S(700,"Keeper"),
 "800":S(800,"Spark",{species:"pony"}), "810":S(810,"Dash",{species:"pony",hypno:true}), "900":S(900,"Kenny")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"trough-1":{X:20,Y:20}},
 zones:{track:{a:{X:30,Y:2},b:{X:36,Y:6},group:"track"},kennel:{a:{X:10,Y:1},b:{X:14,Y:5},group:"kennel"}},
 mods:{conditioning:{people:{"810":{max:"deep",sessions:{fun:7,deep:0,nhl:0},total:7,tier:2}}}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,20,10),at(600,11,2,{Ownership:{MemberNumber:700}}),at(610,40,40),at(630,42,40),at(700,5,22),at(800,32,3),at(810,31,3),at(900,12,2)];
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
const emoteBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Emote',Content:text});
const chatBy=(mn,text)=>handlers.ChatRoomMessage({Sender:mn,Type:'Chat',Content:text});
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const charOf=(mn)=>chars.find(c=>c.MemberNumber===mn);
const says=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='say');
const swats=(k,mn)=>toExt(k,mn,'drone').filter(d=>d.do==='swat');
const rosy=(k,mn)=>toExt(k,mn,'rosy');
const T=(mn)=>W.__trainOf(mn), PR=(mn,p)=>T(mn).paths[p];
const lesson=(mn)=>W.__lessons().get(mn);
const D=()=>W.__drones(), C=()=>W.__trainCorr;
const tick=async(ms)=>{ W.__droneTick(); await wait(ms||250); };
const unled=()=>{ const st=W.__st(); if (st.leads) st.leads.clear(); };
const BODY_ONLY=/^(ItemButt|ItemLegs|ItemBreast|ItemNipples)$/;
// a lesson, straight to the drill: the drone takes this pupil (the only one free on its path), with these cues
async function drill(dmn, pmn, cues, others){
  for (const o of (others||[])) if (T(o)) T(o).restUntil=Date.now()+3600000;
  const d=D().get(dmn); d.nextJob=0; const T0=T(pmn); PR(pmn,T0.path).last=0; unled();
  await say(pmn,'*'+['waits','fidgets','looks up','shifts','sniffs','stretches','yawns','blinks','listens','perks up','settles'][Math.floor(Math.random()*11)]);
  // (an idle trainer may have fetched them already, between the test's own lessons: that one'll do)
  if (d.job && d.job.kind==='train' && d.job.t!==pmn) W.__addons('safe', d.job.t);
  // (a pony trainer times a lap after each lesson, and a kennel trainer walks or feeds its pets: routines batch 3)
  if (d.job && W.__dstable.STABLE_KINDS.has(d.job.kind)){ const j=d.job; d.job=null; W.__dstable.stableJobEnded(d,j); }
  const began=(d.job && d.job.kind==='train' && d.job.t===pmn) || W.__trainStart(d);
  if (process.env.DBG && !(began && d.job && d.job.t===pmn)) out('DBG drill', began, d.job && d.job.t, JSON.stringify(lesson(pmn)||null), W.__farmBusy(pmn), T(pmn).restUntil>Date.now());
  ok(began && d.job && d.job.t===pmn, '  (a lesson: '+dmn+' takes '+pmn+')');
  d.job.step='drill'; d.job.cues=cues; d.job.i=0; d.job.next=0; d.job.owedDone=true;
  return d;
}
const cueNow=async(d)=>{ d.job.next=0; await tick(); return lesson(d.job.t).open; };
const close=async(mn)=>{ const o=lesson(mn).open; o.until=Date.now()-1; await tick(); };
const finish=async(d)=>{ if (d.job) d.job.i=d.job.cues.length; for (let i=0;i<5&&d.job;i++){ d.job.next=0; if (lesson(d.job.t)&&lesson(d.job.t).open) lesson(d.job.t).open.until=0; await tick(); } };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Farmhand","Laynie","Biscuit","Pippa","Tess","Keeper","Spark","Dash","Kenny"].forEach((nm,i)=>chars[i].Name=nm);
  for (const mn of [221397,600,610,630,700,800,810,900]) ext(mn,'hello',{ver:'0.106.0'});
  await wait(800);

  // ── 1. the settings ──
  await say(600,'?path pup'); await say(610,'?path kitty'); await say(630,'?path pup'); await say(810,'?path pony');
  let st=W.__trainState(600);
  ok(st.correct==='gentle' && st.want==='gentle' && !st.locked && st.chest===false && st.speech===false && st.speaks===false && st.noise==='woof',
    'Biscuit on the pup path: corrections Gentle by default, the chest off, animal speech off (her sound: woof)');
  ok(st.cues.length===11 && st.cues.some(c=>c.id==='pretty') && st.cues.some(c=>c.id==='downstay') && st.cues.some(c=>c.id==='display'), '...her path has the held poses now: Sit pretty, Display, Down stay');
  let k=sent.length; await say(600,'?path corrections');
  ok(/Corrections: Gentle/.test(words(k,600)) && /firm/.test(words(k,600)), '?path corrections: what they are, and the three ways');
  k=sent.length; await say(600,'?path corrections firm');
  ok(T(600).correct==='firm' && W.__trainState(600).correct==='firm' && /Firm it is/.test(words(k,600)), '?path corrections firm: Firm, by her own pick');
  k=sent.length; await say(600,'?path corrections gentle');
  ok(T(600).correct==='gentle' && /Gentle/.test(words(k,600)), '...and back to Gentle');
  st=W.__trainState(610);
  ok(st.correct==='off' && st.locked===true && C().corrMode(610)==='off', 'Pippa\'s limits say no spanking and no pain: her corrections are off, and locked');
  k=sent.length; await say(610,'?path corrections firm');
  ok(C().corrMode(610)==='off' && /limits switch corrections off/.test(words(k,610)), '...askin\' for Firm doesn\'t change that');
  k=sent.length; await say(600,'?path chest on');
  ok(T(600).chest===true && C().corrChestOn(600) && /flick to the nipples/.test(words(k,600)), '?path chest on: a sloppy pose can earn a flick to the nipples (she\'s a pup)');
  k=sent.length; await say(630,'?path udders on');
  ok(!T(630).chest && /rule out the chest/.test(words(k,630)) && W.__trainState(630).chestLocked===true, 'Tess\'s limits leave her nipples alone: the chest stays off');
  k=sent.length; await say(600,'?path sounds on');
  ok(T(600).speech===true && W.__trainState(600).speech===true && W.__trainState(600).speaks===false && /Nothing but a dog/.test(words(k,600)), '?path sounds on: switched on, and it takes hold at the top rank, Nothing but a dog');
  k=sent.length; await say(600,'?path');
  ok(/Corrections: Gentle, chest and udders too/.test(words(k,600)) && /Animal speech: on once you're Nothing but a dog/.test(words(k,600)), '?path shows it all');

  // ── 2. a miss: the drone's word, then the game's own spank, Gentle ──
  ext(900,'drone',{on:true,kind:'kennel',unit:'04'}); await wait(5800);
  move(900,12,2); move(600,11,2);
  let d=await drill(900,600,['sit','beg','pretty','pretty','downstay'],[610,630]);
  let o=await cueNow(d);
  ok(o && o.id==='sit', 'the first cue: Sit');
  k=sent.length; await close(600); await wait(2400);
  const sw=swats(k,900);
  ok(says(k,900).some(x=>x.key==='train.miss') && sw.length===1 && sw[0].key==='corr.gentle' && sw[0].t===600 && sw[0].act.name==='Spank' && BODY_ONLY.test(sw[0].act.group) && /^(ItemButt|ItemLegs)$/.test(sw[0].act.group),
    'she misses it: the drone says so, then its hand lands, the game\'s own spank, on her '+(sw[0]&&sw[0].vars.z)+' ('+(sw[0]&&sw[0].act.group)+')');
  ok(/^(rump|ass|sit spot|left thigh|right thigh)$/.test(sw[0].vars.z) && sw[0].vars.t==='Biscuit' && sw[0].vars.a==='pup', '...the rear or a thigh, nowhere else');
  const r1=rosy(k,600);
  ok(r1.length===1 && Math.abs(r1[0].add-0.07)<1e-9, '...and her Companion\'s told: her rear warms a little (0.07)');
  await wait(2700);
  ok(/That was a correction, sugar/.test(words(k,600)) && /Gentle/.test(words(k,600)) && /corrections off/.test(words(k,600)) && T(600).corrTold, '...the first one: she\'s told what it was and how to switch it off or up');
  k=sent.length;
  // ── 3. a beg: words or sounds, and the treat ──
  o=await cueNow(d);
  ok(o.id==='beg' && o.cue.check==='beg', 'Beg is a beg now: words, or her sounds');
  emoteBy(600,'*Biscuit lets out a hopeful little whine, wigglin\' all over.'); await wait(200);
  ok(!lesson(600).open && says(k,900).some(x=>x.key==='train.begged') && PR(600,'pup').cues.beg.v===10, '...a hopeful whine does it: a pass, and the treat line');
  // ── 4. a held pose ──
  k=sent.length; o=await cueNow(d);
  ok(o.id==='pretty' && o.cue.check==='hold', 'Sit pretty: a held pose');
  emoteBy(600,'*Biscuit sits pretty, paws tucked up.'); await wait(100);
  ok(lesson(600).open && lesson(600).open.heard && lesson(600).open.until>=Date.now()+7000, '...she does it: heard, and now it has to be held (the window\'s at least 8 more seconds)');
  const R0=Math.random; Math.random=()=>0.9;   // (not the chest this time)
  move(600,11,3); await tick(); Math.random=R0; await wait(600);
  const tap=swats(k,900);
  ok(!lesson(600).open.heard && lesson(600).open.sloppy===1 && tap.length===1 && tap[0].key==='corr.tap' && tap[0].act.group==='ItemLegs' && /thigh/.test(tap[0].vars.z), '...she wanders off it: a sloppy pose, a tap on the thigh');
  ok(rosy(k,600).length===1 && Math.abs(rosy(k,600)[0].add-0.03)<1e-9, '...a little warmth for that too');
  emoteBy(600,'*Biscuit sits pretty again, still as a statue.'); await wait(100);
  k=sent.length; await close(600);
  ok(says(k,900).some(x=>x.key==='train.pass') && PR(600,'pup').cues.pretty.v===10, '...she puts it right and holds it: a pass');
  // the chest, with the tick-box
  k=sent.length; o=await cueNow(d);
  emoteBy(600,'*Biscuit sits pretty.'); await wait(100);
  Math.random=()=>0.1; move(600,12,3); await tick(); Math.random=R0; await wait(600);
  const ch=swats(k,900);
  ok(ch.length===1 && ch[0].key==='corr.chest' && ch[0].act.group==='ItemNipples' && ch[0].act.name==='Pinch' && ch[0].vars.z==='nipples' && !rosy(k,600).length, 'with the chest ticked, half the time: a flick to the nipples (a pinch, by hand), and her rear isn\'t warmed by it');
  await close(600); await wait(2600);   // (never put right: a miss, and its swat)
  // Firm: the crop
  T(600).correct='firm';
  k=sent.length; o=await cueNow(d); await close(600); await wait(2400);
  const fs1=swats(k,900);
  ok(o.id==='downstay' && fs1.length===1 && fs1[0].key==='corr.firm' && fs1[0].act.name==='SpankItem' && /^(ItemButt|ItemLegs)$/.test(fs1[0].act.group) && Math.abs(rosy(k,600)[0].add-0.12)<1e-9,
    'on Firm, a miss earns the heart crop (the game\'s spank with what it holds), and more warmth');
  d.job.next=0; await tick(); await tick();
  ok(!lesson(600), 'the lesson\'s done');

  // ── 5. fightin' a cue on Firm: a counted set ──
  ext(800,'drone',{on:true,kind:'pony',unit:'03'}); await wait(5800);
  for (const c of W.__trainState(810).cues) PR(810,'pony').cues[c.id]={v:85,at:Date.now()};
  T(810).correct='firm'; move(800,32,3); move(810,31,3);
  d=await drill(800,810,['halt','trot','walk']);
  k=sent.length; o=await cueNow(d); await wait(1700);
  ok(o.stage==='second', 'Dash, second nature: "Halt" reaches in');
  ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:halt',name:'Halt',resisted:true}); await wait(2500);
  let set=lesson(810).set;
  const st0=says(k,800).find(x=>x.key==='set.start');
  ok(set && set.n>=3 && set.n<=5 && st0 && st0.vars.k===['','','','three','four','five'][set.n] && C().setsToday(T(810))===1, 'she fights it off on Firm: a counted set of '+(set&&set.n)+', said out loud ("'+(st0&&st0.vars.k)+'"), one of today\'s three');
  await wait(1600);
  ok(/A counted set, sugar/.test(words(k,810)) && /one, thank you, Trainer/.test(words(k,810)), '...the first time, she\'s told how to count');
  set.n=3; set.next=0; k=sent.length; await tick();
  let s1=swats(k,800);
  ok(s1.length===1 && s1[0].key==='set.stroke' && s1[0].act.name==='SpankItem' && set.wait, 'the first stroke lands (the crop), and it waits for her count');
  chatBy(810,'One, thank you, Trainer.'); await wait(100);
  ok(set.i===1 && !set.wait, '"One, thank you, Trainer": counted');
  set.next=0; await tick(); k=sent.length;
  chatBy(810,'three!'); await wait(100);
  ok(set.i===0 && set.lost===1 && says(k,800).some(x=>x.key==='set.lost'), 'she says "three" on the second: lost count, from the top');
  set.next=0; await tick(); chatBy(810,'one'); await wait(50); set.next=0; await tick(); emoteBy(810,'*gasps out a two, thank you'); await wait(50);
  ok(set.i===2, '...one, and two in an emote');
  set.next=0; await tick(); k=sent.length; chatBy(810,'Three... thank you, Trainer'); await wait(100);
  ok(!lesson(810).set && says(k,800).some(x=>x.key==='set.done'&&x.vars.k==='three'), '"Three": the set\'s done, and the drone says so');
  ok(T(810).manners.kept===1, '...counted and thanked: that\'s good manners on her book');
  // silence, twice, then the drone finishes it
  for (const c of ['trot']) PR(810,'pony').cues[c]={v:85,at:Date.now()};
  d.job.next=0; await tick(); await wait(1700);
  ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:trot',name:'Trot',resisted:true}); await wait(2500);
  set=lesson(810).set;
  ok(set && C().setsToday(T(810))===2, 'she fights "Trot" too: another set, two today');
  for (let i=0;i<3;i++){ set.next=0; await tick(); set.until=0; k=sent.length; await tick(); }
  ok(!lesson(810).set && says(k,800).some(x=>x.key==='set.mercy'), 'she never counts: it starts over twice, then the drone counts the rest itself and it\'s over');
  // three a day: then two swats
  T(810).sets.n=3;
  d.job.cues[d.job.i]='gallop'; d.job.next=0; await tick(); await wait(1700);
  k=sent.length; ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:gallop',name:'Gallop',resisted:true}); await wait(2600);
  const dbl=swats(k,800);
  ok(!lesson(810).set && dbl.length===1 && dbl[0].key==='corr.double' && dbl[0].n===2 && dbl[0].act.group==='ItemButt', 'past three sets in a day: two swats instead');
  await wait(1500); await finish(d);

  // ── 6. manners: a thank you after a correction (from the third rank up) ──
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:35,at:Date.now()};
  T(600).correct='gentle';
  ok(W.__trainState(600).rank===2 && W.__trainState(600).manners===true, 'Biscuit\'s cues average 35: a Heeler, and her manners count now');
  move(900,12,2); move(600,11,2);
  d=await drill(900,600,['sit','sit','sit'],[610,630]);
  await cueNow(d); await close(600); await wait(2400);
  ok(lesson(600).thanks && lesson(600).thanks.until>Date.now(), 'a miss, a swat: and now a thank you\'s due');
  k=sent.length; chatBy(600,'Thank you, Unit 04.'); await wait(100);
  ok(!lesson(600).thanks && says(k,900).some(x=>x.key==='manners.thanks') && T(600).manners.kept===1, '"Thank you": the drone takes it, good manners on her book');
  await cueNow(d); await close(600); await wait(2400);
  lesson(600).thanks.until=0; k=sent.length; await tick(); await wait(2900);
  ok(T(600).manners.slipped===1 && says(k,900).some(x=>x.key==='manners.forgot') && swats(k,900).length===1 && T(600).mannersAt>Date.now()-10000, 'no thanks this time: "manners", and one more for it');
  ok(!lesson(600).thanks, '...and no thank you due for that one');
  await wait(4000); await cueNow(d); await close(600); await wait(2400);
  lesson(600).thanks.until=0; k=sent.length; await tick(); await wait(2900);
  ok(T(600).manners.slipped===2 && !swats(k,900).length, 'forgets again inside ten minutes: on her book, but nothin\' more for it');
  d.job.i=d.job.cues.length; d.job.next=0; await tick(); await tick();

  // ── 7. manners: an owner or a proprietor comes in ──
  await say(600,'*wags at nobody');
  handlers.ChatRoomSyncMemberJoin({Character:charOf(700)}); await wait(100);
  ok(C().mannersNow().has(600) && C().mannersNow().get(600).by===700, 'her owner Keeper comes in: she\'s got thirty seconds to kneel or greet him');
  ok(!C().mannersNow().has(810), '...Dash isn\'t his, and he\'s no proprietor');
  k=sent.length; emoteBy(600,'*Biscuit drops to her knees by the gate.'); await wait(1800);
  if (process.env.DBG) out('DBG kept', JSON.stringify(T(600).manners), C().mannersNow().has(600), JSON.stringify(sent.slice(k).map(([e,d])=>[e,d&&d.Type,d&&String(d.Content).slice(0,80)])));
  ok(!C().mannersNow().has(600) && T(600).manners.kept===2 && sent.slice(k).some(([e,d])=>d&&(d.Type==='Emote'||d.Type==='Hidden')&&/Biscuit/.test(JSON.stringify(d))&&/Keeper/.test(JSON.stringify(d))), 'she kneels: kept, and the farm says so');
  handlers.ChatRoomSyncMemberJoin({Character:charOf(700)}); await wait(100);
  ok(!C().mannersNow().has(600), 'he steps out and back in within ten minutes: no fuss');
  // a proprietor walks in; she does nothin'
  T(600).mannersAt=0; await say(600,'*chews a toy');
  handlers.ChatRoomSyncMemberJoin({Character:charOf(221397)}); await wait(100);
  ok(C().mannersNow().has(600) && !C().mannersNow().has(610), 'Laynie, a proprietor, comes in: Biscuit owes her a greetin\' (Pippa\'s still a Stray: not yet)');
  k=sent.length; C().mannersResolve(600); await wait(200);
  ok(T(600).owed===1 && T(600).manners.slipped===3 && /didn't kneel or greet them/.test(words(k,600)) && /settled at your next lesson/.test(words(k,600)), '...she doesn\'t: a slip, and it\'s owed at her next lesson');
  // kneelin' without a word counts
  C().mannersNow().set(600,{by:221397,until:Date.now()}); charOf(600).ActivePose=['Kneel'];
  C().mannersResolve(600); charOf(600).ActivePose=[];
  ok(T(600).manners.kept===3, 'already on her knees when somebody comes in: that counts');
  // owed, at the next lesson
  move(900,12,2); move(600,11,2);
  d=await drill(900,600,['sit']); d.job.owedDone=false;
  k=sent.length; d.job.next=0; await tick(); await wait(3200);
  ok(says(k,900).some(x=>x.key==='manners.owed') && swats(k,900).length===1 && !T(600).owed && !lesson(600).open, 'her next lesson starts with what\'s owed, before the first cue');
  d.job.next=0; await tick(); ok(lesson(600).open, '...then the lesson goes on');
  await close(600); await wait(2400); await finish(d);

  // ── 8. limits: no swats at all ──
  T(610).restUntil=0; for (const c of W.__trainState(610).cues) PR(610,'kitty').cues[c.id]={v:0,at:0};
  move(900,40,41); move(610,40,40); T(600).restUntil=Date.now()+3600000; T(630).restUntil=Date.now()+3600000;
  d=await drill(900,610,['knead','groom']);
  k=sent.length; await cueNow(d); await close(610); await wait(2600);
  ok(says(k,900).some(x=>x.key==='train.miss') && !swats(k,900).length && !rosy(k,610).length, 'Pippa misses: the drone\'s word, and nothin\' more (her limits)');
  // ?safe in the middle of a set
  d.job.i=d.job.cues.length; d.job.next=0; await tick(); await tick();
  for (const c of ['halt']) PR(810,'pony').cues[c]={v:85,at:Date.now()};
  T(810).sets.n=0; move(800,32,3); move(810,31,3);
  d=await drill(800,810,['halt']); await cueNow(d); await wait(1700);
  ext(810,'hypnoEvent',{ev:'fired',id:'train:pony:halt',name:'Halt',resisted:true}); await wait(2500);
  ok(lesson(810) && lesson(810).set, 'Dash in a set again');
  W.__addons('safe',810); k=sent.length; await tick();
  ok(!lesson(810) && !D().get(800).job && !swats(k,800).length, '?safe: the set\'s over at once, not another stroke');

  // ── 9. the rank she made stays hers; animal speech at the top ──
  PR(600,'pup').best=5;
  for (const c of W.__trainState(600).cues) PR(600,'pup').cues[c.id]={v:40,at:Date.now()};
  st=W.__trainState(600);
  ok(st.rank===5 && st.rankName==='Nothing but a dog' && st.speaks===true, 'Biscuit made the top once: her cues are rusty, but she\'s still Nothing but a dog, and her animal speech is on');
  await say(600,'?path sounds off');
  ok(W.__trainState(600).speaks===false, '?path sounds off: her words are her own');
  // the places
  const places=new Set(); for (let i=0;i<300;i++) places.add(C().corrPlace('miss','pup',false));
  ok([...places].every(p=>/^(rump|ass|sit spot|left thigh|right thigh)$/.test(p)) && places.size===5, 'a miss lands on the rump, the ass, the sit spot or a thigh, and nowhere else ('+[...places].join(', ')+')');
  ok(C().corrPlace('sloppy','cow',true)==='udders' && C().corrPlace('sloppy','kitty',true)==='nipples', 'the chest: a cow\'s udders, a kitty\'s nipples');
  const acts=[C().corrAct({type:'pony'},'firm','rump'),C().corrAct({type:'milking'},'firm','rump'),C().corrAct({type:'kennel'},'gentle','left thigh'),C().corrAct({type:'milking'},'gentle','udders'),C().corrAct({type:'pony'},'firm','nipples')];
  ok(acts[0].name==='SpankItem' && acts[1].name==='Spank' && acts[2].name==='Spank' && acts[2].group==='ItemLegs' && acts[3].name==='Slap' && acts[3].group==='ItemBreast' && acts[4].name==='SpankItem' && acts[4].group==='ItemNipples',
    'the touches: the crop on Firm, the milkin\' drone\'s hand (its strap), the hand on Gentle, a slap on the udders, the crop\'s tip on a nipple');

  ok(!warns.some(w=>/lesson|trainin|drones:|manners/.test(w)), 'no errors: '+warns.filter(w=>/lesson|trainin|drones:|manners/.test(w)).join(' | '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
