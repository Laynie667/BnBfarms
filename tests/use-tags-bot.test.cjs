// Dec 8: SEE NO EVIL, HEAR NO EVIL, the farm's side (shared/usetag.js, 07-send.js useWith, 10y2d-use-tags.js). Lines
// said while somebody's bred, birthin' or leakin' carry an invisible tag (who, by whom, what) however they go out; every
// other line goes out as it always did. (Laynie, Dec 8: "cum leaking too, it needs to catch that as well")
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":S(500,"Moo"), "600":S(600,"Rex",{gender:"male",species:"dog"})
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(500,15,10),at(600,16,10)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,Name:'Farmhand',FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
// the tag itself, straight from shared/usetag.js
const U=(()=>{ const src=fs.readFileSync(path.join(__dirname,'../shared/usetag.js'),'utf8').replace(/^export /gm,''); return new Function(src+'; return {useTag,readUseTag,hasUseTag,stripUseTag,USE_KINDS};')(); })();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const say=async(mn,msg,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239}); await wait(ms||1500); };
// every line the farm said since n (out loud, whispered, a Companion's line, a beep)
const lines=n=>sent.slice(n).map(([e,d])=>!d?'':d.Content==='FarmhandMsg'?String((d.Dictionary||{}).text||''):String(d.Content||d.Message||'')).filter(Boolean);
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2; cfg.LEAKY_EMOTE_MIN=0;
  ["Laynie","Moo","Rex"].forEach((nm,i)=>chars[i+1].Name=nm); chars[0].Name='Farmhand';
  for (const mn of [500,600]) await say(mn,'?stats',600);

  // ── the tag ──
  const tg=U.useTag(221397,[232922,600,221397],'leak'), back=U.readUseTag('Somethin\' happened.'+tg);
  ok(back && back.on===221397 && back.by.join()==='232922,600' && back.what==='leak', 'the tag says who it\'s about, who did it and what (never them twice): '+JSON.stringify(back));
  ok(U.stripUseTag('Somethin\' happened.'+tg)==='Somethin\' happened.' && ('x'+tg).trim()==='x'+tg && !U.hasUseTag('plain line'), '...it comes off clean, the server\'s trim leaves it be, and a plain line has none');
  ok(!/[\s\w]/.test(tg.replace(/[⁠-⁤]/g,'')) && tg.length<80, '...nothin\' you could see: '+tg.length+' invisible characters');

  // ── plain lines go out as always ──
  let n=sent.length; W.__emote('Moo chews her hay, slow and happy.',500); await wait(400);
  ok(lines(n).length && !lines(n).some(U.hasUseTag), 'an ordinary line about somebody: no tag');

  // ── a breedin' ──
  n=sent.length; W.__useWith(500,[600],'bred',()=>W.__emote('Rex mounts Moo and breeds her deep.',500)); await wait(400);
  let t=lines(n).map(U.readUseTag).find(Boolean);
  ok(t && t.on===500 && t.by.join()==='600' && t.what==='bred', 'said while somebody\'s bred: tagged, however it went out: '+JSON.stringify(t));
  ok(lines(n).some(l=>U.stripUseTag(l).includes('Rex mounts Moo and breeds her deep.')), '...and the words are just the same');
  n=sent.length; W.__emote('Moo flicks her tail.',500); await wait(400);
  ok(!lines(n).some(U.hasUseTag), 'after it: back to plain lines');

  // ── the birth, beat by beat (later still carries it) ──
  const p=W.__prodOf(500);
  p.preg={since:Date.now()-9e8,due:Date.now()-1,sires:[600],count:1,warned:true,kind:'cow'};
  n=sent.length; W.__birth(500); await wait(6000);
  const born=lines(n);
  ok(born.length>=2 && born.every(l=>{ const x=U.readUseTag(l); return x && x.on===500 && x.by.includes(600) && x.what==='birth'; }), 'a birth: every line it brings is tagged as Rex\'s, the beats and the ribbon seconds later too ('+born.length+' lines)');

  // ── leakin' (Laynie: "cum leaking too, it needs to catch that as well") ──
  p.held=Object.assign(p.held||{}, {vulva:300}); p.lastStud=600; p.size=Object.assign(p.size||{}, {vulva:9}); p.lastDrip={}; p.tieUntil=0;
  n=sent.length; W.__pt(); await wait(500);
  const drip=lines(n).find(l=>/Rex's (seed|load)/.test(l)), dt=drip&&U.readUseTag(drip);
  ok(dt && dt.on===500 && dt.by.join()==='600' && dt.what==='leak', 'seed dribblin\' back out: tagged as a leak, Rex\'s: '+(drip?U.stripUseTag(drip).slice(0,70):'(no drip line)'));

  ok(!warns.some(w=>/use tag|useWith|is not a function/i.test(w)), 'no errors: '+warns.filter(w=>/use tag|useWith|is not a function/i.test(w)).slice(0,2).join(' | '));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})();
