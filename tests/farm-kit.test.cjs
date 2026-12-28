// The farm kit (Laynie, Dec 28): after an application the farm girl sends, once, what the applicant is missin' for the
// farm (Companion, Deed, Dispensary, LSCG) with links, and the BC Client; ?kit shows it all any time; staff can send it.
const fs=require('fs');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herd:null,tempKeys:[],cover:[]}
},applications:[],archive:{},log:[],stuckLog:[]});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const chars=[260239,221397,900,901,902,903].map(m=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X:1,Y:1},PrivateState:{}}}));
chars[2].LSCG={}; chars[5].LSCG={};   // 900 and 903 run LSCG
const live=new Set([901,903]);
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]);
    if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:[]}),0);
    if(d&&d.Type==='Hidden'&&d.Dictionary&&d.Dictionary.type==='ping'&&live.has(d.Target)) setTimeout(()=>FM(d.Target,{type:'hello',ver:'0.130.1',client:d.Target===901}),50);
  }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(require('path').join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const FM=(mn,d)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,...d}});
const WH=async(mn,msg,ms)=>{handlers.ChatRoomMessage({Sender:mn,Type:'Whisper',Content:msg,Target:260239});await wait(ms||5300);};
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,label,extra)=>{ if(!c) fails++; out((c?'  ✓ ':'  ✗ ')+label+(c||extra===undefined?'':'   '+JSON.stringify(extra).slice(0,600))); };
// everything said to them, whispered or in their panel
const said=(mn,n)=>sent.slice(n).filter(s=>s[1]&&s[1].Target===mn&&(s[1].Type==='Whisper'||(s[1].Type==='Hidden'&&s[1].Dictionary&&typeof s[1].Dictionary.text==='string'))).map(s=>s[1].Type==='Whisper'?s[1].Content:s[1].Dictionary.text).join(' | ');
// an application at its last question: one more answer and it's in
const lastAnswer=async(mn)=>{ W.__st().sessions.set(mn,{mn,step:999,answers:[],byKey:{},staffTrack:false,started:Date.now(),ch:'whisper'}); await WH(mn,'that is all',9000); };
(async()=>{ await wait(3500);
  // 900: no Companion, no Deed, no Dispensary, LSCG on
  let n=sent.length;
  await lastAnswer(900);
  let t=said(900,n);
  ok(/YOUR FARM KIT/.test(t) && /farmhand-companion\.user\.js/.test(t) && /tampermonkey\.net/.test(t) && /farmhand-deed\.user\.js/.test(t) && /farmhand-dispensary\.user\.js/.test(t),
     'after their application: the kit, with the Companion (and Tampermonkey), the Deed and the Dispensary', t);
  ok(/bc-client\/releases\/latest/.test(t) && /SKIP TAMPERMONKEY/.test(t), '...and our launcher, the BC Client, with its link');
  ok(!/LSCG, for the farm's trances/.test(t), '...but not LSCG, which they run already');
  ok(/only send this the once/.test(t) && /\?kit/.test(t), '...sayin\' it comes the once, and ?kit shows it again');
  n=sent.length;
  await lastAnswer(900);
  ok(!/YOUR FARM KIT/.test(said(900,n)), 'a second application: no kit again (only the once)', said(900,n));

  // ?kit: the whole lot, a ✓ on what they've got
  n=sent.length; await WH(900,'?kit'); t=said(900,n);
  ok(/YOUR FARM KIT/.test(t) && /LSCG[^|]*✓ you've got it/.test(t) && /farmhand-companion\.user\.js/.test(t) && !/only send this the once/.test(t), '?kit: everything, LSCG ticked as theirs', t);

  // 901: Companion in the BC Client, and the Deed
  FM(901,{type:'hello',ver:'0.130.1',client:true}); FM(901,{type:'deedHello',ver:'0.32.0'}); await wait(1500);
  n=sent.length; await lastAnswer(901); t=said(901,n);
  ok(/YOUR FARM KIT/.test(t) && !/farmhand-companion\.user\.js/.test(t) && !/farmhand-deed\.user\.js/.test(t) && /farmhand-dispensary\.user\.js/.test(t) && /LSCG, for the farm's trances/.test(t),
     'with the Companion and the Deed: only the Dispensary and LSCG are offered', t);
  ok(/BC Client already/.test(t) && !/SKIP TAMPERMONKEY/.test(t), '...and, playin\' in the BC Client, they\'re pointed at its Add-ons list');

  // 903 has the lot: nothin' after applyin'
  FM(903,{type:'hello',ver:'0.130.1'}); FM(903,{type:'deedHello',ver:'0.32.0'}); FM(903,{type:'dispHello',ver:'0.40.0'}); await wait(1500);
  n=sent.length; await lastAnswer(903);
  ok(!/YOUR FARM KIT/.test(said(903,n)), 'somebody with everything gets no kit after applyin\'', said(903,n));

  // staff send it; anybody can ask in their own words
  n=sent.length; await WH(221397,'?kit 902');
  ok(/YOUR FARM KIT/.test(said(902,n)) && /Sent N902 the farm kit/.test(said(221397,n)), 'staff: ?kit <name> sends it to them', [said(902,n).slice(0,80), said(221397,n)]);
  n=sent.length; await WH(902,'how do i get the companion?');
  ok(/YOUR FARM KIT/.test(said(902,n)), '"how do I get the companion?" gets the kit', said(902,n));
  n=sent.length; await WH(902,'how do i get to the barn?');
  ok(!/YOUR FARM KIT/.test(said(902,n)), '...but "how do I get to the barn?" doesn\'t');

  out(fails ? 'FAIL '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
