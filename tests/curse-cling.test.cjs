// Curses that cling (Dec 29, Laynie's list: "gear that fuses the longer it's worn", for cursed gear too). When a mystery
// box's time is up, or the livin' suit lets go, now and then its piece stays on as kept gear that grows in like a wild
// trap's (10y5-cursed.js). Only with wild traps on; a staff lift never clings; the safeword and ?traps wild off take it.
// Also: a box runnin' out leaves the suit be, and "The Hobble" never reads "the The Hobble".
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],trapsOn:true,species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:5},
 "900":{mn:900,name:"Rex",roles:["LIVESTOCK","SUBJECT"],species:"pony",gender:"male",onDuty:true,herds:[],tempKeys:[],cover:[],limits:""}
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
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=1; cfg.GEAR_MODEL=false; cfg.CURSE_CLING=1;
  const companion=(mn,d)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2},d)});
  const H=3600000, keptOf=(mn)=>Object.entries(P(mn).gear||{}).filter(([s,g])=>g&&g.keep&&g.src==='wild'&&g.until>Date.now());
  // ── a box runs out, wild traps on: it clings ──
  P(500).wildIn=true; P(500).ribbons=20;
  let n=sent.length; await say(500,'?mysterybox');
  const c=P(500).curse; ok(c && /might cling/.test(to(500,n)), 'a box tells somebody with wild traps on that it might cling ('+(c&&c.name)+')');
  ok(!/the The /i.test(to(500,n)), '...and never says "the The"');
  c.until=Date.now()-1; n=sent.length; W.__cursedTick(); await wait(900);
  const k=keptOf(500);
  ok(!P(500).curse && k.length===1 && k[0][0]===c.slot && k[0][1].label===String(c.name).slice(0,28), 'its time up: the curse is spent, and its piece stays on as kept gear ('+k.map(x=>x[0]+':'+x[1].label).join()+')');
  const g=W.__farmGear(500).find(x=>x.slot===c.slot);
  ok(g && g.fuse===1 && /somebody else takes it off/.test(g.desc) && g.desc.length<=cfg.GEAR_DESC_MAX, '...already snug, and its description says it takes somebody else ('+(g&&g.desc.slice(-80))+')');
  ok(/doesn't let go|stays|coax|loose/i.test(all(n)) && /spent, sugar/.test(to(500,n)) && /\?traps wild off/.test(to(500,n)), 'the room sees it cling, and they are told how it comes off');
  ok(!/the The |The The /.test(all(n)), '...no "The The" in the lines');
  ok(!(P(500).gluedUntil>Date.now()), 'its curse is spent: no hobble glue left');
  P(500).gear[c.slot].at=Date.now()-7*H; ok(W.__farmGear(500).find(x=>x.slot===c.slot).fuse===3, 'hours on: fused, like what a wild trap leaves');
  n=sent.length; companion(500,{type:'gearFreed',name:String(c.name).slice(0,28),by:221397}); await wait(700);
  ok(!keptOf(500).length && /pink|tender|flushed|new/.test(all(n)), 'somebody else frees them: off, with the fused line');
  // ── a staff lift never clings ──
  P(500).ribbons=20; await say(500,'?mysterybox'); const c2=P(500).curse;
  n=sent.length; await say(221397,'?mysterybox lift Moo'); await wait(700);
  ok(c2 && !P(500).curse && !keptOf(500).length, 'staff lift it: it comes off, nothin\' clings');
  // ── wild traps off: never ──
  P(600).ribbons=20; n=sent.length; await say(600,'?mysterybox'); const c3=P(600).curse;
  ok(c3 && !/might cling/.test(to(600,n)), 'wild traps off: the box says nothin\' about clingin\'');
  c3.until=Date.now()-1; n=sent.length; W.__cursedTick(); await wait(900);
  ok(!P(600).curse && !keptOf(600).length && /trinket|harmless|pretty thing|gleamin'/.test(all(n)), '...and when its time is up it comes off as ever');
  // ── the livin' suit leaves its chest at most ──
  P(800).wildIn=true; P(800).suit={since:Date.now()-cfg.SUIT_HOURS*H-60000,until:Date.now()-1,told:5};
  n=sent.length; W.__cursedTick(); await wait(900);
  let ks=keptOf(800);
  ok(!P(800).suit && ks.length===1 && ks[0][0]==='cups' && /Living Suit/.test(ks[0][1].label), 'the whole suit lets go but its chest stays (never the mouth or the hands) ('+ks.map(x=>x[0]).join()+')');
  ok(/chest/.test(all(n)) && /all but your chest/.test(to(800,n)), 'the room sees the chest stay, and they are told');
  ok(ks[0][1].color==='#1A1A1F' && Array.isArray(ks[0][1].items), '...the suit\'s own black, its own items');
  n=sent.length; await say(800,'?traps wild off',1200); ok(!keptOf(800).length, '?traps wild off takes it off');
  P(800).wildIn=true; P(800).suit={since:Date.now()-cfg.SUIT_HOURS*H*0.45,until:Date.now()-1,told:2};
  W.__cursedTick(); await wait(700); ks=keptOf(800);
  ok(ks.length===1 && ks[0][0]==='belt', 'a suit that only got as far as their hips leaves the hips ('+ks.map(x=>x[0]).join()+')');
  await say(800,'?safeword',2500); ok(!keptOf(800).length, 'the safeword takes it off');
  // ── a box runnin' out leaves the suit be ──
  P(900).suit={since:Date.now(),until:Date.now()+5*H,told:0};
  P(900).curse={kind:'hobble',slot:'ropeFeet',name:'The Hobble',what:'Short steps.',until:Date.now()-1,next:Date.now()+600000};
  n=sent.length; W.__cursedTick(); await wait(800);
  ok(!P(900).curse && P(900).suit && P(900).suit.until>Date.now(), 'a box runnin\' out leaves the livin\' suit on (it used to peel it off hours early)');
  ok(/Hobble/.test(all(n)) && !/the The |The The /.test(all(n)), 'the Hobble comes off, and the line reads right ('+all(n).slice(0,120)+')');
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
