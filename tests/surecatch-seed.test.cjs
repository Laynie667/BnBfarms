// SURE-CATCH AND A SEEDED TOY (Dec 5; Laynie: a breedin' baster she made with her own seed was "not impregnating, even
// though its got sure-catch serum going"). From the farm's books: the baster's second load into Millie never rolled at
// all (she was already full, so none of it stayed), and Naphiri had a contraceptive in, so nothin' could take, and
// nobody was told either time.
//   • a load that went in gets its roll even when they're full and it all ran back out (a stud's in my room always did)
//   • their Dispensary marks a load "Sure-Catch was in" when it lands: it counts however late I book it, hello or not
//   • Sure-Catch on and somethin' still stops it (a contraceptive, Fertile off): the mother's told why, the sire only that
//     it didn't take; not the same reason twice in half an hour; without Sure-Catch, nobody's nagged
//   • already carryin', a marked load adds to the litter
//   • a stud in my room, Sure-Catch on, a contraceptive in: told the same way
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,milkable:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "500":S(500,"Moo"), "600":S(600,"Hana",{freeuse:true}), "610":S(610,"Bo",{gender:"male",species:"bull"}), "630":S(630,"Dot",{fertile:false}), "640":S(640,"Sal")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(600,16,10),at(610,17,10),at(630,18,10),at(640,19,10)];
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
// what one player was told (a whisper or a beep), not the hidden farm messages
const toMn=(mn,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content!=='FarmhandMsg'&&(d.Target===mn||d.MemberNumber===mn)).map(([,d])=>JSON.stringify(d)).join(' ');
const regap=()=>{ const g=W.__st().seedGap; if (g) g.clear(); };
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ['Laynie','Moo','Hana','Bo','Dot','Sal'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const mn of [221397,500,600,610,630,640]) await say(mn,'?stats',400);
  for (const mn of [500,600,630,640]) await hid(mn,'dispHello',{ver:'0.32.0',farm:true,lscg:false,off:[],holes:1,seed:1,on:[]});

  // 1. Millie's second load: already full, every drop runs back out, Sure-Catch marked on it: it still catches
  const p=prod(600), cap=W.__capacity(600);
  p.held.vulva=cap; p.held.butt=0; p.held.mouth=0; p.preg=null; p.boosts=p.boosts||{}; delete p.boosts.ripe; delete p.boosts.contra;
  regap(); let n=sent.length;
  await hid(600,'dispSeed',{ep:'sure1',id:1,loads:[{h:'vulva',ml:10000,by:221397,at:Date.now(),here:1,sure:1}],held:{vulva:Math.round(cap)}});
  ok(p.preg && p.preg.sires[0]===221397, "1 a full belly, Sure-Catch marked on the load: Laynie's seed still catches ("+JSON.stringify(p.preg&&p.preg.sires)+")");

  // 2. full again, no Sure-Catch at all: it gets its roll now (a stud's always did), at the plain odds: a few tries, one takes
  p.preg=null; let took=0;
  for (let i=0;i<12 && !took;i++){ p.held.vulva=cap; regap(); p.boosts.ripe=Date.now()+3600000;   // (ripe: the next load that can take, takes)
    await hid(600,'dispSeed',{ep:'sure1',id:2+i,loads:[{h:'vulva',ml:5000,by:221397,at:Date.now(),here:1}],held:{}},150); if (p.preg) took=1; }
  ok(took===1, "2 full, no Sure-Catch, ripe: the load gets its roll and takes (before, a full belly never rolled at all)");

  // 3. a load from away, marked Sure-Catch, booked late with no Sure-Catch in their hello now: it counts
  const q=prod(640); q.preg=null; q.held.vulva=0; q.boosts=q.boosts||{}; delete q.boosts.ripe; regap();
  await hid(640,'dispSeed',{ep:'sure3',id:1,loads:[{h:'vulva',ml:500,by:221397,at:Date.now()-3600000,sure:1}],held:{vulva:120,butt:0,mouth:0}});
  ok(q.preg && q.preg.sires[0]===221397, "3 an away load marked Sure-Catch, booked an hour later: it took");

  // 4. Naphiri: a contraceptive in her, Sure-Catch on: nothin' takes, she's told why, Laynie only that it didn't
  const m=prod(500); m.preg=null; m.held.vulva=0; m.boosts=m.boosts||{}; m.boosts.contra=Date.now()+39*3600000; regap();
  n=sent.length;
  await hid(500,'dispSeed',{ep:'sure4',id:1,loads:[{h:'vulva',ml:13333,by:221397,at:Date.now(),here:1,sure:1}],held:{}},1500);
  ok(!m.preg, "4 a contraceptive in her: Sure-Catch or not, it doesn't take");
  ok(/contraceptive in you kept Laynie's seed from takin'/.test(toMn(500,n)) && /wears off in about 39 hours/.test(toMn(500,n)), "4 ...she's told why, and when it wears off ("+toMn(500,n).slice(0,200)+")");
  ok(/didn't take in Moo/.test(toMn(221397,n)) && !/contraceptive/.test(toMn(221397,n)), "4 ...Laynie's told it didn't take, not why");
  regap(); n=sent.length;
  await hid(500,'dispSeed',{ep:'sure4',id:2,loads:[{h:'vulva',ml:13333,by:221397,at:Date.now(),here:1,sure:1}],held:{}},1200);
  ok(!/contraceptive/.test(toMn(500,n)), "4 ...not told again inside half an hour");

  // 5. Fertile off: told to say ?fertile on
  regap(); n=sent.length;
  await hid(630,'dispSeed',{ep:'sure5',id:1,loads:[{h:'vulva',ml:300,by:221397,at:Date.now(),here:1,sure:1}],held:{}},1200);
  ok(!prod(630).preg && /\?fertile on/.test(toMn(630,n)), "5 not Fertile, Sure-Catch on: nothin' takes, and she's told how to change that");

  // 6. no Sure-Catch, a contraceptive in: no nag (not takin' is just how it goes)
  const s6=prod(640), keep=s6.preg; s6.preg=null; s6.boosts.contra=Date.now()+3600000; regap(); n=sent.length;
  await hid(640,'dispSeed',{ep:'sure3',id:2,loads:[{h:'vulva',ml:300,by:221397,at:Date.now(),here:1}],held:{}},1200);
  ok(!s6.preg && !/contraceptive/.test(toMn(640,n)), "6 no Sure-Catch: nobody's nagged");
  delete s6.boosts.contra; s6.preg=keep;

  // 7. already carryin', a marked load adds to the litter
  const c0=(q.preg&&q.preg.count)||0; regap();
  await hid(640,'dispSeed',{ep:'sure3',id:3,loads:[{h:'vulva',ml:300,by:610,at:Date.now(),here:1,sure:1}],held:{}},1200);
  ok(q.preg && q.preg.count>c0 && q.preg.sires.includes(610), "7 already carryin': a marked load adds to the litter ("+c0+" -> "+(q.preg&&q.preg.count)+")");

  // 8. their hello says Sure-Catch (the old way, no mark on the load): a full belly still catches
  const h8=prod(600); h8.preg=null; h8.held.vulva=cap; delete h8.boosts.ripe; regap();
  await hid(600,'dispHello',{ver:'0.32.0',farm:true,lscg:false,off:[],holes:1,seed:1,on:['surecatch']});
  await hid(600,'dispSeed',{ep:'sure1',id:40,loads:[{h:'vulva',ml:4000,by:221397,at:Date.now(),here:1}],held:{}});
  ok(h8.preg && h8.preg.sires[0]===221397, "8 Sure-Catch in their hello, an unmarked load, full belly: it catches");

  // 9. a stud in my room, Sure-Catch on (hello), a contraceptive in: she's told why
  h8.preg=null; h8.held.vulva=0; h8.boosts.contra=Date.now()+2*3600000;
  const bo=prod(610); bo.semen=60; bo.deniedUntil=0; bo.fills=[];
  n=sent.length; await say(610,'?cum Hana pussy',2000);
  ok(!h8.preg && /contraceptive in you kept Bo's seed/.test(toMn(600,n)), "9 Bo in Hana, Sure-Catch on, a contraceptive in: no litter, and she's told why ("+toMn(600,n).slice(0,160)+")");

  out(fails ? fails+' FAILED' : 'all passed'); if (warns.some(w=>/seed:|seal:/.test(w))) out('warns: '+warns.filter(w=>/seed:|seal:/.test(w)).join(' / '));
  process.exit(fails?1:0);
})();
