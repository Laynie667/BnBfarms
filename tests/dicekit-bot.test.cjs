// THE DICE KIT, THE FARM'S SIDE (Dec 26). Laynie: "players can bank their ribbons to buy a "Dice up" ... and the winner
// also recieves 10 percent of the losers ribbons"; "a "max roll" ... a sabotage or two". The farm keeps each player's
// kit in its books: bought with ribbons (?buy, or the Deed), spent when their Deed asks (the farm tells the whole room
// at once), and with ribbons on it, the winner's tenth paid once both Deeds agree who won.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "600":S(600,"Hana",{ribbons:200}),
 "700":S(700,"Lana",{ribbons:90}),
 "610":{mn:610,name:"Hand",roles:["FARMHAND"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}},PoseMapping:{BodyLower:"BaseLower"}});
const chars=[at(260239,1,1),at(221397,10,10),at(600,16,10),at(700,17,10),at(777,18,10)];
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
  const room=(type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&!d.Target&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
  const said=(from)=>sent.slice(from||0).map(([e,d])=>JSON.stringify(d||{})).join('\n');   // (map rooms send emotes several ways: any of them)

  // buyin' from the Deed
  let n=sent.length; await hid(600,'deedDiceKitAsk',{});
  let k=msgsTo(600,'deedDiceKit',n);
  const P=k[0]&&k[0].prices||{};   // (her price: the store's, less any perk of hers)
  ok(k.length===1 && k[0].books===true && k[0].ribbons===200 && P.up6>=13 && P.up6<=15 && P.max>=54 && P.max<=60 && P.third>=31 && P.third<=35, "her Deed asks: what's in her kit, her ribbons, and the farm's prices (her own, perks and all)");
  n=sent.length; await hid(600,'deedDiceBuy',{k:'up6'});
  k=msgsTo(600,'deedDiceKit',n);
  ok(W.__diceKit(600).up6===1 && R(600).ribbons===200-P.up6 && k.length>=1 && k[k.length-1].kit.up6===1, "a d6 dice-up bought from the Deed: 15 ribbons, in her kit");
  n=sent.length; await hid(777,'deedDiceBuy',{k:'up4'});
  k=msgsTo(777,'deedDiceKit',n);
  ok(k.length===1 && /folks on the books/.test(k[0].no) && k[0].books===false, "somebody not on the books: no");
  // buyin' with ?buy
  n=sent.length; await hid(600,'deedDiceBuy',{k:'max'});
  ok(W.__diceKit(600).max===1 && R(600).ribbons===200-P.up6-P.max, "a max roll: dear");
  const left=R(600).ribbons;
  R(700).ribbons=5; n=sent.length; await hid(700,'deedDiceBuy',{k:'third'});
  k=msgsTo(700,'deedDiceKit',n);
  ok(!W.__diceKit(700).third && R(700).ribbons===5 && k.length===1 && /3\d ribbons/.test(k[0].no), "not enough ribbons: nothin' bought, she's told");
  R(700).ribbons=90;

  // usin' one: the farm takes it and tells the whole room at once
  n=sent.length; await hid(600,'deedDiceUse',{g:'g0123456789',them:700,k:'up6',u:'abcd1234'});
  let u=room('deedDiceUsed',n);
  ok(u.length===1 && u[0].mn===600 && u[0].them===700 && u[0].k==='up6' && u[0].u==='abcd1234' && W.__diceKit(600).up6===0, "her d6 dice-up used: off her kit, and one message to the whole room");
  n=sent.length; await hid(600,'deedDiceUse',{g:'g0123456789',them:700,k:'up6',u:'abcd1234'});
  ok(room('deedDiceUsed',n).length===0, "the same use sent twice: spent once");
  n=sent.length; await hid(600,'deedDiceUse',{g:'g0123456789',them:700,k:'up6',u:'zzzz9999'});
  k=msgsTo(600,'deedDiceKit',n);
  ok(room('deedDiceUsed',n).length===0 && k.length===1 && /no a d6 dice-up/.test(k[0].no) && k[0].g==='g0123456789', "none left: no, and her Deed hears which game");
  n=sent.length; await hid(600,'deedDiceUse',{g:'g0123456789',them:999,k:'max',u:'q1'});
  ok(room('deedDiceUsed',n).length===0 && W.__diceKit(600).max===1, "against somebody not in the room: no");
  n=sent.length; await hid(600,'deedDiceUse',{g:'hp123',them:0,k:'max',u:'q2'});
  ok(room('deedDiceUsed',n).length===1 && W.__diceKit(600).max===0, "against the house (nobody else): fine");

  // the winner's tenth: once both Deeds agree
  n=sent.length; await hid(600,'deedDiceResult',{g:'gaaaaaaaaaa',a:600,b:700,w:600});
  ok(R(700).ribbons===90, "one Deed's word: nothin' paid yet");
  await hid(700,'deedDiceResult',{g:'gaaaaaaaaaa',a:600,b:700,w:600});
  ok(R(700).ribbons===81 && R(600).ribbons===left+9, "both agree Hana won: a tenth of Lana's 90 (9) goes to Hana");
  await wait(600);
  ok(/pockets 9 of \w+'s ribbons, the winner's tenth/.test(said(n)), "...and the room hears it");
  await hid(700,'deedDiceResult',{g:'gaaaaaaaaaa',a:600,b:700,w:600});
  ok(R(700).ribbons===81, "told again: paid once");
  n=sent.length;
  await hid(600,'deedDiceResult',{g:'gbbbbbbbbbb',a:600,b:700,w:600}); await hid(700,'deedDiceResult',{g:'gbbbbbbbbbb',a:600,b:700,w:700});
  ok(R(700).ribbons===81 && R(600).ribbons===left+9 && /don't agree who won/.test(said(n)), "they don't agree: no ribbons change hands");
  await hid(777,'deedDiceResult',{g:'gcccccccccc',a:600,b:700,w:777});
  ok(R(600).ribbons===left+9, "somebody not in the game can't say who won");
  n=sent.length;
  await hid(600,'deedDiceResult',{g:'gdddddddddd',a:600,b:777,w:600}); await hid(777,'deedDiceResult',{g:'gdddddddddd',a:600,b:777,w:600});
  ok(R(600).ribbons===left+9 && /between folks on the farm's books/.test(said(n)), "a game with somebody off the books: for the fun of it");

  // the store
  n=sent.length; await hid(600,'deedDiceBuy',{k:'half'});
  ok(W.__diceKit(600).half===1, "a sabotage bought");
  out(fails?('FAIL ('+fails+')'):'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR',e&&e.stack||e); process.exit(1); });
