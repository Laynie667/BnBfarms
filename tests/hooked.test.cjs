// Hooked (Dec 29): a taste for anybody's cum and for one person's own, four stages, fading, cravings in their own chat,
// relief, the one they're hooked on told quietly, ?hooked mine, and nobody else ever seein' it.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",ribbons:20},
 "800":{mn:800,name:"Pip",roles:["LIVESTOCK"],species:"pig",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"no addiction please",ribbons:5},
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
  let n;
  const H=()=>P(500).hooked, S=(k)=>H().src[k];

  // ── off till they say so ──
  W.__hookedDose(500, 900, 300, 'cum', 'mouth');
  ok(!H() || !H().src || !H().src['cum:900'], 'off by default: a load feeds nothin\'');
  n=sent.length; await say(500,'?hooked');
  ok(/Hooked: off/.test(to(500,n)), '?hooked says it\'s off, and how to turn it on');
  n=sent.length; await say(800,'?hooked on');
  ok(/limits say no/.test(to(800,n)) && !(P(800).hooked||{}).on, 'Pip\'s limits say no addiction: it stays off');
  n=sent.length; await say(500,'?hooked on');
  ok(/Hooked: ON/.test(to(500,n)) && H().on, '?hooked on');

  // ── a taste ──
  n=sent.length; W.__hookedDose(500, 900, 300, 'cum', 'mouth'); await wait(3600);
  ok(S('cum:900') && S('cum') && S('cum:900').lv >= 10 && S('cum').lv >= 10, 'Rex\'s load in the mouth: a taste for Rex\'s cum, and for anybody\'s ('+Math.round(S('cum:900').lv)+')');
  const first=to(500,n);
  ok(/Rex's cum/.test(first) && !/anybody's cum/.test(first), 'one line, and the most particular: Rex\'s cum');
  const lv0=S('cum').lv; W.__hookedDose(500, 0, 300, 'cum', 'vulva');
  const vul=S('cum').lv-lv0; const lv1=S('cum').lv; W.__hookedDose(500, 0, 300, 'cum', 'mouth');
  ok(S('cum').lv-lv1 > vul, 'a mouthful hooks faster than the other end');

  // ── deeper: the stages, and the one they're hooked on hears (only from Hooked on) ──
  n=sent.length; for (let i=0;i<4;i++) W.__hookedDose(500, 900, 300, 'cum', 'mouth'); await wait(5600);
  ok(W.__hookStage(S('cum:900').lv) >= 2, 'a few more: hooked on Rex\'s cum ('+Math.round(S('cum:900').lv)+')');
  ok(/your cum/.test(to(900,n)) && /Moo/.test(to(900,n)), 'Rex hears he\'s got Moo hooked, in his own chat');
  ok(!/Moo/.test(to(221397,n)) && !/Moo/.test(to(600,n)), 'nobody else hears a word (not the proprietor, not Hana)');
  n=sent.length; await say(900,'?hooked mine');
  ok(/HOOKED ON YOU/.test(to(900,n)) && /Moo · your cum · hooked/.test(to(900,n)), '?hooked mine: Rex sees Moo, hooked on his cum');
  n=sent.length; await say(600,'?hooked mine');
  ok(/Nobody's hooked on you/.test(to(600,n)), 'Hana sees nobody');
  n=sent.length; await say(500,'?hooked');
  const list=to(500,n);
  ok(/WHAT YOU'RE HOOKED ON/.test(list) && /Rex's cum · hooked/.test(list) && /anybody's cum/.test(list), '?hooked: Moo\'s own list');
  // the record's shared state never carries it
  ok(!JSON.stringify(W.__stateFor ? W.__stateFor(500) : {}).includes('hooked'), 'the Companion\'s shared state never has it');

  // ── cravin' ──
  S('cum:900').last=Date.now()-9*3600000; S('cum').last=Date.now()-9*3600000; H().saidAt=0;
  n=sent.length; W.__st().hookAt=0; W.__hookedTick(); await wait(5600);
  ok(S('cum:900').crave>0, 'nine hours without: Moo craves it');
  ok(/anybody's cum|Rex's cum/.test(to(500,n)), 'Moo hears it in their own chat');
  ok(/your cum/.test(to(900,n)) && /Moo/.test(to(900,n)), 'Rex hears Moo is cravin\' him');
  ok(!/cravin'|Moo keeps|fidget/.test(all(n).replace(to(500,n),'').replace(to(900,n),'')), '...and nobody else does');
  n=sent.length; W.__hookedDose(500, 900, 200, 'cum', 'mouth'); await wait(5600);
  ok(!S('cum:900').crave && /[Rr]elief|unclench|soft|peace|that's the one/i.test(to(500,n)), 'a fix: the relief');
  ok(/hit the spot|goes soft/.test(to(900,n)), 'Rex hears it hit the spot');

  // ── fading ──
  const before=S('cum:900').lv; W.__st().hookAt=Date.now()-3*3600000; W.__hookedTick();
  ok(S('cum:900').lv < before, 'three hours away: it fades a little ('+Math.round(before)+' → '+Math.round(S('cum:900').lv)+')');
  S('cum:900').lv=95; S('cum:900').st=4; W.__st().hookAt=Date.now()-6*3600000; W.__hookedTick();
  ok(S('cum:900').lv >= cfg.HOOKED.OWNED_FLOOR, 'owned by it: it never fades past the floor ('+Math.round(S('cum:900').lv)+')');

  // ── milk ──
  W.__hookedDose(500, 600, 400, 'milk');
  ok(H().src['milk:600'] && H().src['milk'], 'a drink at Hana\'s teat: a taste for Hana\'s milk');

  // ── the room only if they let it, never what for ──
  S('cum:900').lv=95; S('cum:900').last=Date.now()-3*3600000; H().saidAt=Date.now(); H().roomAt=0; W.__st().hookAt=0;
  n=sent.length; W.__hookedTick(); await wait(800);
  ok(!/Moo (keeps|is fidget|swallows|'s hands)/.test(all(n)), 'show off: the room sees nothin\'');
  n=sent.length; await say(500,'?hooked show on'); H().roomAt=0; W.__st().hookAt=0; W.__hookedTick(); await wait(1500);
  const room=all(n);
  ok(/Moo/.test(room) && /lips|fidget|swallow|fence wire|hands/.test(room) && !/Rex/.test(room.replace(to(500,n),'').replace(to(900,n),'')), 'show on: the room sees Moo fidget, never what for');

  // ── safeword, off, clear ──
  n=sent.length; W.__hookedRest(500, 2); H().saidAt=0; W.__st().hookAt=0; W.__hookedTick(); await wait(800);
  ok(!/anybody's cum|Rex's cum/.test(to(500,n)), 'a safeword rests the cravings');
  n=sent.length; await say(500,'?hooked off');
  ok(/Hooked: off/.test(to(500,n)) && !H().on, '?hooked off');
  const kept=S('cum:900').lv; W.__hookedDose(500, 900, 300, 'cum', 'mouth');
  ok(S('cum:900').lv===kept, '...and nothin\' new takes hold');
  n=sent.length; await say(500,'?hooked clear');
  ok(/Wiped clean/.test(to(500,n)) && !Object.keys(H().src).length, '?hooked clear wipes it');
  n=sent.length; await say(500,'?help hooked');
  ok(/HOOKED/.test(to(500,n)) && /WHO KNOWS/.test(to(500,n)), '?help hooked');
  // every line fills the way it should
  const HL=W.__HOOK_LINES, own=[].concat(...HL.up.filter(Boolean), ...HL.crave.filter(Boolean), HL.relief), src=[].concat(HL.srcUp, HL.srcOwned, HL.srcCrave, HL.srcRelief);
  ok(own.every(l=>/%c/.test(l)) && src.every(l=>/%n/.test(l) && /%k/.test(l)) && HL.room.every(l=>/%n/.test(l) && !/%c|%k/.test(l)), 'every line has its blanks (and the room\'s never says what for)');
  ok(!warns.some(w=>/hooked/i.test(w)), 'no warnings'+(warns.filter(w=>/hooked/i.test(w)).length?' ('+warns.filter(w=>/hooked/i.test(w)).slice(-2).join(' | ')+')':''));
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
