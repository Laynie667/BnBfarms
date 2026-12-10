// STANDBY SPOTS ON THE FARM (Dec 9, drone routines batch 1: bot 11i-drone-standby.js). Laynie: "maybe some better
// positions when idle? like the back of the map, i might never get seen, so having a few spots drones rotate to when
// standing by woud be good."
//   • the spots: standby-* (?spot set), standby-<kind>-* for one kind; else the farm's busy places; and its own post
//   • the pick: most folk who can see it, not on top of another drone; nobody to see it: it stays put
//   • its Companion's told where, and what the place is; a nugget comes out of its case for the walk
//   • ?drone send <who> here|<spot>|back: parked, no jobs, for proprietors and its keyholders; ?drone spots
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "620":S(620,"Rando"), "700":S(700,"Keeper"), "800":S(800,"Spark"), "810":S(810,"Dash",{species:"pony"}), "950":S(950,"Nug")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],
 spots:{"barn":{X:32,Y:26},"trough-1":{X:37,Y:22},"trough-2":{X:38,Y:22},"milking1":{X:35,Y:28},"milking3":{X:37,Y:26},"water-1":{X:39,Y:19},"home":{X:34,Y:33}},
 zones:{track:{a:{X:30,Y:2},b:{X:36,Y:6},group:"track"},kennel:{a:{X:10,Y:1},b:{X:14,Y:5},group:"kennel"},doll:{a:{X:2,Y:2},b:{X:6,Y:6},group:"doll"}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y,extra)=>Object.assign({MemberNumber:m,Name:'N'+m,Appearance:[],ActivePose:[],MapData:{Pos:{X,Y},PrivateState:{}}},extra||{});
const chars=[at(260239,1,1),at(221397,34,34),at(620,35,33),at(700,8,8),at(800,33,4),at(810,32,4,{Ownership:{MemberNumber:700}}),at(950,4,4)];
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
const move=(mn,X,Y)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X,Y}; };
const off=(mn)=>{ chars.find(c=>c.MemberNumber===mn).MapData.Pos={X:-1,Y:-1}; };
const L=()=>W.FarmhandLedger();
const D=()=>W.__drones(), Z=()=>W.__dstand;
const stands=(k,mn)=>toExt(k,mn,'drone').filter(m=>m.do==='stand');
const leads=(k,mn)=>toExt(k,mn,'lead');
const hold=()=>{ for (const d of D().values()){ d.nextJob=Date.now()+3600e3; d.begAt=Date.now()+3600e3; } };

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Farmhand","Laynie","Rando","Keeper","Spark","Dash","Nug"].forEach((nm,i)=>chars[i].Name=nm);
  for (const mn of [221397,620,700,800,810,950]) ext(mn,'hello',{ver:'0.109.0'});
  await wait(800);
  ext(810,'drone',{on:true,kind:'pony',unit:'09'}); ext(800,'drone',{on:true,kind:'labour',unit:'07'}); ext(950,'drone',{on:true,kind:'nugget',unit:'04'});
  await wait(900); hold();
  const dash=()=>D().get(810), spark=()=>D().get(800), nug=()=>D().get(950);

  // ── 1. which spots ──
  let names=Z().dsSpots('pony').map(c=>c.name);
  ok(['barn','trough-2','milking3','water-1','home'].every(n=>names.includes(n)) && names.includes('post'), 'no standby spots marked: the farm\'s own busy places (the barn door, the troughs, the milkin\' stalls, the pond, the yard), and its own post: '+names.join(','));
  ok(Z().dsSpots('labour').map(c=>c.name).includes('trough-1') && !names.includes('trough-1'), '...a chore drone has the other troughs too');
  ok(Z().dsPlaceOf({X:36,Y:27})==='milking' && Z().dsPlaceOf({X:38,Y:23})==='trough' && Z().dsPlaceOf({X:38,Y:19})==='pond' && Z().dsPlaceOf({X:33,Y:4})==='track' && Z().dsPlaceOf({X:3,Y:3})==='doll' && Z().dsPlaceOf({X:32,Y:27})==='barn' && Z().dsPlaceOf({X:20,Y:35})==='yard', 'what kind of place each one is: the dairy, the troughs, the pond, the track, the doll displays, the barn, the yard');

  // ── 2. the pick: where folk are ──
  ok(Z().dsPick(dash()).name==='home', 'Laynie and Rando are out by the yard: that\'s where it goes to be seen');
  off(221397); off(620); off(700);
  ok(Z().dsPick(dash())===null, 'nobody on the map but drones: it stays where it is');
  move(221397,34,34); move(620,35,33); move(700,8,8);
  // proprietors' own spots replace the farm's
  L().spots['standby-1']={X:33,Y:32}; L().spots['standby-2']={X:36,Y:35}; L().spots['standby-sex-1']={X:35,Y:34}; L().spots['standby-pony-1']={X:20,Y:20};
  names=Z().dsSpots('pony').map(c=>c.name);
  ok(names.includes('standby-1') && names.includes('standby-2') && names.includes('standby-pony-1') && !names.includes('standby-sex-1') && !names.includes('barn') && names.includes('post'), 'standby spots marked: those (its own kind\'s, never another kind\'s) and its post, not the farm\'s: '+names.join(','));
  // not on top of another drone
  move(800,33,32); spark().post={pt:{X:33,Y:32},name:'standby-1',spot:{X:33,Y:32},stand:true};
  let picks=new Set(); for (let i=0;i<12;i++) picks.add(Z().dsPick(dash()).name);
  ok(!picks.has('standby-1') && picks.has('standby-2'), 'Spark\'s standin\' at standby-1: Dash picks the other one, every time: '+[...picks].join(','));
  move(221397,20,21); move(620,21,20);
  ok(Z().dsPick(dash()).name==='standby-pony-1', 'folk over by its own kind\'s spot: it goes there');
  move(221397,34,34); move(620,35,33);

  // ── 3. movin' on, between jobs ──
  let d=dash(); move(810,32,4); d.standNext=0; d.quietAt=0;
  let now=Date.now(); ok(Z().dsTick(d,now)===false && d.standNext>now+3*60000, 'just clocked in: the first move waits a few minutes');
  d.standNext=1; d.quietAt=now-10*60000; let k=sent.length;
  ok(Z().dsTick(d,Date.now())===true && d.post.stand && d.stand.place, 'time to move on: off it goes to '+(d.stand&&d.stand.name));
  await wait(300);
  const st=stands(k,810).pop(), ld=leads(k,810).pop();
  ok(st && st.word && /^[a-z]+$/.test(st.place) && Number.isInteger(st.X) && ld && ld.X===d.post.pt.X && /folk can see it/.test(ld.why), 'its Companion\'s told where and what the place is ('+(st&&st.place)+', '+(st&&st.word)+'), and it\'s walked there');
  ok(d.standNext>Date.now()+7*60000 && d.standNext<Date.now()+16*60000, '...the next move in 8 to 15 minutes');
  d.job={kind:'x'}; d.standNext=1; ok(Z().dsTick(d,Date.now())===false, 'on a job: it doesn\'t move on'); d.job=null;
  d.standNext=1; d.quietAt=Date.now()-5000; ok(Z().dsTick(d,Date.now())===false, 'a job just finished: it doesn\'t move on yet');
  // the walk back after wanderin' goes to its standby spot, not its kind's post
  const sp=d.post; move(810,1,30); d.postAt=0; d.standNext=Date.now()+3600e3; k=sent.length; W.__droneTick(); await wait(300);
  ok(leads(k,810).some(l=>l.X===sp.pt.X&&l.Y===sp.pt.Y), 'wandered off between jobs: walked back to its standby spot, not the track');

  // ── 4. a nugget: out of its case for the walk ──
  const n=nug(); n.cased=true; k=sent.length;
  Z().dsGo(n,'standby-2',{X:36,Y:35});
  await wait(300);
  ok(!n.cased && toExt(k,950,'drone').some(m=>m.do==='case'&&m.on===false) && leads(k,950).length, 'a nugget on display: out of its case for the walk, back in where it stops');

  // ── 5. ?drone send ──
  k=sent.length; await say(620,'?drone send Dash here');
  ok(!Z().dsParked(dash()) && /Only a proprietor, or Dash's own owner or lovers/.test(words(k,620)), 'Rando can\'t send somebody else\'s drone anywhere');
  move(221397,25,25); k=sent.length; await say(221397,'?drone send Dash here');
  d=dash();
  ok(Z().dsParked(d) && Math.max(Math.abs(d.post.pt.X-25),Math.abs(d.post.pt.Y-25))<=1 && /parked there 30 minutes/.test(words(k,221397)), 'Laynie sends Dash to her: parked beside her for half an hour');
  ok(stands(k,810).some(m=>m.pin===true), '...its Companion\'s told it\'s parked');
  d.nextJob=0; d.standNext=1; k=sent.length; W.__droneTick(); await wait(300);
  ok(!d.job && Z().dsParked(d) && !stands(k,810).length, '...parked: no lesson, no movin\' on');
  k=sent.length; await say(700,'?drone send Dash barn');
  ok(Z().dsParked(dash()) && dash().stand.name==='barn' && /sent to barn/.test(words(k,700)), 'its owner Keeper sends it to the barn spot');
  k=sent.length; await say(221397,'?drone send Dash nowhere');
  ok(/no spot called nowhere/.test(words(k,221397)), '...a spot that isn\'t there: told so');
  k=sent.length; await say(221397,'?drone send Dash back');
  ok(!Z().dsParked(dash()) && /picks its own standby spots again/.test(words(k,221397)), '?drone send Dash back: it\'s let go');
  k=sent.length; await say(221397,'?drone spots');
  const ls=words(k,221397);
  ok(/standby-1, standby-2/.test(ls) && /Unit 09 \(Dash\)/.test(ls), '?drone spots: the marked spots and who\'s standin\' where: '+ls.slice(0,160));
  hold(); await wait(200);

  out(fails?fails+' FAILED':'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
