// PRIVATE CONTRACTS (Dec 25): a farm contract held by somebody in CFG.PRIVATE_CONTRACTS is read only by them and
// whoever made it (each maker sees their own), and a proprietor's own Deed can set off their kryptonite through the
// farm girl (the word never leaves the farm's books; their safeword ends it and holds it off an hour).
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
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Laynie","Pip","Hal","Kit","Moo"].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const mn of [221397,232922,610,620,500]) await say(mn,'?stats',500);
  const now=Date.now();
  // ---- her contracts: only her and whoever made each one
  L().contracts=[
    {key:'a1',mn:221397,by:232922,tpl:'deep',title:'Contract one',depth:'deep',durationMin:1440,status:'signed',at:now,signedAt:now,until:now+DAY,renewAt:now},
    {key:'a2',mn:221397,by:610,tpl:'deep',title:'Contract two',depth:'deep',durationMin:1440,status:'signed',at:now,signedAt:now,until:now+DAY,renewAt:now},
    {key:'a3',mn:500,by:610,tpl:'deep',title:'Moo deep',depth:'deep',durationMin:1440,status:'signed',at:now,signedAt:now,until:now+DAY}];
  let n=sent.length; await say(232922,'?contract list',1200);
  ok(/Contract one/.test(all(n)) && /Moo deep/.test(all(n)) && !/Contract two/.test(all(n)), "the other proprietor's list: their own with her and everybody else's, not Hal's with her");
  n=sent.length; await say(610,'?contract list',1200);
  ok(/Contract two/.test(all(n)) && /Moo deep/.test(all(n)) && !/Contract one/.test(all(n)), "Hal's list: his own with her, not the other proprietor's");
  n=sent.length; await say(221397,'?contract list',1200);
  ok(/Contract two/.test(all(n)) && /Contract one/.test(all(n)), "Laynie's: both of hers");
  n=sent.length; await say(620,'?contract check Laynie',1200);
  ok(/private/.test(all(n)) && !/Contract (one|two)/.test(all(n)), "Kit (no contract with her) asks what she holds: private");
  n=sent.length; await say(232922,'?contract check Laynie',5000);
  ok(/Contract one/.test(all(n)) && !/Contract two/.test(all(n)), "the other proprietor asks: only their own");
  n=sent.length; await say(620,'?contract check Moo',5000);
  ok(/Moo deep/.test(all(n)), "anybody else's: as before");
  n=sent.length; await say(232922,'?renew',1200);
  ok(/Contract one/.test(all(n)) && !/Contract two/.test(all(n)), "the renewals list: the same");
  // ---- her kryptonite, from her own Deed
  n=sent.length; await hid(221397,'deedKrypto',{id:'k1',mins:60,by:232922});
  ok(msgsTo(221397,'deedKryptoOk',n).some(m=>m.ok===false&&m.why==='none') && !W.__kryptoNow(221397), "no kryptonite on the books yet: nothin' happens, and her Deed's told");
  await say(221397,'?kryptonite set honeybee',1200);
  const rib=P(232922).ribbons||0;
  n=sent.length; await hid(221397,'deedKrypto',{id:'k2',mins:60,by:232922},800);
  ok(W.__kryptoNow(221397) && Math.abs(P(221397).krypto.until-(Date.now()+60*60000))<15000, "her Deed asks: her kryptonite, for the hour it said");
  ok(msgsTo(221397,'deedKryptoOk',n).some(m=>m.ok===true) && !/honeybee/.test(all(n)), "her Deed's told it went in, and the word's never sent");
  ok(!/punish|Deed|Pip|Hal/i.test(all(n).replace(/deedKryptoOk|"by":\d+/g,'')), "the room sees her go weak, never why or who");
  ok((P(232922).ribbons||0)===rib, "a punishment isn't findin' it: no ribbons");
  n=sent.length; await hid(500,'deedKrypto',{id:'k3',mins:60,by:221397});
  ok(msgsTo(500,'deedKryptoOk',n).some(m=>m.ok===false), "Moo's Deed can't (no kryptonite, not a proprietor)");
  await hid(221397,'deedKrypto',{end:true});
  ok(!W.__kryptoNow(221397) && P(221397).kryptoSafe>Date.now(), "her Deed's safeword ends it, and holds it off an hour");
  n=sent.length; await hid(221397,'deedKrypto',{id:'k4',mins:60,by:232922});
  ok(!W.__kryptoNow(221397) && msgsTo(221397,'deedKryptoOk',n).some(m=>m.why==='safe'), "asked again inside that hour: not yet");
  out(fails ? "FAIL ("+fails+")" : "ALL OK");
  process.exit(fails?1:0);
})().catch(e=>{ out("ERROR", e && e.stack || e); process.exit(1); });
