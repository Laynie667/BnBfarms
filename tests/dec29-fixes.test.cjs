// Dec 29 fixes: ?apply when already on the books, no trap at the wash trough, and one belly line at a time between the
// Companion and the Dispensary (shared/belly.js).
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
  let n;
  // ── ?apply when already on the books ──
  n=sent.length; await say(500,'?apply');
  ok(/already on the books/.test(to(500,n)) && /livestock/.test(to(500,n)) && !/subject/i.test(to(500,n)) && /\?apply again/.test(to(500,n)), 'Moo (livestock) says ?apply: already on the books, ?apply again if they mean it');
  ok(!W.__st().sessions.has(500), '...and no interview starts');
  n=sent.length; await say(500,'?apply again');
  ok(W.__st().sessions.has(500) && /INTAKE/.test(to(500,n)), '?apply again: a fresh one starts');
  W.__st().sessions.delete(500);
  n=sent.length; chars.push({MemberNumber:700,Name:'Bess',Appearance:[],MapData:{Pos:{X:3,Y:3},PrivateState:{}}}); await say(700,'?apply');
  ok(W.__st().sessions.has(700) && !/already on the books/.test(to(700,n)), 'somebody not on the books yet: the interview starts as ever');
  W.__st().sessions.delete(700);

  // ── no trap at the wash trough ──
  ok(W.__trapWhyNot(500,'milker')===null || typeof W.__trapWhyNot(500,'milker')==='string', 'the trap check answers');
  const free=W.__trapWhyNot(500,'milker');
  W.__st().washing=W.__st().washing||new Map(); W.__st().washing.set(500, Date.now()+60000);
  ok(/wash trough/.test(String(W.__trapWhyNot(500,'milker'))), 'mid-wash: no trap springs ('+W.__trapWhyNot(500,'milker')+')');
  W.__st().washing.delete(500);
  ok(W.__trapWhyNot(500,'milker')===free, 'the wash done: back as it was ('+free+')');

  // ── one belly line at a time ──
  const src=fs.readFileSync(path.join(__dirname,'../shared/belly.js'),'utf8').replace(/^export /gm,'');
  const page={}; const B=new Function('unsafeWindow','window',src+'; return { bellySaid, bellyQuiet, bellyHeard, BELLY_GAP };')(undefined,page);
  ok(!B.bellyQuiet(), 'nothin\' said yet: not quiet');
  B.bellySaid(); ok(B.bellyQuiet() && page.__farmBellyAt>0, 'a belly line said: quiet a while, and it\'s on the page for the other add-on');
  page.__farmBellyAt=Date.now()-B.BELLY_GAP-1000; ok(!B.bellyQuiet(), '...ten minutes on: free again');
  B.bellyHeard('*Bess\'s Moo\'s belly bumps out low and hard: a calf\'s kick.*', "Bess's Moo"); ok(B.bellyQuiet(), 'a room line about their belly counts');
  page.__farmBellyAt=0; B.bellyHeard('*Hana\'s belly bumps out.*', "Bess's Moo"); ok(!B.bellyQuiet(), 'somebody else\'s belly doesn\'t');
  B.bellyHeard('*Bess\'s Moo waves.*', "Bess's Moo"); ok(!B.bellyQuiet(), 'their name without a belly word doesn\'t');
  // both add-ons really use it
  const comp=fs.readFileSync(path.join(__dirname,'../dist/farmhand-companion.user.js'),'utf8'), disp=fs.readFileSync(path.join(__dirname,'../dist/farmhand-dispensary.user.js'),'utf8');
  ok(/__farmBellyAt/.test(comp) && /__farmBellyAt/.test(disp), 'the Companion and the Dispensary both carry the shared belly clock');
  // ── the milk quota, sized to their body ──
  { const today=new Date().toISOString().slice(0,10), cow=W.__quotaOf(600), pig=W.__quotaOf(800);
    ok(cow===1500 && pig===750, 'a cow owes about an hour and a half of what she makes (1500 mL), a pig half that ('+cow+', '+pig+')');
    ok(P(600).quotaAuto && P(600).quotaAuto[today]===1500, '...worked out once and kept for the day');
    P(600).quotaAuto={}; P(600).prod=P(600).prod||{}; P(600).prod.preg={since:Date.now(),due:Date.now()+86400000,sires:[900],count:1};
    const big=W.__quotaOf(600); ok(big>=2250, 'a belly with somethin\' in it: she makes more, so she owes more ('+big+')');
    P(600).prod.boosts=Object.assign({}, P(600).prod.boosts, {milk:{until:Date.now()+3600000, lv:2}});
    ok(W.__quotaOf(600)===big, 'a lactation shot doesn\'t raise it: a head start, not more owed');
    P(600).quotaAuto={'2000-01-01':900}; ok(W.__quotaOf(600,'2000-01-01')===900, 'midnight judges a day by that day\'s own number');
    P(600).quota=1200; ok(W.__quotaOf(600)===1200, 'staff\'s ?quota still sets it outright'); delete P(600).quota;
    n=sent.length; await say(800,'?quota');
    ok(/750 mL/.test(to(800,n)) && /own body/.test(to(800,n)), '?quota tells them it\'s sized to their body ('+to(800,n).slice(0,90)+')');
    W.__cfg.QUOTA_HOURS=0; P(800).quotaAuto={}; ok(W.__quotaOf(800)===1000, 'QUOTA_HOURS 0: the flat litre, as before'); W.__cfg.QUOTA_HOURS=1.5;
    delete P(600).prod.preg; }
  // ── a climax lets down by how full they are ──
  { const all=(n0)=>sent.slice(n0).map(([e,d])=>words(d)).join(' | ');
    const pr=P(600).prod; pr.milk=200000; const before=pr.milk;
    n=sent.length; handlers.ChatRoomMessage({Sender:600,Type:'Activity',Content:'Orgasm2',Dictionary:[{SourceCharacter:600}]}); await wait(2500);
    const fullOut=before-pr.milk;
    ok(W.__CLIMAX.milk.teats.some(l=>all(n).includes(l)), 'brimmin\': milk spurts from both teats ('+Math.round(fullOut)+' mL)');
    pr.milk=60; await wait(1600); const b2=pr.milk;
    n=sent.length; handlers.ChatRoomMessage({Sender:600,Type:'Activity',Content:'Orgasm2',Dictionary:[{SourceCharacter:600}]}); await wait(2500);
    ok(W.__CLIMAX.milk.teatsLow.some(l=>all(n).includes(l)) && !W.__CLIMAX.milk.teats.some(l=>all(n).includes(l)), 'near empty: a few last drops, not a gush ('+all(n).slice(0,80)+')');
    ok(b2-pr.milk < fullOut, '...and less comes ('+Math.round(b2-pr.milk)+' mL)'); }
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
