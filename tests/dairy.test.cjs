// Dairy add-on: the milking stall uses its warmer lines (and the bot's own come back when it's off), and the
// weekly certificate replaces last week's.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK"],species:"cow",onDuty:true,herds:[{leader:221397,type:"perm",since:1}],tempKeys:[],cover:[],breedable:true,fertile:true,degradeMe:true},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[],futa:true}
},applications:[],archive:{},log:[],stuckLog:[],spots:{"milking1":{X:5,Y:5}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X,Y},PrivateState:{}},Appearance:[]});
const chars=[at(260239,1,1),at(221397,20,20),at(500,5,5),at(600,30,30)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:(W.__mutual||W.Player.FriendList).map(m=>({MemberNumber:m}))}),0); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,500]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const realTimeout=setTimeout, wait=ms=>new Promise(r=>realTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
// wait till the bot's send queue is empty (it paces messages), plus the 5 s per-person command gap
const drain=async(min)=>{ await wait(min||300); for(let i=0;i<400;i++){ const s=W.__st(); if(!s.queue.length&&!s.urgent.length&&!s.sending) break; await wait(100);} await wait(200); };
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const toWhom=(k,mn)=>sent.slice(k).filter(([e,d])=>d&&d.Target===mn&&(d.Type==='Whisper'||d.Type==='Hidden')).map(([e,d])=>d.Content);
const beepsTo=(k,mn)=>sent.slice(k).filter(([e,d])=>e==='AccountBeep'&&d.MemberNumber===mn).map(([e,d])=>d.Message);
// a line heard in the room: public, or (map rooms) privately to the people around: "(*…" whispers, Companion roomlines and relays
const roomText=s=>{ const d=s&&s[1]; if(!d) return null;
  if(!d.Target&&(d.Type==='Emote'||d.Type==='Chat')) return d.Content;
  if(d.Type==='Whisper'&&typeof d.Content==='string'&&/^\(\*/.test(d.Content)) return d.Content.slice(1);
  if(d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Dictionary&&(d.Dictionary.type==='roomline'||d.Dictionary.type==='relay')) return '*'+String(d.Dictionary.text).replace(/^\*/,'');
  return null; };
(async()=>{ await wait(3500);
  chars[1].Name='Laynie'; chars[2].Name='Moo'; chars[3].Name='Hana';
  eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-dairy.user.js'),'utf8')); await wait(200);
  ok(W.Farmhand.list().some(a=>a.name==='dairy'), 'dairy registered');
  // (Dec 28, seen live) a pump line's ending has to fit it: no "Drip, drip, drip" on a hard pump with a full udder, no
  // "Look at that yield" on the gentlest pump, no "good, full" when they're nearly spent, and no "rush" glued onto a gentle pump
  { const many=(info)=>Array.from({length:400},()=>W.__addonLine('pump',Object.assign({mn:500,name:'Moo',gear:'milk pump',ml:'40 mL',species:'cow',degrade:true,praise:true},info))).join(' | ');
    const hard=many({level:3,full:0.9}), gentle=many({level:1,full:0.5}), spent=many({level:2,full:0.1});
    // (Dec 28, seen live) "…'s udder sways under the stall's cups…, their udder soft and nearly spent": udder said once
    { const lines=[]; for (const k of ['pump','stallMilk']) for (const full of [0.1,0.5,0.9]) for (let n=0;n<300;n++) lines.push(W.__addonLine(k,{mn:500,name:'Moo',gear:'milk pump',ml:'40 mL',species:'cow',level:2,full}));
      const twice=lines.filter((l)=>l && (l.match(/udder/gi)||[]).length>1);
      ok(lines.some((l)=>/udder/i.test(l)) && !twice.length, 'a pump or stall line says udder once at most: '+(twice[0]||'')); }
    ok(!/drip, drip/i.test(hard) && /drip, drip/i.test(gentle+spent) && !/look at that yield/i.test(gentle) && /look at that yield/i.test(hard) && !/look at that yield/i.test(spent) && !/good, full/i.test(spent) && !/from a rush/i.test(gentle), 'a pump line\'s ending fits how hard it pulls and how full they are'); }
  let k=sent.length; handlers.AccountBeep({MemberNumber:500,Message:'stats'}); await drain(1500);
  const p=L().people[500].prod; p.milk=50000;
  W.__ms(); W.__ms(); if (p.stall) p.stall.nextOpen=0;   // latches on the second look; the room line is due now
  k=sent.length; W.__ms(); await drain();
  const em=sent.slice(k).map(s=>roomText(s)).filter(Boolean).join(' | ');
  // one of the dairy part's own lines (its longest plain stretch, past the %name% and the like): a few words from the first
  // lines missed the ones written later ("Moo stands quiet in the stall, eyes half shut…")
  const dairySrc=fs.readdirSync(path.join(__dirname,'../addons/dairy')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(__dirname,'../addons/dairy',f),'utf8')).join('\n');   // (index.js and more-lines.js)
  const dairyLines=[...dairySrc.matchAll(/"((?:[^"\\]|\\.){30,})"/g)].map(m=>m[1]);
  const fromDairy=dairyLines.some(l=>{ const bits=l.replace(/^(\{[a-z]+\})+/,'').split(/%\w+%?|\{\w+\}/).map(x=>x.trim()).filter(x=>x.length>=14).sort((a,b)=>b.length-a.length); return bits.length>0 && em.includes(bits[0]); });
  ok(fromDairy && /Moo/.test(em), 'the milking stall uses a dairy line ('+em.slice(0,140)+')');
  ok(!/\b(lactat|mammary|secret)/i.test(em), 'no medical words');
  // certificate: a week passes
  const d=()=>L().mods['dairy'];
  W.__addons('tick'); p.totals.milked+=1500; W.__addons('tick');
  ok(d().week.ml['500']>=1499.5, 'this week'+"'"+'s milk is counted');
  d().week.key='2000-W01'; d().cert['500']={week:'1999-W52',grade:'D',ml:1,award:'x'};
  k=sent.length; W.__addons('tick'); await drain();
  ok(d().cert['500'].week==='2000-W01' && d().cert['500'].ml>=1500, 'the new certificate replaces the old one');
  ok(beepsTo(k,500).concat(toWhom(k,500)).some(m=>/certificate/.test(m)), 'they are told privately');
  k=sent.length; handlers.AccountBeep({MemberNumber:500,Message:'certificate'}); await drain(5500);
  ok(/Grade/.test(beepsTo(k,500).join(' ')), '?certificate shows it');
  // switched off: the bot's own lines come back
  k=sent.length; handlers.AccountBeep({MemberNumber:221397,Message:'addons off dairy'}); await drain(1500);
  p.milk=50000; p.stall=null; p.stallRest=0; W.__ms(); W.__ms(); if (p.stall) p.stall.nextOpen=0; k=sent.length; W.__ms(); await drain();
  ok(sent.slice(k).some(s=>/stall's cups pull|streams from/.test(roomText(s)||'')), 'with dairy off, the bot'+"'"+'s own line is used');
  const errs=warns.filter(w=>/add-on/.test(w)); ok(!errs.length, 'no add-on errors logged '+errs.join(' | '));
  out(fails ? fails+' FAILED' : 'ALL PASSED'); process.exit(fails?1:0);
})();
