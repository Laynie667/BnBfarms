// Dec 29 list: the layin' show (bets on the count, Brood Queen of the Day), Brood Sow in the animal's own word, leeches
// that drink the whole time they're latched, pumps that scale with how full the udder is, and more room answers.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,trapN:30},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK","SUBJECT"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:5,trapN:30},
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
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||600); };
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.TRAP_COOLDOWN_MIN=0; cfg.CHAIN_CHANCE=0; cfg.SEND_INTERVAL_MS=1; cfg.TRAP_BEAT_S=0.3; cfg.NEST_MIN_H=0;
  ['Laynie','Moo','Hana','Pip','Rex'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const m of [500,600,800,900]) await say(m,'?stats',300);
  const prod=W.__prod||((mn)=>W.__st().prod&&W.__st().prod.get(mn));
  const pr=(mn)=>{ const r=P(mn); return (W.__prodOf?W.__prodOf(mn):null) || (L().prod&&L().prod[mn]) || r.prod; };
  let n;

  // ── Brood Sow, in their own word ──
  n=sent.length; await say(500,'?brood');
  ok(/BROOD BOOK · Brood Cow [\[(]30 traps/.test(to(500,n)), 'a cow at 25+ traps is a Brood Cow in her brood book');
  n=sent.length; await say(800,'?brood');
  ok(/Brood Sow [\[(]30 traps/.test(to(800,n)), 'a pig is still a Brood Sow');
  n=sent.length; await say(900,'?brood');
  ok(/Brood Mare [\[(]26 traps/.test(to(900,n)), 'a pony (a boy) is wrote down as a Brood Mare');

  // ── the layin' show ──
  const p5=pr(500);
  ok(!!p5, 'Moo has a production record');
  p5.eggs={n:30, by:600, since:0, layAt:Date.now()+86400000, types:{}};
  const rib0=P(600).ribbons;
  const R=Math.random; Math.random=()=>0;   // (the farm girl's guess: 30 × 0.7 = 21, so high wins)
  n=sent.length; await say(500,'?lay',300); Math.random=R;
  ok(/Layin'!|layin'|nest post|rail|Show's on|down tools|straw/.test(all(n)), 'thirty eggs at the nest: the farm girl rings the bell');
  ok(/reckons 21 eggs\. \?bet <ribbons> high/.test(to(600,n)), 'Hana, beside the nest, is offered a bet on the count');
  ok(!/reckons/.test(to(500,n)), '...and the one layin\' isn\'t');
  await say(600,'?bet 3 high',300);
  ok(W.__layShow().get(500).stakes.length===1, 'Hana\'s 3 ribbons are down on high');
  await wait(3500);
  ok(!p5.eggs && !W.__layShow().has(500), 'the clutch is laid and the book is closed');
  ok(P(600).ribbons===rib0-3+6, 'thirty beat the line: Hana doubles her money ('+P(600).ribbons+')');
  ok(W.__broodQueen() && W.__broodQueen().mn===500 && W.__broodQueen().n===30, 'thirty eggs: Moo is the Brood Queen of the Day');
  await wait(4500);
  ok(/BROOD QUEEN OF THE DAY|Brood Queen of the Day/.test(all(n)) && P(500).broodQueens===1, '...the room hears it, and the brood book counts the crown');
  n=sent.length; await say(500,'?brood');
  ok(/Brood Queen of the Day: 1 time/.test(to(500,n)), 'the brood book shows it');
  // a smaller clutch doesn't take it; a bigger one does
  const p8=pr(800); chars[4].MapData.Pos={X:16,Y:11};
  p8.eggs={n:12, by:600, since:0, layAt:Date.now()+86400000, types:{}};
  await say(800,'?lay',300); await wait(3000);
  ok(W.__broodQueen().mn===500, 'Pip\'s twelve don\'t beat Moo\'s thirty');
  p8.eggs={n:44, by:600, since:0, layAt:Date.now()+86400000, types:{}};
  n=sent.length; await say(800,'?lay',300); await wait(8500);
  ok(W.__broodQueen().mn===800 && W.__broodQueen().n===44 && P(800).broodQueens===1, 'forty-four: Pip takes the crown');
  ok(/took your Brood Queen crown/.test(to(500,n)), 'and Moo\'s told who took it off her');
  // the safeword: stakes back
  p5.eggs={n:20, by:600, since:0, layAt:Date.now()+86400000, types:{}}; cfg.TRAP_BEAT_S=3;
  await say(500,'?lay',300); const rib1=P(600).ribbons; await say(600,'?bet 2 low',300);
  await say(500,'?safe',800);
  ok(!W.__layShow().has(500) && P(600).ribbons===rib1, 'Moo\'s safeword stops the layin\', and Hana\'s two ribbons come back');
  cfg.TRAP_BEAT_S=0.3;

  // ── leeches drink the whole time they're latched ──
  const r6=P(600), p6=pr(600); p6.milk=10000;
  r6.gear={chestbra:{label:'Trough Leeches',until:Date.now()+600000,src:'trap'}}; r6.leechFed={got:2500,at:Date.now(),next:0};
  n=sent.length; W.__heartbeat(); await wait(400);
  ok(p6.milk<10000 && p6.milk>9800 && r6.leechFed.got>2500, 'latched: the leeches take a sip every heartbeat ('+Math.round(10000-p6.milk)+' mL)');
  ok(/leech/i.test(all(n)), '...with a line about it now and then');
  r6.gear.chestbra.until=Date.now()-1; n=sent.length; W.__heartbeat(); await wait(400);
  ok(!r6.leechFed && /2\.\d L/.test(all(n)), 'when they come off, the room hears the total ('+all(n).slice(0,160)+')');

  // ── a pump scales with how full they are ──
  const p9=pr(900); chars[5].Appearance=[{Asset:{Name:'LactationPump',Group:{Name:'ItemNipples'}},Property:{SuctionLevel:4}}];
  P(900).milkable=true; p9.milk=7000; W.__heartbeat(); await wait(300);
  const big=7000-p9.milk;
  p9.milk=500; W.__heartbeat(); await wait(300);
  const small=500-p9.milk;
  ok(big>30 && big<45 && small<20 && big>2*small, 'flat out: a brimmin\' udder gives '+Math.round(big)+' mL a heartbeat, a near-empty one '+Math.round(small*10)/10);

  // ── room answers ──
  n=sent.length; handlers.ChatRoomMessage({Sender:600,Type:'Chat',Content:'how do I get milked here?'}); await wait(500);
  ok(/milkin' stall/.test(to(600,n)), '"how do I get milked?" asked out loud: whispered how');
  n=sent.length; handlers.ChatRoomMessage({Sender:800,Type:'Chat',Content:'what are ribbons for?'}); await wait(500);
  ok(/Ribbons are the farm's money/.test(to(800,n)), '"what are ribbons for?" (not a how-do-I): answered too');
  n=sent.length; handlers.ChatRoomMessage({Sender:800,Type:'Chat',Content:'how do I turn traps off'}); await wait(500);
  ok(/\?traps off/.test(to(800,n)), '"how do I turn traps off": answered');
  n=sent.length; handlers.ChatRoomMessage({Sender:900,Type:'Chat',Content:'what is the weather like'}); await wait(500);
  ok(!to(900,n), 'small talk gets nothin\'');

  // ── the new guides ──
  n=sent.length; await say(600,'?help crafting'); ok(/CRAFTIN' FOR THE FARM/.test(to(600,n)) && /Visor maker/.test(to(600,n)), '?help crafting');
  n=sent.length; await say(600,'?help visor'); ok(/CRAFTIN' FOR THE FARM/.test(to(600,n)), '?help visor finds it too');
  n=sent.length; await say(600,'?help hypno'); ok(/HYPNO & TRANCE/.test(to(600,n)) && /Take me under now/.test(to(600,n)), '?help hypno');
  n=sent.length; await say(600,'?help path'); ok(/TRAININ' PATHS/.test(to(600,n)), '?help path: the trainin\' guide');
  n=sent.length; await say(600,'?help orientation'); ok(/WHO'S WHO/.test(to(600,n)) && /\?apply/.test(to(600,n)), '?help orientation: the staff first look');
  n=sent.length; await say(600,'?help'); ok(/crafting · hypno · training · hooked · staffjob/.test(to(600,n)), '...and ?help lists them');
  ok(!warns.some(w=>/lay show|brood queen|leeches|scene/.test(w)), 'no warnings'+(warns.filter(w=>/lay show|brood queen|leeches|scene/.test(w)).slice(0,2).join(' ; ')));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
