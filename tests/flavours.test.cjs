// Flavours (Dec 29): flavoured gags (taste lines, drool in the room, seed and cream feed Hooked) and feed at the trough.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "700":{mn:700,name:"Bess",roles:[],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],trapsOn:true,species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:5},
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
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||1600); };
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=1;
  ['Laynie','Moo','Hana','Pip','Rex'].forEach((nm,i)=>chars[i+1].Name=nm);
  const all=(n0)=>sent.slice(n0).map(([e,d])=>words(d)).join(' | ');
  const room=(n0)=>sent.slice(n0).filter(([e,d])=>d&&(d.Type==='Emote'||/^\(\*/.test(String(d.Content||'')))).map(([e,d])=>words(d)).join(' | ');
  const gag=(name,desc,grp)=>({Asset:{Name:'BallGag',Description:'Ball Gag',Group:{Name:grp||'ItemMouth'}},Craft:{Name:name,Description:desc||''}});
  let n;
  // ── what's a flavoured gag ──
  chars[2].Appearance=[gag('Strawberry Ball Gag','sweet and pink')];
  ok(W.__gagFlavour(500) && W.__gagFlavour(500).k==='strawberry', 'a crafted gag called Strawberry: strawberry');
  chars[2].Appearance=[{Asset:{Name:'BallGag',Group:{Name:'ItemMouth'}}}]; ok(!W.__gagFlavour(500), 'a plain gag: no flavour');
  chars[2].Appearance=[gag('Strawberry Cuffs','', 'ItemArms')]; ok(!W.__gagFlavour(500), 'strawberry cuffs aren\'t in the mouth: no flavour');
  chars[2].Appearance=[gag('Feed Bit','A thick rubber bit strapped between the teeth, tasting of grain and somebody else\'s spit.','ItemMouth2')];
  ok(W.__gagFlavour(500) && W.__gagFlavour(500).k==='barn', 'the farm\'s own Feed Bit tastes of the barn');
  chars[2].Appearance=[gag('Bright orange ball gag','carrot-colored')]; ok(W.__gagFlavour(500) && W.__gagFlavour(500).k==='carrot', 'the Carrot Gag: carrot');
  chars[2].Appearance=[gag('Cum Rag Gag','soaked through')]; ok(W.__gagFlavour(500) && W.__gagFlavour(500).k==='seed', 'a cum-soaked gag: seed');
  chars[2].Appearance=[gag('Ballgag','dipped in cream','ItemMouth3')]; ok(W.__gagFlavour(500) && W.__gagFlavour(500).k==='milk', 'dipped in cream: milk');
  // ── wearin' one ──
  chars[2].Appearance=[gag('Strawberry Ball Gag','sweet and pink')];
  const t0=Date.now(); n=sent.length; W.__flavourTick(t0); await wait(400);
  ok(/flavoured: strawberry|Strawberry\. The whole gag|tongue finds it straight off: strawberry/.test(to(500,n)), 'the gag goes in: Moo tastes it first thing ('+to(500,n).slice(0,90)+')');
  ok(!/strawberry/i.test(to(600,n)), '...nobody else is told');
  n=sent.length; W.__flavourTick(t0+5*60000); await wait(300); ok(!to(500,n), 'not again five minutes on');
  n=sent.length; W.__flavourTick(t0+23*60000); await wait(400);
  ok(/strawberry|Strawberry/.test(to(500,n)), 'twenty-odd minutes on: a taste line ('+to(500,n).slice(0,80)+')');
  n=sent.length; W.__flavourTick(t0+50*60000); await wait(400);
  ok(/Moo/.test(room(n)) && /pink|strawberry|like it/i.test(room(n)), 'the room sees the drool, the colour of it ('+room(n).slice(0,100)+')');
  ok(!P(500).hooked, 'a sweet gag feeds no Hooked');
  // seed gag, Hooked on
  P(600).hooked={on:true,src:{}}; chars[3].Appearance=[gag('Cum Rag Gag','soaked through')];
  W.__flavourTick(t0+51*60000); await wait(300);
  n=sent.length; W.__flavourTick(t0+75*60000); await wait(400);
  ok(/seed|cum|load/i.test(to(600,n)), 'Hana\'s seed gag: she tastes cum ('+to(600,n).slice(0,80)+')');
  ok(P(600).hooked.src.cum && P(600).hooked.src.cum.lv>0, '...and it feeds her taste for anybody\'s cum ('+(P(600).hooked.src.cum||{}).lv+')');
  // quiet: no lines
  chars[2].Appearance=[]; chars[3].Appearance=[]; W.__flavourTick(t0+76*60000);
  ok(!W.__st().gagSeen.has(500), 'gag out: forgotten');
  // ── the trough ──
  const f=W.__feedServe(); ok(f && f.name && L().life.feed && L().life.feed.k===f.k, 'a feed is picked and kept ('+f.name+')');
  const g=W.__feedServe(); ok(g.k!==f.k, 'not the same twice runnin\' ('+g.name+')');
  const clover=W.__FEEDS.find(x=>x.k==='clover'); P(600).hooked={on:true,src:{cum:{lv:40,n:3,st:2}}};
  const r0=W.__milkRate(500);
  n=sent.length; W.__feedEat(clover,[500,600,800]); await wait(500);
  ok(/clover|Clover/.test(to(500,n)) && /clover|Clover/.test(to(800,n)), 'everybody at the trough tastes it, in their own chat');
  ok(/clover and alfalfa/.test(room(n)) && /(Moo|Hana|Pip)/.test(room(n)), 'the room sees somebody eat it ('+room(n).slice(0,100)+')');
  ok(W.__milkRate(500)>r0*1.05, 'dairy feed: milk comes a little faster ('+Math.round(r0)+' → '+Math.round(W.__milkRate(500))+')');
  await wait(6500);
  ok(/second bowl|bowl your way|bowl's different/.test(to(600,n)), 'Hana, hooked on cum, gets the seed bowl');
  ok(!/second bowl|bowl your way|bowl's different/.test(to(500,n)+to(800,n)), '...nobody else does');
  // feedin' time itself
  cfg.FEED_HOURS=[14]; W.__hour=14; L().life.lastFeed=null; L().life.feedingOn=true;
  n=sent.length; W.__lifeTick(); await wait(800);
  ok(/Feedin' time/.test(all(n)) && new RegExp(L().life.feed.name).test(all(n)), 'feedin\' time says what\'s in the trough ('+L().life.feed.name+')');
  n=sent.length; await say(500,'?feeding');
  ok(new RegExp(L().life.feed.name).test(to(500,n)), '?feeding says what was served last');
  // pools: no blanks, no clinical words
  const lines=[].concat(...Object.values(W.__FLAVOUR_LINES), ...W.__FEEDS.map(x=>x.taste));
  ok(lines.every(l=>typeof l==='string' && l.length>10) && !lines.some(l=>/\b(semen|ejaculat|saliva|oral|genital)\b/i.test(l)), 'lines: all there, farm words only ('+lines.length+')');
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
