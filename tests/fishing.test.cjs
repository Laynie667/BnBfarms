// ?fish (Dec 29): fishin' somebody out of the pond. The thing in the water has them; somebody on the bank casts, three
// bites, best two reels lands them (the angler's Companion runs the game's balance game, or ?reel without one).
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK","SUBJECT"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:5}
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"pond":{X:15,Y:10},"pen":{X:40,Y:40}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(600,16,10),at(800,17,11)];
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
const run=()=>W.__st().trapRuns&&W.__st().trapRuns.get(500);
const reelMsgs=(n)=>sent.slice(n).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===600&&d.Dictionary&&d.Dictionary.type==='fishReel').map(([e,d])=>d.Dictionary);
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.TRAP_COOLDOWN_MIN=0; cfg.CHAIN_CHANCE=0; cfg.SEND_INTERVAL_MS=1;
  Object.assign(cfg.FISH,{FIRST_S:0.3,NEXT_S:0.3,REEL_S:4,GAME_S:3,DRAG_CHANCE:1});   // (the same command twice inside 1.5 s counts once: the reels here are 1.6 s apart)
  ['Laynie','Moo','Hana','Pip'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const m of [500,600,800]) await say(m,'?stats',300);
  const free=()=>{ const r=P(500); r.trapAt=0; r.penned=null; r.gear=null; r.benched=null; r.trapWait=null; r.trapQuiet=0; };
  const dunk=async()=>{ free(); cfg.TRAP_BEAT_S=3; await say(221397,'?trap spring Moo tentacle',900); };
  const R=Math.random;
  let n;

  // nobody in the water
  n=sent.length; await say(600,'?fish Moo');
  ok(/nobody in the water/.test(to(600,n)), 'nobody in the water: nothin\' to fish for');

  // in it now
  await dunk();
  ok(run() && run().kind==='tentacle', 'the thing in the pond has Moo');
  n=sent.length; await say(500,'?fish Moo');
  ok(/can't fish yourself/.test(to(500,n)), 'you can\'t fish yourself out');
  n=sent.length; await say(221397,'?fish Moo');
  ok(/water's edge/.test(to(221397,n)), 'from five steps off: get down to the water\'s edge first');

  // ── landed, the ?reel way (no Companion) ──
  n=sent.length; await say(600,'?fish Moo',400);
  ok(W.__fish().has(500) && W.__fish().get(500).by===600, 'Hana casts for Moo');
  ok(/\?swim/.test(to(500,n)) && /landed or \?bet <ribbons> snaps/.test(to(221397,n)), 'Moo hears they can ?swim or ?sink, and Laynie gets the bet');
  await say(221397,'?bet 3 landed',300);
  const rib0=P(221397).ribbons;
  await wait(700);
  ok(/IT BITES! .*Hana, reel!/.test(all(n)), 'it bites, and the room\'s told to reel');
  n=sent.length; await say(500,'?swim',300);
  ok(W.__fish().get(500).mod===-2 && /next reel's easier/.test(to(500,n)) && /Moo/.test(all(n)), 'Moo kicks for the bank: the next reel\'s easier');
  Math.random=()=>0.01; await say(600,'?reel',300);
  ok(W.__fish().get(500).won===1, 'a good ?reel: one reel won');
  await wait(1300); await say(600,'?reel',300); Math.random=R;
  await wait(300);
  ok(!W.__fish().has(500) && !run(), 'two reels won: LANDED, and the water lets go');
  ok(/LANDED!/.test(all(n)) && W.__st().leashes.get(500)===600, '...the room hears, and Moo\'s on Hana\'s line');
  ok(P(600).fishLanded===1 && P(500).fishCaught===1 && (P(600).feats||{}).angler===1, '...Hana\'s first catch: the Angler feat');
  ok(/\?fish weigh/.test(to(600,n)), '...and Hana\'s asked what to do with the catch');
  ok(P(221397).ribbons>rib0, 'Laynie called it: landed, and her bet pays');
  n=sent.length; await say(600,'?fish weigh',400);
  ok(/scale/.test(all(n)) && P(500).fishWeighed && P(500).fishWeighed.by===600, '?fish weigh: up on the cattle scale, read out');
  n=sent.length; await say(600,'?fish milk');
  ok(/no fresh catch/.test(to(600,n)), '...one pick per catch');

  // ── snapped ──
  W.__st().leashes.delete(500);
  await dunk(); n=sent.length; await say(600,'?fish Moo',400);
  await say(500,'?sink',300);
  ok(W.__fish().get(500).mod===2, 'Moo would rather it kept them: the next reel\'s harder');
  const beats0=run().beats.length;
  await wait(700); Math.random=()=>0.99; await say(600,'?reel',300); await wait(1300); await say(600,'?reel',300); Math.random=R;
  ok(!W.__fish().has(500) && run() && run().kind==='tentacle', 'two reels lost: SNAP, and the pond keeps them');
  ok(/SNAP!/.test(all(n)) && run().beats.length>beats0, '...the room hears, and the pond\'s round gets harder (more beats)');
  ok(P(500).fishQuietUntil>Date.now() && W.__st().fishHard && W.__st().fishHard.has(500), '...nobody can fish them for a while, and the clutch will be doubled');
  n=sent.length; await say(600,'?fish Moo');
  ok(/not lettin' go/.test(to(600,n)), 'fish again straight away: the pond\'s sulkin\'');
  ok(!W.__st().trapRuns.has(600), 'Hana has no traps on: the pond doesn\'t take the angler');

  // ── a subject angler who loses clean gets pulled in ──
  P(500).fishQuietUntil=0; W.__st().fishHard.delete(500); P(800).trapAt=0; P(800).trapQuiet=0;
  await dunk(); n=sent.length; await say(800,'?fish Moo',400);
  await wait(700); Math.random=()=>0.99; await say(800,'?reel',300); await wait(1300); await say(800,'?reel',300); Math.random=R;
  await wait(4500);
  if (!W.__st().trapRuns.has(800)) out('why not Pip: '+W.__trapWhyNot(800,'tentacle')+' fish='+JSON.stringify(W.__fish().get(500)||null));
  ok(W.__st().trapRuns.has(800) && W.__st().trapRuns.get(800).kind==='tentacle', 'Pip loses both reels and has traps on: the pond takes the angler too');

  // ── the Companion way: the balance game ──
  W.__companionSet(600,{at:Date.now(),ver:'0.133.0',fish:true});
  P(500).fishQuietUntil=0; W.__st().fishHard.delete(500);
  await dunk(); n=sent.length; await say(600,'?fish Moo',400);
  await wait(800);
  let rm=reelMsgs(n);
  ok(rm.length===1 && rm[0].diff>=0 && rm[0].diff<=9 && /Moo/.test(rm[0].who), 'with a Companion: it bites, and Hana\'s Companion is asked for the balance game');
  handlers.ChatRoomMessage({Sender:600,Type:'Hidden',Content:'FarmhandMsg',Target:260239,Dictionary:{v:2,type:'fishReeled',id:rm[0].id,won:true}}); await wait(900);
  rm=reelMsgs(n);
  ok(W.__fish().get(500).won===1 && rm.length===2, 'won the balance game: a reel won, and the next bite comes');
  handlers.ChatRoomMessage({Sender:600,Type:'Hidden',Content:'FarmhandMsg',Target:260239,Dictionary:{v:2,type:'fishReeled',id:rm[0].id,won:true}}); await wait(300);
  ok(W.__fish().get(500).won===1, 'an old answer counts for nothin\'');
  handlers.ChatRoomMessage({Sender:600,Type:'Hidden',Content:'FarmhandMsg',Target:260239,Dictionary:{v:2,type:'fishReeled',id:rm[1].id,won:true}}); await wait(400);
  ok(!W.__fish().has(500) && P(600).fishLanded===2, 'won it twice: landed');
  // too slow: no answer from the Companion is a lost reel
  W.__st().leashes.delete(500); W.__st().fishPick && W.__st().fishPick.delete(600);
  await dunk(); n=sent.length; await say(600,'?fish Moo',400); await wait(4200);
  ok(W.__fish().has(500) && W.__fish().get(500).lost===1, 'no answer in time: a lost reel');
  // busy (in a wardrobe): ?reel instead
  rm=reelMsgs(n);
  handlers.ChatRoomMessage({Sender:600,Type:'Hidden',Content:'FarmhandMsg',Target:260239,Dictionary:{v:2,type:'fishReeled',id:rm[rm.length-1].id,won:false,why:'busy'}}); await wait(300);
  n=sent.length; Math.random=()=>0.01; await say(600,'?reel',300); Math.random=R;
  ok(W.__fish().has(500) ? W.__fish().get(500).won===1 : true, 'the Companion was busy: ?reel works for that bite');

  // safeword: off the hook
  n=sent.length; await say(500,'?safe',600);
  ok(!W.__fish().has(500) && !run(), 'Moo\'s safeword: off the hook and out of the water');
  ok(W.__fishDiff(500)>=0, 'the difficulty reads');
  ok(!warns.some(w=>/fish/.test(w)), 'no fishin\' warnings'+(warns.filter(w=>/fish/.test(w)).slice(0,2).join(' ; ')));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('CRASH '+(e&&e.stack||e)); process.exit(1); });
