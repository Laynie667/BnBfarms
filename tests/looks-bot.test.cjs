// YOUR OWN LOOKS, the bot's side (Dec 3; Laynie: a player "had to load into the outfit from their wardrobe, then had to use
// the dressme button to get the full outfit they want, with no way to save it"):
//   • a Companion with a look ticked for Dress me says so in its hello; ?dressme asks it to put that on, not the farm's outfit
//   • a uniform on shift still comes first; in the outfit wheel's outfit, it waits
//   • under a signed contract, the contract's tack goes back on over their look (as deep as the contract, padlocked)
//   • no contract: just the look, and the room hears it once
//   • a contract top-up leaves be what the bot's own game can't see (SCE's pieces): it isn't "missin'" every time
const fs=require('fs');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],onDuty:true,herd:null,tempKeys:[],cover:[]},
 "800":{mn:800,name:"Hand",roles:["FARMHAND"],onDuty:true,herd:null,tempKeys:[],cover:[],species:"cow",gender:"female"},
 "900":{mn:900,name:"Daisy",roles:["LIVESTOCK"],onDuty:true,herd:null,tempKeys:[],cover:[],species:"cow",gender:"female"},
 "901":{mn:901,name:"Bess",roles:["LIVESTOCK"],onDuty:true,herd:null,tempKeys:[],cover:[],species:"cow",gender:"female"},
 "902":{mn:902,name:"Moll",roles:["LIVESTOCK"],onDuty:true,herd:null,tempKeys:[],cover:[],species:"cow",gender:"female",contractDressedAt:1,contractSlot:"cow|*"},
 "903":{mn:903,name:"Pat",roles:["LIVESTOCK"],onDuty:true,herd:null,tempKeys:[],cover:[],species:"cow",gender:"female"}
},contracts:[{key:'k900',mn:900,title:'B&B Farm · Deep',status:'signed',depth:'deep',at:1},{key:'k902',mn:902,title:'B&B Farm · Deep',status:'signed',depth:'deep',at:1}],
applications:[],archive:{},log:[],stuckLog:[]});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const chars=[260239,221397,800,900,901,902,903].map(m=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X:1,Y:1},PrivateState:{}},Appearance:[]}));
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); if(ev==="AccountQuery"&&d.Query==="OnlineFriends"&&handlers.AccountQueryResult) setTimeout(()=>handlers.AccountQueryResult({Query:"OnlineFriends",Result:(W.__mutual||W.Player.FriendList).map(m=>({MemberNumber:m}))}),0); },
  ServerSocket:{on:(ev,f)=>{handlers[ev]=f;},connected:true},
  Player:{MemberNumber:260239,FriendList:[221397,800,900,901,902,903]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, Commands:[],
  LZString:{ compressToBase64:(t)=>Buffer.from(t).toString('base64'), decompressFromBase64:(t)=>Buffer.from(String(t),'base64').toString() }};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(require('path').join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const H=async(mn,d,ms)=>{handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:{v:2,...d}});await wait(ms||400);};
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
const farmTo=(mn,type,n)=>sent.slice(n||0).filter(s=>s[1]&&s[1].Content==='FarmhandMsg'&&s[1].Target===mn&&s[1].Dictionary.type===type).map(s=>s[1].Dictionary);
const said=(n)=>sent.slice(n||0).map(s=>JSON.stringify(s)).join(' ');
// (messages to a Companion go out in turn, the big ones first: wait for it, up to a while)
const until=async(f,ms)=>{ const end=Date.now()+(ms||20000); while(Date.now()<end){ if(f()) return true; await wait(250); } return false; };
(async()=>{ await wait(3500);
  for (const mn of [221397,800,902,903]) await H(mn,{type:'hello',ver:'0.99.0'});
  for (const mn of [900,901]) await H(mn,{type:'hello',ver:'0.99.0',look:true});
  // 1. ?dressme with a look ticked: their Companion is asked to put it on, not handed the farm's outfit
  let n=sent.length; await H(900,{type:'cmd',text:'dressme',btn:true},1500);
  out('1 a look ticked for Dress me: their Companion puts it on ->', farmTo(900,'look',n).length===1, farmTo(900,'outfit',n).length===0, /your own look on you/.test(said(n)));
  n=sent.length; await H(903,{type:'cmd',text:'dressme',btn:true},1500);
  out("1 ...no look ticked: the farm's outfit as ever ->", farmTo(903,'look',n).length===0, farmTo(903,'outfit',n).length===1);
  // 2. it's on, and they're under a deep contract: the contract's tack goes back on over it, padlocked, into empty spots
  n=sent.length; await H(900,{type:'outfitAnswer',answer:'look',worn:6,name:'Sunday best'});
  await until(()=>farmTo(900,'outfit',n).length>0);
  const b=farmTo(900,'outfit',n)[0]||{};
  out("2 under contract: the farm's tack goes back on over their look ->", b.auto===true, b.look===true, b.bind==='deep', Array.isArray(b.topup)&&b.topup.includes('ItemNeck'), Array.isArray(b.keys)&&b.keys.length>0);
  out('2 ...only restraints, never their clothes ->', Array.isArray(b.topup)&&b.topup.every(g=>/^Item/.test(g)));
  n=sent.length; await H(900,{type:'outfitAnswer',answer:'topped',slot:b.slot,worn:4,locks:4,bind:'deep',look:true});
  await until(()=>/can wear what they like/.test(said(n)),8000);
  out('2 ...and the room hears it ->', /can wear what they like, but they're under contract/.test(said(n)), !!L().people[900].contractBoundAt);
  // 3. no contract: just the look, and the room hears it once however often they change
  n=sent.length; await H(901,{type:'outfitAnswer',answer:'look',worn:5,name:'Picnic'});
  await until(()=>/changes into a look of their own/.test(said(n)),8000); await wait(4000);   // (and long enough for any tack to have gone out)
  out('3 no contract: no tack, and the room sees the change ->', farmTo(901,'outfit',n).length===0, /changes into a look of their own/.test(said(n)));
  n=sent.length; await H(901,{type:'outfitAnswer',answer:'look',worn:5,name:'Picnic'},5000);
  out('3 ...once, not every time ->', !/changes into a look of their own/.test(said(n)));
  // 4. in the outfit wheel's outfit: Dress me waits till that's up
  L().people[901].tempOutfit={slot:'farm:cow|female',mins:30,src:'wheel',until:Date.now()+1800000};
  n=sent.length; await H(901,{type:'cmd',text:'dressme',btn:true},1500);
  out("4 in the wheel's outfit: the look waits ->", farmTo(901,'look',n).length===0, /till its time's up/.test(said(n)));
  delete L().people[901].tempOutfit;
  // 5. a farmhand on shift: Dress me is the uniform, look or no look
  L().outfits['uniform:farmhand']={data:W.LZString.compressToBase64(JSON.stringify({v:1,items:[{Group:'Cloth',Name:'Overalls'}]})),items:1,locks:0};
  await H(800,{type:'hello',ver:'0.99.0',look:true});
  await H(800,{type:'cmd',text:'clockin',btn:true},1500);
  n=sent.length; await H(800,{type:'cmd',text:'dressme',btn:true},1500);
  out('5 on shift: the uniform comes first ->', farmTo(800,'look',n).length===0, (farmTo(800,'outfit',n)[0]||{}).slot==='uniform:farmhand');
  // 6. back on the farm under a contract: what my own game can't see (SCE's kimono) isn't "missin'"
  L().outfits['cow|*']={data:W.LZString.compressToBase64(JSON.stringify({v:1,items:[{Group:'Cloth',Name:'SlimeKimono'},{Group:'Cloth_SCE',Name:'SlimeBlazer'},{Group:'ItemNeck',Name:'LeatherCollar',locked:true},{Group:'Shoes',Name:'Heels1'}]})),items:4,locks:1};
  chars.find(c=>c.MemberNumber===902).Appearance=[{Asset:{Name:'LeatherCollar',Group:{Name:'ItemNeck'}},Property:{}}];
  W.AssetGet=(f,g,nm)=>(/^Slime/.test(nm)||/_SCE$/.test(g))?null:{Name:nm,Group:{Name:g}};
  handlers.ChatRoomSyncMemberJoin({Character:chars.find(c=>c.MemberNumber===902)}); await wait(300);
  n=sent.length; await H(902,{type:'hello',ver:'0.99.0'});
  await until(()=>farmTo(902,'outfit',n).length>0);
  const t=farmTo(902,'outfit',n)[0]||{};
  out("6 a top-up: only what the bot's game can see goes on the missin' list ->", JSON.stringify(t.topup)==='["Shoes"]', JSON.stringify(t.topup||null));
  delete W.AssetGet;
  process.exit(0);
})();
