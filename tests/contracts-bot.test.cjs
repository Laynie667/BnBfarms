// ?contract: the bot offers BC+ contracts the BC+ way, notices signing, and can release them.
const fs=require('fs');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "700":{mn:700,name:"Rex",roles:["HERDMASTER"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "800":{mn:800,name:"Hand",roles:["FARMHAND"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "500":{mn:500,name:"Bessie",roles:["LIVESTOCK"],species:"cow",onDuty:true,herd:null,tempKeys:[],cover:[]}
},applications:[],archive:{},log:[],stuckLog:[]});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const chars=[260239,221397,700,800,500].map(m=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X:1,Y:1},PrivateState:{}}}));
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:(W.__mutual||W.Player.FriendList).map(m=>({MemberNumber:m}))}),0); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[221397,700,800,500]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(require('path').join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const B=async(mn,msg)=>{handlers.AccountBeep({MemberNumber:mn,Message:msg});await wait(5200);};
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
const lastTo=mn=>{const w=sent.filter(s=>(s[0]==='AccountBeep'&&s[1].MemberNumber===mn)||(s[1].Type==='Whisper'&&s[1].Target===mn)).map(s=>s[1].Message||s[1].Content);return w[w.length-1]||'';};
const bcpTo=(mn,n)=>sent.slice(n).filter(s=>s[0]==='ChatRoomChat'&&s[1].Content==='BCP'&&s[1].Target===mn).map(s=>s[1].Dictionary);
(async()=>{ await wait(3500);
  chars.find(c=>c.MemberNumber===500).Name='Bessie';
  // 1. offer the ready-made Deep contract for a week
  let n=sent.length; await B(700,'contract offer deep 500 1w');
  const offer=bcpTo(500,n)[0]||{};
  out('1 sent as a BC+ ContractOffer ->', offer.message==='ContractOffer', !!offer.payload);
  const p=offer.payload||{};
  out('1 a week, farm-only ending ->', p.durationMin===10080, p.policy==='author');
  out('1 cow speech, summonable by the farm ->', p.rules&&p.rules['pet.speech'].settings.animal==='Cow', p.rules&&p.rules['other.summon'].settings.allowedMembers.includes(260239));
  out('1 tracked as offered ->', (L().contracts||[]).some(x=>x.mn===500&&x.status==='offered'));
  // asked for: the nickname made for whoever it's offered to ("BnB Cow Vicky", "BnB Pet Rya")
  out('1 nickname made for them ->', p.rules&&p.rules['control.nickname'].settings.nickname==='BnB Cow Bessie');
  // 2. farmhands can't offer
  n=sent.length; await B(800,'contract offer deep 500 1w');
  out('2 farmhand refused ->', bcpTo(500,n).length===0, /herdmasters/.test(lastTo(800)));
  // 3. Bessie signs: BC+ tells the author, then answers the bot's query with its list
  n=sent.length;
  handlers.ChatRoomMessage({Sender:500,Type:'Activity',Content:'BCPAction',Target:260239,Dictionary:[{Tag:'MISSING TEXT IN "ActivityDictionary.csv": BCPAction',Text:'BC+: Bessie has signed your contract "'+p.title+'".'}]});
  await wait(2600);
  out('3 marked signed ->', (L().contracts||[]).some(x=>x.mn===500&&x.status==='signed'));
  out('3 asked BC+ for the list ->', bcpTo(500,n).some(d=>d.message==='ContractQuery'));
  handlers.ChatRoomMessage({Sender:500,Type:'Hidden',Content:'BCP',Dictionary:{message:'ContractList',contracts:[{id:'cabc123',title:p.title,durationMin:10080,policy:'author',rules:p.rules,signedAt:Date.now(),until:Date.now()+604800000,prior:{}}]}});
  await wait(300);
  out('3 knows BC+ id ->', (L().contracts||[]).some(x=>x.mn===500&&x.bcpId==='cabc123'));
  out('3 ?signed follows it: marked signed ->', L().people[500].contractSigned===true);
  // 4. release
  n=sent.length; await B(700,'contract release 500');
  const rel=bcpTo(500,n).find(d=>d.message==='ContractCommand')||{};
  out('4 release sent the BC+ way ->', rel.action==='release' && rel.id==='cabc123');
  handlers.ChatRoomMessage({Sender:500,Type:'Activity',Content:'BCPAction',Dictionary:[{Tag:'x',Text:'Bessie is no longer bound by the contract "'+p.title+'".'}]});
  await wait(300);
  out('4 marked ended ->', (L().contracts||[]).some(x=>x.mn===500&&x.status==='ended'));
  out('4 ...and unsigned, it was their last ->', L().people[500].contractSigned===false);
  // 4a. (Dec 29, seen live) a forever one from BC+ days, and no BC+ to answer the release: off the books all the same
  { L().contracts.push({key:'old1',mn:500,by:260239,tpl:'nhl',title:'B&B Farm · No human left',depth:'nhl',durationMin:0,policy:'author',rules:[],status:'signed',at:Date.now()-9e8,signedAt:Date.now()-9e8,until:null,bcpId:'cold999'});
    W.__cfg.BCP_RELEASE_WAIT=4000; n=sent.length; await B(700,'contract release 500');
    const old=L().contracts.find(x=>x.key==='old1'); await wait(4500);
    out('4a no BC+ answers the release: off the books after the wait ->', bcpTo(500,n).some(d=>d.action==='release'&&d.id==='cold999') && old.status==='ended' && old.how==='no BC+'); }
  // 4b. a new approval has 48 hours to sign one, or comes off the books (and off the whitelist)
  L().applications.push({ mn: 900, name: 'Newbie', at: Date.now(), answers: [] });
  chars.push({MemberNumber:900,Name:'Newbie',MapData:{Pos:{X:2,Y:2},PrivateState:{}}});
  await B(221397,'approve 900 livestock');
  out('4b a new approval gets a 48 hour clock ->', L().people[900] && L().people[900].contractBy > Date.now()+47*3600000);
  out('4b an old one is left alone ->', !L().people[500].contractBy);
  L().people[900].contractBy = Date.now() + 3*3600000; W.__contractTick(); await wait(1500);
  out('4b warned with hours left ->', L().people[900].contractWarned && L().people[900].contractWarned[4]);
  L().people[900].contractBy = Date.now() - 1000; W.__contractTick(); await wait(1500);
  out('4b no contract in time: off the books, paperwork archived ->', !L().people[900], !!L().archive[900]);
  // (Dec 25) a clock that ran out days ago (old books came back): another day and a reminder, not the door
  L().people[902] = { mn: 902, name: 'Late', roles: ['LIVESTOCK'], herds: [], tempKeys: [], cover: [], contractBy: Date.now() - 3*86400000 };
  W.__contractTick(); await wait(1500);
  out('4b ran out days ago, unseen: still on the books, with another day ->', !!L().people[902], L().people[902] && L().people[902].contractBy > Date.now()+23*3600000, !!(L().people[902] && L().people[902].contractWarned[24]));
  // a signed one stops the clock
  L().applications.push({ mn: 901, name: 'Signer', at: Date.now(), answers: [] });
  chars.push({MemberNumber:901,Name:'Signer',MapData:{Pos:{X:3,Y:3},PrivateState:{}}});
  await B(221397,'approve 901 livestock');
  L().contracts.push({ key:'k901', mn:901, title:'B&B Farm · Fun', status:'offered', durationMin:60, at:Date.now() });
  handlers.ChatRoomMessage({Sender:901,Type:'Activity',Content:'BCPAction',Target:260239,Dictionary:[{Tag:'x',Text:'BC+: Signer has signed your contract "B&B Farm · Fun".'}]});
  await wait(1500);
  out('4b signin\' stops the clock and marks them signed ->', !L().people[901].contractBy, L().people[901].contractSigned===true);
  // it runs out: unsigned again
  const c901 = L().contracts.find(x=>x.mn===901); c901.until = Date.now()-1; W.__contractTick(); await wait(300);
  out('4b when it runs out, unsigned ->', c901.status==='ended', L().people[901].contractSigned===false);
  // 5. custom contract by proprietor, with checking
  await B(221397,'contract new prizecow from fun');
  await B(221397,'contract add prizecow other.listenToMyVoice sentences="Good cows stand still.|Moo for me." frequency=15');
  out('5 rule added ->', !!(L().contractTemplates.prizecow.add['other.listenToMyVoice']));
  await B(221397,'contract add prizecow pet.hearing strength=please');
  out('5 bad choice refused ->', /Only when deafened, Light, Heavy/.test(lastTo(221397)));
  await B(221397,'contract add prizecow body.controlOrgasms mode=Edged');
  out('5 orgasm control refused (Jan 2, 2027: the Deed\'s denial switch instead) ->', /never/.test(lastTo(221397)) && /denial switch/.test(lastTo(221397)), !L().contractTemplates.prizecow.add['body.controlOrgasms']);
  await B(221397,'contract add prizecow settings.safeword value="Safeword disabled"');
  out('5 safeword rule refused ->', /never/.test(lastTo(221397)));
  // a saved contract with placeholders fills them in per person
  await B(221397,'contract add prizecow control.nickname nickname="BnB {Species} {name}"');
  await B(221397,'contract add prizecow social.greetRoom greeting="{name} the {species} says hi"');
  const t5=W.__buildContract ? W.__buildContract('prizecow', 500, '1w') : null;
  out('5 placeholders filled per person ->', !!t5 && t5.rules['control.nickname'].settings.nickname==='BnB Cow Bessie' && t5.rules['social.greetRoom'].settings.greeting==='Bessie the cow says hi');
  n=sent.length; await B(221397,'contract offer prizecow 500 perm');
  const c2=(bcpTo(500,n)[0]||{}).payload||{};
  out('5 custom offer sent, permanent ->', c2.durationMin===0, !!(c2.rules&&c2.rules['other.listenToMyVoice']), c2.rules&&c2.rules['other.listenToMyVoice'].settings.sentences.length===2);
  // 6. Oct 23: the outfit goes on ONCE, when they accept their first contract, and never again by itself; ?ownoutfit on keeps their own look
  W.LZString={ compressToBase64:(t)=>Buffer.from(t).toString('base64'), decompressFromBase64:(t)=>Buffer.from(t,'base64').toString() };
  handlers.ChatRoomMessage({Sender:500,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,type:'hello',ver:'0.33.0'}}); await wait(500);
  const outfitTo=(mn,k)=>sent.slice(k).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type==='outfit').map(([e,d])=>d.Dictionary);
  const sign=async()=>{ const k=sent.length; await B(700,'contract offer fun 500 1w'); const t=((bcpTo(500,k)[0]||{}).payload||{}).title;
    handlers.ChatRoomMessage({Sender:500,Type:'Activity',Content:'BCPAction',Target:260239,Dictionary:[{Tag:'x',Text:'BC+: Bessie has signed your contract "'+t+'".'}]}); await wait(3800); };
  delete L().people[500].contractDressedAt; delete L().people[500].ownOutfit;
  n=sent.length; await sign();
  const d6=outfitTo(500,n)[0]||{};
  out('6 the first contract dresses them, straight on ->', d6.slot==='farm:cow|female', d6.auto===true, !L().people[500].contractDressedAt && !!L().people[500].outfitOwed);
  // Oct 26: only marked dressed once their Companion says it's on
  handlers.ChatRoomMessage({Sender:500,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,type:'outfitAnswer',answer:'worn',slot:d6.slot}}); await wait(400);
  out('6 ...and marked dressed when the Companion says it is on ->', !!L().people[500].contractDressedAt, !L().people[500].outfitOwed);
  n=sent.length; await sign();
  out('6 ...and a later contract leaves what staff changed alone ->', outfitTo(500,n).length===0);
  delete L().people[500].contractDressedAt; n=sent.length; await B(500,'ownoutfit on'); await sign();
  const own6=outfitTo(500,n);
  out('6 bring your own outfit: they keep their look ->', L().people[500].ownOutfit===true, own6.every(d=>Array.isArray(d.topup)&&!!d.bind), sent.slice(n).some(([e,d])=>d&&/brought your own outfit/.test(JSON.stringify(d))));
  // Nov 24, #66 (Kitty Sera: "the farm should still bind new livestock on contract signing, even if their clothing remains with keep outfit"; Laynie: "by contract level")
  const b6=own6[0]||{};
  out("6 ...but bound all the same, over their own clothes: a fun contract, the collar and what hangs off it, nothin' that binds ->", b6.bind==='fun', Array.isArray(b6.topup)&&b6.topup.length>0&&b6.topup.every(g=>['ItemNeck','ItemNeckAccessories','ItemNose'].includes(g)), b6.auto===true);
  const its=[{Group:'Cloth',Name:'A'},{Group:'ItemNeck',Name:'B'},{Group:'ItemArms',Name:'C'},{Group:'ItemMouth',Name:'D'},{Group:'ItemVulva',Name:'E'},{Group:'ItemTorso',Name:'F'}];
  const gf=W.__bindGroups('fun',its), gd=W.__bindGroups('deep',its), gn=W.__bindGroups('nhl',its);
  out('6 ...deep: the harness and cuffs too; no human left: the gag and chastity as well; never their clothes ->', JSON.stringify(gf)==='["ItemNeck"]', gd.includes('ItemArms')&&gd.includes('ItemTorso')&&!gd.includes('ItemMouth'), gn.includes('ItemMouth')&&gn.includes('ItemVulva')&&!gn.includes('Cloth'));
  n=sent.length; handlers.ChatRoomMessage({Sender:500,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,type:'outfitAnswer',answer:'topped',slot:b6.slot,worn:2,locks:2,bind:'fun'}}); await wait(600);
  out("6 ...and when their Companion says the tack is on, they're marked bound, and nothin's owed ->", !!L().people[500].contractBoundAt, !L().people[500].bindOwed);
  // 7. Oct 23: every contract keeps them in the room and in their restraints through a relog; no orgasm control for a cock unless registered male or nonbinary
  const R7=(g,futa)=>{ const r=L().people[500]; r.gender=g; r.futa=!!futa; return (W.__buildContract('deep',500,'1w')||{}).rules||{}; };
  const fem=R7('female'), fut=R7('futa',true), mal=R7('male'), nb=R7('nonbinary'), fun=(L().people[500].gender='female', (W.__buildContract('fun',500,'1w')||{}).rules||{});
  out('7 every contract: ready to be summoned (Oct 24: the farm girl is the fence, not Forbid leaving), keep restraints on relog, back to the room ->', !!fun['other.summon'] && !fun['chat.forbidLeaving'], fun['settings.relogKeepsRestraints']&&fun['settings.relogKeepsRestraints'].settings.value==='Restraints kept', fun['settings.roomRejoin']&&fun['settings.roomRejoin'].settings.value==='Returns to the room');
  out('7 no orgasm control in any farm contract (Jan 2, 2027), whoever they are ->', !fem['body.controlOrgasms'], !fut['body.controlOrgasms'], !mal['body.controlOrgasms'], !nb['body.controlOrgasms']);
  L().contractTemplates.oldcow = { title: "Old cow", terms: "", base: "deep", add: { "body.controlOrgasms": { mode: "Edged" } }, remove: [] };
  out('7 ...not even one an older saved contract adds ->', !((W.__buildContract('oldcow',500,'1w')||{}).rules||{})['body.controlOrgasms']);
  process.exit(0);
})();
