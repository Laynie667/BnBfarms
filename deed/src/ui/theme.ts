/* WHAT'S IN THIS FILE (ui/theme.ts)
   THE DEED'S LOOK (Laynie, Dec 24: "a similar build and UI to BC plus, so its familiar, but definitely farm
   branding"): BC+'s shape (a window over the game, a title bar with back, minimise, maximise and close, a grid of
   tiles, a footer), in the farm's own colours, the Companion's: dark barn wood, leather cards, brass trim, cream
   text, Bitter for headings. A light version, and a switch that follows the Themed add-on's colours instead.
   It lives in the window's own shadow DOM, so the game's styles can't reach in and these can't reach out.
*/
export const CSS = `
:host{all:initial}
.fd{--g:#21170f;--c:#2f2216;--h:#3b2a1a;--l:#5a432a;--a:#c9a35b;--t:#f3e9d8;--m:#bfae95;--good:#8fbf6a;--bad:#b8403a;--well:#140e09;--on-a:#21170f;
  --paper:#efe3c8;--ink:#3a2a18;
  position:fixed;z-index:2147482000;display:flex;flex-direction:column;box-sizing:border-box;
  background:var(--g);color:var(--t);border:1px solid var(--a);border-radius:10px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.6);
  font:14px/1.45 "Source Sans 3","Segoe UI",system-ui,sans-serif;text-align:left}
.fd.light{--g:#f3ead7;--c:#fffaf0;--h:#f0e2c4;--l:#c9b48c;--a:#8a5a1c;--t:#2e2214;--m:#6b5636;--good:#4f7a2c;--bad:#a3302a;--well:#e9dcc0;--on-a:#fffaf0}
.fd.themed{--g:var(--tmd-main,#21170f);--c:var(--tmd-element,#2f2216);--h:var(--tmd-element-hover,#3b2a1a);--l:var(--tmd-accent,#5a432a);
  --a:var(--tmd-accent,#c9a35b);--t:var(--tmd-text,#f3e9d8);--m:color-mix(in srgb,var(--tmd-text,#f3e9d8) 65%,transparent)}
.fd *{box-sizing:border-box}
.fd.max,.fd.phone{left:0!important;top:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;border-radius:0;border-width:0}
.fd.min{height:auto!important}
.bar{display:flex;align-items:center;gap:6px;height:44px;flex:none;padding:0 8px;background:var(--c);border-bottom:1px solid var(--a);user-select:none;touch-action:none}
.bar .brand{font-family:Bitter,Georgia,serif;font-weight:700;color:var(--a);white-space:nowrap}
.bar .where{color:var(--m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.bar .grip{flex:1;align-self:stretch;cursor:move}
.bar button{background:none;border:0;color:var(--m);font:inherit;font-size:15px;padding:3px 8px;border-radius:5px;cursor:pointer}
.bar button:hover,.bar button:focus-visible{background:var(--h);color:var(--t)}
main{flex:1;min-height:0;overflow-y:auto;padding:16px 18px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
main{scrollbar-width:thin;scrollbar-color:var(--l) transparent}
main::-webkit-scrollbar{width:8px}main::-webkit-scrollbar-thumb{background:var(--l);border-radius:4px}main::-webkit-scrollbar-track{background:transparent}
.fd.min main{display:none}
h2{font-family:Bitter,Georgia,serif;color:var(--a);font-size:17px;margin:0 0 8px}
h3{font-family:Bitter,Georgia,serif;color:var(--a);font-size:15px;margin:0 0 6px}
p{margin:0 0 8px}
.muted{color:var(--m);font-size:12.5px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:10px}
.tile{display:flex;gap:10px;align-items:center;background:var(--c);border:1px solid var(--l);border-radius:9px;padding:12px;text-align:left;color:var(--t);cursor:pointer;font:inherit;width:100%}
.tile:hover,.tile:focus-visible{background:var(--h);border-color:var(--a)}
.tile .ico{font-size:24px;width:32px;text-align:center;flex:none}
.tile>span:last-child{min-width:0}
.tile b{display:block;font-size:14px}
.tile small{display:block;color:var(--m);font-size:12px;line-height:1.3}
.tile.later{opacity:.72}
.tile.later small:after{content:" · later";color:var(--a)}
.foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--l);margin-top:16px;padding-top:12px}
.foot .info{flex:1;min-width:180px;color:var(--m);font-size:12px}
.card{background:var(--c);border:1px solid var(--l);border-radius:10px;padding:12px 14px;margin:0 0 12px}
.card.sealed{position:relative;overflow:hidden}
.stamp{float:right;margin:0 0 6px 10px;transform:rotate(-9deg);border:3px double #e0574e;color:#e0574e;border-radius:6px;padding:4px 10px;font:800 15px/1.1 Georgia,serif;letter-spacing:2px;text-align:center;opacity:.9;user-select:none;pointer-events:none}
.fd.light .stamp{border-color:#b3261e;color:#b3261e}
.stamp small{display:block;font:600 9px/1.3 system-ui,sans-serif;letter-spacing:1px;text-transform:uppercase}
.card.warn{border-color:var(--bad)}
.card.gold{border-color:var(--a)}
.btn{background:var(--c);border:1px solid var(--l);color:var(--t);border-radius:8px;padding:7px 13px;font:inherit;font-weight:600;cursor:pointer;margin:0 6px 6px 0;min-height:34px}
.btn:hover,.btn:focus-visible{border-color:var(--a)}
.btn.acc{background:var(--a);border-color:var(--a);color:var(--on-a)}
.btn.bad{border-color:var(--bad)}
.btn[disabled]{opacity:.45;cursor:not-allowed}
.btn.pose{display:inline-flex;flex-direction:column;align-items:center;gap:2px;min-width:78px;font-size:12px;padding:5px 8px}.btn.pose img{width:34px;height:34px;object-fit:contain}
details.pad{border-top:1px solid var(--l);padding-top:4px;margin-top:6px}.notetext{white-space:pre-wrap;margin:4px 0 2px;max-height:220px;overflow:auto}.btn.on{outline:2px solid var(--a)}details.pad>summary{cursor:pointer;font-weight:700;margin:6px 0}
.chip{display:inline-block;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid var(--l);color:var(--m);margin:0 4px 2px 0;white-space:nowrap}
.chip.good{border-color:var(--good);color:var(--good)} .chip.acc{border-color:var(--a);color:var(--a)} .chip.bad{border-color:var(--bad);color:var(--bad)}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.list{list-style:none;margin:0;padding:0}
.list li{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 0;border-top:1px solid var(--l)}
.list li:first-child{border-top:0}
.list .grow{flex:1;min-width:140px}
input,select{font:inherit;color:var(--t);background:var(--well);border:1px solid var(--l);border-radius:7px;padding:6px 8px;min-height:34px}
input:focus,select:focus{outline:2px solid var(--a);outline-offset:1px}
label.tick{display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer}
label.tick input{min-height:0;margin-top:3px}
.say{margin:6px 0;color:var(--a);font-size:13px}
textarea{font:inherit;color:var(--t);background:var(--well);border:1px solid var(--l);border-radius:7px;padding:6px 8px;width:100%;box-sizing:border-box;resize:vertical}
div.field>span:first-child{font-size:13px;color:var(--m)}div.field .row{gap:2px 14px}
label.field{display:flex;flex-direction:column;gap:3px;margin:8px 0}label.field>span:first-child{font-size:13px;color:var(--m)}
div.dose{border-left:3px solid var(--a);padding:2px 0 2px 10px;margin:8px 0}div.dose label.field{margin:6px 0}
.cond{border-left:3px solid var(--l);padding-left:10px;margin:6px 0}.cond details{margin:6px 0}.cond summary{cursor:pointer}.cond .states{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 12px}.cond .states .field{flex-direction:row;align-items:center;justify-content:space-between;gap:6px;margin:2px 0}.cond .states .field>span:first-child{flex:1}.cond .states select{min-height:30px;padding:3px 6px;max-width:60%}
.chip.warn{border-color:#c9a35b}
.say.bad{color:var(--bad)}
.ledger li{align-items:baseline}
.tally li{justify-content:space-between}
.tally .what{flex:1;min-width:160px}
.tally .num{font-variant-numeric:tabular-nums;min-width:48px;text-align:right}
.rooms .code{width:100%;font-family:monospace;font-size:11px}
.ledger .when{color:var(--m);font-size:12px;width:118px;flex:none}
.ledger .what{flex:1;min-width:160px}
a{color:var(--a);text-underline-offset:2px}a:hover{color:var(--t)}
.saycol{width:15.5em;max-width:100%}.saycol select{width:100%}
.tag{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--l);border-radius:12px;padding:1px 3px 1px 9px;margin:2px 4px 2px 0}
.x{background:none;border:0;color:var(--m);cursor:pointer;font:inherit;font-size:12px;padding:2px 6px;border-radius:9px}.x:hover,.x:focus-visible{background:var(--h);color:var(--t)}
.big{font-size:40px;line-height:1;margin-bottom:8px}
@media (max-width:520px){main{padding:12px}.bar .where{display:none}.ledger .when{width:auto}.ledger .what{flex-basis:100%}}
`;
