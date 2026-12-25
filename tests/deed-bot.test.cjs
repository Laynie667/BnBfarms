// THE FARMHAND'S DEED, THE FARM'S SIDE (Dec 24). A player's Deed says hello to the farm girl: she keeps their hardcore
// on their record (so the farm keeps to it when their Deed isn't there to say), and tells their Deed whether they're on
// her books (farm stock: the proprietors hold a key to them).
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "600":S(600,"Hana"),
 "610":{mn:610,name:"Hand",roles:["FARMHAND"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}},PoseMapping:{BodyLower:"BaseLower"}});
const chars=[at(260239,1,1),at(221397,10,10),at(600,16,10),at(777,18,10)];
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
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const hid=async(mn,type,data,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})}); await wait(ms||400); };
const msgsTo=(mn,type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
const DAY=86400000;
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  const R=(mn)=>W.FarmhandLedger().people[mn];

  let n=sent.length; await hid(600,'deedHello',{ver:'0.1.0',hard:false,due:0,keys:[]});
  let w=msgsTo(600,'deedWelcome',n);
  ok(w.length===1 && w[0].stock===true, "farm stock's Deed hears she's on the books");
  ok(Array.isArray(w[0].staff) && w[0].staff.includes(610) && !w[0].staff.includes(221397) && !w[0].staff.includes(260239), "and who the farm's staff are (not the proprietors or the farm girl: they're the farm)");
  ok(!R(600).dispHard, "no hardcore, nothin' on her record");

  n=sent.length; await hid(600,'deedHello',{ver:'0.1.0',hard:true,due:Date.now()+5*DAY,keys:[221397,700]});
  ok(R(600).dispHard && R(600).dispHard.on && R(600).dispHard.keys.includes(700), "her Deed's hardcore goes on her record, with who holds the key");
  await hid(600,'deedHello',{ver:'0.1.0',hard:true,due:Date.now()+400*DAY,keys:[221397]});
  ok(R(600).dispHard.due <= Date.now()+31*DAY, "an end date further off than a month isn't believed");
  await hid(600,'deedHello',{ver:'0.1.0',hard:false,due:0,keys:[]});
  ok(!R(600).dispHard, "hardcore off in her Deed: it comes off her record");

  n=sent.length; await hid(777,'deedHello',{ver:'0.1.0',hard:false,due:0,keys:[]});
  w=msgsTo(777,'deedWelcome',n);
  ok(w.length===1 && w[0].stock===false && w[0].staff.length===0, "somebody who isn't on the books hears so, and no staff list");

  out(fails?('FAIL ('+fails+')'):'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR',e&&e.stack||e); process.exit(1); });
