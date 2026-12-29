// Glory stalls, Dec 29: the lamp over a stall (the room sees it fill, never who), a new day wipes the board and names the
// busiest stall, and the stranger who knocked somebody up in a stall is named at the birth (his kind, his size, the stall),
// with his kind's young. A trap's nameless strangers are named the same way.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK"],species:"cow",onDuty:true,herds:[{leader:221397,type:"perm",since:1}],tempKeys:[],cover:[],breedable:true,fertile:true,degradeMe:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[],futa:true}
},applications:[],archive:{},log:[],stuckLog:[],spots:{"glory-1":{X:5,Y:5},"glory-1-visitor":{X:5,Y:6},"glory-2":{X:8,Y:5},"glory-2-visitor":{X:8,Y:6}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X,Y},PrivateState:{}},Appearance:[]});
const chars=[at(260239,1,1),at(221397,20,20),at(500,5,5),at(600,30,30)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:(W.__mutual||W.Player.FriendList).map(m=>({MemberNumber:m}))}),0); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,500]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const realTimeout=setTimeout, wait=ms=>new Promise(r=>realTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
// wait till the bot's send queue is empty (it paces messages), plus the 5 s per-person command gap
const drain=async(min)=>{ await wait(min||300); for(let i=0;i<400;i++){ const s=W.__st(); if(!s.queue.length&&!s.urgent.length&&!s.sending) break; await wait(100);} await wait(200); };
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const toWhom=(k,mn)=>sent.slice(k).filter(([e,d])=>d&&d.Target===mn&&(d.Type==='Whisper'||d.Type==='Hidden')).map(([e,d])=>d.Content);
const beepsTo=(k,mn)=>sent.slice(k).filter(([e,d])=>e==='AccountBeep'&&d.MemberNumber===mn).map(([e,d])=>d.Message);
// (the farm's room lines go out as an emote, or as a quiet line to each person in the room)
const emotes=(k)=>sent.slice(k).filter(([e,d])=>d&&(d.Type==='Emote'||(d.Type==='Whisper'&&/^\(\*/.test(d.Content||'')))).map(([e,d])=>d.Content).join('\n');
(async()=>{ await wait(3500);
  chars[1].Name='Laynie'; chars[2].Name='Moo'; chars[3].Name='Hana';
  eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-glory-stalls.user.js'),'utf8'));
  await wait(200);
  handlers.AccountBeep({MemberNumber:500,Message:'glory on'}); await wait(1600);
  handlers.AccountBeep({MemberNumber:600,Message:'glory on'}); await wait(1600);
  const d=()=>L().mods['glory-stalls'];

  // ── the lamp ──
  let k=sent.length; W.__addons('tick'); await drain();
  const lit=emotes(k);
  ok(/stall 1/.test(lit), 'Moo steps into stall 1: the room sees the lamp come on');
  ok(!/Moo|N500/.test(lit), '...and never who');
  // Hana into stall 2 straight after: the room's had its lamp for now
  chars[3].MapData.Pos={X:8,Y:5}; k=sent.length; W.__addons('tick'); await drain();
  ok(!/stall 2/.test(emotes(k)), 'a second lamp straight after: quiet (once a room every 5 minutes)');
  // out and back in: stall 1's lamp stays quiet for 20 minutes
  chars[2].MapData.Pos={X:20,Y:21}; W.__addons('tick'); chars[2].MapData.Pos={X:5,Y:5}; k=sent.length; W.__addons('tick'); await drain();
  ok(!/stall 1/.test(emotes(k)), 'shufflin\' out and back in: no second lamp');

  // ── a new day wipes the board ──
  const t=W.__dayKey ? W.__dayKey() : new Date().toISOString().slice(0,10);
  d().lastDay='2020-01-01';
  d().stalls['1']=Object.assign(d().stalls['1']||{}, {day:'2020-01-01', today:7, total:7});
  d().stalls['2']=Object.assign(d().stalls['2']||{}, {day:'2020-01-01', today:3, total:3});
  d().claims={'1':{mn:500, day:'2020-01-01', n:7}};
  k=sent.length; W.__gloryRoll(); await drain();
  const wipe=emotes(k);
  ok(/stall 1/i.test(wipe) && /7/.test(wipe) && /Moo's stall/.test(wipe), 'a new day: the room hears yesterday\'s busiest, stall 1 with 7 (Moo had claimed it, so it\'s Moo\'s stall)');
  k=sent.length; handlers.AccountBeep({MemberNumber:600,Message:'stalls'}); await wait(1600);
  ok(/Yesterday's busiest: stall 1 [\[(]Moo's[\])], 7/.test(beepsTo(k,600).concat(toWhom(k,600)).join(' ')), 'the board says it all day');
  k=sent.length; W.__gloryRoll(); await drain();
  ok(!/busiest|chalk/.test(emotes(k)), '...and only once');

  // ── the stranger, named at the birth ──
  global.Math.random=(r=>()=>0.0001)(Math.random);   // every load takes
  const P=mn=>L().people[mn].prod;
  delete P(500).preg; L().people['500'].fertile=true; L().people['500'].breedable=true;
  W.__gloryFinish('1', 500, 'vulva', 40, true, {type:'canine', size:'huge'});
  const g=P(500).preg;
  ok(g && g.anon && g.anon.type==='canine' && g.anon.size==='huge' && g.anon.stall==='1', 'a stall load that takes: the stranger goes on the pregnancy (canine, huge, stall 1)');
  ok(g && g.kind==='dog', '...and the young are his kind: pups ('+(g&&g.kind)+')');
  W.__cfg.LAY_SCENE=false; chars[2].MapData.Pos={X:12,Y:12};
  k=sent.length; W.__birth(500); await wait(9500); await drain();
  const all=sent.slice(k).map(([e,d])=>d&&(d.Content||d.Message)||'').join('\n');
  ok(/sired by a huge canine stranger from glory stall 1/.test(all), 'the birth line: sired by a huge canine stranger from glory stall 1');
  ok(toWhom(k,500).some(c=>/huge canine stranger from glory stall 1/.test(c) && /pup/.test(c)), 'Moo hears who it was, by the pups');
  const sb=L().studbook[L().studbook.length-1];
  ok(sb && sb.anon && sb.anon.type==='canine', 'the stud book keeps him');

  // a human stranger: no kind to give him away, the mother's own young
  delete P(500).preg;
  W.__gloryFinish('1', 500, 'vulva', 40, true, {type:'human', size:'modest'});
  ok(P(500).preg && P(500).preg.kind==='cow' && /^a stranger from glory stall 1$/.test(W.__anonSireName(P(500).preg.anon)), 'a modest human stranger: a calf, and "a stranger from glory stall 1"');
  delete P(500).preg;
  ok(W.__anonSireName({type:'equine',size:'hyper',stall:'2'})==='an absurdly hung equine stranger from glory stall 2', 'an absurdly hung equine stranger from glory stall 2');
  ok(W.__anonSireName({type:'double',stall:'2'})==='a pair of strangers from glory stall 2', 'a pair of strangers');
  ok(W.__anonSireName({name:'the farmhands',where:'the scarecrow post'})==='the farmhands at the scarecrow post', 'a trap\'s strangers: the farmhands at the scarecrow post');
  // every reveal line fills
  const R=W.__ANON_REVEAL, bad=[].concat(R.kind,R.plain,R.trap).filter(l=>!/%c/.test(l));
  ok(!bad.length, 'every reveal line names him');
  ok(!warns.some(w=>/reveal|glory|anon/i.test(w)), 'no warnings'+(warns.length?' ('+warns.slice(-2).join(' | ')+')':''));
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
