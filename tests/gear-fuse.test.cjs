// Gear that fuses (Dec 29, Laynie's list: "gear that fuses the longer it's worn"). What a wild trap leaves on somebody
// grows in by the hour (10y1-gear-fuse.js): snug, takin', fused; a fused piece takes somebody else two goes (the
// Companion's fusedTug, marks.js), and comes off at last with its own line. The safeword still takes it all.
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
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=1; cfg.GEAR_MODEL=false;   // (the maker's mark has its own test: gear-model)
  const companion=(mn,d)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2},d)});
  const H=3600000, now=Date.now();
  const kept=(label,ago)=>({label,desc:'Thick black cuffs locked behind the back.',until:now+86400000,src:'wild',keep:true,at:now-ago});
  const piece=(slot)=>W.__farmGear(500).find(g=>g.slot===slot);
  // ── the stages ──
  P(500).gear={arms:kept('Wild Trap Cuffs',10*60000)};
  ok(!piece('arms').fuse && piece('arms').desc==='Thick black cuffs locked behind the back.', 'fresh (ten minutes on): as it was put on');
  P(500).gear.arms.at=now-1.5*H; let g=piece('arms');
  ok(g.fuse===1 && g.desc.length>45 && /snug|warm|always had/i.test(g.desc), 'an hour and a half: snug ('+g.desc.slice(40)+')');
  const d1=g.desc; ok(piece('arms').desc===d1, '...the same line every time it\'s asked (so the description only changes with the stage)');
  P(500).gear.arms.at=now-4*H; g=piece('arms'); ok(g.fuse===2 && /take|takin|knittin|growin/i.test(g.desc), 'four hours: takin\' hold ('+g.desc.slice(40)+')');
  P(500).gear.arms.at=now-7*H; g=piece('arms'); ok(g.fuse===3 && /two goes|twice|more than one try/i.test(g.desc), 'seven hours: fused, and it says it\'ll take two goes ('+g.desc.slice(40)+')');
  ok(!/x{3}/.test(g.desc) && g.desc.length<=cfg.GEAR_DESC_MAX, '...and fits the game\'s description');
  P(500).gear.arms.desc='x'.repeat(390); g=piece('arms'); ok(g.desc.length<=cfg.GEAR_DESC_MAX && /two goes|twice|more than one try/i.test(g.desc), 'a long description makes room for the line');
  P(500).gear.arms.desc='Thick black cuffs locked behind the back.';
  // only what a wild trap keeps on them: a trap's ordinary gear comes off on its own time
  P(500).gear.cups={label:'Growth Cups',desc:'Glass bells.',until:now+3600000,src:'trap',at:now-7*H};
  ok(!piece('cups').fuse && piece('cups').desc==='Glass bells.', 'an ordinary trap\'s piece doesn\'t fuse (it comes off on its own time)');
  delete P(500).gear.cups;
  // an old piece from before today: counted from when the farm first sees it
  P(500).gear.legs={label:'Wild Hobble',desc:'A hobble.',until:now+86400000,src:'wild',keep:true};
  ok(!piece('legs').fuse && P(500).gear.legs.at>now-60000, 'a kept piece from before today: counted from now, not fused out of nowhere');
  delete P(500).gear.legs;
  // a new piece gets its time
  ok(typeof W.__fuseStage==='function' && W.__fuseStage({keep:true,at:Date.now()-6.1*H})===3 && W.__fuseStage({keep:false,at:1})===0, 'the stage: six hours = fused; not kept = never');
  // ── freed: an ordinary kept piece, and a fused one ──
  P(500).gear={arms:kept('Wild Trap Cuffs',30*60000),neck:kept('Wild Collar',8*H)};
  let n=sent.length; companion(500,{type:'gearFreed',name:'Wild Trap Cuffs',by:221397}); await wait(600);
  ok(!P(500).gear.arms && /takes the wild trap cuffs off .*It took somebody else/.test(all(n)), 'a fresh kept piece: off, the usual line'+(P(500).gear.arms ? ' (still on)' : ' ('+all(n).slice(0,160)+')'));
  n=sent.length; companion(500,{type:'gearFreed',name:'Wild Collar',by:221397}); await wait(600);
  ok(!P(500).gear.neck && /wild collar/.test(all(n)) && /pink|tender|flushed|new/.test(all(n)) && !/It took somebody else/.test(all(n)), 'a fused one, freed at last: its own line (the skin pink where it had taken)');
  // ── the Companion: two goes ──
  const esbuild=require('esbuild'), os=require('os'), tmp=path.join(os.tmpdir(),'fh-marks-fuse-'+process.pid+'.cjs');
  await esbuild.build({ entryPoints:[path.join(__dirname,'../extension/src/marks.js')], bundle:true, format:'cjs', outfile:tmp, logLevel:'silent' });
  const ls={}, gw=global.window; global.window={ Player:{MemberNumber:500,Name:'Moo'}, localStorage:{ getItem(k){ return k in ls ? ls[k] : null; }, setItem(k,v){ ls[k]=String(v); } } };
  const M=require(tmp); global.window=gw;
  const fused={name:'Wild Collar',until:now+86400000,fuse:3,keep:true};
  const t1=M.fusedTug(fused,'Laynie','Moo');
  ok(typeof t1==='string' && /Laynie/.test(t1) && /wild collar/.test(t1) && /Moo/.test(t1), 'a fused piece, the first go: it creeps back, and the room\'s told ('+String(t1).slice(0,60)+')');
  ok(M.fusedTug(fused,'Laynie','Moo')===null, '...the second go: it comes away');
  ok(typeof M.fusedTug(fused,'Bess','Moo')==='string', '...and if it\'s back on again, it starts over');
  ok(M.fusedTug({name:'Wild Cuffs',until:1,fuse:2,keep:true},'Bess','Moo')===null && M.fusedTug({name:'Cups',until:1},'Bess','Moo')===null, 'not fused (takin\', or not kept): one go is enough');
  const tk=Object.keys(ls).find(k=>/^fhc-gear-tug/.test(k)), k0=Object.keys(JSON.parse((tk&&ls[tk])||'{}'));   // (each account its own: key@member) ok(k0.length===1, '(the first go\'s kept on this computer, by name and time)');
  { const realNow=Date.now; Date.now=()=>realNow()+6*60000; const late=M.fusedTug(fused,'Bess','Moo'); Date.now=realNow;
    ok(typeof late==='string', 'six minutes after a first go: that one\'s forgotten, so this is a first go again'); }
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
