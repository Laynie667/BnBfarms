// SHIFTS FROM THE DEED, THE FARM'S SIDE (Dec 25): a staff member's Deed says they're on a livestock shift: turned out to
// pasture for it, keys away; a farmhand shift: on duty; after, put back just as they were. ?shifts shows the board.
// (Was: THE FARMHAND'S DEED, THE FARM'S SIDE (Dec 24).) A player's Deed says hello to the farm girl: she keeps their hardcore
// on their record (so the farm keeps to it when their Deed isn't there to say), and tells their Deed whether they're on
// her books (farm stock: the proprietors hold a key to them).
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "600":S(600,"Hana"),
 "610":{mn:610,name:"Hand",roles:["FARMHAND"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "611":{mn:611,name:"Pastured",roles:["FARMHAND"],onDuty:false,pastureStock:false,herds:[],tempKeys:[],cover:[],gender:"female"}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}},PoseMapping:{BodyLower:"BaseLower"}});
const chars=[at(260239,1,1),at(221397,10,10),at(600,16,10),at(777,18,10),at(610,12,12),at(611,13,13)];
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
  for (const mn of [610,611,600]) await hid(mn,'hello',{ver:'0.121.0'},50);
  await hid(221397,'outfitSave',{slot:'uniform:farmhand',data:'HANDDATA',items:5,locks:0},50);
  await hid(221397,'outfitSave',{slot:'stock',data:'STOCKDATA',items:7,locks:0},50);
  let n=sent.length; await hid(610,'deedShift',{on:true,kind:'stock',until:Date.now()+3600000,name:'Morning milk',dress:true});
  const dressed=msgsTo(610,'outfit',n)[0]||{};
  ok(dressed.auto===true && R(610).shiftDressed===dressed.slot && !!dressed.slot, "dressed for it: her stock outfit goes on with no askin' (she picked it on the shift)");
  ok(R(610).onDuty===false && R(610).roles.includes('LIVESTOCK') && R(610).shiftWas && R(610).shiftWas.onDuty===true, "a farmhand's livestock shift: turned out to pasture (stock, keys away), and how they were is kept");
  let a=msgsTo(610,'deedShiftOk',n);
  ok(a.length===1 && a[0].on===true && /Keys are put away/.test(a[0].said), "and told so");
  n=sent.length; await hid(610,'deedShift',{on:true,kind:'stock',until:Date.now()+3600000});
  ok(msgsTo(610,'deedShiftOk',n).length===0 && R(610).shiftWas.onDuty===true, "said again (the farm girl reloaded, or they came back): nothin' switched twice");
  ok(/N610 \(610\): livestock · Morning milk/.test(W.__shiftsText()), "the office board shows who's on shift, as what");
  n=sent.length; await hid(610,'deedShift',{on:false,why:'done'});
  ok((msgsTo(610,'outfitBack',n)[0]||{}).farmLocks===true && !R(610).shiftDressed, "shift's done: her own clothes back, the farm's padlocks opened");
  ok(R(610).onDuty===true && !R(610).roles.includes('LIVESTOCK') && !R(610).shiftWas && /yourself again/.test((msgsTo(610,'deedShiftOk',n)[0]||{}).said||''), "shift's done: back on duty, the livestock role gone again, and told");
  // a farmhand shift for someone out at pasture
  n=sent.length; await hid(611,'deedShift',{on:true,kind:'hand',dress:true});
  ok((msgsTo(611,'outfit',n)[0]||{}).slot==='uniform:farmhand', "a farmhand shift: into the farmhand uniform");
  ok(R(611).onDuty===true, "a farmhand shift: on duty for it");
  await hid(611,'deedShift',{on:false});
  ok(R(611).onDuty===false, "after: back out to pasture, as they were");
  // somebody off the books
  n=sent.length; await hid(777,'deedShift',{on:true,kind:'stock'});
  ok(/not on the farm's books/.test((msgsTo(777,'deedShiftOk',n)[0]||{}).said||''), "somebody not on the books: told a shift needs them on them");
  // plain stock: nothin' to switch, just on the board
  n=sent.length; await hid(600,'deedShift',{on:true,kind:'stock'});
  ok(msgsTo(600,'outfit',n).length===0, "a shift that says not to: nobody's dressed");
  ok(R(600).onDuty===true && !R(600).shiftWas && /N600 \(600\): livestock/.test(W.__shiftsText()), "livestock who aren't staff: on the board, nothin' switched");
  out(fails?('FAIL ('+fails+')'):'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR',e&&e.stack||e); process.exit(1); });
