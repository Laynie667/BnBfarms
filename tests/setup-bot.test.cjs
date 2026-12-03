// ?setup AND THE BOT'S OWN SCRIPTS BEHIND (Dec 2). Laynie: "setup check, yes. update nudge, yes". A proprietor asks a
// player's Companion for its setup check (that list and nothin' else; the player's told who looked), and the bot tells
// Laynie when its own scripts on its PC are behind GitHub's newest.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "300":{mn:300,name:"Hand",roles:["FARMHAND"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"bench":{X:15,Y:10}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(300,12,10),at(500,15,10)];
chars[1].Name='Laynie'; chars[2].Name='Hand'; chars[3].Name='Moo';
const evts={};
let latest={"farmhand-bot.user.js":"99.0.0","farmhand-companion.user.js":"99.1.0"}; const fetched=[];
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[],
  fetch:async(u,o)=>{ fetched.push([u,o||{}]); if(/versions\.json/.test(u)) return {ok:true,json:async()=>latest}; return {ok:false,status:404}; }};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const to=(mn,n)=>sent.slice(n).filter(([e,d])=>d&&((d.Type==='Whisper'&&d.Target===mn)||(e==='AccountBeep'&&d.MemberNumber===mn))).map(([e,d])=>String(d.Content||d.Message)).join(' | ');
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||2200); };
const FM=(mn,d)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,...d}});
const toPanel=(mn,n)=>sent.slice(n).filter(([e,d])=>d&&d.Target===mn&&d.Content==='FarmhandMsg').map(([e,d])=>String((d.Dictionary||{}).text||'')).join(' | ');
const hidden=(mn,type,n)=>sent.slice(n).filter(([e,d])=>d&&d.Target===mn&&d.Content==='FarmhandMsg'&&(d.Dictionary||{}).type===type).map(([e,d])=>d.Dictionary);
(async()=>{ await wait(3500); W.__cfg.USER_COOLDOWN_S=0;
  for (const mn of [221397,300,500]) FM(mn,{type:'hello',ver:'0.97.0'});
  await wait(1500);

  // ?setup
  let n=sent.length; await say(500,'?setup Laynie');
  ok(!hidden(221397,'setupAsk',n).length && /staff|proprietors/.test(toPanel(500,n)+to(500,n)), 'livestock can\'t ask for somebody\'s setup check');
  n=sent.length; await say(300,'?setup Moo');
  ok(!hidden(500,'setupAsk',n).length && /proprietors/.test(toPanel(300,n)+to(300,n)), '...nor a farmhand: proprietors only');
  n=sent.length; await say(221397,'?setup Moo');
  const ask=hidden(500,'setupAsk',n)[0];
  ok(ask && ask.id && ask.by==='Laynie', 'a proprietor: Moo\'s Companion is asked, sayin\' who asked');
  ok(/Askin' Moo's Companion/.test(toPanel(221397,n)+to(221397,n)), '...and she\'s told it\'s on its way');
  n=sent.length; FM(300,{type:'setupAns',id:ask&&ask.id,lines:['⚠ fake']}); await wait(1500);
  ok(!/setup check:/.test(toPanel(221397,n)+to(221397,n)), 'an answer from somebody who wasn\'t asked: ignored');
  n=sent.length; FM(500,{type:'setupAns',id:ask&&ask.id,lines:["⚠ The game's sound is off","✔ LSCG is set for the farm's trance."]}); await wait(1500);
  const got=toPanel(221397,n)+to(221397,n);
  ok(/Moo's setup check:/.test(got) && /The game's sound is off/.test(got) && /LSCG is set/.test(got), 'Moo\'s answer: her list, to Laynie');
  n=sent.length; FM(500,{type:'setupAns',id:ask&&ask.id,lines:['again']}); await wait(1500);
  ok(!/setup check:/.test(toPanel(221397,n)+to(221397,n)), '...once: the same answer again does nothin\'');

  // the bot's own scripts behind
  const behind=await W.__updatesRead();
  const vf=fetched.find(([u])=>/versions\.json/.test(u));
  ok(vf && vf[1].credentials==='omit' && /raw\.githubusercontent\.com\/Laynie667\/BnBfarms\/main\/dist\/versions\.json/.test(vf[0]), 'the bot reads the public versions file on GitHub, no cookies');
  ok(behind.some(b=>b.file==='farmhand-bot.user.js' && b.now==='99.0.0'), 'GitHub has a newer bot than this one: behind');
  n=sent.length; W.__updatesTell(behind); await wait(300);
  ok(/scripts on the bot's PC are behind/.test(toPanel(221397,n)+to(221397,n)) && /99\.0\.0/.test(toPanel(221397,n)+to(221397,n)), 'Laynie\'s told, with what to do');
  ok(!/behind/.test(toPanel(500,n)+to(500,n)+toPanel(300,n)+to(300,n)), '...and nobody else');
  n=sent.length; W.__updatesTell(behind); await wait(300);
  ok(!/behind/.test(toPanel(221397,n)+to(221397,n)), '...once for each new version');
  ok(W.__companionNewest()==='99.1.0', 'an old Companion on the farm is told by the newest there is: GitHub\'s, when it\'s newer than the bot\'s own');
  out(fails ? fails+' FAILED' : 'ALL PASSED'); process.exit(fails?1:0);
})();
