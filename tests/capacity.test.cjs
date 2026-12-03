// ROOM IN THE BELLY, THE FARM GIRL'S SIDE (Dec 2; Laynie: "add some more cum capacity boosting items in the dispensary,
// following the ml, l, or gallons and dosing multipliers"). A Capacity Serum makes as much room as it says for good, a
// Stretch Tonic for an hour (spillin' what doesn't fit when it wears off), worn capacity gear while it's on, a belly
// trainer for good every 12 hours worn, and room made away comes in with a player's Dispensary's loads (dispSeed).
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,milkable:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "500":S(500,"Moo"), "501":S(501,"Daisy"), "502":S(502,"Clover"), "503":S(503,"Bess"), "504":S(504,"Pip",{breedable:false}), "505":S(505,"Rue")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(501,16,10),at(502,17,10),at(503,18,10),at(504,19,10),at(505,20,10)];
const W={document:doc,addEventListener(){},dispatchEvent(){},CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
W.LZString={ compressToBase64:(t)=>Buffer.from(t).toString('base64'), decompressFromBase64:(t)=>Buffer.from(t,'base64').toString() };
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const prod=mn=>W.__prodOf(mn), cap=mn=>Math.round(W.__capacity(mn));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||1500); };
const hid=async(mn,type,data,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})}); await wait(ms||400); };
const msgsTo=(mn,type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
const roomText=(from)=>sent.slice(from||0).filter(([e,d])=>e==='ChatRoomChat'&&d&&d.Content!=='FarmhandMsg'&&typeof d.Content==='string').map(([,d])=>d.Content).join(' | ');
const gear=(group,name,desc,by)=>({Asset:{Name:'LeatherBelt',Group:{Name:group},Description:'Belt'},Craft:{Name:name,Description:desc||'',MemberNumber:by||221397,MemberName:'Laynie'},Property:{}});
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  for (const mn of [500,501,502,503,504,505]) await say(mn,'?stats',400);

  // ---- a Capacity Serum: as much as it says, times its x; no amount, the usual 250 mL
  const c0=cap(500);
  W.__shot(500,221397,'capacity serum 2 l x3',{});
  ok(cap(500)-c0===6000, 'Capacity Serum 2 L x3: six litres more room, for good ('+c0+' to '+cap(500)+')');
  const c1=cap(500); W.__shot(500,221397,'capacity serum',{});
  ok(cap(500)-c1===250, '...and one that doesn\'t say: the usual 250 mL');
  const c2=cap(500); W.__shot(500,221397,'capacity serum | stretches her belly half a gallon. filled with my seed, 300 ml in her pussy',{});
  ok(cap(500)-c2===1893, '...the amount by the capacity words is the room, not the seed beside it (+'+(cap(500)-c2)+' mL)');
  W.__shot(500,221397,'capacity serum 20 gallons x5',{});
  ok(prod(500).capBonus===cfg.PROD.MAX_CAPACITY-cfg.PROD.BASE_CAPACITY, '...and never past 50 L of their own ('+cap(500)+')');

  // ---- a Stretch Tonic: room for an hour, another adds on; when it wears off, what doesn't fit spills
  const t0=cap(501);
  W.__shot(501,221397,'stretch tonic 5 l',{});
  const p1=prod(501);
  ok(cap(501)-t0===5000 && p1.capTemp && p1.capTemp.until>Date.now()+55*60000 && !(p1.capBonus>0), 'Stretch Tonic 5 L: five litres more for the hour, none of it for good ('+t0+' to '+cap(501)+')');
  W.__shot(501,221397,'belly tonic x2',{});
  ok(cap(501)-t0===7000, '...a Belly Tonic x2 on top: two litres more (no amount: a litre a dose)');
  ok(/stretch tonic, 7\.0 L more room/i.test(String(W.__myShots(501))), '...and ?myshots shows it');
  p1.held.vulva=4000; p1.held.butt=2000; p1.capTemp.until=Date.now()-1000; p1.last=Date.now()-1000;
  let n=sent.length; W.__pt(); await wait(600);
  const h1=p1.held.vulva+p1.held.butt+p1.held.mouth;
  ok(!p1.capTemp && Math.round(h1)<=cap(501)+1, 'it wears off: back to their usual, and what doesn\'t fit spills ('+Math.round(h1)+' mL held, holds '+cap(501)+')');
  ok(/stretch tonic wears off|tonic lets go|shrinks back|tonic fades/i.test(roomText(n)), '...and the room sees it gush ('+(roomText(n).match(/[^|]*tonic[^|]*/)||[''])[0].slice(0,90)+')');

  // ---- worn gear that says capacity: as much as it says while it's on, times its x; a drip doses instead
  const w0=cap(502);
  chars.find(c=>c.MemberNumber===502).Appearance=[gear('ItemPelvis','Capacity Belt','holds a litre more, x2')];
  await wait(5200);
  ok(cap(502)-w0===2000, 'worn Capacity Belt, a litre x2: two litres more while it\'s on ('+w0+' to '+cap(502)+')');
  chars.find(c=>c.MemberNumber===502).Appearance=[gear('ItemPelvis','Plain Capacity Belt','')];
  await wait(5200);
  ok(cap(502)-w0===100, '...one that doesn\'t say: 100 mL, as ever');
  chars.find(c=>c.MemberNumber===502).Appearance=[gear('ItemNeck','IV Drip','capacity 3 L')];
  await wait(5200);
  ok(cap(502)-(prod(502).capBonus||0)===w0, '...an IV drip that says capacity doses it instead: no room just for wearin\' it');
  chars.find(c=>c.MemberNumber===502).Appearance=[];

  // ---- a belly trainer: room for good every 12 hours worn
  chars.find(c=>c.MemberNumber===503).Appearance=[gear('ItemTorso','Belly Trainer','1 L x2')];
  await wait(5200);   // (worn gear is read again every five seconds)
  const b0=cap(503), p3=prod(503);
  ok(b0===cfg.PROD.BASE_CAPACITY, 'a Belly Trainer isn\'t room just for wearin\' it ('+b0+')');
  n=sent.length; W.__pt(); await wait(400);
  ok(p3.capTrain && p3.capTrain.on && /Belly Trainer/.test(roomText(n)), 'it goes on, and the room hears it start its work ('+(roomText(n).match(/[^|]*Belly Trainer[^|]*/)||[''])[0].slice(0,80)+')');
  p3.capTrain.ms=12*3600000-1000; p3.last=Date.now()-60000;
  n=sent.length; W.__pt(); await wait(400);
  ok(p3.capBonus===2000 && cap(503)===b0+2000, '...twelve hours in it: two litres more, for good ('+cap(503)+')');
  ok(/2\.0 L more|2\.0 L for good|fit 2\.0 L|take 2\.0 L/.test(roomText(n)), '...and the room hears that ('+(roomText(n).match(/[^|]*Belly Trainer[^|]*/)||[''])[0].slice(0,90)+')');
  chars.find(c=>c.MemberNumber===503).Appearance=[];
  await wait(5200);
  ok(cap(503)===b0+2000, '...it comes off and the room stays');

  // ---- room made away comes with their Dispensary's loads: once by its number, a tonic for what's left of its hour
  await hid(505,'dispHello',{ver:'0.31.0',farm:true,lscg:false,off:[],holes:1,seed:1,belly:1});
  const d0=cap(505);
  n=sent.length; await hid(505,'dispSeed',{ep:'roomy',id:1,loads:[],held:{},cap:1500,capT:{ml:2000,until:Date.now()+30*60000}},800);
  ok(cap(505)-d0===3500 && prod(505).capBonus===1500, 'from their Dispensary: 1.5 L for good and a 2 L tonic ('+d0+' to '+cap(505)+')');
  const ans=msgsTo(505,'dispSeedOk',n).pop();
  ok(ans && ans.seed && ans.seed.capB===d0+1500 && ans.seed.capT && ans.seed.capT.ml===2000, '...and she sends back their own room without the tonic, and the tonic on its own');
  await hid(505,'dispSeed',{ep:'roomy',id:1,loads:[],held:{},cap:1500,capT:{ml:2000,until:Date.now()+30*60000}},800);
  ok(prod(505).capBonus===1500 && cap(505)-d0===3500, '...told twice under the same number: not twice the room');
  chars.find(c=>c.MemberNumber===505).Appearance=[gear('ItemTorso','Belly Trainer','1 L')];
  await wait(5200);
  const p5=prod(505); W.__pt(); p5.capTrain=p5.capTrain||{}; p5.capTrain.ms=12*3600000-1000; p5.capTrain.on=true; p5.last=Date.now()-60000; W.__pt();
  ok(p5.capBonus===1500, '...their Dispensary counts their belly trainer, so I don\'t count it twice');
  chars.find(c=>c.MemberNumber===505).Appearance=[];
  // not breedable: the room still counts, the loads don't
  const e0=cap(504);
  n=sent.length; await hid(504,'dispSeed',{ep:'pip',id:1,loads:[{h:'vulva',ml:100,by:500,at:Date.now(),here:1}],held:{},cap:800},800);
  const a2=msgsTo(504,'dispSeedOk',n).pop();
  ok(cap(504)-e0===800 && a2 && a2.none==='breedable' && a2.capB===e0+800 && !(prod(504).held.vulva>0), 'not breedable: the 800 mL of room still counts, the load doesn\'t, and she says so with their room');

  out(fails?fails+' FAILED':'ALL PASSED'); process.exit(fails?1:0);
})();
