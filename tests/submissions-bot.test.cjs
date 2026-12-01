// SUBMISSIONS, the farm's side (Dec 1, bot 10q2-submissions.js). Laynie: "I would love to have a way for my users to submit
// outfit designs, crafts and the like to the bot for review, or to improve the traps and wild traps", "should go by me
// first", and "yes please" to outfits, crafts, trap ideas and lines all at once.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
store.bnb_ledger_v1=JSON.stringify({v:4,people:{
 "221397":{mn:221397,name:"Laynie",roles:["PROPRIETOR"],species:"cow",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "500":{mn:500,name:"Moo",roles:["LIVESTOCK"],species:"cow",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]},
 "600":{mn:600,name:"Hana",roles:["LIVESTOCK"],species:"pony",gender:"female",onDuty:true,herds:[],tempKeys:[],cover:[]}
},applications:[],archive:{},log:[],stuckLog:[],spots:{}});
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(){},getElementById(){return null},visibilityState:'visible'};
const at=(m,X,Y)=>({MemberNumber:m,Name:'N'+m,MapData:{Pos:{X,Y},PrivateState:{}},Appearance:[]});
const chars=[at(260239,1,1),at(221397,20,20),at(500,5,5),at(600,30,30)];
const evts={};
const W={document:doc,addEventListener(e,f){(evts[e]=evts[e]||[]).push(f)},dispatchEvent(ev){(evts[ev.type]||[]).forEach(f=>f(ev))},
  CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>{ sent.push([ev,d]); }, ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  Player:{MemberNumber:260239,Name:'Farmhand',FriendList:[221397,500,600]},
  ChatRoomData:{Name:'B&B Farm',Admin:[260239],MapData:{Type:'Always'}}, ChatRoomCharacter:chars,
  ChatRoomPlayerIsAdmin:()=>true, ChatRoomMapViewIsWall:()=>false, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const L=()=>W.FarmhandLedger();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const ext=(mn,type,data)=>handlers.ChatRoomMessage({Sender:mn,Type:'Hidden',Content:'FarmhandMsg',Dictionary:Object.assign({v:2,type},data||{})});
const toExt=(k,mn,type)=>sent.slice(k).filter(([e,d])=>d&&d.Type==='Hidden'&&d.Content==='FarmhandMsg'&&d.Target===mn&&(!type||d.Dictionary.type===type)).map(([e,d])=>d.Dictionary);
const words=(k,mn)=>toExt(k,mn).filter(d=>d.type==='reply'||d.type==='notice').map(d=>d.text).concat(sent.slice(k).filter(([e,d])=>d&&((e==='AccountBeep'&&d.MemberNumber===mn&&typeof d.Message==='string')||(d.Type==='Whisper'&&d.Target===mn))).map(([e,d])=>e==='AccountBeep'?d.Message:d.Content)).join(' | ');
const beep=async(mn,msg,ms)=>{ handlers.AccountBeep({MemberNumber:mn,Message:msg}); await wait(ms||900); };
// (a line about somebody with the Companion goes out through it as their own emote; anybody else's, the room's)
const emotes=(k)=>sent.slice(k).filter(([e,d])=>d&&(d.Type==='Emote'||(d.Content==='FarmhandMsg'&&d.Dictionary&&typeof d.Dictionary.text==='string'))).map(([e,d])=>d.Type==='Emote'?d.Content:d.Dictionary.text).join(' | ');

(async()=>{
  await wait(3500); const cfg=W.__cfg; cfg.USER_COOLDOWN_S=0; cfg.SEND_INTERVAL_MS=2;
  ["Laynie","Moo","Hana"].forEach((nm,i)=>chars[i+1].Name=nm); chars[0].Name='Farmhand';
  for (const mn of [221397,500,600]) ext(mn,'hello',{ver:'0.94.0'});
  await wait(600);
  const S=()=>L().subs||[];
  // ── sendin' ──
  const KIT=[{slot:'gag',label:'Moo Muzzle',items:['MuzzleGag'],desc:'A soft muzzle.',color:'#222222'},{slot:'arms',label:'Barn Binder',items:['LeatherArmbinder'],opt:'WrapStrap'},{slot:'nope',label:'Bad',items:['X']},{slot:'collar',label:'',items:['bad name!']}];
  let k=sent.length; ext(500,'submit',{kind:'outfit',title:'Milkmaid\'s Undoing',credit:true,note:'for the barn',x:{data:'N4IgZg9g',items:6,locks:1,kit:KIT,want:'wild:barn'}}); await wait(500);
  const o=S().find(s=>s.kind==='outfit');
  ok(o && o.id===1 && o.status==='open' && o.x.kit.length===2 && o.x.kit[0].label==='Moo Muzzle' && o.x.kit[1].opt==='WrapStrap' && o.x.want==='wild:barn' && o.credit, 'an outfit sent: kept, waitin\', its restraints as a kit (only pieces the farm knows how to put on)');
  ok(/That's #1/.test(words(k,500)) && /New submission #1 from Moo/.test(words(k,221397)), '...they\'re thanked with its number, and the proprietors told');
  ext(600,'submit',{kind:'craft',title:'',credit:false,x:{name:'Hana\'s Bridle',desc:'Polished leather.',item:'HarnessPonyBits',group:'ItemMouth',slot:'gag',color:'#7a4a2a'}}); await wait(300);
  const c=S().find(s=>s.kind==='craft');
  ok(c && c.title==='Hana\'s Bridle' && c.x.piece.items[0]==='HarnessPonyBits' && c.x.piece.slot==='gag', 'a craft sent: kept as one piece of gear');
  k=sent.length; ext(600,'submit',{kind:'craft',x:{name:'Dress',item:'ChineseDress1',slot:'cloth'}}); await wait(300);
  ok(/can't read that craft/.test(words(k,600)) && S().length===2, '...one the farm can\'t put on somebody: turned away, said why');
  ext(500,'submit',{kind:'trap',title:'The Hayloft Swing',x:{where:'barn',catches:'A rope round the ankles.',puts:'Hung upside down and milked.',out:'Somebody cuts the rope.',lines:['%n swings up into the rafters, legs kickin\'.','short']}}); await wait(300);
  const t=S().find(s=>s.kind==='trap');
  ok(t && t.x.where==='barn' && t.x.lines.length===1, 'a trap idea sent (lines too short to be lines left out)');
  k=sent.length; ext(500,'submit',{kind:'lines',x:{pool:'nowhere',lines:['%n moans round the gag.']}}); await wait(300);
  ok(/Pick where the lines go/.test(words(k,500)), 'lines for nowhere the farm knows: turned away');
  ext(500,'submit',{kind:'lines',x:{pool:'milking',lines:['%n moans round the gag as the cups latch on (sneaky).','%n\'s teats stretch long down the glass.']}}); await wait(300);
  const ln=S().find(s=>s.kind==='lines');
  ok(ln && ln.x.lines[0]==='%n moans round the gag as the cups latch on sneaky.' && /2 lines for the milkin' stalls/.test(ln.title), 'lines sent, round brackets taken out');
  k=sent.length; for (let i=0;i<3;i++) ext(500,'submit',{kind:'lines',x:{pool:'pen',lines:['%n rattles the gate, sulkin\'.']}}); await wait(500);
  ok(/sent 5 today already/.test(words(k,500)) && S().filter(s=>s.mn===500).length===5, 'five a day each');
  // ── who sees what ──
  const st5=W.__stateFor(500), stL=W.__stateFor(221397);
  ok(st5.subsMine && st5.subsMine.length===5 && !st5.subs && stL.subs && stL.subs.length===6 && stL.subPools.includes('trap:any') && stL.subPools.some(p=>/^trap:[a-z]/.test(p) && p!=='trap:any'), 'they see their own; the proprietors see them all, and every trap to put lines to');
  ok(!JSON.stringify(stL.subs).includes('N4IgZg9g'), '...without the outfit itself in it (that only goes to whoever tries it on)');
  k=sent.length; await beep(500,'submit list');
  ok(/submit mine shows what you've sent/.test(words(k,500)), 'only the proprietors go through them');
  k=sent.length; await beep(221397,'submit list');
  ok(/SUBMISSIONS, waitin' \(6\)/.test(words(k,221397)), '?submit list: what\'s waitin\'');
  // ── tried on ──
  k=sent.length; ext(221397,'subWear',{id:1}); await wait(300);
  const tw=toExt(k,221397,'outfit')[0];
  ok(tw && tw.data==='N4IgZg9g' && /submission #1/.test(tw.label) && tw.keys.includes(221397), 'a proprietor tries an outfit on: it comes to them like any farm outfit');
  k=sent.length; ext(500,'subWear',{id:1}); await wait(200);
  ok(!toExt(k,500,'outfit').length, '...nobody else can');
  // ── accepted, and used ──
  k=sent.length; await beep(221397,'submit yes 1 wild:barn Lovely work');
  ok(o.status==='yes' && /barn wild kit/.test(o.use) && L().subKits.barn.length===1 && /accepted, Moo/.test(words(k,500)) && /Lovely work/.test(words(k,500)), 'an outfit accepted as a barn wild kit; they\'re told, with the note');
  const kits=W.__subs.kits('barn');
  ok(kits.length===1 && /Milkmaid's Undoing, a design by Moo/.test(kits[0].tell) && kits[0].pieces.length===2, '...the wild traps in the barn can use it, credited as they asked');
  ok(!W.__subs.kits('pasture').length, '...and only in the barn');
  await beep(221397,'submit yes 2 Thank you');
  const r0=Math.random; Math.random=()=>0.01; const gp=W.__subs.gear('gag'); Math.random=r0;
  ok(c.status==='yes' && gp && gp.label==='Hana\'s Bridle' && !/Made by/.test(gp.desc), 'a craft accepted: a wild trap\'s gag is it now and then (no name on it: they didn\'t ask)');
  Math.random=()=>0.99; ok(!W.__subs.gear('gag'), '...only now and then'); Math.random=r0;
  await beep(221397,'submit yes 3');
  ok(t.status==='yes' && t.use==='to be built', 'a trap idea accepted: on the list to be built');
  await beep(221397,'submit yes '+ln.id);
  ok(L().subLines.milking.length===2, 'lines accepted for the milkin\' stalls');
  k=sent.length; Math.random=()=>0.01; W.__subs.say('milking',500); Math.random=r0; await wait(3000);
  ok(/✨ Moo moans round the gag as the cups latch on sneaky\.|✨ Moo's teats stretch long down the glass\./.test(emotes(k)), '...said at their moment, with the name filled in: '+emotes(k).slice(0,80));
  const pl=S().find(s=>s.kind==='lines'&&s.x.pool==='pen');
  await beep(221397,'submit yes '+pl.id+' trap:tentacle');
  ok(L().subLines['trap:tentacle'] && L().subLines['trap:tentacle'].length===1, 'lines put to a particular trap instead');
  Math.random=()=>0.01; const bt=W.__subs.beats('tentacle',[['a'],['b'],['c']]); Math.random=r0;
  ok(bt.length===4 && /rattles the gate/.test(bt[2][0]) && bt[3][0]==='c', '...said in that trap\'s story, just before its end');
  k=sent.length; await beep(221397,'submit back 5 Make them filthier');
  ok(S().find(s=>s.id===5).status==='back' && /would like a change/.test(words(k,500)) && /filthier/.test(words(k,500)), 'sent back: they\'re told what to change');
  k=sent.length; await beep(221397,'submit no 6');
  ok(/won't be used this time/.test(words(k,500)), 'turned down: they\'re told');
  await beep(221397,'submit off 1');
  ok(o.status==='off' && !L().subKits.barn.length && !W.__subs.kits('barn').length, 'taken out of use: the barn\'s wild traps don\'t use it any more');
  k=sent.length; await beep(221397,'submit yes 1 special:milkmaid');
  ok(L().outfits['special:milkmaid'] && L().outfits['special:milkmaid'].data==='N4IgZg9g' && /special milkmaid outfit/.test(o.use), 'or accepted as a farm outfit, a special by name');
  await beep(221397,'submit del 1');
  ok(!S().some(s=>s.id===1) && !L().outfits['special:milkmaid'], 'deleted: gone, and out of use with it');
  k=sent.length; await beep(500,'submit mine');
  ok(/WHAT YOU'VE SENT/.test(words(k,500)) && /accepted/.test(words(k,500)), '?submit mine: what they sent, and what became of it');
  k=sent.length; await beep(221397,'submit export');
  ok(/EVERY SUBMISSION/.test(words(k,221397)) && /Hayloft Swing/.test(words(k,221397)), '?submit export: everything, for Claude');
  ok(!warns.some(w=>/submit|sub line|sub wear/i.test(w)), 'no errors: '+warns.filter(w=>/submit|sub /i.test(w)).join(' | ').slice(0,200));
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})();
