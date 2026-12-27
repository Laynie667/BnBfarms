// (Dec 26, Laynie: "need to fix the bots login info thing so i can enter the info into it. Currently, i keep having to
// login by hand.") The bot asked for its login with the browser's prompt() boxes, and the BC Client has none: prompt()
// throws there, so the login was never saved. Now it's the bot's own little form on the page.
const fs=require('fs'), path=require('path');
const store={}; const sent=[]; const handlers={};
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const fields={ InputName:{id:'InputName',value:''}, InputPassword:{id:'InputPassword',value:''} };
const all=(e)=>e.children.flatMap(c=>[c,...all(c)]);
function el(tag){ const e={tag,style:{},children:[],listeners:{},parent:null,value:'',textContent:'',
  appendChild(c){ c.parent=e; e.children.push(c); return c; },
  remove(){ if (e.parent){ e.parent.children=e.parent.children.filter(x=>x!==e); e.parent=null; } },
  addEventListener(t,f){ (e.listeners[t]=e.listeners[t]||[]).push(f); },
  querySelector(sel){ return all(e).find(x=>x.tag===sel)||null; },
  focus(){ doc.activeElement=e; } }; return e; }
const body=el('body');
const doc={body,createElement:(t)=>el(t),addEventListener(){},getElementById(id){ return fields[id]||all(body).find(x=>x.id===id)||null; },visibilityState:'visible',activeElement:null};
let logins=0, lastArgs=null;
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},
  prompt(){ throw new Error('prompt() is not supported.'); },   // (what the BC Client's Electron does)
  ServerSend:(ev,d)=>sent.push([ev,d]), ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  LoginDoLogin:(...a)=>{ logins++; lastArgs=a; },
  Player:{}, Commands:[], CurrentScreen:'ChatSearch'};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
global.console={...console,log:()=>{},warn:()=>{}};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
const form=()=>doc.getElementById('bnb-login-form');
const inputs=()=>all(form()).filter(x=>x.tag==='input');
const buttonOf=(t)=>all(form()).find(x=>x.tag==='button'&&x.textContent===t);
const key=(k)=>{ let stopped=false; for (const f of form().listeners.keydown||[]) f({ key:k, stopPropagation(){ stopped=true; }, preventDefault(){} }); return stopped; };
(async()=>{ await wait(3500);
  let threw=null; try { W.FarmhandSetLogin(); } catch(e){ threw=e; }
  ok(!threw && !!form(), 'with no prompt() boxes (the BC Client), the login form still opens');
  ok(inputs().length===2 && inputs()[1].type==='password', '...a name box and a password box (hidden as typed)');
  ok(doc.activeElement===inputs()[0], '...with the cursor in the name box');
  W.FarmhandSetLogin();
  ok(all(body).filter(x=>x.id==='bnb-login-form').length===1, 'opening it again never makes a second form');
  inputs()[0].value=' FarmBotAcct ';
  key('Enter');
  ok(!store.bnb_user && !!form() && /password/i.test(all(form()).map(x=>x.textContent).join(' ')), 'no password yet: it asks for one and saves nothing');
  inputs()[1].value='first-pass';
  store.bnb_login_bad='{"p":"1","at":1,"n":3}';
  const stopped=key('Enter');
  ok(stopped, 'keys typed in the form never reach the game');
  ok(store.bnb_user==='FarmBotAcct' && store.bnb_pass==='first-pass', 'Enter saves the name (trimmed) and password');
  ok(store.bnb_login_bad==='', '...a new login gets tried (any old refusal forgotten)');
  ok(!form(), '...and the form closes');
  ok(logins===0, 'not on a login screen: nothing logs in yet');
  // on the login screen, saving logs straight in
  W.CurrentScreen='Login'; W.ServerIsConnected=true; W.__st().lastLoginAttempt=Date.now();
  W.FarmhandSetLogin();
  ok(doc.activeElement===inputs()[1], 'a login already saved: the cursor goes to the password box');
  inputs()[1].value='second-pass'; key('Enter');
  ok(store.bnb_pass==='second-pass', 'a new password replaces the old');
  ok(logins===1 && lastArgs[0]==='FarmBotAcct' && lastArgs[1]==='second-pass', 'on the login screen, saving logs the bot straight in with it');
  // the same name and a blank password: the saved one stays
  W.FarmhandSetLogin(); key('Enter');
  ok(store.bnb_user==='FarmBotAcct' && store.bnb_pass==='second-pass' && !form(), 'same name, password left blank: the saved password is kept');
  // a different name needs its own password
  W.FarmhandSetLogin(); inputs()[0].value='OtherAcct'; key('Enter');
  ok(store.bnb_user==='FarmBotAcct' && !!form(), 'a different name with no password: nothing changes till one is typed');
  key('Escape');
  ok(!form() && store.bnb_user==='FarmBotAcct', 'Esc closes the form and saves nothing');
  W.FarmhandSetLogin(); buttonOf('Cancel').listeners.click[0]();
  ok(!form(), 'Cancel closes it too');
  W.FarmhandSetLogin(); buttonOf('Forget it').listeners.click[0]();
  ok(!form() && store.bnb_user==='' && store.bnb_pass==='', '"Forget it" clears the saved login');
  const src=fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8');
  ok(!/W\.prompt\(/.test(src), 'the bot never uses prompt() boxes any more');
  out(fails?'FAIL '+fails:'ALL OK'); process.exit(fails?1:0);
})();
