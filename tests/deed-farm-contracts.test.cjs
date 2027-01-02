// THE FARM'S CONTRACTS AS DEEDS (Dec 25, Stage 4b): on unless a proprietor says ?deedcontracts off, somebody here with The
// Farmhand's Deed 0.15+ gets a farm contract as a Deed (the farm the writer), everybody else BC+. I keep the farm's copy
// and send it while they're here; their Deed tells me when it's signed or over. Asked out: proprietors and the offerer
// hear. Pleas to the farm: the why to the proprietors only; ?plea yes frees them next time their Deed is here.
// Here without their Deed: told once. And a private holder's contract is told only to whoever made it.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
const S=(mn,name,extra)=>Object.assign({mn,name,roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[],limits:"",breedable:true,fertile:true,milkable:true},extra||{});
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "232922":{mn:232922,name:"Pip",roles:["PROPRIETOR"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "610":{mn:610,name:"Hal",roles:["HERDMASTER"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"male"},
 "620":{mn:620,name:"Kit",roles:["HERDMASTER"],onDuty:true,herds:[],tempKeys:[],cover:[],gender:"female"},
 "500":S(500,"Moo"),
 "501":S(501,"Bess")
},applications:[],archive:{},log:[],stuckLog:[],chores:[],wheel:[],spots:{"rescue":{X:50,Y:50}}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,Appearance:[],MapData:{Pos:{X,Y},PrivateState:{}}});
const chars=[at(260239,1,1),at(221397,10,10),at(232922,11,10),at(610,12,10),at(620,13,10),at(500,15,10),at(501,16,10),at(503,17,10)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,FriendList:[]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[]};
W.LZString={ compressToBase64:(t)=>Buffer.from(t).toString('base64'), decompressFromBase64:(t)=>Buffer.from(t,'base64').toString() };
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger(), P=mn=>L().people[mn], prod=mn=>W.__prodOf(mn);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const say=async(mn,msg,ms,type)=>{ handlers.ChatRoomMessage({Sender:mn,Type:type||'Whisper',Content:msg,Target:type==='Chat'?undefined:260239}); await wait(ms||1500); };
const txt=([e,d])=>d&&(d.Content==='FarmhandMsg'?JSON.stringify(d.Dictionary):String(d.Content||d.Message||''));
const all=n=>sent.slice(n).filter(([e,d])=>d&&(typeof d.Content==='string'||e==='AccountBeep')).map(txt).join(' | ');
const wear=(mn,group,name)=>{ chars.find(c=>c.MemberNumber===mn).Appearance.push({Asset:{Name:'Thing',Group:{Name:group}},Craft:{Name:name,Description:''}}); };
const shot=(t,text)=>W.__applyShot(t,600,text);
const hid=async(mn,type,data,ms)=>{ handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})}); await wait(ms||400); };
const msgsTo=(mn,type,from)=>sent.slice(from||0).filter(([e,d])=>d&&d.Content==='FarmhandMsg'&&d.Target===mn&&d.Dictionary&&d.Dictionary.type===type).map(([,d])=>d.Dictionary);
const DAY=86400000;
const toWho=(n,re)=>sent.slice(n).filter(([e,d])=>d&&((e==='AccountBeep'&&re.test(String(d.Message||'')))||(e==='ChatRoomChat'&&d.Content!=='FarmhandMsg'&&re.test(String(d.Content||''))))).map(([e,d])=>e==='AccountBeep'?d.MemberNumber:d.Target);
(async()=>{ await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ['Laynie','Pip','Hal','Kit','Moo','Bess','Clover'].forEach((nm,i)=>chars[i+1].Name=nm);
  for (const mn of [221397,232922,610,620,500,501]) await say(mn,'?stats',400);
  await hid(500,'deedHello',{ver:'0.15.0',hard:false});
  // on by itself (Dec 25); a proprietor can switch it off: then BC+ for everybody
  let n=sent.length; await say(221397,'?deedcontracts',800);
  ok(/Farm contracts as Deeds: ON/.test(all(n)), "on from the start, nobody's switched it");
  await say(221397,'?deedcontracts off',800);
  ok(L().deedContracts.on===false, "a proprietor switches it off");
  n=sent.length; await say(610,'?contract offer fun Moo 1d',1200);
  ok(!msgsTo(500,'deedOffer',n).length && L().contracts.some(x=>x.mn===500&&x.status==='offered'&&!x.deed), "switched off: a farm contract goes through BC+, Deed or no Deed");
  L().contracts.forEach(x=>{ if(x.mn===500) x.status='declined'; });
  await say(610,'?deedcontracts on',800);
  ok(!(L().deedContracts&&L().deedContracts.on), "the switch is the proprietors', not a herdmaster's");
  await say(221397,'?deedcontracts on',800);
  ok(L().deedContracts.on===true, "a proprietor switches it on");
  // on: Moo's Deed is here
  n=sent.length; await say(610,'?contract offer deep Moo 1w',1500);
  const off=msgsTo(500,'deedOffer',n).pop(), c=off&&off.c;
  ok(c && c.writer===260239 && c.signer===500 && c.end==='farm' && c.mins===10080 && !c.hard && /^d[a-z0-9]{8}$/.test(c.id), "on: it goes to Moo's Deed, the farm the writer, a week, only the farm ends it early");
  const R=id=>c.clauses.find(k=>k.rule===id);
  ok(R('speech.animal')&&R('speech.animal').set.animal==='cow'&&R('speech.animal').set.share===75 && R('senses.animal').set.how==='2' && !R('body.orgasm') && R('social.leash').set.rank==='white', "its rules, turned into the Deed's: moo three words in four, hear like a cow, the whitelist leashes, and (Jan 2, 2027) nothin' about their orgasms");
  ok(R('rooms.summon')&&R('rooms.summon').set.words==='summon'&&R('rooms.summon').set.members[0]===260239 && R('settings.relog')&&R('settings.rejoin')&&R('settings.picking')&&R('items.free')&&R('social.nickname')&&R('social.greet'), "the farm's own: summoned home by me, gear kept and back to the room on relog, no pickin' or freein' yourself, a nickname and a greetin'");
  const G=c.clauses.find(k=>k.rule==='social.greet'), KN=c.clauses.find(k=>k.k==='text');
  ok(c.puns.length===4 && c.puns[0].kind==='lines' && c.puns[0].text==="I'm a good cow." && c.puns[0].count===10 && c.puns[1].rule==='body.kneel' && c.puns[1].mins===15 && c.puns[2].asset==='MuzzleGag' && c.puns[3].asset==='WoodenStocks' && c.puns[3].group==='ItemDevices' && G.pi.join()==='0,1,2,3' && G.climb && KN && KN.text==='Kneel when staff come in.' && KN.pi.join()==='1,2,3' && KN.climb, "deep's punishments: a missed greetin' is ten lines, and kneelin' when staff come in (marked by staff) is fifteen minutes on her knees");
  const x=L().contracts.find(y=>y.mn===500&&y.deed===c.id);
  ok(x && x.status==='offered' && x.rules.includes('other.summon') && /as a Deed/.test(all(n)) && /in their Deed/.test(all(n)), "on my books as a Deed (the roam fence still sees its summon), and Moo's told where to read it");
  // an older Deed, or none: BC+
  await hid(501,'deedHello',{ver:'0.13.0'});
  n=sent.length; await say(610,'?contract offer fun Bess 1d',1200);
  ok(!msgsTo(501,'deedOffer',n).length && L().contracts.some(y=>y.mn===501&&y.status==='offered'&&!y.deed), "Bess's Deed is too old for farm contracts: BC+");
  // (#100: "it's hard to find where I could sign contract": a player's own ?contract says where)
  n=sent.length; await say(500,'?contract',1200);
  ok(/YOUR FARM CONTRACTS/.test(all(n)) && /\/deed deeds/.test(all(n)) && /Sign it…/.test(all(n)) && !/Ready-made/.test(all(n)), "Moo's ?contract: what's waitin' for him, and just where in his Deed to sign it");
  n=sent.length; await say(501,'?contract',1200);
  ok(/in BC\+ .its menu › Contracts/.test(all(n)) && /move it there for you/.test(all(n)), "...Bess's, sent through BC+: where in BC+, and that it moves to her Deed once she has one that can take it "+all(n).slice(0,700).replace(/\n/g,' / '));
  n=sent.length; await say(610,'?contract',1200);
  ok(/Ready-made/.test(all(n)), "...and staff still get the farm's list");
  // nhl, permanent: hardcore, and no leavin'
  const nhl=W.__deedClausesFrom({"pet.speech":{settings:{mode:"Replace",intensity:"Max"}},"protect.hardcore":{settings:{}},"chat.forbidLeaving":{settings:{}},"body.secretOrgasms":{settings:{}}},500);
  ok(nhl.hard && nhl.clauses.some(k=>k.rule==='rooms.stay') && nhl.clauses.some(k=>k.rule==='body.secret') && nhl.clauses[0].set.share===100 && !nhl.skip.length, "no human left: it needs hardcore; permanent keeps them in the room; every word a moo");
  ok(W.__deedClausesFrom({"some.unknown":{settings:{}}},500).skip.length===1, "a rule it can't turn: it stays a BC+ contract");
  // signed
  n=sent.length; await hid(500,'deedAnswer',{id:c.id,ok:true,signedAt:Date.now()},1500);
  const bellLine=()=>sent.slice(n).map(([e,d])=>String(d&&(d.Content||d.Message)||'')).filter(t=>/Moo/.test(t)&&/stamp|THUNK/.test(t)).join(' | ');
  for (let i=0;i<40&&!bellLine();i++) await wait(250);
  const cer=bellLine();
  ok(/Moo/.test(cer) && /deep, 1 week/.test(cer) && /BnB Cow Moo|Moo/.test(cer), "the signin': the farm bell, the stamp, said to the room ("+cer.slice(0,160)+")");
  ok(x.status==='signed' && Math.abs(x.until-Date.now()-7*DAY)<60000 && P(500).contractSigned===true && /signed the farm contract/.test(all(n)), "Moo signs in her Deed: signed on my books, a week on the clock, staff told");
  // the farm's copy, while she's here
  n=sent.length; W.__deedContractTick(true); await wait(300);
  const kp=msgsTo(500,'deedKeep',n).pop();
  ok(kp && kp.c.id===c.id && kp.c.signedAt===x.signedAt && kp.c.clauses.length===c.clauses.length, "my copy goes to her Deed while she's here (a wiped Deed gets it back)");
  // asked out
  n=sent.length; await hid(500,'deedOutAsk',{id:c.id,title:c.title},1200);
  const told=toWho(n,/asks to be let out of the farm's Deed/);
  ok(told.includes(221397)&&told.includes(232922)&&told.includes(610), "she asks to be let out: the proprietors and the herdmaster who offered it hear");
  // here without her Deed
  L().contracts.push(Object.assign({},x,{id:'x-dupe',deed:'dzzzzzzzz',noDeedAt:0}));   // (Dec 29, live: two signed copies of the same Deed, told twice)
  const ds=W.__deedState(); delete ds.now[500]; ds.present[500]=Date.now()-4*60000;
  n=sent.length; W.__deedContractTick(); await wait(300);
  const miss=toWho(n,/without their Deed/);
  ok(miss.includes(221397)&&miss.includes(610)&&!miss.includes(620)&&!miss.includes(500), "three minutes here and no Deed answers: the proprietors and the offerer are told, nobody else");
  ok(miss.filter(m=>m===221397).length===1&&miss.filter(m=>m===610).length===1, "...once each, though she holds two copies of the same Deed ("+miss.join(",")+")");
  L().contracts=L().contracts.filter(y=>y.id!=='x-dupe');
  n=sent.length; W.__deedContractTick(); await wait(200);
  ok(!toWho(n,/without their Deed/).length, "once in six hours");
  await hid(500,'deedHello',{ver:'0.15.0'});
  // staff mark the kneel broken
  n=sent.length; await say(610,'?contract broke Moo',1000);
  const br=msgsTo(500,'deedBroke',n).pop();
  ok(br && br.id===c.id && c.clauses[br.n].text==='Kneel when staff come in.', "a herdmaster marks her kneel broken: her Deed's told which clause");
  // released by staff
  n=sent.length; await say(610,'?contract release Moo',1200);
  ok(msgsTo(500,'deedEnd',n).pop().id===c.id && x.status==='releasing' && /Their Deed is puttin'/.test(all(n)), "a herdmaster releases her: her Deed's told to let go");
  await hid(500,'deedEnded',{id:c.id,how:'farm'},800);
  ok(x.status==='ended' && P(500).contractSigned===false, "her Deed says it's over: ended, and unsigned on my books");
  // the safeword
  n=sent.length; await say(610,'?contract offer fun Moo 1d',1200);
  const c2=msgsTo(500,'deedOffer',n).pop().c;
  await hid(500,'deedAnswer',{id:c2.id,ok:true},800);
  n=sent.length; await hid(500,'deedEnded',{id:c2.id,how:'safeword'},1200);
  ok(toWho(n,/used their safeword/).includes(221397) && L().contracts.find(y=>y.deed===c2.id).status==='ended', "her safeword ends one: the proprietors are told to go see she's all right");
  // wiped, seal and all
  n=sent.length; await say(610,'?contract offer fun Moo 1d',1200);
  const c3=msgsTo(500,'deedOffer',n).pop().c; await hid(500,'deedAnswer',{id:c3.id,ok:true},800);
  n=sent.length; await hid(500,'deedGone',{id:c3.id},1200);
  ok(toWho(n,/wiped, seal and all/).includes(232922) && L().contracts.find(y=>y.deed===c3.id).how==='gone', "wiped seal and all: it's gone, and walkin' away shows");
  // no human left: the muzzle, and a greetin' in her own animal's voice; fun: none
  n=sent.length; await say(610,'?contract offer nhl Moo 4h',1500);
  const cn=msgsTo(500,'deedOffer',n).pop().c;
  ok(cn.mins===240 && !cn.hard && cn.puns.length===3 && cn.puns[0].kind==='item' && cn.puns[0].asset==='MuzzleGag' && cn.puns[0].mins===30 && cn.clauses.find(k=>k.rule==='social.greet').set.words==='Moo!' && cn.clauses.find(k=>k.rule==='social.greet').pi.join()==='0,2', "no human left, four hours: not hardcore (Dec 27), the farm's muzzle for a missed greetin', and the greetin' is a moo");
  await hid(500,'deedAnswer',{id:cn.id,ok:false},600);
  n=sent.length; await say(610,'?contract offer fun Moo 4h',1500);
  const cf=msgsTo(500,'deedOffer',n).pop().c;
  ok(!cf.puns.length && !cf.clauses.some(k=>k.k==='text'), "fun stays light: no punishments");
  await hid(500,'deedAnswer',{id:cf.id,ok:false},600);
  // (Dec 29, Laynie: "I need a way to retract offers") offered twice: the second takes the first's place; ?contract withdraw
  { n=sent.length; await say(610,'?contract offer deep Moo 1d',1500); const o1=msgsTo(500,'deedOffer',n).pop().c;
    n=sent.length; await say(610,'?contract offer deep Moo 1d',1500); const o2=msgsTo(500,'deedOffer',n).pop().c;
    const st=(id)=>(L().contracts.find(y=>y.deed===id)||{}).status;
    ok(o1.id!==o2.id && st(o1.id)==='withdrawn' && st(o2.id)==='offered' && msgsTo(500,'deedWithdraw',n).some(m=>m.id===o1.id), 'the same contract offered again: the old offer\'s taken out of her Deed, one left to sign');
    n=sent.length; await say(501,'?contract withdraw Moo',900); ok(st(o2.id)==='offered', 'livestock can\'t take one back');
    n=sent.length; await say(610,'?contract withdraw Moo',1200);
    ok(st(o2.id)==='withdrawn' && msgsTo(500,'deedWithdraw',n).some(m=>m.id===o2.id) && /Taken back/.test(all(n)) && /taken back its offer/.test(all(n)), '?contract withdraw Moo: taken back, her Deed drops it, she\'s told');
    n=sent.length; await hid(500,'deedAnswer',{id:o2.id,ok:true},800);
    ok(st(o2.id)==='withdrawn' && msgsTo(500,'deedEnd',n).some(m=>m.id===o2.id) && /taken back before you signed/.test(all(n)), 'she signs it anyway (an old Deed): ended straight back, and she\'s told');
    n=sent.length; await say(610,'?contract withdraw Moo',900); ok(/hasn't an offer waitin'/.test(all(n)), 'nothin\' left to take back: said so'); }
  // pleas
  n=sent.length; await hid(500,'deedPlea',{id:'',hard:true,title:'',why:'my keyholder vanished a month ago'},1200);
  const pl=sent.slice(n).filter(([e,d])=>d&&/PLEA/.test(String(d.Message||d.Content||'')));
  ok(pl.length && pl.every(([e,d])=>[221397,232922].includes(e==='AccountBeep'?d.MemberNumber:d.Target)) && pl.some(([,d])=>/keyholder vanished/.test(String(d.Message||d.Content))), "a plea from her hardcore: the why goes to the proprietors, nobody else");
  ok(!JSON.stringify(L().log||[]).includes('vanished'), "and never into the farm's log");
  n=sent.length; await say(221397,'?plea',800);
  ok(/Moo/.test(all(n)) && /hardcore/.test(all(n)), "?plea lists it for a proprietor");
  n=sent.length; await say(610,'?plea',800);
  ok(!/vanished/.test(all(n)), "a herdmaster asking gets no list (only the proprietors read why)");
  n=sent.length; await say(221397,'?plea yes Moo',1200);
  const fr=msgsTo(500,'deedFree',n).pop();
  ok(fr && fr.hard===true && !(L().pleas||{})[500], "a proprietor says yes: she's here with her Deed, so it frees her now");
  n=sent.length; await say(501,'?plea my owner left me in a Deed',1200);
  ok((L().pleas||{})[501] && toWho(n,/PLEA/).includes(232922), "a plea by command works too");
  n=sent.length; await say(232922,'?plea no Bess not this time',1200);
  ok(!(L().pleas||{})[501] && toWho(n,/said no to your plea/).includes(501), "a no: she's told, kindly");
  // a private holder: only the one who made it hears
  n=sent.length; await hid(221397,'deedHello',{ver:'0.15.0'});
  await say(610,'?contract offer fun Laynie 1d',1200);
  const c4=msgsTo(221397,'deedOffer',n).pop().c; n=sent.length; await hid(221397,'deedAnswer',{id:c4.id,ok:true},2200);
  ok(!sent.slice(n).some(([e,d])=>{ const t=String(d&&(d.Content||d.Message)||''); return /bell/i.test(t)&&/stamp|THUNK/.test(t); }), "a private holder's signin': no bell, nothin' said to the room");
  n=sent.length; await hid(221397,'deedOutAsk',{id:c4.id,title:c4.title},1200);
  const pt=toWho(n,/asks to be let out/);
  ok(pt.includes(610) && !pt.includes(232922), "a private holder asks out: only whoever made it hears");
  // approved while away, with a whole application: the contract waits till they're back (Laynie, Dec 25)
  const moo=chars.find(ch=>ch.MemberNumber===500); chars.splice(chars.indexOf(moo),1);
  L().contracts.push({key:'auto1',mn:500,by:610,tpl:'fun',title:'B&B Farm · Fun',depth:'fun',durationMin:1440,policy:'either',rules:[],status:'prepared',at:Date.now(),auto:true});
  L().contracts.push({key:'auto2',mn:501,by:610,tpl:'deep',title:'B&B Farm · Deep',depth:'deep',durationMin:1440,policy:'author',rules:[],status:'prepared',at:Date.now(),auto:false});
  n=sent.length; W.__autoContractTick(); await wait(300);
  ok(!msgsTo(500,'deedOffer',n).length && L().contracts.find(y=>y.key==='auto1').status==='prepared', "away: it waits");
  chars.push(moo); await hid(500,'deedHello',{ver:'0.15.0'});
  W.__autoContractTick(); await wait(300);
  ok(!msgsTo(500,'deedOffer',n).length, "just back: a moment for her Deed to say hello first");
  W.__autoSeen()[500]=Date.now()-25000; W.__autoContractTick(); await wait(600);
  const ao=msgsTo(500,'deedOffer',n).pop();
  ok(ao && ao.c.mins===1440 && L().contracts.find(y=>y.key==='auto1').status==='offered' && toWho(n,/Sent Moo the contract their application asked for/).includes(610), "twenty seconds back: the contract she asked for goes out by itself (as a Deed, hers bein' here), and the one who approved her hears");
  W.__autoSeen()[501]=Date.now()-25000; n=sent.length; W.__autoContractTick(); await wait(300);
  ok(L().contracts.find(y=>y.key==='auto2').status==='prepared', "an application missin' a piece: it waits for staff, as before");
  // (Dec 29) Deed 0.33.0's fault: farm Deeds ended by the farm's own Deed seconds after signin' are sent again, once,
  // waitin' till they're back; one ended on purpose (a minute later and more), or outside the fault, isn't
  { const F=1798540000000, base={by:221397,tpl:'deep',title:'B&B Farm · Deep',depth:'deep',durationMin:720,policy:'author',rules:[],how:'writer'};
    L().people["504"]=S(504,"Dot"); L().people["505"]=S(505,"Fern"); L().people["506"]=S(506,"Gus");
    L().contracts.push(Object.assign({key:'flt1',mn:504,deed:'dflt00001',status:'ended',at:F-60000,signedAt:F,endedAt:F+15000},base));
    L().contracts.push(Object.assign({key:'flt2',mn:505,deed:'dflt00002',status:'ended',at:F-60000,signedAt:F,endedAt:F+900000},base));
    L().contracts.push(Object.assign({key:'flt3',mn:506,deed:'dflt00003',status:'ended',at:1798400000000,signedAt:1798400000000,endedAt:1798400015000},base));
    W.__deedFaultRedo();
    const r1=L().contracts.filter(y=>y.redoOf==='flt1');
    ok(r1.length===1 && r1[0].status==='prepared' && r1[0].auto && r1[0].durationMin===720 && r1[0].mn===504, "ended by the fault seconds after she signed: the same Deed waits for her again");
    ok(!L().contracts.some(y=>y.redoOf==='flt2'||y.redoOf==='flt3'), "ended later on purpose, or before the fault: left alone");
    const before=L().contracts.length; W.__autoContractTick(); await wait(200);
    ok(L().contracts.length===before, "once only: the next tick adds nothin'");
    chars.push(at(504,18,10)); await hid(504,'deedHello',{ver:'0.33.1'});
    W.__autoContractTick(); await wait(200); W.__autoSeen()[504]=Date.now()-25000; n=sent.length; W.__autoContractTick(); await wait(600);
    ok(msgsTo(504,'deedOffer',n).length===1 && /paperwork tore it up a few seconds after you signed it/.test(all(n)) && toWho(n,/again: the one the farm's Deed ended by mistake/).includes(221397),
       "back on the farm: it goes out by itself, she's told why, and whoever made it hears"); }
  // no length answered: the shortest there is (four hours since Dec 25), and it still goes out by itself
  L().applications.push({id:'app503',mn:503,name:'Clover',at:Date.now(),answers:[],byKey:{name:'Clover, please',species:'cow',gender:'female',stay:'',depth:'fun',limits:'',triggers:'',aftercare:''}});
  n=sent.length; await say(221397,'?approve Clover livestock',4000);
  const cl=L().contracts.find(y=>y.mn===503);
  ok(cl && cl.durationMin===240 && cl.status==='offered' && /4 hours/.test(all(n)), "no length on her application: the shortest, four hours, sent by itself");
  // (Dec 25) from somebody's page: staff's Deed asks what the farm holds on them; a herdmaster releases one there
  n=sent.length; await hid(610,'deedFarmAsk',{mn:221397},600);
  const fl=msgsTo(610,'deedFarmList',n).pop();
  ok(fl && fl.mn===221397 && fl.list.some(x=>x.key===c4.id && x.st==='signed' && x.deed), "staff ask from her page: the farm lists the contracts it holds on her");
  n=sent.length; await hid(232922,'deedFarmAsk',{mn:221397},600);
  const fp=msgsTo(232922,'deedFarmList',n).pop();
  ok(fp && !fp.list.some(x=>x.key===c4.id), "...a private one: not to the other proprietor");
  n=sent.length; await hid(500,'deedFarmAsk',{mn:501},600);
  const fm=msgsTo(500,'deedFarmList',n).pop();
  ok(fm && fm.no && !fm.list, "...and not to stock at all");
  n=sent.length; await hid(610,'deedFarmRelease',{mn:221397,key:c4.id},800);
  ok(msgsTo(221397,'deedEnd',n).some(d=>d.id===c4.id) && /Released/.test((msgsTo(610,'deedFarmList',n).pop()||{}).say||''), "a herdmaster releases it from her page: her Deed's told to let go");
  // (Dec 25: the farm's contracts went through BC+ until today) Bess's offer still waitin' in BC+ moves to her Deed once it can take it
  const bcpOffer=L().contracts.find(y=>y.mn===501&&y.status==='offered'&&!y.deed);
  ok(!!bcpOffer, "Bess still has the offer that went through BC+");
  n=sent.length; W.__deedContractTick(); await wait(300);
  ok(!msgsTo(501,'deedOffer',n).length && bcpOffer.status==='offered', "...her Deed's still too old: it stays where it is");
  await hid(501,'deedHello',{ver:'0.16.0'}); n=sent.length; W.__deedContractTick(); await wait(600);
  const moved=L().contracts.find(y=>y.mn===501&&y.status==='offered'&&y.deed);
  ok(bcpOffer.status==='moved' && moved && moved.title===bcpOffer.title && msgsTo(501,'deedOffer',n).length===1 && /moved it there/.test(all(n)), "her Deed's new enough now: the offer moves into it, and she's told where to sign");
  n=sent.length; W.__deedContractTick(); await wait(300);
  ok(!msgsTo(501,'deedOffer',n).length, "...once");
  // (Jan 2, 2027, Laynie: "i love the idea of being able to set variables of when rules apply or dont") a farm contract
  // with a when: the Deed's own conditions, only to a Deed that can hold them (0.35+)
  await hid(500,'deedHello',{ver:'0.34.0'});
  n=sent.length; await say(610,'?contract offer deep Moo 1w when gagged=yes days=weekends',1500);
  ok(!msgsTo(500,'deedOffer',n).length && /too old to hold a when/.test(all(n)), "a when to a 0.34 Deed: refused, and staff told why");
  await hid(500,'deedHello',{ver:'0.35.0'});
  n=sent.length; await say(610,'?contract offer deep Moo 1w when gagged=yes days=weekends alone=yes farm=out arousal=60+ any=yes',1500);
  const wo=msgsTo(500,'deedOffer',n).pop(), wc=wo&&wo.c&&wo.c.cond;
  ok(wc && wc.state.gagged===true && JSON.stringify(wc.days)==='[0,6]' && wc.pMax===0 && wc.farm==='out' && wc.arMin===60 && wc.any===true, "a 0.35 Deed: the offer carries the when, piece by piece");
  const we=L().contracts.find(y=>y.mn===500&&y.status==='offered'&&y.deed===wo.c.id);
  ok(we && /any of: .*while they're gagged/.test(we.when) && /alone=yes/.test(we.whenText), "the books say when, in words, and keep what was typed (for a renewal)");
  n=sent.length; await say(610,'?contract offer deep Moo 1w when room=private time=20:00-06:00 only=pet.speech',1500);
  const oo=msgsTo(500,'deedOffer',n).pop().c, sp=oo.clauses.find(k=>k.rule==='speech.animal');
  ok(!oo.cond && sp && sp.cond && sp.cond.rooms==='private' && sp.cond.from===1200 && oo.clauses.filter(k=>k.cond).length===1, "only=pet.speech: just the animal-talk clause gets the when (the old BC+ words still work)");
  // what the staff page's boxes type (extension/src/views/staff.js), a quoted room name and all
  n=sent.length; await say(610,'?contract offer deep Moo 1w when room=private names="big barn" farm=in with=221397,232922 norole=owner people=2+ time=20:00-06:00 days=sun,sat gagged=yes kneeling=no arousal=60+ any=yes only=pet.speech,pet.hearing',1500);
  const so=(msgsTo(500,'deedOffer',n).pop()||{}).c, sk=so&&so.clauses.filter(k=>k.cond), s1=sk&&sk[0]&&sk[0].cond;
  ok(so && !so.cond && sk.length===2 && s1.names[0]==='big barn' && s1.farm==='in' && s1.members.join()==='221397,232922' && s1.who==='owner' && s1.whoHere===false && s1.pMin===2 && s1.pMax===-1
     && s1.from===1200 && s1.to===360 && s1.days.join()==='0,6' && s1.state.gagged===true && s1.state.kneeling===false && s1.arMin===60 && s1.any===true,
     "the staff page's full when: every piece lands on the animal talk and hearin' clauses ("+(sk?sk.map(k=>k.rule).join(", "):"none")+")");
  n=sent.length; await say(610,'?contract offer deep Moo 1w when gagged=yes only=made.up',1500);
  ok(!msgsTo(500,'deedOffer',n).length && /matched none/.test(all(n)), "only= a rule it hasn't: refused");
  n=sent.length; await say(610,'?contract offer deep Moo 1w when sparkly=yes',1500);
  ok(!msgsTo(500,'deedOffer',n).length && /don't know sparkly=/.test(all(n)), "a word it doesn't know: refused, with the ones it does");
  n=sent.length; await say(610,'?contract show deep Moo when kneeling=no people=2-6',1500);
  ok(/Its rules hold only while 2 to 6 others are there, while they're not kneelin'/.test(all(n)), "the preview says when");
  ok(!warns.some(w=>/deed contracts|auto contract|BC\+ offer/.test(w)), "no errors");
  out(fails?"FAIL ("+fails+")":"ALL OK"); process.exit(fails?1:0);
})().catch(e=>{ out("ERROR",e&&e.stack||e); process.exit(1); });
