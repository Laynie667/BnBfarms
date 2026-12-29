// Drone fault gear (Dec 29, Laynie's list: "a few drone 'punishment' gear pieces", 11q-drone-fault-gear.js). A drone
// that fails an inspection or miscounts a correction is put in fault gear, and the day's faults stack: the Fault Collar
// (red letters, FAULTY), then the Compliance Bit, then the Correction Hood. Never with its corrections off.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "700":{mn:700,name:"Bess",roles:[],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],trapsOn:true,species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:5},
 "900":{mn:900,name:"Rex",roles:["LIVESTOCK","SUBJECT"],species:"pony",gender:"male",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",trapN:26}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"nest":{X:15,Y:10},"pen":{X:40,Y:40}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(600,16,10),at(800,20,14),at(900,30,30)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}}, location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[]}, ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger(), P=mn=>L().people[mn];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const words=(d)=>String((d&&d.Content)||'')+' '+((d&&d.Dictionary&&!Array.isArray(d.Dictionary))?JSON.stringify(d.Dictionary):'');
const to=(mn,n)=>sent.slice(n).filter(([e,d])=>d&&((d.Target===mn)||(e==='AccountBeep'&&d.MemberNumber===mn))).map(([e,d])=>words(d)+' '+String(d.Message||'')).join(' | ');
const all=n=>sent.slice(n).filter(([e,d])=>d&&(typeof d.Content==='string'||e==='AccountBeep')).map(([e,d])=>words(d)+' '+String(d.Message||'')).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||1600); };
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=1;
  const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
  ext(500,'hello',{ver:'0.137.0'}); await wait(200);   // (first: a hello with no shift in it clocks a drone off)
  const D=W.__drones(); D.set(500,{mn:500,unit:'07',type:'milker'});
  const worn=()=>Object.values(P(500).gear||{}).map(g=>g.label).sort().join(',');
  let n=sent.length; let put=W.__droneFaultGear(500,'inspect',3); await wait(300);
  ok(put===1 && worn()==='Fault Collar', 'the first fault: a Fault Collar ('+worn()+')');
  ok(/Unit 07/.test(all(n)) && /FAULTY/.test(all(n)), '...the room sees it go on, by its unit number');
  ok(/Fault gear: Fault Collar, for 30 minutes\. Faults today: 1, from a failed inspection with 3 slips\./.test(to(500,n)), '...and the drone is told why and for how long ('+(to(500,n).match(/Fault gear[^|]{0,160}/)||['none'])[0]+')');
  const g0=P(500).gear.collar; ok(g0.until>Date.now()+29*60000 && g0.until<Date.now()+31*60000 && g0.src==='fault', '...for half an hour');
  const fg=W.__farmGear(500).find(g=>g.slot==='collar');
  ok(fg && !/Gold letters/.test(fg.desc), '...its own red letters, not the farm\'s gold ones on top');
  const m=await import('../shared/ink/gearwords.js');
  ok(JSON.stringify(m.gearWordsOf({},{Asset:{Group:{Name:'ItemNeck'}},Craft:{Description:'BnB Farm gear. '+fg.desc}}))==='{"t":"FAULTY","col":"red"}', '...and everybody\'s Companion draws them: FAULTY, in red');
  n=sent.length; put=W.__droneFaultGear(500,'correct',2); await wait(300);
  ok(worn()==='Compliance Bit,Fault Collar' && /Faults today: 2, from 2 miscounts in a correction\./.test(to(500,n)), 'the second: a Compliance Bit too ('+worn()+')');
  n=sent.length; W.__droneFaultGear(500,'correct',1); await wait(300);
  ok(worn()==='Compliance Bit,Correction Hood,Fault Collar' && /1 miscount in/.test(to(500,n)), 'the third: the Correction Hood ('+worn()+')');
  n=sent.length; W.__droneFaultGear(500,'inspect',2); await wait(300);
  ok(worn()==='Compliance Bit,Correction Hood,Fault Collar' && /Faults today: 4/.test(to(500,n)), 'the fourth: still the three, all freshened up');
  // a new day starts over
  P(500).gear={}; P(500).dpath && (P(500).dpath.faultDay=null);
  const dp=Object.values(P(500)).find(v=>v&&typeof v==='object'&&v.faultDay); if (dp) dp.faultDay.day='1999-01-01';
  W.__droneFaultGear(500,'inspect',2); await wait(200);
  ok(worn()==='Fault Collar', 'a new day: back to the collar alone ('+worn()+')');
  // its Companion's gear switch off: on its record only, and the room isn't told it's wearin' what it isn't
  P(500).gear={}; ext(500,'hello',{ver:'0.137.0',off:{gear:true}}); await wait(200); D.set(500,{mn:500,unit:'07',type:'milker'});
  n=sent.length; W.__droneFaultGear(500,'inspect',2); await wait(300);
  const roomSaid=(k)=>sent.slice(k).filter(([e,d])=>d&&typeof d.Content==='string'&&d.Target==null&&e!=='AccountBeep').map(([e,d])=>words(d)).join(' | ');
  ok(!/Fault Collar|Compliance Bit|Correction Hood/.test(roomSaid(n)) && /only on your record/.test(to(500,n)), 'gear switched off: no room line, and it\'s told it\'s only on its record');
  ext(500,'hello',{ver:'0.137.0',noSlots:['collar','gag','hood']}); await wait(200); P(500).gear={}; D.set(500,{mn:500,unit:'07',type:'milker'});
  n=sent.length; W.__droneFaultGear(500,'inspect',2); await wait(300);
  ok(worn()==='' && /list keeps it off, so it's only on your record/.test(to(500,n)), 'all on its leave-off list: none goes on, and it\'s told why');
  ext(500,'hello',{ver:'0.137.0'}); await wait(200); D.set(500,{mn:500,unit:'07',type:'milker'});
  // corrections off (its own pick): nothin'
  P(500).gear={}; P(500).train={path:'',paths:{},correct:'off'};
  n=sent.length; put=W.__droneFaultGear(500,'inspect',4); await wait(200);
  ok(put===0 && worn()==='' && !/Fault/.test(all(n)+to(500,n)), 'corrections off, its own pick: no fault gear, nothin\' said');
  // an impact limit rules corrections out: nothin' either
  P(500).train={path:'',paths:{}}; P(500).limits='impact';
  put=W.__droneFaultGear(500,'inspect',4); await wait(200);
  ok(put===0 && worn()==='', 'its limits rule corrections out: no fault gear');
  P(500).limits='';
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
