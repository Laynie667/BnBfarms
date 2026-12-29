// B&B Livestock, the farm's own line (Dec 29, Laynie's list: "a B&B Livestock model line for gear"): the maker's mark,
// a model and a lot on the farm's made gear, never on what's alive, only where it fits whole (10y1b-gear-model.js); and a
// line added to a long description cuts it back to a whole sentence (descWith).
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
  const H=3600000, now=Date.now(), piece=(slot)=>W.__farmGear(500).find(g=>g.slot===slot);
  // ── descWith ──
  const long='The first sentence runs on a good while, so there is plenty of it. '.repeat(6).trim();   // (~400 letters)
  const w1=W.__descWith(long,' ADDED.');
  ok(w1.length<=cfg.GEAR_DESC_MAX && /plenty of it\. ADDED\.$/.test(w1), 'too long for both: cut back to the last whole sentence, then the line ('+w1.length+')');
  ok(W.__descWith('Short.',' ADDED.')==='Short. ADDED.', 'room for both: just added');
  const w2=W.__descWith('x'.repeat(380)+' tail',' ADDED.'); ok(w2.length<=cfg.GEAR_DESC_MAX && /…/.test(w2) && /ADDED\.$/.test(w2), 'no sentence to stop at: cut at a word, with "…" ('+w2.slice(-14)+')');
  // ── the model ──
  const m1=W.__modelOf('Growth Cups', new Date(2026,11,29).getTime());
  ok(/^GC-[1-9]$/.test(m1.code) && m1.lot==='363', 'Growth Cups, put on Dec 29: model GC-n, lot 363 ('+m1.code+' '+m1.lot+')');
  ok(/^BFC-[1-9]$/.test(W.__modelOf("Breedin' Frame Cuffs",1).code) && /^WG-[1-9]$/.test(W.__modelOf("The Water's Grip",1).code), 'three words: three letters; "The" and "\'s" left out');
  ok(W.__modelOf('Stall Collar',0).lot===W.__modelOf('Stall Collar',0).lot && /^\d{3}$/.test(W.__modelOf('Stall Collar',0).lot), 'a piece with no time: a fixed lot of its own');
  // ── on their gear ──
  P(500).gear={cups:{label:'Growth Cups',desc:'Two wide glass bells suckin\' hard at swollen teats.',until:now+H,src:'trap',at:new Date(2026,11,29).getTime()}};
  let g=piece('cups'); ok(/B&B Livestock[^.]*model GC-[1-9], lot 363\./.test(g.desc), 'glass cups from a trap: the maker\'s mark ('+g.desc.slice(52)+')');
  ok(piece('cups').desc===g.desc, '...the same every time (no new craftin\' for nothin\')');
  ok(P(500).gear.cups.desc==='Two wide glass bells suckin\' hard at swollen teats.', '...the books keep the piece as it was');
  P(500).gear={arms:{label:"The Water's Grip",desc:'Thick, wet, suckered tentacles wound tight round wrists, slick as leather.',until:now+H,src:'trap',at:now}};
  ok(!/B&B Livestock/.test(piece('arms').desc), 'what\'s alive (tentacles) has no maker');
  P(500).gear={cups:{label:'Growth Cups',desc:'Glass bells. '+'y'.repeat(330),until:now+H,src:'trap',at:now}};
  ok(!/B&B Livestock/.test(piece('cups').desc) && piece('cups').desc.length<=cfg.GEAR_DESC_MAX, 'a long description: left as it is, no mark squeezed in');
  cfg.GEAR_MODEL=false; P(500).gear={cups:{label:'Growth Cups',desc:'Steel cups.',until:now+H,src:'trap',at:now}};
  ok(!/B&B Livestock/.test(piece('cups').desc), 'GEAR_MODEL off: no marks'); cfg.GEAR_MODEL=true;
  // a fused kept piece with a long description: cut at a sentence, then its fuse line
  P(500).gear={arms:{label:'Wild Trap Cuffs',desc:long,until:now+86400000,src:'wild',keep:true,at:now-7*H}};
  g=piece('arms'); ok(g.fuse===3 && /plenty of it\. [A-Z]/.test(g.desc) && /two goes|twice|more than one try/.test(g.desc) && g.desc.length<=cfg.GEAR_DESC_MAX, 'a long fused piece: its words cut at a whole sentence, then the fuse line');
  // a collar: gold letters first, the mark if it still fits
  P(500).gear={collar:{label:'Stall Collar',desc:'A plain leather stall collar with a ring.',until:now+H,src:'trap',at:now}};
  g=piece('collar'); ok(/Gold letters across the front read: COW\./.test(g.desc) && /B&B Livestock[^.]*model SC-[1-9]/.test(g.desc) && g.desc.indexOf('Gold letters')<g.desc.indexOf('B&B'), 'a farm collar: gold letters, then the maker\'s mark');
  const m=await import('../shared/ink/gearwords.js');
  ok(JSON.stringify(m.gearWordsOf({},{Asset:{Group:{Name:'ItemNeck'}},Craft:{Description:'BnB Farm gear. '+g.desc}}))==='{"t":"COW","col":"gold"}', '...and the Companion still reads COW off it (the mark isn\'t lettering)');
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
