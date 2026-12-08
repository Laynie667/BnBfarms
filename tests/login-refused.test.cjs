// Seen live: the saved login was out of date and the bot tried it every 20 seconds, refused each time (how
// accounts get locked), filling the login boxes while somebody typed. Now a refused login isn't tried again
// until it's changed, typing isn't overwritten, and repeated tries slow down.
const fs=require('fs'), path=require('path');
const store={ bnb_user:'farmbot', bnb_pass:'old-password', bnb_login_bad:'12345' }; const sent=[]; const handlers={};
global.GM_getValue=(k,d)=>k in store?store[k]:d; global.GM_setValue=(k,v)=>store[k]=v; global.GM_registerMenuCommand=()=>{};
const fields={ InputName:{id:'InputName',value:''}, InputPassword:{id:'InputPassword',value:''} };
const docL={};   // (the page's own listeners: typin' in the login boxes is heard through these)
const doc={body:{appendChild(){}},createElement(){return {style:{},addEventListener(){}}},addEventListener(t,f){ (docL[t]=docL[t]||[]).push(f); },getElementById(id){return fields[id]||null},visibilityState:'visible',activeElement:null};
const type=(id)=>{ for (const f of docL.keydown||[]) f({ target: fields[id] }); };
let logins=0, lastArgs=null;
const W={document:doc,addEventListener(){},location:{reload(){}},alert(){},prompt(){},
  ServerSend:(ev,d)=>sent.push([ev,d]), ServerSocket:{connected:true,on:(e,f)=>handlers[e]=f},
  LoginDoLogin:(...a)=>{ logins++; lastArgs=a; },
  Player:{}, Commands:[]};
global.unsafeWindow=W; global.window=W; global.Blob=class{}; global.URL={createObjectURL(){}};
const warns=[]; global.console={...console,log:()=>{},warn:(...a)=>warns.push(a.join(' '))};
W.__FARMHAND_TEST__=true; eval(fs.readFileSync(path.join(__dirname,'../dist/farmhand-bot.user.js'),'utf8'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const out=(...a)=>process.stdout.write(a.join(' ')+'\n');
let fails=0; const ok=(c,msg)=>{ out(msg+' -> '+(c?'true':'false')); if(!c) fails++; };
(async()=>{ await wait(3500);
  const realNow=Date.now; let skew=0; Date.now=()=>realNow()+skew;
  W.__st().loginTried=0; W.__st().lastLoginAttempt=0;
  ok(store.bnb_login_bad==='' , 'a refusal saved before 0.48.1 (maybe the bare-call mistake) is cleared once');
  const before=logins; W.__tryLogin();
  ok(logins===before+1, 'the bot tries its saved login');
  ok(lastArgs && lastArgs[0]==='farmbot' && lastArgs[1]==='old-password', 'the name and password are handed to the game\'s login (Oct 25: it used to call it bare)');
  handlers.LoginResponse('InvalidNamePassword');
  ok(warns.some(w=>/refused the saved login/.test(w)), 'a refusal is noticed');
  skew+=4*60000; W.__tryLogin(); skew+=5*60000; W.__tryLogin();
  ok(logins===before+1, '...and the same login is not tried again for ten minutes');
  ok(!!store.bnb_login_bad && !/old-password/.test(store.bnb_login_bad), 'it remembers a fingerprint, never the password');
  // (Dec 8) never for good: the server can say no while it's comin' back up, and one "no" could keep the farm shut for hours
  skew+=2*60000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===before+2, 'ten minutes on, the same login is tried again (a refusal is never for good)');
  handlers.LoginResponse('InvalidNamePassword');
  skew+=15*60000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===before+2 && JSON.parse(store.bnb_login_bad).n===2, 'refused twice: it waits twenty minutes, not ten');
  skew+=6*60000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===before+3, '...and tries again after them');
  handlers.LoginResponse('InvalidNamePassword');
  store.bnb_login_bad=JSON.stringify(Object.assign(JSON.parse(store.bnb_login_bad), { n: 7, at: Date.now() }));
  skew+=59*60000; W.__st().lastLoginAttempt=0; let b0=logins; W.__tryLogin();
  ok(logins===b0, 'refused over and over: never more than once an hour');
  skew+=2*60000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===b0+1, '...but still once an hour, for as long as it takes');
  handlers.LoginResponse({ MemberNumber:260239 });
  ok(store.bnb_login_bad==='', 'a login that works clears the refusal');
  W.__st().lastLoginAttempt=Date.now(); W.__st().loginSent=true; handlers.LoginResponse('InvalidNamePassword');   // (the old login refused again, for what follows)
  // a new login is saved: tried again
  store.bnb_user='farmbot'; store.bnb_pass='new-password';
  skew+=60000; W.__st().loginTried=0; W.__st().lastLoginAttempt=0; b0=logins; W.__tryLogin();
  ok(logins===b0+1, 'a newly saved login is tried');
  // (Dec 8, Laynie: "when i come home and she is down, her tab is on BC's login page") the game puts the cursor in the
  // name box by itself when that page loads: a cursor sittin' there is nobody typin'
  doc.activeElement=fields.InputName; skew+=60000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===b0+2, 'the cursor sat in the name box (the game puts it there) doesn\'t stop the login');
  // somebody really typing in the login boxes is left alone
  type('InputPassword'); skew+=30000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===b0+2, 'nothing happens while somebody types in the login boxes');
  skew+=100000; W.__st().lastLoginAttempt=0; W.__tryLogin();
  ok(logins===b0+3, '...and once they\'ve stopped for a minute and a half, the bot gets on with it');
  doc.activeElement=null;
  // other failures: after three tries, one every two minutes
  W.__st().loginTried=3; W.__st().lastLoginAttempt=Date.now(); skew+=20000; W.__tryLogin();
  ok(logins===b0+3, 'after three tries, not every 20 seconds');
  skew+=120000; W.__tryLogin();
  ok(logins===b0+4, '...but every two minutes');
  // a successful login resets the count
  handlers.LoginResponse({ MemberNumber:260239 });
  ok(W.__st().loginTried===0, 'a login that works resets the count');
  // Oct 25 (Opera GX): the Relog screen after a disconnect is logged out, whatever Player still says
  W.Player={ MemberNumber:260239, AccountName:'FarmBotAcct', Name:'Farm' }; W.CurrentScreen='Relog'; W.ServerIsConnected=true;
  const st=W.__st(); st.loginTried=0; st.lastLoginAttempt=0;
  let b=logins; W.__tryLogin();
  ok(logins===b+1 && lastArgs[0]==='FarmBotAcct' && lastArgs[1]==='new-password', 'on the Relog screen it logs back in as the account the game remembers');
  // the server's down: no try, nothing counted
  st.lastLoginAttempt=0; W.ServerIsConnected=false; b=logins; const tries=st.loginTried; W.__tryLogin();
  ok(logins===b && st.loginTried===tries, 'with the server gone it waits, and doesn\'t count a try');
  W.ServerIsConnected=true; W.CurrentScreen='ChatSearch';
  out(fails ? fails+' FAILED' : 'ALL PASSED'); process.exit(fails?1:0);
})();
