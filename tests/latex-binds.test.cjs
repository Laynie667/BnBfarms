// Livin' latex takes hold (Dec 29, Laynie's list: "Living latex ... and restraints: improve them", 10v7-symbiote-deeper.js):
// grown to the body and fed, now and then the latex flows into a restraint for a while (mitts or a leg binder, an
// armbinder from the heels, a sheath over the mouth once it's the corset), one at a time, and melts back on its own.
// Limits and the gear leave-off list rule; quiet, a pen, hunger skip it; the safeword and ?symbiote off melt it.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const P=(mn,name,species,gender,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species,gender,onDuty:true,herds:[],tempKeys:[],cover:[],milkable:true,breedable:true,fertile:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "501":P(501,"Bessie","cow","female",{symbioteOn:true}), "502":P(502,"Brutus","cow","male",{symbioteOn:true,milkable:false}),
 "503":P(503,"Clover","pony","female",{symbioteOn:true}), "504":P(504,"Daisy","cow","female",{symbioteOn:true,limits:"no gags, no binders"})
},applications:[],archive:{},log:[],stuckLog:[],spots:{"symbiote-moss":{X:5,Y:5}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X,Y},PrivateState:{}},Appearance:[]});
const chars=[at(260239,1,1),at(221397,20,20),at(501,5,5),at(502,8,8),at(503,9,9),at(504,10,10)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,501,502,503,504]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger(), R=(mn)=>L().people[mn];
const realTimeout=setTimeout, wait=ms=>new Promise(r=>realTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const said=(k)=>sent.slice(k).map(([e,d])=>d?JSON.stringify(d):'').join(' ');
const beep=async(mn,msg,ms)=>{ handlers.AccountBeep({MemberNumber:mn,Message:msg}); await wait(ms||5400); };
(async()=>{ await wait(3500);
  const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  chars.forEach(c=>{ const p=R(c.MemberNumber); if(p) c.Name=p.name; });
  const held=(mn)=>Object.entries(R(mn).gear||{}).filter(([s,x])=>x&&x.src==='latex'&&x.until>Date.now()).map(([s])=>s);
  const tries=(mn,n)=>{ const seen=new Set(); for(let i=0;i<n;i++){ const g=R(mn).symbiote; g.bind=null; for(const s of held(mn)) delete R(mn).gear[s]; g.bindAt=1; W.__latexBind(mn); held(mn).forEach(s=>seen.add(s)); } return seen; };
  ok(W.__symBond(501,'latex')===null, 'latex takes to Bessie');
  const g=R(501).symbiote; g.fedAt=Date.now();
  g.stage=2; g.bindAt=1; ok(W.__latexBind(501)===false && !held(501).length, 'stage two (just the legs): it doesn\'t take hold yet');
  g.stage=3; g.bindAt=0; ok(W.__latexBind(501)===false && g.bindAt>Date.now(), 'grown to the body: the first time is a while off');
  g.bindAt=1; let k=sent.length; ok(W.__latexBind(501)===true, 'its time comes: it takes hold'); await wait(400);
  let h=held(501); ok(h.length===1 && ['mitts','legs'].includes(h[0]) && g.bind && g.bind.slot===h[0], 'at the body stage: mitts or a leg binder ('+h+')');
  const piece=W.__farmGear(501).find(x=>x.slot===h[0]);
  ok(piece && /Livin' Latex/.test(piece.name) && Array.isArray(piece.items) && /^(LatexBondageMitts|SeamlessLegBinder)$/.test(piece.items[0]) && piece.color, '...as real gear, the game\'s own latex item ('+(piece&&piece.items)+')');
  ok(/taken hold/.test(said(k)) && /lets go in about/.test(said(k)) && /safeword/.test(said(k)), 'they\'re told it has them, for how long, and that the safeword melts it');
  ok(/mitts|paws|fingers|legs|thigh|knees/i.test(said(k)), '...and the room sees it happen');
  g.bindAt=1; ok(W.__latexBind(501)===false && held(501).length===1, 'one at a time: nothin\' more while it holds them');
  k=sent.length; await beep(501,'?symbiote'); ok(/holdin' your (hands|legs) just now/.test(said(k)), '?symbiote says what it\'s holdin\' and for how long');
  g.bind.until=Date.now()-1; k=sent.length; ok(W.__latexBind(501)===true && !held(501).length && !g.bind, 'its time up: it lets go'); await wait(400);
  ok(/gives .*back their|lets go of|loosens its grip|goes slack/.test(said(k)) && g.bindAt>Date.now()+cfg.SYM.BIND_MIN*60000*0.6, '...says so, and it\'s a good while till the next time');
  // what it can do grows with it
  g.stage=3; let seen=tries(501,30); ok(!seen.has('arms') && !seen.has('lips'), 'the body stage: never the arms or the mouth ('+[...seen]+')');
  g.stage=4; seen=tries(501,40); ok(seen.has('arms') && !seen.has('lips'), 'the heels stage: an armbinder too, still never the mouth ('+[...seen]+')');
  g.stage=5; seen=tries(501,60); ok(seen.has('lips') && seen.has('arms') && seen.has('mitts') && seen.has('legs'), 'the corset stage: all four, the sheath over the mouth too ('+[...seen]+')');
  g.bind=null; for(const s of held(501)) delete R(501).gear[s];
  // when it won't
  g.bindAt=1; ok(W.__latexBind(501,true)===false && !held(501).length, 'hungry: it keeps to itself');
  R(501).penned={until:Date.now()+600000}; g.bindAt=1; ok(W.__latexBind(501)===false && !held(501).length, 'penned: it waits'); delete R(501).penned;
  R(501).gear.mitts={label:'Wild Mitts',desc:'x',until:Date.now()+600000,src:'trap'}; R(501).gear.legs={label:'Wild Legs',desc:'x',until:Date.now()+600000,src:'trap'};
  g.stage=3; g.bindAt=1; ok(W.__latexBind(501)===false && R(501).gear.mitts.src==='trap' && R(501).gear.legs.src==='trap', 'somethin\' else in both its spots: it doesn\'t push it out');
  delete R(501).gear.mitts; delete R(501).gear.legs;
  W.__st().companions.set(501,{noSlots:['mitts','legs','arms']}); g.stage=5; seen=tries(501,30); ok([...seen].join()==='lips', 'their "Gear the farm leaves off me" list rules ('+[...seen]+')');
  W.__st().companions.delete(501); g.bind=null; for(const s of held(501)) delete R(501).gear[s];
  ok(W.__symBond(504,'latex')===null, 'latex takes to Daisy (no gags, no binders)'); const gd=R(504).symbiote; gd.fedAt=Date.now(); gd.stage=5;
  seen=tries(504,30); ok([...seen].join()==='mitts', 'their limits rule: no gags, no binders leaves only the mitts ('+[...seen]+')');
  // the safeword, and ?symbiote off
  g.stage=4; g.bind=null; g.bindAt=1; W.__latexBind(501); ok(held(501).length===1, '(it has Bessie again)');
  await beep(501,'?safeword',3000); ok(!R(501).symbiote && !held(501).length, 'the safeword melts it, with the latex');
  R(503).symbioteNext=0; ok(W.__symBond(503,'latex')===null, 'latex takes to Clover'); const gc=R(503).symbiote; gc.fedAt=Date.now(); gc.stage=3; gc.stageAt=Date.now(); gc.bindAt=1; W.__latexBind(503);
  ok(held(503).length===1, '(it has Clover)'); await beep(503,'?symbiote off'); ok(!R(503).symbiote && !held(503).length, '?symbiote off: whatever it held melts with it');
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
