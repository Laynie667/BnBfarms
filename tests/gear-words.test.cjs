// Words on gear (Dec 29): what's lettered on a crafted collar, corset or belt (shared/ink/gearwords.js), drawn right
// after the gear and centred on it, and the farm's own collars lettered with their rank, unit or kind.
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
  const m=await import('../shared/ink/gearwords.js');
  const it=(g,d)=>({Asset:{Name:'LeatherCollar',Group:{Name:g}},Craft:{Name:'x',Description:d}});
  const P0=(g,d)=>JSON.stringify(m.gearWordsOf({},it(g,d)));
  ok(P0('ItemNeck','Stiff pink corset, gold letters reading BIMBO WHORE, tightens itself')==='{"t":"BIMBO WHORE","col":"gold"}', 'gold letters reading BIMBO WHORE: those words, in gold (not the pink of the corset)');
  ok(P0('Corset','lettered "Good Cow" in pink thread')==='{"t":"Good Cow","col":"pink"}', 'lettered "Good Cow" in pink thread');
  ok(P0('ItemNeck','engraved: PROPERTY OF B&B.')==='{"t":"PROPERTY OF B&B","col":"gold"}', 'engraved: PROPERTY OF B&B (the full stop left off)');
  ok(P0('ItemPelvis','A belt embroidered in silver letters: "Breed Me"')==='{"t":"Breed Me","col":"silver"}', 'a belt, silver: "Breed Me"');
  ok(P0('ItemNeck','A plain collar. Reads nicely.')==='null', 'no capitals, no quotes: nothin\' lettered');
  ok(P0('ItemMouth','gold letters reading COW')==='null', 'a gag isn\'t lettered (only collars, corsets and belts)');
  ok(P0('ItemNeck','BnB Farm gear. A leather collar. Gold letters across the front read: BROOD COW.')==='{"t":"BROOD COW","col":"gold"}', 'the farm\'s own wording reads right');
  // ── drawin' it ──
  // (a pretend canvas: text is 0.7 of its size wide a letter; a picture comes back as data:letters:<w>x<h>)
  const ctx={font:'',measureText(t){ const px=+(/([\d.]+)px/.exec(this.font)||[0,10])[1]; return {width:t.length*px*0.7}; },strokeText(){},fillText(){},createLinearGradient:()=>({addColorStop(){}}),drawImage(){},
    getImageData:(x,y,w,h)=>{ const d=new Uint8ClampedArray(w*h*4); for (let yy=44;yy<73;yy++) for (let xx=42;xx<90;xx++) d[(yy*w+xx)*4+3]=255; return {data:d}; }};
  const canvas=()=>({width:0,height:0,getContext:()=>ctx,toDataURL(){ return 'data:letters:'+this.width+'x'+this.height; }});
  const GW={document:{createElement:canvas},Image:class{ set src(v){ this.width=115; this.height=80; setTimeout(()=>this.onload&&this.onload(),0);} }};
  const Ch={Appearance:[it('ItemNeck','gold letters reading COW')]}, drawn=[], draw=(src,x,y,o)=>drawn.push([src,x,y,o]);
  const COL='https://game/Assets/Female3DCG/ItemNeck/LeatherCollar_Collar.png', DRESS='https://game/Assets/Female3DCG/Cloth/Dress_Large.png';
  let pass=m.gearWordsPass(GW,Ch); pass.see('main',draw,null,COL,185,860,{}); pass.see('main',draw,null,DRESS,0,700,{});
  ok(!drawn.length, 'the first time: the collar\'s picture is bein\' measured, so nothin\'s drawn yet');
  await wait(300); ok(Ch.MustDraw===true, '...and once it\'s measured, the wearer\'s drawn again (the game\'s own MustDraw, not the whole room)');
  pass=m.gearWordsPass(GW,Ch); pass.see('main',draw,null,COL,185,860,{}); ok(!drawn.length, 'the collar\'s own layers go by: nothin\' yet');
  pass.see('main',draw,null,DRESS,0,700,{});
  const d0=drawn[0]||[], wh=(u)=>{ const m2=/letters:(\d+)x(\d+)/.exec(u||''); return m2 ? [+m2[1], +m2[2]] : [0,0]; };
  ok(drawn.length===1 && /^data:letters/.test(d0[0]), 'the next piece starts: the letters go on, right after the collar (under the dress)');
  ok(d0[3] && d0[3].ScaleX==null && d0[3].ScaleY==null && Number.isInteger(d0[1]) && Number.isInteger(d0[2]), '...drawn at the body\'s own size, on whole pixels (crisp)');
  // centred on the collar: x 185+42..185+90 → 251; y 860+44..860+73 → 918.5
  { const [w,h]=wh(d0[0]); ok(Math.abs(d0[1]+w/2-251)<=1 && Math.abs(d0[2]+h/2-918.5)<=1, 'centred on the collar ('+d0[1]+', '+d0[2]+', '+w+'x'+h+')'); }
  drawn.length=0; pass=m.gearWordsPass(GW,Ch); pass.see('blink',draw,null,COL,185,860,{}); pass.end('blink',draw,null);
  ok(drawn.length===1, 'the blinkin\' copy gets them too, and a lettered piece drawn last still gets its letters');
  // a long phrase: two lines, bigger, not one line too small to read
  drawn.length=0; const Cb={Appearance:[it('ItemNeck','gold letters reading BIMBO WHORE')]};
  pass=m.gearWordsPass(GW,Cb); pass.see('main',draw,null,COL,185,860,{}); pass.end('main',draw,null);
  { const [w,h]=wh((drawn[0]||[])[0]); ok(w<=42 && h>=20, 'BIMBO WHORE on a collar: stacked on two lines, as wide as the band ('+w+'x'+h+')'); }
  drawn.length=0; const Cc={Appearance:[it('ItemNeck','gold letters reading COW')]};
  pass=m.gearWordsPass(GW,Cc); pass.see('main',draw,null,COL,185,860,{}); pass.end('main',draw,null);
  { const [,h]=wh((drawn[0]||[])[0]); ok(h>0 && h<20, 'COW: one line ('+h+' tall)'); }
  // the game hasn't got the letters' picture in yet: none drawn, and the wearer's drawn again once it's in
  const loads=new Map(), GW2=Object.assign({},GW,{DrawImageCache:{get(u){ if(!loads.has(u)) loads.set(u,{l:false,isLoaded(){ return this.l; },loaded(){ return new Promise((r)=>setTimeout(()=>{ this.l=true; r(this); },40)); }}); return loads.get(u); }}});
  drawn.length=0; const Cd={Appearance:[it('ItemNeck','gold letters reading HEIFER')]};
  pass=m.gearWordsPass(GW2,Cd); pass.see('main',draw,null,COL,185,860,{}); pass.end('main',draw,null);
  ok(!drawn.length && !Cd.MustDraw, 'a fresh phrase: its picture isn\'t in yet, so nothin\'s drawn');
  await wait(120); ok(Cd.MustDraw===true, '...and once it\'s in, the wearer\'s drawn again');
  pass=m.gearWordsPass(GW2,Cd); pass.see('main',draw,null,COL,185,860,{}); pass.end('main',draw,null);
  ok(drawn.length===1, '...and then it\'s there');
  // the Companion's drawn body reshapes a corset over a belly: a canvas of its own, tagged with the picture it came from
  drawn.length=0; const Ck={Appearance:[it('Corset','lettered "Good Cow" in silver thread')]};
  const cv={width:140,height:120,__farmFrom:'https://game/Assets/Female3DCG/Corset/Corset4_Large.png',getContext:()=>({getImageData:(x,y,w,h)=>{ const d=new Uint8ClampedArray(w*h*4); for (let yy=10;yy<100;yy++) for (let xx=20;xx<120;xx++) d[(yy*w+xx)*4+3]=255; return {data:d}; }})};
  pass=m.gearWordsPass(GW,Ck); pass.see('main',draw,null,cv,180,1000,{}); pass.see('main',draw,null,DRESS,0,700,{});
  { const d1=drawn[0]||[], [w,h]=wh(d1[0]); ok(drawn.length===1 && Math.abs(d1[1]+w/2-250)<=1 && Math.abs(d1[2]+h/2-1050.5)<=1, 'a drawn-body corset (a canvas): "Good Cow" across it, a bit above its middle ('+d1[1]+', '+d1[2]+')'); }
  ok(m.gearWordsPass(GW,{Appearance:[it('ItemNeck','gold letters reading COW')],ActivePose:['Hogtied']})===null, 'hogtied: left off, like the ink (the body\'s drawn another way)');
  ok(m.gearWordsPass(GW,{Appearance:[it('ItemNeck','a plain collar')]})===null, 'nothin\' lettered: no work at all');
  // ── the farm's own collars ──
  const now=Date.now(); P(500).gear={collar:{label:'Stall Collar',desc:'BnB Farm gear. A plain leather stall collar with a ring.',until:now+3600000,items:['LeatherCollar']}};
  let fg=W.__farmGear(500), c=fg.find(g=>g.slot==='collar');
  ok(c && /Gold letters across the front read: COW\./.test(c.desc), 'the farm\'s collar on Moo (a cow): gold letters, COW ('+(c&&c.desc.slice(-45))+')');
  ok(JSON.stringify(m.gearWordsOf({},{Asset:{Group:{Name:'ItemNeck'}},Craft:{Description:c.desc}}))==='{"t":"COW","col":"gold"}', '...and the Companion reads it back');
  ok(!/Gold letters/.test(P(500).gear.collar.desc), '...without changin\' what\'s in the books');
  P(500).trapN=30; fg=W.__farmGear(500); c=fg.find(g=>g.slot==='collar'); ok(/read: BROOD COW\./.test(c.desc), 'a Brood Cow\'s says BROOD COW');
  if (typeof W.__drones==='function'){ const D=W.__drones(); D.set(500,{mn:500,unit:'07',type:'milker'}); let c2=null; try { c2=W.__farmGear(500).find(g=>g.slot==='collar'); } catch(e){ out('drone gear threw: '+e.message); } D.delete(500);
    ok(c2 && /read: UNIT 07\./.test(c2.desc), 'a drone on shift: its unit number ('+(c2&&c2.desc.slice(-30))+')'); }
  P(500).gear.collar.desc='BnB Farm gear. Engraved: "PIGGY".'; fg=W.__farmGear(500); c=fg.find(g=>g.slot==='collar'); ok(!/Gold letters/.test(c.desc), 'already lettered: left as it is');
  cfg.GEAR_WORDS=false; P(500).gear.collar.desc='BnB Farm gear. A collar.'; fg=W.__farmGear(500); c=fg.find(g=>g.slot==='collar'); ok(!/Gold letters/.test(c.desc), 'GEAR_WORDS off: no letters'); cfg.GEAR_WORDS=true;
  P(500).gear.collar.desc='BnB Farm gear. '+'x'.repeat(400); fg=W.__farmGear(500); c=fg.find(g=>g.slot==='collar'); ok(c.desc.length<=cfg.GEAR_DESC_MAX && /read: BROOD COW\.$/.test(c.desc), 'a long description makes room for the letters');
  { const ws=warns.filter(x=>!/Worker/.test(x)); ok(!ws.length, 'no warnings'+(ws.length ? ' ('+ws.slice(0,3).join(' | ').slice(0,200)+')' : '')); }
  out(fails ? 'FAILED: '+fails : 'ALL OK'); process.exit(fails?1:0);
})();
