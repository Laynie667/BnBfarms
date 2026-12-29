// DRONES ON THE FARM (Dec 8, step 1, bot 11b-drones.js). Laynie: "we use them as "Trainers" and free labor for various
// task around the farm". The farm girl knows who's on shift, hands each its kind's saved uniform, walks it to its post,
// gives the chore drones their jobs (troughs, patrols, fetchin' stock at feedin' time) through their own mouths, leaves
// them be otherwise, and lets a proprietor, or the drone's own owner or lovers, let one go.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Moo"), "600":S(600,"Rex",{gender:"male",species:"dog"}), "700":S(700,"Keeper"), "800":S(800,"Spark",{species:"pony"}), "999":S(999,"Stranger")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"trough-1":{X:20,Y:20},"trough-2":{X:24,Y:20}},
 zones:{feeding:{a:{X:18,Y:18},b:{X:26,Y:22}},pasture:{a:{X:2,Y:30},b:{X:6,Y:34},group:"pasture"},"trap-1":{a:{X:34,Y:2},b:{X:36,Y:4},group:"trap"}},
 outfits:{"special:drone-pony":{name:"special:drone-pony",data:"PONYDATA",items:5}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,10,10),at(500,3,3,{Ownership:{MemberNumber:700},Lovership:[{MemberNumber:701}]}),at(600,30,30),at(700,12,12),at(800,14,14),at(999,16,16)];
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
const drone=(k,mn,what)=>toExt(k,mn,'drone').filter(d=>!what||d.do===what);
const sayKeys=(k,mn)=>drone(k,mn,'say').map(d=>d.key);
const leads=(k,mn)=>toExt(k,mn,'lead');
const realRandom=Math.random;

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Laynie","Moo","Rex","Keeper","Spark","Stranger"].forEach((nm,i)=>chars[i+1].Name=nm); chars[0].Name='Farmhand';
  let k=sent.length;
  for (const mn of [221397,500,600,700,800,999]) ext(mn,'hello',{ver:'0.101.0'});
  await wait(800);

  // ── 1. a chore drone clocks in ──
  k=sent.length; ext(500,'drone',{on:true,kind:'labour',unit:'07',hard:false,how:'keys',by:700,since:Date.now()}); await wait(400);
  const D=()=>W.__drones(), moo=()=>D().get(500);
  ok(moo() && moo().type==='labour' && moo().unit==='07' && !moo().hard, 'Moo\'s Companion says she\'s on shift: Unit 07, a chore drone');
  const uni=drone(k,500,'uniform');
  ok(uni.length===1 && uni[0].kind==='labour' && uni[0].data==='', '...no saved chore uniform: her Companion puts the farm\'s starter on');
  ok(/drone/.test(String(W.__farmBusy(500)||'')), '...the farm has her at work: no traps, no reins (farmBusy)');
  await wait(5600);
  const toPost=leads(k,500);
  ok(toPost.length===1 && Math.abs(toPost[0].X-20)<=1 && Math.abs(toPost[0].Y-20)<=1 && toPost[0].why==='to your post', 'five seconds on: walked to her post, the first trough ('+JSON.stringify(toPost)+')');

  ok(toExt(0,500).some(d=>JSON.stringify(d).includes('"props":[') && JSON.stringify(d).includes('221397')), 'every Companion hears who the proprietors are (they may start the program on anybody who\'s switched it on)');

  // ── 2. a pony trainer with the proprietors' saved uniform; then the kennel ──
  k=sent.length; ext(800,'drone',{on:true,kind:'pony',unit:'03',hard:true}); await wait(400);
  ok(D().get(800) && D().get(800).hard && drone(k,800,'uniform')[0] && drone(k,800,'uniform')[0].data==='PONYDATA', 'Spark clocks in hardcore as a pony trainer: handed the proprietors\' saved pony uniform');
  ok(!W.__dronePostOf('pony'), '...this map has no track yet: no post to walk to, she stands where she is');
  ok(!L().zones.kennel, 'no kennel zone on the map yet');
  k=sent.length; ext(800,'drone',{on:true,kind:'kennel',unit:'03'}); await wait(400);
  const kz=L().zones.kennel;
  ok(D().get(800).type==='kennel' && kz && kz.group==='kennel' && kz.a.X===10 && kz.a.Y===1 && kz.b.X===14 && kz.b.Y===5, 'she comes back on as a kennel trainer: the kennel gets a zone of its own (north of the track, by the cages)');
  const kp=W.__dronePostOf('kennel');
  ok(kp && kp.pt.X>=10 && kp.pt.X<=14 && kp.pt.Y>=1 && kp.pt.Y<=5, '...and that\'s the kennel trainers\' post');
  ok(drone(k,800,'uniform')[0] && drone(k,800,'uniform')[0].kind==='kennel' && drone(k,800,'uniform')[0].data==='', '...her uniform swapped for the kennel\'s (the starter: none saved)');

  // ── 3. hello: on shift or not ──
  ext(800,'hello',{ver:'0.101.0'}); await wait(300);
  ok(!D().get(800) && L().people['800'].drone && L().people['800'].drone.shifts===1 && L().people['800'].drone.last.type==='kennel', 'her hello says she\'s off shift: off the list, the shift on her record');
  ext(800,'hello',{ver:'0.101.0',drone:{type:'pony',unit:'03',hard:true}}); await wait(300);
  ok(D().get(800) && D().get(800).type==='pony' && D().get(800).hard, '...a hello that says she\'s on (a reload, or the farm girl just came in): back on the list');

  // ── 4. the troughs ──
  Math.random=()=>0.1;
  moo().nextJob=0; k=sent.length; W.__droneTick(); await wait(300);
  ok(moo().job && moo().job.kind==='trough' && sayKeys(k,500).includes('trough.go') && drone(k,500,'busy').some(d=>d.on===true), 'her next job: the troughs, said out of her own mouth, and she\'s busy (no idle talk)');
  ok(leads(k,500).some(l=>Math.abs(l.X-20)<=1 && Math.abs(l.Y-20)<=1), '...walked to the first one');
  move(500,20,21); k=sent.length; W.__droneTick(); await wait(300);
  const f1=drone(k,500,'say').find(d=>d.key==='trough.fill');
  ok(f1 && f1.vars.k==='1' && leads(k,500).some(l=>Math.abs(l.X-24)<=1), 'at trough 1: she fills it, and on to trough 2');
  move(500,24,21); k=sent.length; W.__droneTick(); await wait(300);
  ok(sayKeys(k,500).includes('trough.fill') && sayKeys(k,500).includes('trough.done') && !moo().job && drone(k,500,'busy').some(d=>d.on===false), 'at trough 2: filled, the round done, free again');
  ok(Date.now()-L().life.troughsFilled<5000, '...and the farm knows the troughs were filled');

  // ── 5. a patrol ──
  Math.random=()=>0.9;
  moo().nextJob=0; k=sent.length; W.__droneTick(); await wait(300);
  const pg=drone(k,500,'say').find(d=>d.key==='patrol.go'), pl=leads(k,500)[0];
  const pz=pg && (pg.vars.z==='pasture' ? L().zones.pasture : pg.vars.z==='kennel' ? L().zones.kennel : null), inz=(z,p)=>z&&p&&p.X>=Math.min(z.a.X,z.b.X)&&p.X<=Math.max(z.a.X,z.b.X)&&p.Y>=Math.min(z.a.Y,z.b.Y)&&p.Y<=Math.max(z.a.Y,z.b.Y);
  ok(moo().job && moo().job.kind==='patrol' && pz && inz(pz,pl) && !inz(L().zones['trap-1'],pl), 'a patrol: one of the farm\'s places ('+(pg&&pg.vars.z)+'), never a trap\'s zone');
  move(500,pl.X,pl.Y); k=sent.length; W.__droneTick(); await wait(300);
  ok(sayKeys(k,500).includes('patrol.report') && !moo().job, '...there: she reports, and she\'s free');
  Math.random=realRandom;

  // ── 6. feedin' time: a chore drone fetches stock instead of the farm whiskin' them ──
  move(500,25,30); k=sent.length;
  const got=W.__droneFeedFetch([600,800],{X:20,Y:20}); await wait(300);
  ok(got.has(600) && !got.has(800) && moo().job && moo().job.kind==='escort' && moo().job.t===600, 'feedin\' time: Moo fetches Rex (the drone on shift is never fetched)');
  const eg=drone(k,500,'say').find(d=>d.key==='escort.go');
  ok(eg && eg.vars.t==='Rex' && leads(k,500).some(l=>Math.max(Math.abs(l.X-30),Math.abs(l.Y-30))===1), '...said out of her mouth, and walked to his side');
  ok(W.__droneFeedFetch([600],{X:20,Y:20}).size===0, '...nobody else free to fetch: the farm whisks the rest as ever');
  move(500,31,30); k=sent.length; W.__droneTick(); await wait(2900);
  ok(sayKeys(k,500).includes('escort.take') && leads(k,600).some(l=>l.X===20 && l.Y===20 && /Unit 07/.test(l.why)) && leads(k,500).some(l=>Math.abs(l.X-20)<=1 && Math.abs(l.Y-20)<=1), 'beside him: she takes him, and they\'re both walked to the trough ("by Unit 07")');
  move(600,20,21); k=sent.length; W.__droneTick(); await wait(300);
  ok(sayKeys(k,500).includes('escort.drop') && !moo().job, '...there: she leaves him at the trough, and she\'s free');

  // ── 7. ?drones and ?drone release ──
  k=sent.length; await say(221397,'?drones');
  const list=words(k,221397);
  ok(/Unit 07 \(Moo\): Trainee unit, chore drone/.test(list) && /Unit 03 \(Spark\): Trainee unit, pony trainer drone.*hardcore/.test(list), '?drones: who\'s on shift, its rank, which kind, hardcore: '+list.slice(0,140));
  k=sent.length; await say(999,'?drone release Moo');
  ok(/Only a proprietor, or Moo's own owner or lovers/.test(words(k,999)) && !drone(k,500,'end').length, 'a stranger can\'t let Moo go');
  k=sent.length; await say(221397,'?drone release Rex');
  // (Dec 28) off shift: nobody's let go, but their Companion's told to take off any uniform left on them
  ok(/Rex isn't on shift, so I've told their Companion to take off any drone uniform/.test(words(k,221397)) && drone(k,600,'end').length === 1, '...somebody off shift: their Companion takes off any uniform still on them');
  k=sent.length; await say(700,'?drone release Moo');
  const end=drone(k,500,'end');
  ok(end.length===1 && end[0].by==='Keeper' && /Lettin' Moo off their shift/.test(words(k,700)), 'her owner lets her go: her Companion\'s told to end it');
  k=sent.length; await say(221397,'?drone release Spark');
  ok(drone(k,800,'end').length===1, 'a proprietor lets Spark go, hardcore or not');

  // (Dec 29) its name in the room can't be its number: staff on duty here are told once, and not again for the same reason
  k=sent.length; ext(500,'drone',{on:true,kind:'labour',unit:'07',hard:false,how:'keys',by:700,since:Date.now(),held:'a BCX rule keeps their name'}); await wait(400);
  ok(/Heads up: Moo is on shift as Unit 07, but their name in the room can't change [\[(]a BCX rule keeps their name[\])]/.test(words(k,221397)) && !/Heads up/.test(words(k,500)), 'Moo\'s name is held: Laynie (staff, on duty) is told who Unit 07 is; Moo isn\'t');
  k=sent.length; ext(500,'drone',{on:true,kind:'labour',unit:'07',hard:false,how:'keys',by:700,since:Date.now(),held:'a BCX rule keeps their name'}); await wait(400);
  ok(!/Heads up/.test(words(k,221397)), '...the next state from her Companion says the same: not again');
  // ── 8. off shift, and gone from the room ──
  ext(500,'drone',{on:false,why:'released',mins:6}); await wait(300);
  ok(!D().get(500) && !W.__farmBusy(500) && L().people['500'].drone.shifts===1 && L().people['500'].drone.ms>0, 'her Companion says she\'s off: off the list, free for the farm again, the shift on her record');
  const sp=D().get(800); const i=chars.findIndex(c=>c.MemberNumber===800), spark=chars.splice(i,1)[0];
  W.__droneTick(); ok(D().get(800), 'Spark steps out: still on the list a little while');
  sp.away=Date.now()-3*60000; W.__droneTick();
  ok(!D().get(800) && L().people['800'].drone.shifts===1, '...gone two minutes: off the farm\'s list (no finished shift counted; her Companion keeps it)');
  chars.push(spark);

  ok(!warns.some(w=>/drone|is not a function|undefined/i.test(w)), 'no errors: '+warns.filter(w=>/drone|is not a function|undefined/i.test(w)).slice(0,2).join(' | '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
