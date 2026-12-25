// BETTER GEAR WRITIN' (Dec 25, Laynie picked it): farm gear carries the game's long descriptions (up to 398 letters,
// packed two to a character the game's own way) and the crafted effects it earns from what it is. The farm still knows
// its own gear however the text was packed, and so does everything else that reads a description.
const path=require('path'), os=require('os');
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
// the game's own CraftingDescription (R135 Screens/Room/Crafting/Crafting.js), word for word in what it does
const CraftingDescription={ ExtendedDescriptionMarker:"\x00", PatternASCII:/^([\n\x20-\xA6\xA8-\xB5\xB7-\xFF]+)?$/,
  Decode(d){ if(!d||typeof d!=="string") return ""; if(d.startsWith("\x00")) return Array.from(d.slice(1,200)).flatMap(ch=>{ const id=ch.charCodeAt(0), b1=Math.floor(id/256), b2=id-b1*256; return [b1,b2].filter(Boolean).map(i=>String.fromCharCode(i)); }).join(""); return d.slice(0,200); },
  Encode(d){ if(!d||typeof d!=="string"||!d.match(this.PatternASCII)) return ""; let r="\x00"; const n=Math.min(199,Math.ceil(d.length/2)); for(let i=0;i<n;i++){ const a=d.charCodeAt(i*2), b=d.charCodeAt(1+i*2); r+=Number.isNaN(b)?String.fromCharCode(a*256):String.fromCharCode(a*256+b); } return r; } };
(async()=>{
  const esbuild=require('esbuild'), tmp=path.join(os.tmpdir(),'fh-longdesc-'+process.pid+'.cjs');
  await esbuild.build({ entryPoints:[path.join(__dirname,'../extension/src/marks.js')], bundle:true, format:'cjs', outfile:tmp, logLevel:'silent' });
  const tmp2=path.join(os.tmpdir(),'fh-craftdesc-'+process.pid+'.cjs');
  await esbuild.build({ entryPoints:[path.join(__dirname,'../shared/craftdesc.js')], bundle:true, format:'cjs', outfile:tmp2, logLevel:'silent' });
  const ASSETS={ ItemButt:{ BlackButtPlug:{ Effect:[] , Difficulty:0 }, VibratingButtplug:{ Effect:["Egged","Vibrating"] } }, ItemMouth:{ BallGag:{ Effect:["GagMedium"], Difficulty:6, IsRestraint:true } },
    ItemArms:{ HempRope:{ Effect:["Block","Prone"], Difficulty:3, IsRestraint:true } }, ItemHead:{ LeatherBlindfold:{ Effect:["BlindNormal"], Difficulty:0 } }, Cloth:{ Shirt:{} } };
  const mk=(Group,Name,extra)=>Object.assign({ Asset:{ Name, Group:{ Name:Group } }, Property:{} }, extra||{});
  const P={ MemberNumber:500, Name:'Moo', AssetFamily:'Female3DCG', Appearance:[mk('Cloth','Shirt')] };
  const ls={};
  global.window={ Player:P, CraftingDescription, localStorage:{ getItem(k){return k in ls?ls[k]:null}, setItem(k,v){ls[k]=String(v)} },
    AssetGet:(f,g,n)=>ASSETS[g]&&ASSETS[g][n]?Object.assign({ Name:n },ASSETS[g][n]):null, AssetGroupGet:(f,g)=>ASSETS[g]?{ Name:g, Clothing:g==='Cloth' }:null,
    ServerAppearanceBundle:(A)=>A.map(it=>({ Group:it.Asset.Group.Name, Name:it.Asset.Name, Color:it.Color, Craft:it.Craft, Property:it.Property, Difficulty:it.Difficulty })),
    ServerAppearanceLoadFromBundle:(C,f,b)=>{ C.Appearance=b.map(x=>mk(x.Group,x.Name,{ Color:x.Color, Craft:x.Craft, Property:x.Property||{}, Difficulty:x.Difficulty })); },
    CharacterRefresh(){}, ChatRoomCharacterUpdate(){} };
  const { syncFarmGear }=require(tmp), CD=require(tmp2);
  const far=Date.now()+3600000;
  const LONG="A fat black rubber bung, swollen tight inside and seated deep, corking a belly the pump trap left round and sloshing. It doesn\u2019t come out until every last drop has soaked in, and it isn\u2019t theirs to pull: the farm\u2019s padlock says so. Every shift of the hips pushes it a little deeper; every step sloshes. Somebody will be along to check on them \u2014 eventually.";
  const plug={ slot:'plug', name:'Pump Bung', desc:LONG, until:far };
  syncFarmGear([plug], true);
  const pl=P.Appearance.find(it=>it.Asset.Group.Name==='ItemButt'), D=pl&&pl.Craft.Description;
  ok(pl && D.charCodeAt(0)===0 && D.length<=200, 'a long description is packed the game\'s way (marker first, 200 characters at most)');
  const read=CraftingDescription.Decode(D);
  ok(/^BnB Farm gear\. A fat black rubber bung/.test(read) && read.length>300 && read.length<=398, 'unpacked, it reads whole: the farm\'s tag first, '+read.length+' letters');
  ok(!/[\u2018-\u201d\u2014]/.test(read) && /doesn't come out/.test(read) && / - eventually\.$/.test(read), 'curly quotes and dashes became plain ones (the game only takes plain Latin letters)');
  ok(JSON.stringify(pl.Craft.Effects)==='{}' && pl.Craft.Property==='Normal', 'a plain plug earns no effect');
  syncFarmGear([], true);
  ok(!P.Appearance.some(it=>it.Asset.Group.Name==='ItemButt'), 'taken off the list: the farm still knows its own packed gear, and it comes off');
  // effects by what a piece is
  const fx=(g,n,w)=>CD.gearEffects(window.AssetGet('F',g,n),w);
  ok(JSON.stringify(fx('ItemButt','VibratingButtplug').Effects)==='{"Arousing":1}', 'a vibratin\' plug: Arousing');
  ok(JSON.stringify(fx('ItemMouth','BallGag').Effects)==='{"Large":1,"Secure":1}' && fx('ItemMouth','BallGag').Property==='Large', 'a gag: Large, and Secure (it\'s a restraint)');
  ok(JSON.stringify(fx('ItemHead','LeatherBlindfold').Effects)==='{"Thick":1}', 'a blindfold: Thick');
  ok(JSON.stringify(fx('ItemArms','HempRope','Painful').Effects)==='{"Painful":1,"Secure":1}', 'a piece can name its own (rope that bites: Painful), Secure besides');
  ok(Object.keys(fx('ItemArms','HempRope','Nonsense').Effects).join()==='Secure', 'a made-up pick is ignored');
  // short text stays plain; reading works with no game at all
  ok(CD.packDesc('BnB Farm gear. Short.')==='BnB Farm gear. Short.', 'a short one stays plain');
  ok(CD.plainDesc(CraftingDescription.Encode('BnB Farm gear. '+'x'.repeat(300)), {})==='BnB Farm gear. '+'x'.repeat(300), 'unpackin\' with no game to ask: done the same way by hand');
  out(fails?('FAIL ('+fails+')'):'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{ out('ERROR',e&&e.stack||e); process.exit(1); });
