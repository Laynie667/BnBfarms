// The farm catheter and its valve (Dec 29, Laynie's list: "a catheter with a valve", 10y2h-catheter.js): only for
// ?catheter on, fitted by a proprietor, a farmhand, an owner or a lover (never the wearer), real gear only where their
// Companion allows it; ?valve opens and shuts it, shut keeps the seed in, opened after a long while it all pours out;
// shut a while they ache, privately; out by the same hands, ?catheter off, or a safeword.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "700":{mn:700,name:"Bess",roles:[],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],ribbons:20},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK","SUBJECT"],trapsOn:true,species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"no catheters",ribbons:20},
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
  const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
  chars.forEach(c=>{ const p=P(c.MemberNumber); if(p) c.Name=p.name; });
  for (const mn of [221397,500,600,800,900]) ext(mn,'hello',{ver:'0.137.0'}); await wait(300);
  let n=sent.length; await say(221397,'?catheter Moo');
  ok(!W.__cathOf(500) && /haven't said \?catheter on/.test(to(221397,n)), 'not without their ?catheter on');
  n=sent.length; await say(500,'?catheter on');
  ok(P(500).catheterOn===true && /Catheter: ON/.test(to(500,n)), '?catheter on');
  n=sent.length; await say(600,'?catheter on');
  ok(!P(600).catheterOn && /limits rule that out/.test(to(600,n)), 'a limit that names catheters rules it out');
  n=sent.length; await say(500,'?catheter Moo'); ok(!W.__cathOf(500) && /somebody else's job/.test(to(500,n)), 'they can\'t fit their own');
  n=sent.length; await say(600,'?catheter Moo'); ok(!W.__cathOf(500) && /Only a proprietor/.test(to(600,n)), 'another cow can\'t fit it');
  n=sent.length; await say(221397,'?catheter Moo');
  const g=W.__cathOf(500);
  ok(g && g.label==='Farm Catheter (shut)' && g.rec.o===1 && g.rec.l===1 && g.items[0]==='Catheter' && g.only, 'a proprietor fits it, valve shut ('+(g&&g.label)+')');
  ok(/catheter/i.test(all(n)) && /valve's shut/.test(to(500,n)) && /in Moo, valve shut, for 12 hours/.test(to(221397,n)), '...the room sees it, Moo is told, the proprietor too');
  ok(W.__catheterShut(500), '...and the farm counts it shut');
  // the valve
  n=sent.length; await say(500,'?valve Moo open'); ok(W.__cathShutNow(500) && /isn't yours to turn/.test(to(500,n)), 'Moo can\'t open her own valve');
  n=sent.length; await say(221397,'?valve Moo shut'); ok(/already shut/.test(to(221397,n)), 'already shut: said so');
  P(500).cath.shutAt=Date.now()-45*60000;
  n=sent.length; await say(221397,'?valve Moo');
  const g2=W.__cathOf(500);
  ok(g2 && g2.label==='Farm Catheter (open)' && g2.rec.o===0 && !W.__cathShutNow(500) && !W.__catheterShut(500), 'turned: open');
  ok(/finally|at last|relief|drains/i.test(all(n)) && /after 45 minutes shut/.test(to(500,n)), '...after 45 minutes shut it all lets go, and the room sees');
  ok(Math.abs(g2.until-g.until)<5000, '...and its clock is unchanged');
  n=sent.length; await say(221397,'?valve Moo shut'); ok(W.__cathShutNow(500) && /shut your valve/.test(to(500,n)), 'shut again');
  n=sent.length; await say(500,'?catheter'); ok(/valve shut/.test(to(500,n)), '?catheter: Moo sees her valve is shut');
  // the ache
  P(500).cath.shutAt=Date.now()-50*60000; P(500).cath.ached=0;
  n=sent.length; W.__cathTick(); await wait(400);
  ok(/valve|squeezes|fidgets/.test(to(500,n)) && !/valve|fidgets|squeezes/.test(all(n).replace(to(500,n),'')), 'shut 50 minutes: Moo feels it, privately ('+to(500,n).slice(0,90)+')');
  n=sent.length; W.__cathTick(); await wait(300); ok(!to(500,n).length, '...and not again straight away');
  // an owner works it too
  chars.find(c=>c.MemberNumber===500).Ownership={MemberNumber:800};
  n=sent.length; await say(800,'?valve Moo open'); ok(!W.__cathShutNow(500), 'her owner works the valve too');
  // seed: a stud's stays in
  n=sent.length; await say(900,'?catheter on'); await say(221397,'?catheter Rex');
  ok(W.__catheterShut(900), 'Rex: fitted, shut, his seed stays in');
  P(900).cath.shutAt=Date.now()-3*3600000;
  n=sent.length; await say(221397,'?valve Rex open');
  ok(/seed|spurts|backed-up/.test(all(n)) && /after 3 hours shut/.test(to(900,n)), '...opened after three hours: it all comes pumpin\' out');
  // real gear only where their Companion allows it
  ext(800,'hello',{ver:'0.137.0',noSlots:['catheter']}); P(800).catheterOn=true; await wait(200);
  n=sent.length; await say(221397,'?catheter Pip'); ok(!W.__cathOf(800) && /leaves off me/.test(to(221397,n)), 'on their leave-off list: it won\'t go in');
  ext(800,'hello',{ver:'0.137.0',off:{gear:true}}); await wait(200);
  n=sent.length; await say(221397,'?catheter Pip'); ok(!W.__cathOf(800) && /Farm can put real gear on me/.test(to(221397,n)), 'their Companion\'s gear switch off: it won\'t go in');
  // out
  n=sent.length; await say(221397,'?catheter Rex out'); ok(!W.__cathOf(900) && !P(900).cath && /out of Rex/.test(to(221397,n)), '?catheter Rex out');
  n=sent.length; await say(500,'?catheter off'); ok(!W.__cathOf(500) && P(500).catheterOn===false && /It's out/.test(to(500,n)), 'Moo\'s ?catheter off: out, and no more');
  // its time runs out
  await say(900,'?catheter on'); await say(221397,'?catheter Rex'); P(900).gear.catheter.until=Date.now()-1;
  W.__cathTick(); ok(!P(900).cath, 'its time ran out: the books let it go');
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
