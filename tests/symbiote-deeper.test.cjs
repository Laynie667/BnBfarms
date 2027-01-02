// Symbiotes, deeper (Dec 29, Laynie's list: "symbiote stages, hungry symbiotes", 10v7-symbiote-deeper.js): grown and
// fed, a symbiote doses its host on its own; full grown a while, it roots in and ?symbiote off takes askin' twice; the
// trough feeds it a little; hungry, it makes a load it eats count half again towards Hooked; livin' latex grows a fifth
// stage, a corset.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const P=(mn,name,species,gender,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species,gender,onDuty:true,herds:[],tempKeys:[],cover:[],milkable:true,breedable:true,fertile:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "501":P(501,"Bessie","cow","female",{symbioteOn:true}), "502":P(502,"Brutus","cow","male",{symbioteOn:true,milkable:false}),
 "503":P(503,"Clover","pony","female"), "504":P(504,"Daisy","cow","female",{symbioteOn:true,limits:"no symbiotes"})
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
  const gear=()=>W.__farmGear(501).map(x=>x.name).join(',');
  // ── livin' latex: a fifth stage, the corset ──
  ok(W.__symBond(501,'latex')===null, 'latex takes to Bessie');
  const g=R(501).symbiote;
  ok(!/corset/.test(gear()), 'stage one: no corset ('+gear()+')');
  ok(W.__symDose(501)===false, 'stage one: no doses yet');
  g.stage=4; g.stageAt=Date.now()-cfg.SYM.STAGE_MIN*60000-1000; let k=sent.length; W.__symTick();
  // (Jan 2, 2027) the day's weather and rut-day whispers can be queued ahead of it: wait for the line, up to 8 s
  for(let i=0;i<80&&!/corset/i.test(said(k));i++) await wait(100);
  ok(g.stage===5 && /corset/i.test(said(k)), 'livin\' latex grows a fifth stage, a corset ('+g.stage+')');
  const cs=W.__farmGear(501).find(x=>x.slot==='corset');
  ok(cs && cs.items[0]==='HeavyLatexCorset' && !/B&B Livestock/.test(cs.desc), '...a latex corset for the Companion to put on, no maker\'s mark (it\'s alive)');
  // ── it doses ──
  g.fedAt=Date.now(); k=sent.length; const d1=W.__symDose(501); await wait(400);
  ok(d1===true && /latex|second skin/i.test(said(k)) && !/needle/.test(said(k)), 'fed and grown, it doses them, with its own line (no needle)');
  ok(/Your livin' latex dosed you: aphrodisiac sensitiser/.test(said(k)) && g.doses===1, '...and they\'re told it was the latex\'s dose');
  g.fedAt=Date.now()-(cfg.SYM.HUNGRY_MIN+5)*60000; g.doseAt=1; g.told=Date.now(); k=sent.length; W.__symTick(); await wait(300);
  ok(!/dosed you/.test(said(k)) && g.doses===1, 'hungry: it keeps its doses to itself');
  g.fedAt=Date.now(); g.doseAt=1; k=sent.length; W.__symTick(); await wait(300);
  ok(/dosed you/.test(said(k)) && g.doses===2, 'fed again: the tick doses them');
  ok(g.doseAt>Date.now()+cfg.SYM.DOSE_MIN*60000*0.7, '...and the next is a while off');
  // ── it roots in ──
  g.stageAt=Date.now()-10*60000; ok(!W.__symRooted(501), 'full grown ten minutes: not rooted yet');
  g.stageAt=Date.now()-(cfg.SYM.ROOT_MIN+1)*60000; ok(W.__symRooted(501), 'full grown an hour: rooted');
  k=sent.length; await beep(501,'symbiote');
  ok(/doses you now and then with aphrodisiac sensitiser, 2 so far/.test(said(k)) && /rooted in: sendin' it off takes askin' twice/.test(said(k)), '?symbiote says it doses and it\'s rooted');
  k=sent.length; await beep(501,'symbiote off');
  ok(R(501).symbiote && /rooted in deep/.test(said(k)) && R(501).symbioteOn===true, 'the first ?symbiote off: it clings, and stays');
  ok(/tighter|clings|tugs right back/.test(said(k)), '...and the room sees it cling');
  k=sent.length; await beep(501,'symbiote off');
  ok(!R(501).symbiote && R(501).symbioteOn===false, 'asked again: it lets go');
  // a moss not rooted yet: off at once
  R(501).symbioteOn=true; R(501).symbioteNext=0; ok(W.__symBond(501,'moss')===null, 'moss takes');
  const m=R(501).symbiote; m.stage=3; m.stageAt=Date.now()-5*60000;
  k=sent.length; await beep(501,'symbiote off');
  ok(!R(501).symbiote, 'not rooted: ?symbiote off sends it at once');
  // ── the trough feeds it ──
  R(501).symbioteOn=true; R(501).symbioteNext=0; W.__symBond(501,'moss'); const m2=R(501).symbiote;
  m2.fedAt=Date.now()-2*3600000; m2.until=Date.now()+3600000; const u0=m2.until;
  k=sent.length; W.__feedEat(W.__FEEDS[0],[501]); await wait(3500);
  ok(m2.fed===1 && Math.abs((m2.until-u0)-cfg.SYM.TROUGH_H*3600000)<5000, 'the trough feeds it: an hour more ('+Math.round((m2.until-u0)/60000)+' min)');
  ok(/trough|supper|splash|dribbl/i.test(said(k)), '...with its own line');
  // moss doses milk
  m2.stage=2; m2.doseAt=1; k=sent.length; W.__symDose(501); await wait(400);
  ok(/Your milk moss dosed you: lactation\./.test(said(k)), 'moss doses them too (for milk)');
  // ── hunger teaches a craving ──
  R(501).symbiote=null; R(501).symbioteNext=0; W.__symBond(501,'latex'); const h=R(501).symbiote;
  h.fedAt=Date.now()-(cfg.SYM.HUNGRY_MIN+5)*60000;
  ok(W.__symHookX(501,'cum','mouth')===cfg.SYM.HOOK_X, 'a hungry latex: a load counts half again');
  W.__symbioteFed(501,'load','mouth');
  ok(W.__symHookX(501,'cum','mouth')===cfg.SYM.HOOK_X, '...even the moment after it\'s been fed (whichever heard the load first)');
  h.hungryFed=Date.now()-120000; ok(W.__symHookX(501,'cum','mouth')===1, 'fed and content: nothin\' extra');
  ok(W.__symHookX(501,'milk','mouth')===1, 'milk: nothin\' extra from latex');
  R(501).hooked={on:true,src:{}}; h.fedAt=Date.now(); h.hungryFed=0; W.__hookedDose(501,0,300,'cum','vulva'); const a=R(501).hooked.src.cum.lv;
  R(501).hooked={on:true,src:{}}; h.fedAt=Date.now()-(cfg.SYM.HUNGRY_MIN+5)*60000; W.__hookedDose(501,0,300,'cum','vulva'); const b=R(501).hooked.src.cum.lv;
  ok(b>a*1.2, 'Hooked: a load to a hungry latex counts more ('+a.toFixed(1)+' vs '+b.toFixed(1)+')');
  R(501).symbiote=null; R(501).symbioteNext=0; W.__symBond(501,'nestling'); const n=R(501).symbiote; n.fedAt=Date.now()-(cfg.SYM.HUNGRY_MIN+5)*60000;
  ok(W.__symHookX(501,'cum','mouth')===1 && W.__symHookX(501,'cum','vulva')===cfg.SYM.HOOK_X, 'a hungry nestling: only loads below count more');
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
