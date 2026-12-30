// (Dec 29) ?contract release and ?contract offer for somebody who isn't here: the release is owed and done the moment
// they're back; the new offer waits on the books and goes out in person after it, never before the old one's off.
const fs=require('fs');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "700":{mn:700,name:"Rex",roles:["HERDMASTER"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "500":{mn:500,name:"Bessie",roles:["LIVESTOCK"],species:"cow",onDuty:true,herd:null,tempKeys:[],cover:[]},
 "501":{mn:501,name:"Dot",roles:["LIVESTOCK"],species:"cow",onDuty:true,herd:null,tempKeys:[],cover:[]}
},applications:[],archive:{},log:[],stuckLog:[]});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const chars=[260239,221397,700,500,501].map(m=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X:1,Y:1},PrivateState:{}}}));
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:(W.__mutual||W.Player.FriendList).map(m=>({MemberNumber:m}))}),0); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,700,500,501]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(require('path').join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const B=async(mn,msg)=>{handlers.AccountBeep({MemberNumber:mn,Message:msg});await wait(5200);};
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const toMn=(mn,n)=>sent.slice(n||0).filter(s=>(s[0]==='AccountBeep'&&s[1].MemberNumber===mn)||(s[1].Type==='Whisper'&&s[1].Target===mn)).map(s=>String(s[1].Message||s[1].Content||'')).join(' | ');
const bcpTo=(mn,n)=>sent.slice(n).filter(s=>s[0]==='ChatRoomChat'&&s[1].Content==='BCP'&&s[1].Target===mn).map(s=>s[1].Dictionary);
const away=(mn)=>{ const i=chars.findIndex(c=>c.MemberNumber===mn); if(i>=0) chars.splice(i,1); };
const back=(mn,name)=>{ if(!chars.some(c=>c.MemberNumber===mn)) chars.push({MemberNumber:mn,Name:name,MapData:{Pos:{X:2,Y:2},PrivateState:{}}}); };
(async()=>{ await wait(3500);
  chars.find(c=>c.MemberNumber===500).Name='Bessie'; chars.find(c=>c.MemberNumber===501).Name='Dot'; chars.find(c=>c.MemberNumber===221397).Name='Laynie';
  const TITLE='B&B Farm · No human left';
  L().contracts=(L().contracts||[]).concat([
    {key:'held1',mn:500,by:221397,tpl:'nhl',title:TITLE,depth:'nhl',durationMin:43200,policy:'author',rules:[],status:'signed',at:Date.now()-2*864e5,signedAt:Date.now()-2*864e5,until:Date.now()+28*864e5,bcpId:'c500'},
    {key:'old1',mn:500,by:700,tpl:'nhl',title:TITLE,depth:'nhl',durationMin:720,policy:'author',rules:[],status:'prepared',at:Date.now()-12*864e5},
    {key:'held2',mn:501,by:221397,tpl:'nhl',title:TITLE,depth:'nhl',durationMin:43200,policy:'author',rules:[],status:'signed',at:Date.now()-2*864e5,signedAt:Date.now()-2*864e5,until:Date.now()+28*864e5}]);
  away(500); away(501);

  // 1. released while they're away: owed, nothin' sent yet
  let n=sent.length; await B(221397,'contract release 500');
  const held=L().contracts.find(x=>x.key==='held1');
  ok(/isn't here, so I'll release/.test(toMn(221397,n)) && held.status==='signed' && held.releaseOwed && held.releaseOwed.by===221397 && !bcpTo(500,n).length, "1 away: the release is owed to them, nothin' sent");
  // 2. a 3-day one offered while they're away: it waits on the books (the stale one from before is replaced, not doubled)
  n=sent.length; await B(221397,'contract offer nhl 500 3d');
  const q=L().contracts.filter(x=>x.mn===500&&x.status==='prepared');
  ok(/waits for them/.test(toMn(221397,n)) && /once their old one's released/.test(toMn(221397,n)) && q.length===1 && q[0].key==='old1' && q[0].durationMin===4320 && q[0].by===221397 && q[0].auto===true && q[0].queued===true && !bcpTo(500,n).length,
    "2 away: the 3-day offer waits for them, after the release (and takes the place of a stale one)");
  n=sent.length; W.__autoContractTick(); await wait(300);
  ok(!bcpTo(500,n).length && held.releaseOwed, "2 ...still away: nothin' goes out");
  // 3. only on the books, or with conditions, it still has to be in person
  n=sent.length; await B(221397,'contract offer nhl 999 3d');
  ok(/has to be here/.test(toMn(221397,n)) && !L().contracts.some(x=>x.mn===999), "3 somebody not on the books: in person only, as before");
  n=sent.length; await B(221397,'contract offer deep 501 3d when room=private');
  ok(/has to be here/.test(toMn(221397,n)) && !L().contracts.some(x=>x.mn===501&&x.status==='prepared'), "3 ...and an offer with conditions waits for nobody");

  // 4. back: the release goes first
  back(500,'Bessie'); n=sent.length; W.__autoContractTick(); await wait(800);
  const rel=bcpTo(500,n).find(d=>d.message==='ContractCommand')||{};
  ok(rel.action==='release' && rel.id==='c500' && held.status==='releasing' && !held.releaseOwed, "4 back: released the BC+ way the moment they're here");
  ok(/Laynie released you from the farm contract/.test(toMn(500,n)) && /Bessie is back, so I've released them/.test(toMn(221397,n)), "4 ...they're told who let 'em go, and so is she");
  ok(!bcpTo(500,n).some(d=>d.message==='ContractOffer'), "4 ...and the new offer doesn't go out while the old one's comin' off");
  handlers.ChatRoomMessage({Sender:500,Type:'Activity',Content:'BCPAction',Dictionary:[{Tag:'x',Text:'Bessie is no longer bound by the contract "'+TITLE+'".'}]});
  await wait(300);
  ok(held.status==='ended', "4 BC+ says it's over: ended");
  // 5. then the 3-day one goes out, in person
  W.__autoContractTick(); await wait(200); W.__autoSeen()[500]=Date.now()-25000; n=sent.length; W.__autoContractTick(); await wait(800);
  const offer=bcpTo(500,n).find(d=>d.message==='ContractOffer')||{};
  ok(offer.payload && offer.payload.durationMin===4320 && L().contracts.find(x=>x.key==='old1').status==='offered', "5 then the 3-day one goes out to them");
  ok(/I've sent them "B&B Farm · No human left" \(3 days\), the one you left waitin'/.test(toMn(221397,n)), "5 ...and she hears it went");

  // 6. no BC+ to answer for an old one: asked, then off the books after the wait
  const h2=L().contracts.find(x=>x.key==='held2');
  n=sent.length; await B(221397,'contract release 501');
  ok(h2.releaseOwed && h2.status==='signed', "6 away: owed");
  back(501,'Dot'); n=sent.length; W.__autoContractTick(); await wait(500);
  ok(bcpTo(501,n).some(d=>d.message==='ContractQuery') && h2.status==='signed' && h2.releaseOwed && h2.releaseOwed.askAt, "6 back: their BC+ is asked for its number first");
  h2.releaseOwed.askAt=Date.now()-200000; n=sent.length; W.__autoContractTick(); await wait(500);
  ok(h2.status==='ended' && h2.how==='no BC+' && !h2.releaseOwed && /Laynie released you/.test(toMn(501,n)), "6 no answer in two minutes: off the farm's books all the same, and they're told");

  // 7. (Dec 29, seen live) somebody off the books for never signin', and not here: the notice still says who
  L().people[502]={mn:502,name:"Gone",roles:["LIVESTOCK"],herd:null,tempKeys:[],cover:[],contractBy:Date.now()-1000};
  n=sent.length; W.__contractTick(); await wait(1500);
  ok(!L().people[502] && /Gone \(502\) never signed a contract/.test(toMn(221397,n)) && !/#502/.test(toMn(221397,n)), "7 off the books while away: the staff notice names them, not just a number");
  // 8. a title the game keeps by its key reads the way the game shows it
  const bc=chars.find(c=>c.MemberNumber===500); bc.Title='ClubSlave';
  ok(W.__titledName(500)==='Club Slave Bessie', "8 a two-word title reads in words ('Club Slave', not 'ClubSlave')");
  W.TitleGetName=(k)=>k==='Thing'?'Thing':'MISSING TEXT';
  bc.Title='Thing'; const one=W.__titledName(500); bc.Title='HeadMaid'; const two=W.__titledName(500); bc.Title='None'; const none=W.__titledName(500);
  ok(one==='Thing Bessie' && two==='Head Maid Bessie' && none==='Bessie', "8 ...the game's own words when it has them, and no title is just the name");
  out(fails?'FAILED '+fails:'all passed');
  process.exit(fails?1:0);
})();
