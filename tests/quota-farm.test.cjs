// QUOTAS FROM THE DEED (Dec 25): a player's Deed sets their milk and sex drone quotas at the farm. The farm's own
// number stays underneath: above it, whatever their Deed says; below it, only somebody else (never the cow herself),
// and below what staff set, only staff or their owner. Short on one, their Deed is told (now, or with the next welcome).
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,milkable:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "232922":{mn:232922,name:"Pip",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "610":{mn:610,name:"Hal",roles:["HERDMASTER"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"male"},
 "620":{mn:620,name:"Kit",roles:["HERDMASTER"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "500":S(500,"Moo")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(232922,11,10),at(610,12,10),at(620,13,10),at(500,15,10)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
W.LZString={ compressToBase64:(t)=>Buffer.from(t).toString('base64'), decompressFromBase64:(t)=>Buffer.from(t,'base64').toString() };
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger(), P=mn=>L().people[mn], prod=mn=>W.__prodOf(mn);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const say=async(mn,msg,ms,type)=>{ handlers.ChatRoomMessage({Sender:mn,Type:type||'Whisper',Content:msg,Target:type==='Chat'?undefined:260239}); await wait(ms||1500); };
const txt=([e,d])=>d&&(d.Content==='FarmhandMsg'?JSON.stringify(d.Dictionary):String(d.Content||d.Message||''));
const all=n=>sent.slice(n).filter(([e,d])=>d&&(typeof d.Content==='string'||e==='AccountBeep')).map(txt).join(' | ');
const wear=(mn,group,name)=>{ chars.find(c=>c.MemberNumber===mn).Appearance.push({Asset:{Name:'Thing',Group:{Name:group}},Craft:{Name:name,Description:''}}); };
const shot=(t,text)=>W.__applyShot(t,600,text);
const hid=async(mn,type,data,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})}); await wait(ms||400); };
const msgsTo=(mn,type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
const DAY=86400000;
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2; cfg.QUOTA_HOURS=0;   // (the flat litre: these checks are about the Deed's say)
  ['Laynie','Pip','Hal','Kit','Moo'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const mn of [221397,232922,610,620,500]) await say(mn,'?stats',500);
  const r=P(500), KEY=777;
  let n=sent.length; await hid(500,'deedHello',{ver:'0.12.0',hard:false});
  let w=msgsTo(500,'deedWelcome',n).pop();
  ok(w && w.quota && w.quota.milk && w.quota.milk.q===1000 && w.quota.drone.n===3 && r.deedSeen>0, "her Deed says hello: the farm's welcome carries her quotas (milk 1000, drone 3)");
  n=sent.length; await hid(500,'deedQuota',{milk:1500,drone:5,byMilk:500,byDrone:500});
  let a=msgsTo(500,'deedQuotaOk',n).pop();
  ok(a && a.milk.ok && a.drone.ok && r.quota===1500 && r.quotaDeed && r.droneQuota.n===5 && r.droneQuota.deed && a.quota.milk.q===1500, "she raises both herself: taken");
  n=sent.length; await hid(500,'deedQuota',{milk:1200,byMilk:500});
  ok(msgsTo(500,'deedQuotaOk',n).pop().milk.ok && r.quota===1200, "back down to 1200 herself: still above the farm's 1000, so her Deed's say");
  n=sent.length; await hid(500,'deedQuota',{milk:800,drone:2,byMilk:500,byDrone:500});
  a=msgsTo(500,'deedQuotaOk',n).pop();
  ok(!a.milk.ok && a.milk.why==='self' && !a.drone.ok && a.drone.why==='self' && r.quota===1200 && r.droneQuota.n===5, "below the farm's own, herself: refused, both");
  n=sent.length; await hid(500,'deedQuota',{milk:600,drone:1,byMilk:KEY,byDrone:KEY});
  a=msgsTo(500,'deedQuotaOk',n).pop();
  ok(a.milk.ok && a.drone.ok && r.quota===600 && r.droneQuota.n===1 && r.droneQuota.by===KEY, "a keyholder of hers (through her Deed) takes it below the farm's: taken");
  // staff set it at the farm: under whatever her Deed says
  n=sent.length; await say(610,'?quota Moo 2000',1200);
  ok(r.quota===2000 && !r.quotaDeed && r.quotaBy===610, "staff set 2000 with ?quota: that's the farm's now");
  n=sent.length; await hid(500,'deedQuota',{milk:1500,byMilk:KEY});
  a=msgsTo(500,'deedQuotaOk',n).pop();
  ok(!a.milk.ok && a.milk.why==='staff' && r.quota===2000, "her keyholder can't take it under what staff set");
  n=sent.length; await hid(500,'deedQuota',{milk:2500,byMilk:500});
  ok(msgsTo(500,'deedQuotaOk',n).pop().milk.ok && r.quota===2500 && r.quotaStaff===2000, "raised over it by her Deed: staff's 2000 kept underneath");
  n=sent.length; await hid(500,'deedQuota',{milk:'default',drone:'default',byMilk:500,byDrone:500});
  ok(r.quota===2000 && !r.quotaDeed && r.quotaStaff===undefined && !r.droneQuota, "her Deed's quota switched off: back to staff's 2000, and the farm's own drone quota");
  n=sent.length; await hid(500,'deedQuota',{milk:900,byMilk:610});
  ok(msgsTo(500,'deedQuotaOk',n).pop().milk.ok && r.quota===900, "staff (as her keyholder, through her Deed) can take it under");
  n=sent.length; await hid(500,'deedQuota',{milk:'default',byMilk:500});
  ok(r.quota===2000, "(and switched off, staff's own comes back)");
  n=sent.length; await hid(620,'deedQuota',{milk:5000,byMilk:620});
  ok(msgsTo(620,'deedQuotaOk',n).pop().milk.why==='nomilk', "somebody who doesn't make milk: no milk quota to set");
  // short on one
  n=sent.length; W.__deedMiss(500,'drone',1,3); await wait(300);
  ok(msgsTo(500,'deedQuotaMiss',n).some(m=>m.k==='drone'&&m.got===1&&m.q===3), "short with her in the room: her Deed's told now");
  const moo=chars.find(c=>c.MemberNumber===500); chars.splice(chars.indexOf(moo),1);
  W.__deedMiss(500,'milk',300,2000); ok(r.deedMiss && r.deedMiss.length===1, "not in the room: kept for her");
  chars.push(moo);
  n=sent.length; await hid(500,'deedHello',{ver:'0.12.0',hard:false}); w=msgsTo(500,'deedWelcome',n).pop();
  ok(w && w.miss && w.miss[0].k==='milk' && w.miss[0].got===300 && !r.deedMiss, "...and given with the next welcome");
  W.__deedMiss(620,'milk',1,2); ok(!P(620).deedMiss, "nobody without a Deed gets one kept");
  // the farm's own midnight check tells her Deed too
  const mp=r.prod||(r.prod={}); r.milkable=true; mp.seenDay='2000-01-01'; mp.seenMin={day:'2000-01-01',min:90}; mp.mday={day:'2000-01-01',ml:10};
  L().quotaDay='2000-01-01'; n=sent.length; W.__qt(); await wait(800);
  ok(msgsTo(500,'deedQuotaMiss',n).some(m=>m.k==='milk'&&m.got===10), "a missed milk quota at the farm's midnight: her Deed's told");
  out(fails ? "FAIL ("+fails+")" : "ALL OK");
  process.exit(fails?1:0);
})().catch(e=>{ out("ERROR", e && e.stack || e); process.exit(1); });
