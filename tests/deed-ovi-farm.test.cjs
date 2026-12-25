// AN OVIPOSITOR'S LOAD FROM THE DEED, THE FARM'S SIDE (Dec 25). A load set up in somebody's Deed as an ovipositor's
// comes to the farm girl through their Dispensary marked `ov`: she books a clutch of eggs instead of a roll to catch,
// only in somebody who's said ?eggs on, only in a pussy or an ass, never past their limits.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,milkable:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "500":S(500,"Moo"), "600":S(600,"Hana"), "610":S(610,"Bo",{gender:"male",species:"bull"}), "640":S(640,"Away")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}},PoseMapping:{BodyLower:"BaseLower"}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(600,16,10),at(610,17,10)];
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
const prod=mn=>W.__prodOf(mn);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||1500); };
const hid=async(mn,type,data,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})}); await wait(ms||400); };
const msgsTo=(mn,type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
const roomText=(from)=>sent.slice(from||0).filter(([e,d])=>e==='ChatRoomChat'&&d&&d.Content!=='FarmhandMsg'&&typeof d.Content==='string').map(([,d])=>d.Content).join(' | ');
const allText=(from)=>sent.slice(from||0).map(([e,d])=>JSON.stringify(d)).join(' ');
const DAY=86400000, HOUR=3600000;
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ['Laynie','Moo','Hana','Bo'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const mn of [221397,500,600,610]) await say(mn,'?stats',500);
  await say(600,'?eggs on',600);
  const p=prod(600), now=Date.now(), preg0=p.preg;
  let n=sent.length;
  await hid(600,'dispSeed',{ep:'ovi00001',id:1,loads:[{h:'vulva',ml:500,by:610,at:now,here:1,ov:1}],held:{}},800);
  ok(p.eggs && p.eggs.n>=cfg.EGG_COUNT[0] && p.eggs.by===610 && p.eggs.layAt>now+DAY, "Hana said ?eggs on: Bo's ovipositor load leaves a clutch ("+(p.eggs&&p.eggs.n)+" eggs)");
  ok(p.preg===preg0, "...and it doesn't catch a litter");
  ok(/ovipositor load left Hana carryin' a clutch/.test(roomText(n)+allText(n)), "...and she's told");
  const e1=p.eggs.n;
  await hid(600,'dispSeed',{ep:'ovi00001',id:2,loads:[{h:'mouth',ml:500,by:221397,at:now,here:1,ov:1}],held:{}},800);
  ok(p.eggs.n===e1, "down her throat: no eggs");
  await hid(600,'dispSeed',{ep:'ovi00001',id:3,loads:[{h:'butt',ml:500,by:500,at:now,here:1,ov:1}],held:{}},800);
  ok(p.eggs.n>e1, "in her ass, from somebody else: another clutch, stacked on the first ("+p.eggs.n+")");
  const m=prod(500); n=sent.length;
  await hid(500,'dispSeed',{ep:'ovi00002',id:1,loads:[{h:'vulva',ml:500,by:610,at:now,here:1,ov:1}],held:{}},800);
  ok(!m.eggs, "Moo never said ?eggs on: no eggs");
  out(fails ? "FAIL ("+fails+")" : "ALL OK");
  process.exit(fails?1:0);
})().catch(e=>{ out("ERROR", e && e.stack || e); process.exit(1); });
