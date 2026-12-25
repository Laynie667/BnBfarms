// ==UserScript==
// @name         BnB Farm — The Farmhand's Deed
// @namespace    bnbfarm
// @version      0.1.0
// @updateURL    https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-deed.user.js
// @downloadURL  https://raw.githubusercontent.com/Laynie667/BnBfarms/main/dist/farmhand-deed.user.js
// @homepageURL  https://github.com/Laynie667/BnBfarms#install
// @description  Rules, contracts and keys that hold: the farm's own. Works anywhere, with or without the farm. (Being built: not for players yet.)
// @author       Laynie & Alexia
// @match        *://*.bondageprojects.elementfx.com/*
// @match        *://bondageprojects.elementfx.com/*
// @match        *://*.bondage-europe.com/*
// @match        *://bondage-europe.com/*
// @match        *://*.bondageprojects.com/*
// @match        *://bondageprojects.com/*
// @match        *://*.bondage-asia.com/*
// @match        *://bondage-asia.com/*
// @match        *://*.bondageeurope.com/*
// @match        *://bondageeurope.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod2) => function __require() {
    return mod2 || (0, cb[__getOwnPropNames(cb)[0]])((mod2 = { exports: {} }).exports, mod2), mod2.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod2, isNodeMode, target) => (target = mod2 != null ? __create(__getProtoOf(mod2)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod2 || !mod2.__esModule ? __defProp(target, "default", { value: mod2, enumerable: true }) : target,
    mod2
  ));

  // node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js
  var require_bcmodsdk = __commonJS({
    "node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js"(exports) {
      "use strict";
      var bcModSdk = function() {
        "use strict";
        const o3 = "1.2.0";
        function e3(o4) {
          alert("Mod ERROR:\n" + o4);
          const e4 = new Error(o4);
          throw console.error(e4), e4;
        }
        const t3 = new TextEncoder();
        function n2(o4) {
          return !!o4 && "object" == typeof o4 && !Array.isArray(o4);
        }
        function r3(o4) {
          const e4 = /* @__PURE__ */ new Set();
          return o4.filter((o5) => !e4.has(o5) && e4.add(o5));
        }
        const i4 = /* @__PURE__ */ new Map(), a3 = /* @__PURE__ */ new Set();
        function c3(o4) {
          a3.has(o4) || (a3.add(o4), console.warn(o4));
        }
        function s3(o4) {
          const e4 = [], t4 = /* @__PURE__ */ new Map(), n3 = /* @__PURE__ */ new Set();
          for (const r5 of f4.values()) {
            const i6 = r5.patching.get(o4.name);
            if (i6) {
              e4.push(...i6.hooks);
              for (const [e5, a4] of i6.patches.entries()) t4.has(e5) && t4.get(e5) !== a4 && c3(`ModSDK: Mod '${r5.name}' is patching function ${o4.name} with same pattern that is already applied by different mod, but with different pattern:
Pattern:
${e5}
Patch1:
${t4.get(e5) || ""}
Patch2:
${a4}`), t4.set(e5, a4), n3.add(r5.name);
            }
          }
          e4.sort((o5, e5) => e5.priority - o5.priority);
          const r4 = function(o5, e5) {
            if (0 === e5.size) return o5;
            let t5 = o5.toString().replaceAll("\r\n", "\n");
            for (const [n4, r5] of e5.entries()) t5.includes(n4) || c3(`ModSDK: Patching ${o5.name}: Patch ${n4} not applied`), t5 = t5.replaceAll(n4, r5);
            return (0, eval)(`(${t5})`);
          }(o4.original, t4);
          let i5 = function(e5) {
            var t5, i6;
            const a4 = null === (i6 = (t5 = m3.errorReporterHooks).hookChainExit) || void 0 === i6 ? void 0 : i6.call(t5, o4.name, n3), c4 = r4.apply(this, e5);
            return null == a4 || a4(), c4;
          };
          for (let t5 = e4.length - 1; t5 >= 0; t5--) {
            const n4 = e4[t5], r5 = i5;
            i5 = function(e5) {
              var t6, i6;
              const a4 = null === (i6 = (t6 = m3.errorReporterHooks).hookEnter) || void 0 === i6 ? void 0 : i6.call(t6, o4.name, n4.mod), c4 = n4.hook.apply(this, [e5, (o5) => {
                if (1 !== arguments.length || !Array.isArray(e5)) throw new Error(`Mod ${n4.mod} failed to call next hook: Expected args to be array, got ${typeof o5}`);
                return r5.call(this, o5);
              }]);
              return null == a4 || a4(), c4;
            };
          }
          return { hooks: e4, patches: t4, patchesSources: n3, enter: i5, final: r4 };
        }
        function l3(o4, e4 = false) {
          let r4 = i4.get(o4);
          if (r4) e4 && (r4.precomputed = s3(r4));
          else {
            let e5 = window;
            const a4 = o4.split(".");
            for (let t4 = 0; t4 < a4.length - 1; t4++) if (e5 = e5[a4[t4]], !n2(e5)) throw new Error(`ModSDK: Function ${o4} to be patched not found; ${a4.slice(0, t4 + 1).join(".")} is not object`);
            const c4 = e5[a4[a4.length - 1]];
            if ("function" != typeof c4) throw new Error(`ModSDK: Function ${o4} to be patched not found`);
            const l4 = function(o5) {
              let e6 = -1;
              for (const n3 of t3.encode(o5)) {
                let o6 = 255 & (e6 ^ n3);
                for (let e7 = 0; e7 < 8; e7++) o6 = 1 & o6 ? -306674912 ^ o6 >>> 1 : o6 >>> 1;
                e6 = e6 >>> 8 ^ o6;
              }
              return ((-1 ^ e6) >>> 0).toString(16).padStart(8, "0").toUpperCase();
            }(c4.toString().replaceAll("\r\n", "\n")), d4 = { name: o4, original: c4, originalHash: l4 };
            r4 = Object.assign(Object.assign({}, d4), { precomputed: s3(d4), router: () => {
            }, context: e5, contextProperty: a4[a4.length - 1] }), r4.router = /* @__PURE__ */ function(o5) {
              return function(...e6) {
                return o5.precomputed.enter.apply(this, [e6]);
              };
            }(r4), i4.set(o4, r4), e5[r4.contextProperty] = r4.router;
          }
          return r4;
        }
        function d3() {
          for (const o4 of i4.values()) o4.precomputed = s3(o4);
        }
        function p3() {
          const o4 = /* @__PURE__ */ new Map();
          for (const [e4, t4] of i4) o4.set(e4, { name: e4, original: t4.original, originalHash: t4.originalHash, sdkEntrypoint: t4.router, currentEntrypoint: t4.context[t4.contextProperty], hookedByMods: r3(t4.precomputed.hooks.map((o5) => o5.mod)), patchedByMods: Array.from(t4.precomputed.patchesSources) });
          return o4;
        }
        const f4 = /* @__PURE__ */ new Map();
        function u4(o4) {
          f4.get(o4.name) !== o4 && e3(`Failed to unload mod '${o4.name}': Not registered`), f4.delete(o4.name), o4.loaded = false, d3();
        }
        function g2(o4, t4) {
          o4 && "object" == typeof o4 || e3("Failed to register mod: Expected info object, got " + typeof o4), "string" == typeof o4.name && o4.name || e3("Failed to register mod: Expected name to be non-empty string, got " + typeof o4.name);
          let r4 = `'${o4.name}'`;
          "string" == typeof o4.fullName && o4.fullName || e3(`Failed to register mod ${r4}: Expected fullName to be non-empty string, got ${typeof o4.fullName}`), r4 = `'${o4.fullName} (${o4.name})'`, "string" != typeof o4.version && e3(`Failed to register mod ${r4}: Expected version to be string, got ${typeof o4.version}`), o4.repository || (o4.repository = void 0), void 0 !== o4.repository && "string" != typeof o4.repository && e3(`Failed to register mod ${r4}: Expected repository to be undefined or string, got ${typeof o4.version}`), null == t4 && (t4 = {}), t4 && "object" == typeof t4 || e3(`Failed to register mod ${r4}: Expected options to be undefined or object, got ${typeof t4}`);
          const i5 = true === t4.allowReplace, a4 = f4.get(o4.name);
          a4 && (a4.allowReplace && i5 || e3(`Refusing to load mod ${r4}: it is already loaded and doesn't allow being replaced.
Was the mod loaded multiple times?`), u4(a4));
          const c4 = (o5) => {
            let e4 = g3.patching.get(o5.name);
            return e4 || (e4 = { hooks: [], patches: /* @__PURE__ */ new Map() }, g3.patching.set(o5.name, e4)), e4;
          }, s4 = (o5, t5) => (...n3) => {
            var i6, a5;
            const c5 = null === (a5 = (i6 = m3.errorReporterHooks).apiEndpointEnter) || void 0 === a5 ? void 0 : a5.call(i6, o5, g3.name);
            g3.loaded || e3(`Mod ${r4} attempted to call SDK function after being unloaded`);
            const s5 = t5(...n3);
            return null == c5 || c5(), s5;
          }, p4 = { unload: s4("unload", () => u4(g3)), hookFunction: s4("hookFunction", (o5, t5, n3) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5), a5 = c4(i6);
            "number" != typeof t5 && e3(`Mod ${r4} failed to hook function '${o5}': Expected priority number, got ${typeof t5}`), "function" != typeof n3 && e3(`Mod ${r4} failed to hook function '${o5}': Expected hook function, got ${typeof n3}`);
            const s5 = { mod: g3.name, priority: t5, hook: n3 };
            return a5.hooks.push(s5), d3(), () => {
              const o6 = a5.hooks.indexOf(s5);
              o6 >= 0 && (a5.hooks.splice(o6, 1), d3());
            };
          }), patchFunction: s4("patchFunction", (o5, t5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5), a5 = c4(i6);
            n2(t5) || e3(`Mod ${r4} failed to patch function '${o5}': Expected patches object, got ${typeof t5}`);
            for (const [n3, i7] of Object.entries(t5)) "string" == typeof i7 ? a5.patches.set(n3, i7) : null === i7 ? a5.patches.delete(n3) : e3(`Mod ${r4} failed to patch function '${o5}': Invalid format of patch '${n3}'`);
            d3();
          }), removePatches: s4("removePatches", (o5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const t5 = l3(o5);
            c4(t5).patches.clear(), d3();
          }), callOriginal: s4("callOriginal", (o5, t5, n3) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to call a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5);
            return Array.isArray(t5) || e3(`Mod ${r4} failed to call a function: Expected args array, got ${typeof t5}`), i6.original.apply(null != n3 ? n3 : globalThis, t5);
          }), getOriginalHash: s4("getOriginalHash", (o5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to get hash: Expected function name string, got ${typeof o5}`);
            return l3(o5).originalHash;
          }) }, g3 = { name: o4.name, fullName: o4.fullName, version: o4.version, repository: o4.repository, allowReplace: i5, api: p4, loaded: true, patching: /* @__PURE__ */ new Map() };
          return f4.set(o4.name, g3), Object.freeze(p4);
        }
        function h2() {
          const o4 = [];
          for (const e4 of f4.values()) o4.push({ name: e4.name, fullName: e4.fullName, version: e4.version, repository: e4.repository });
          return o4;
        }
        let m3;
        const y3 = void 0 === window.bcModSdk ? window.bcModSdk = function() {
          const e4 = { version: o3, apiVersion: 1, registerMod: g2, getModsInfo: h2, getPatchingInfo: p3, errorReporterHooks: Object.seal({ apiEndpointEnter: null, hookEnter: null, hookChainExit: null }) };
          return m3 = e4, Object.freeze(e4);
        }() : (n2(window.bcModSdk) || e3("Failed to init Mod SDK: Name already in use"), 1 !== window.bcModSdk.apiVersion && e3(`Failed to init Mod SDK: Different version already loaded ('1.2.0' vs '${window.bcModSdk.version}')`), window.bcModSdk.version !== o3 && alert(`Mod SDK warning: Loading different but compatible versions ('1.2.0' vs '${window.bcModSdk.version}')
One of mods you are using is using an old version of SDK. It will work for now but please inform author to update`), window.bcModSdk);
        return "undefined" != typeof exports && (Object.defineProperty(exports, "__esModule", { value: true }), exports.default = y3), y3;
      }();
    }
  });

  // deed/src/index.ts
  var import_bondage_club_mod_sdk = __toESM(require_bcmodsdk(), 1);

  // deed/src/game.ts
  var W = window;
  var me = () => W.Player && typeof W.Player.MemberNumber === "number" ? W.Player.MemberNumber : 0;
  var inRoom = () => W.CurrentScreen === "ChatRoom" && typeof W.ServerSend === "function";
  var roomChar = (mn) => (W.ChatRoomCharacter || []).find((c3) => !!c3 && c3.MemberNumber === mn) || null;
  var here = (mn) => inRoom() && !!roomChar(mn);
  var myName = () => {
    const P2 = W.Player || {};
    return String(P2.Nickname || P2.Name || "Somebody").slice(0, 40);
  };
  function nameOf(mn, fallback) {
    const c3 = roomChar(mn);
    if (c3) return String(c3.Nickname || c3.Name || "#" + mn).slice(0, 40);
    return fallback ? String(fallback).slice(0, 40) : "#" + mn;
  }
  var isMember = (v3) => typeof v3 === "number" && Number.isInteger(v3) && v3 > 0 && v3 < 1e9;

  // deed/src/config.ts
  var VERSION = true ? "0.1.0" : "0.0.0";
  var BOT = 260239;
  var PROPRIETORS = [221397, 232922];
  var KEY = "FarmhandDeed";
  var MOD_NAME = "FarmhandDeed";
  var DAY = 864e5;
  var CHECK_DAYS = 30;
  var MAX_DAYS = 30;
  var MAX_KEYS = 10;
  var LEDGER_MAX = 400;
  var ASK_GAP = 5 * 6e4;

  // deed/src/text.ts
  function clip(s3, n2) {
    return String(s3 == null ? "" : s3).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, "").slice(0, n2);
  }
  function oneLine(s3, n2) {
    return clip(s3, n2 * 2).replace(/\s+/g, " ").trim().slice(0, n2);
  }
  function note(text, color) {
    try {
      if (typeof W.ChatRoomSendLocal !== "function" || W.CurrentScreen !== "ChatRoom") return false;
      const d3 = W.document.createElement("div");
      d3.style.cssText = "color:" + (color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : "#c9a35b") + ";white-space:pre-wrap";
      d3.textContent = "\u{1F4DC} " + clip(text, 2e3);
      W.ChatRoomSendLocal(d3.outerHTML);
      return true;
    } catch (e3) {
      return false;
    }
  }

  // deed/src/store.ts
  var KINDS = ["hard", "key", "ask", "safe", "move", "read", "set"];
  var READERS = ["none", "keys", "lovers", "white", "friends", "all"];
  var fresh = () => ({
    v: 1,
    keys: [],
    stock: false,
    stockAt: 0,
    hard: { on: false, since: 0, until: 0, checkAt: 0, ended: 0 },
    wards: {},
    ledger: [],
    readers: "keys",
    themed: false,
    light: false,
    moved: 0,
    win: null
  });
  var num = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, v3)) : d3;
  var obj = (v3) => v3 && typeof v3 === "object" && !Array.isArray(v3) ? v3 : null;
  var T = 4e12;
  function clean(raw) {
    const s3 = fresh(), d3 = obj(raw);
    if (!d3) return s3;
    if (Array.isArray(d3.keys)) s3.keys = [...new Set(d3.keys.filter(isMember))].filter((m3) => m3 !== me()).slice(0, MAX_KEYS);
    s3.stock = d3.stock === true;
    s3.stockAt = num(d3.stockAt, 0, T, 0);
    const H2 = obj(d3.hard);
    if (H2) {
      s3.hard = { on: H2.on === true, since: num(H2.since, 0, T, 0), until: num(H2.until, 0, T, 0), checkAt: num(H2.checkAt, 0, T, 0), ended: num(H2.ended, 0, T, 0) };
      if (s3.hard.until && s3.hard.since && s3.hard.until > Math.max(s3.hard.since, s3.hard.checkAt) + (CHECK_DAYS + 1) * DAY) s3.hard.until = Math.max(s3.hard.since, s3.hard.checkAt) + CHECK_DAYS * DAY;
    }
    const wards2 = obj(d3.wards);
    if (wards2) {
      for (const [k3, v3] of Object.entries(wards2).slice(0, 50)) {
        const x2 = obj(v3);
        if (!/^\d{1,9}$/.test(k3) || !x2) continue;
        s3.wards[k3] = { name: oneLine(x2.name, 40), until: num(x2.until, 0, T, 0), due: num(x2.due, 0, T, 0), seen: num(x2.seen, 0, T, 0), checked: num(x2.checked, 0, T, 0), asked: num(x2.asked, 0, T, 0), deed: x2.deed === true };
      }
    }
    if (Array.isArray(d3.ledger)) {
      s3.ledger = d3.ledger.map(obj).filter((x2) => !!x2).slice(-LEDGER_MAX).map((x2) => ({
        t: num(x2.t, 0, T, 0),
        by: Math.round(num(x2.by, 0, 1e9, 0)),
        k: KINDS.includes(x2.k) ? x2.k : "set",
        what: clip(x2.what, 200)
      }));
    }
    if (READERS.includes(d3.readers)) s3.readers = d3.readers;
    s3.themed = d3.themed === true;
    s3.light = d3.light === true;
    s3.moved = num(d3.moved, 0, T, 0);
    const win = obj(d3.win);
    if (win) s3.win = { x: num(win.x, 0, 1e5, 40), y: num(win.y, 0, 1e5, 40), w: num(win.w, 300, 1e5, 720), h: num(win.h, 240, 1e5, 560) };
    return s3;
  }
  var S = null;
  var saveT;
  var listeners = [];
  var localKey = () => "fdeed-" + me();
  function fromAccount() {
    try {
      const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[KEY];
      if (typeof raw !== "string" || !raw || !W.LZString) return null;
      const txt = W.LZString.decompressFromBase64(raw);
      return txt ? JSON.parse(txt) : null;
    } catch (e3) {
      return null;
    }
  }
  function fromBrowser() {
    try {
      return JSON.parse(String(W.localStorage.getItem(localKey())));
    } catch (e3) {
      return null;
    }
  }
  function load() {
    const acct = fromAccount();
    S = clean(acct || fromBrowser());
    if (!acct && fromBrowser()) save(true);
    return S;
  }
  var st = () => S || load();
  function save(soon) {
    if (saveT) clearTimeout(saveT);
    const go2 = () => {
      if (!S) return;
      try {
        W.localStorage.setItem(localKey(), JSON.stringify(S));
      } catch (e3) {
      }
      try {
        if (W.Player && W.Player.ExtensionSettings && W.LZString && typeof W.ServerPlayerExtensionSettingsSync === "function") {
          W.Player.ExtensionSettings[KEY] = W.LZString.compressToBase64(JSON.stringify(S));
          W.ServerPlayerExtensionSettingsSync(KEY);
        }
      } catch (e3) {
        console.warn("[Deed] couldn't save to your account:", e3);
      }
    };
    if (soon) go2();
    else saveT = setTimeout(go2, 1500);
    changed();
  }
  function onChange(f4) {
    listeners.push(f4);
  }
  function changed() {
    for (const f4 of listeners) {
      try {
        f4();
      } catch (e3) {
      }
    }
  }

  // deed/src/clock.ts
  var serverAt = 0;
  var perfAt = 0;
  var known = false;
  var perf = () => typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
  function heard(t3) {
    if (typeof t3 !== "number" || !isFinite(t3) || t3 < 16e11 || t3 > 4e12) return;
    serverAt = t3;
    perfAt = perf();
    known = true;
  }
  var now = () => known ? serverAt + (perf() - perfAt) : Date.now();
  var serverKnown = () => known;
  function initClock(mod2) {
    try {
      mod2.hookFunction("ServerInfo", 0, (args, next) => {
        try {
          const d3 = args[0];
          heard(d3 && typeof d3 === "object" ? d3.Time : void 0);
        } catch (e3) {
        }
        return next(args);
      });
    } catch (e3) {
      console.warn("[Deed] the server's clock can't be heard:", e3);
    }
  }

  // deed/src/ladder.ts
  var list = (v3) => Array.isArray(v3) ? v3.filter(isMember) : [];
  var ownerOf = () => {
    const o3 = W.Player && W.Player.Ownership;
    const n2 = o3 && o3.MemberNumber;
    return isMember(n2) && n2 !== me() ? n2 : 0;
  };
  var isFarm = (mn) => st().stock && (mn === BOT || PROPRIETORS.includes(mn)) && mn !== me();
  function rankOf(mn) {
    if (!isMember(mn)) return "blocked";
    if (mn === me()) return "self";
    const P2 = W.Player || {};
    if (list(P2.BlackList).includes(mn) || list(P2.GhostList).includes(mn)) return "blocked";
    if (isFarm(mn)) return "farm";
    if (ownerOf() === mn) return "owner";
    if (st().keys.includes(mn)) return "key";
    if ((P2.Lovership || []).some((l3) => l3 && l3.MemberNumber === mn)) return "lover";
    if (list(P2.WhiteList).includes(mn)) return "white";
    if (list(P2.FriendList).includes(mn)) return "friend";
    return "public";
  }
  var RANK_WORDS = {
    self: "you",
    farm: "the farm",
    owner: "your owner",
    key: "a keyholder",
    lover: "your lover",
    white: "on your whitelist",
    friend: "your friend",
    public: "nobody of yours",
    blocked: "on your blacklist"
  };
  var READER_CHOICES = [
    { id: "none", label: "Only my owner and the farm", let: [] },
    { id: "keys", label: "+ my keyholders", let: ["key"] },
    { id: "lovers", label: "+ my lovers", let: ["key", "lover"] },
    { id: "white", label: "+ my whitelist", let: ["key", "lover", "white"] },
    { id: "friends", label: "+ my friends", let: ["key", "lover", "white", "friend"] },
    { id: "all", label: "Anyone but my blacklist", let: ["key", "lover", "white", "friend", "public"] }
  ];
  function canRead(mn) {
    const r3 = rankOf(mn);
    if (r3 === "self" || r3 === "farm" || r3 === "owner") return true;
    if (r3 === "blocked") return false;
    const c3 = READER_CHOICES.find((x2) => x2.id === st().readers) || READER_CHOICES[1];
    return c3.let.includes(r3);
  }

  // shared/protocol.js
  var FARM_MSG = "FarmhandMsg";
  var PROTOCOL = 2;
  function makeMsg(type, data = {}, target) {
    const m3 = { Content: FARM_MSG, Type: "Hidden", Dictionary: { v: PROTOCOL, type, ...data } };
    if (target) m3.Target = target;
    return m3;
  }
  function readMsg(data) {
    if (!data || data.Type !== "Hidden" || data.Content !== FARM_MSG) return null;
    const d3 = data.Dictionary;
    if (!d3 || typeof d3 !== "object" || Array.isArray(d3) || typeof d3.type !== "string") return null;
    return { ...d3, from: data.Sender };
  }

  // deed/src/wire.ts
  function read(data) {
    try {
      const m3 = readMsg(data);
      return m3 && isMember(m3.from) ? m3 : null;
    } catch (e3) {
      return null;
    }
  }
  function sendTo(mn, type, data) {
    try {
      if (!here(mn) || typeof W.ServerSend !== "function") return false;
      W.ServerSend("ChatRoomChat", makeMsg(type, data || {}, mn));
      return true;
    } catch (e3) {
      return false;
    }
  }
  function sendRoom(type, data) {
    try {
      if (W.CurrentScreen !== "ChatRoom" || typeof W.ServerSend !== "function") return false;
      W.ServerSend("ChatRoomChat", makeMsg(type, data || {}));
      return true;
    } catch (e3) {
      return false;
    }
  }
  function beep(mn, text) {
    try {
      if (typeof W.ServerSend !== "function" || !isMember(mn)) return false;
      W.ServerSend("AccountBeep", { MemberNumber: mn, BeepType: "", Message: String(text).slice(0, 900) });
      return true;
    } catch (e3) {
      return false;
    }
  }

  // deed/src/ledger.ts
  function add(by, k3, what, soon) {
    const S3 = st();
    S3.ledger.push({ t: now(), by: isMember(by) ? by : 0, k: k3, what: clip(what, 200) });
    if (S3.ledger.length > LEDGER_MAX) S3.ledger.splice(0, S3.ledger.length - LEDGER_MAX);
    save(soon);
  }
  var entries = () => st().ledger.slice();
  var theirs = {};
  var theirLedger = (mn) => theirs[mn] || null;
  var askedAt = {};
  var askLedger = (mn) => {
    askedAt[mn] = Date.now();
    return sendTo(mn, "deedLedgerAsk", {});
  };
  var wasAsked = (mn) => {
    const t3 = askedAt[mn];
    if (!t3 || Date.now() - t3 > 6e4) return false;
    delete askedAt[mn];
    return true;
  };
  var readAt = {};
  function onLedgerMsg(m3) {
    if (m3.type === "deedLedgerAsk") {
      if (!canRead(m3.from)) {
        sendTo(m3.from, "deedLedgerNo", {});
        return true;
      }
      sendTo(m3.from, "deedLedger", { name: myName(), list: entries().slice(-150) });
      if (m3.from !== me() && now() - (readAt[m3.from] || 0) > 36e5) {
        readAt[m3.from] = now();
        add(m3.from, "read", "read your Ledger");
      }
      return true;
    }
    if (m3.type === "deedLedger") {
      if (!wasAsked(m3.from)) return true;
      const list2 = Array.isArray(m3.list) ? m3.list : [];
      theirs[m3.from] = { at: now(), name: oneLine(m3.name, 40), no: false, list: list2.slice(-150).map((x2) => {
        const o3 = x2 && typeof x2 === "object" ? x2 : {};
        return { t: typeof o3.t === "number" && isFinite(o3.t) ? o3.t : 0, by: isMember(o3.by) ? o3.by : 0, k: typeof o3.k === "string" ? o3.k : "set", what: clip(o3.what, 200) };
      }) };
      changed();
      return true;
    }
    if (m3.type === "deedLedgerNo") {
      if (wasAsked(m3.from)) {
        theirs[m3.from] = { at: now(), name: "", list: [], no: true };
        changed();
      }
      return true;
    }
    return false;
  }

  // deed/src/peers.ts
  var peers = {};
  var runsDeed = (mn) => !!peers[mn] && here(mn);
  var deedVer = (mn) => peers[mn] ? peers[mn].ver : "";
  var hi = () => sendRoom("deedHi", { ver: VERSION });
  function onPeerMsg(m3) {
    if (m3.type !== "deedHi") return false;
    const was = peers[m3.from];
    peers[m3.from] = { ver: oneLine(m3.ver, 20), at: Date.now() };
    if (!m3.re) sendTo(m3.from, "deedHi", { ver: VERSION, re: 1 });
    if (!was || was.ver !== peers[m3.from].ver) changed();
    return true;
  }
  function initPeers(mod2, after) {
    try {
      mod2.hookFunction("ChatRoomSync", 11, (args, next) => {
        const r3 = next(args);
        setTimeout(() => {
          try {
            hi();
            after();
          } catch (e3) {
          }
        }, 1500);
        return r3;
      });
    } catch (e3) {
    }
  }

  // deed/src/parts.ts
  function disp() {
    try {
      const D3 = W.FarmhandDispensary, p3 = D3 && typeof D3.deedPart === "function" ? D3.deedPart() : null;
      return p3 && typeof p3.letOut === "function" && typeof p3.mirror === "function" ? p3 : null;
    } catch (e3) {
      return null;
    }
  }
  function companion() {
    try {
      const C2 = W.FarmhandCompanion;
      return C2 && typeof C2.hardPrefs === "function" && typeof C2.setHardPrefs === "function" ? C2 : null;
    } catch (e3) {
      return null;
    }
  }

  // deed/src/ring.ts
  var hardOn = () => st().hard.on;
  function keyholders() {
    const out = [], o3 = ownerOf();
    if (o3) out.push(o3);
    if (st().stock) {
      for (const p3 of PROPRIETORS) if (p3 !== me() && !out.includes(p3)) out.push(p3);
    }
    for (const k3 of st().keys) if (k3 !== me() && !out.includes(k3)) out.push(k3);
    return out;
  }
  var isKey = (mn) => isMember(mn) && keyholders().includes(mn);
  function dueAt() {
    const H2 = st().hard;
    return H2.until ? H2.until : (H2.checkAt || H2.since || now()) + CHECK_DAYS * DAY;
  }
  var hardState = () => hardOn() ? { on: true, until: st().hard.until, due: dueAt() } : null;
  var who = (mn) => mn === me() ? "you" : nameOf(mn, st().wards[mn] ? st().wards[mn].name : "");
  var days = (n2) => n2 + " day" + (n2 === 1 ? "" : "s");
  var clampDays = (v3) => Math.max(0, Math.min(MAX_DAYS, Math.round(Number(v3) || 0)));
  function mirror() {
    try {
      const D3 = disp();
      if (D3) {
        const H2 = st().hard;
        D3.mirror({ on: H2.on, since: H2.since, until: H2.until, checkAt: H2.checkAt, keys: st().keys.slice() });
      }
    } catch (e3) {
    }
  }
  var onHard = () => {
  };
  function whenHardChanges(f4) {
    onHard = f4;
  }
  function hardChanged() {
    mirror();
    announce();
    try {
      onHard();
    } catch (e3) {
    }
  }
  function addKey(v3) {
    const mn = Math.round(Number(v3));
    if (hardOn()) return { ok: false, why: "locked" };
    if (!isMember(mn)) return { ok: false, why: "number" };
    if (mn === me()) return { ok: false, why: "self" };
    const S3 = st();
    if (S3.keys.includes(mn) || keyholders().includes(mn)) return { ok: false, why: "already" };
    if (S3.keys.length >= MAX_KEYS) return { ok: false, why: "full" };
    S3.keys.push(mn);
    add(me(), "key", "added " + who(mn) + " (" + mn + ") as a keyholder");
    mirror();
    return { ok: true };
  }
  function removeKey(v3) {
    if (hardOn()) return { ok: false, why: "locked" };
    const S3 = st(), mn = Number(v3), i4 = S3.keys.indexOf(mn);
    if (i4 < 0) return { ok: false, why: "none" };
    S3.keys.splice(i4, 1);
    add(me(), "key", "took " + who(mn) + " (" + mn + ") off your keyholders");
    mirror();
    return { ok: true };
  }
  function lock(d3) {
    if (hardOn()) return { ok: false, why: "on" };
    if (!keyholders().length) return { ok: false, why: "nokey" };
    const t3 = now(), n2 = clampDays(d3), S3 = st();
    S3.hard = { on: true, since: t3, until: n2 ? t3 + n2 * DAY : 0, checkAt: t3, ended: S3.hard.ended };
    add(me(), "hard", n2 ? "locked in for " + days(n2) : "locked in with no end date", true);
    note("\u{1F512} Hardcore's on. " + (n2 ? "It ends in " + days(n2) + "." : "With no end date, it lets go after " + CHECK_DAYS + " days without a keyholder checkin' in.") + " Your keyholders: " + keyholders().map(who).join(", ") + ".");
    hardChanged();
    return { ok: true };
  }
  function unlock(by, why) {
    if (!hardOn()) return false;
    const H2 = st().hard;
    H2.on = false;
    H2.until = 0;
    H2.ended = now();
    add(by, "hard", "hardcore off: " + why, true);
    note("\u{1F513} Hardcore's off (" + why + "). Your settings are yours again, and so is your safeword.");
    hardChanged();
    return true;
  }
  function checkIn(by) {
    if (!hardOn() || !isKey(by)) return false;
    const H2 = st().hard, t3 = now(), last = H2.checkAt;
    H2.checkAt = t3;
    if (t3 - last > DAY) add(by, "key", "checked in");
    else save();
    mirror();
    return true;
  }
  function tick() {
    if (!hardOn() || !serverKnown()) return;
    const H2 = st().hard, t3 = now();
    if (H2.until && t3 >= H2.until) unlock(me(), "the end date came");
    else if (!H2.until && t3 - (H2.checkAt || H2.since || t3) >= CHECK_DAYS * DAY) unlock(0, CHECK_DAYS + " days without a keyholder checkin' in");
  }
  var askedAt2 = 0;
  function askOut() {
    if (!hardOn()) return 0;
    const t3 = Date.now(), keys = keyholders(), name = myName();
    if (t3 - askedAt2 < ASK_GAP) {
      note("\u{1F5DD}\uFE0F Your keyholders have already been asked. Hardcore holds till one of them lets you out.");
      return 0;
    }
    askedAt2 = t3;
    let n2 = 0;
    for (const k3 of keys) {
      if (sendTo(k3, runsDeed(k3) ? "deedAsk" : "dispAsk", { name })) n2++;
      else if (beep(k3, "\u{1F5DD}\uFE0F " + name + " (" + me() + ") is askin' to be let out of hardcore. With The Farmhand's Deed: open it, Key ring. With the Dispensary: its page, Keys you hold. With the Companion: /keys letout " + me() + ".")) n2++;
    }
    add(me(), "ask", "asked to be let out");
    note("\u{1F5DD}\uFE0F Hardcore holds. " + (n2 ? "Your keyholders have been asked to let you out: " + keys.map(who).join(", ") + "." : "None of your keyholders could be reached just now."));
    return n2;
  }
  function announce() {
    const keys = keyholders(), H2 = st().hard;
    for (const k3 of keys) {
      if (!here(k3)) continue;
      sendTo(k3, runsDeed(k3) ? "deedHard" : "dispHard", { on: H2.on, until: H2.until, due: H2.on ? dueAt() : 0, keys, name: myName() });
    }
  }
  function stateFor() {
    let extra = {};
    try {
      const D3 = disp();
      if (D3) extra = D3.keyState() || {};
    } catch (e3) {
      extra = {};
    }
    let comp = null;
    try {
      const C2 = companion();
      comp = C2 ? C2.hardPrefs() : null;
    } catch (e3) {
      comp = null;
    }
    return Object.assign({}, extra, { until: st().hard.until, due: dueAt(), companion: comp });
  }
  function answer(by, proto, type) {
    if (proto === "beep") return;
    const deed = proto === "deed";
    if (type === "state") sendTo(by, deed ? "deedKeyState" : "dispKeyState", stateFor());
    else sendTo(by, deed ? "deedHard" : "dispHard", { on: hardOn(), until: st().hard.until, due: hardOn() ? dueAt() : 0, keys: keyholders(), name: myName() });
  }
  function onKey(by, m3, proto) {
    if (!isKey(by) || !m3) return false;
    const H2 = st().hard, nm = who(by), act = String(m3.do || "");
    if (act === "check") {
      if (checkIn(by)) answer(by, proto, "hard");
      return true;
    }
    if (!hardOn()) return false;
    if (act === "state") {
      answer(by, proto, "state");
      checkIn(by);
      return true;
    }
    if (act === "letout") {
      const said = [];
      try {
        const D3 = disp();
        if (D3) {
          const n2 = D3.letOut(by);
          said.push(n2 + " dose" + (n2 === 1 ? "" : "s") + " lifted");
        }
      } catch (e3) {
      }
      add(by, "key", "let you out" + (said.length ? " (" + said.join(", ") + ")" : ""), true);
      note("\u{1F5DD}\uFE0F " + nm + " let you out: whatever was holdin' you is lifted. Hardcore itself stays on.");
      checkIn(by);
      changed();
      return true;
    }
    if (act === "end") {
      checkIn(by);
      return unlock(by, "ended by " + nm);
    }
    if (act === "extend") {
      const n2 = clampDays(m3.days), t3 = now();
      H2.until = n2 ? t3 + n2 * DAY : 0;
      H2.checkAt = t3;
      add(by, "hard", n2 ? "set the end to " + days(n2) + " from now" : "took the end date away", true);
      note("\u{1F5DD}\uFE0F " + nm + " " + (n2 ? "set your hardcore to end in " + days(n2) + "." : "took your end date away. A keyholder checks in every " + CHECK_DAYS + " days instead."));
      hardChanged();
      return true;
    }
    if (act === "set") {
      const said = [];
      try {
        const D3 = disp();
        if (D3) said.push(...D3.keySet(by, m3));
      } catch (e3) {
      }
      try {
        const C2 = companion();
        const want = m3.companion;
        if (C2 && want && typeof want === "object") said.push(...C2.setHardPrefs(want));
      } catch (e3) {
      }
      if (!said.length) return true;
      add(by, "set", "changed " + said.join(", "), true);
      note("\u{1F5DD}\uFE0F " + nm + " changed your settings: " + said.join("; ") + ".");
      checkIn(by);
      answer(by, proto, "state");
      return true;
    }
    return false;
  }
  var wards = () => st().wards;
  var wardStates = {};
  function onWardHard(from, m3, deed) {
    const keys = Array.isArray(m3.keys) ? m3.keys : [];
    const w3 = wards();
    if (!keys.includes(me()) || !m3.on) {
      if (w3[from]) {
        delete w3[from];
        save();
      }
      return;
    }
    const was = w3[from], t3 = now();
    w3[from] = { name: oneLine(m3.name, 40), until: Number(m3.until) || 0, due: Number(m3.due) || 0, seen: t3, checked: was ? was.checked : 0, asked: was ? was.asked : 0, deed };
    save();
    if (!was || t3 - (was.checked || 0) > 36e5) {
      w3[from].checked = t3;
      keyDo(from, "check");
    }
  }
  function onWardAsk(from) {
    const w3 = wards()[from];
    if (!w3) return;
    w3.asked = now();
    save();
    note("\u{1F5DD}\uFE0F " + who(from) + " is askin' to be let out of hardcore. Open the Deed (Key ring, Keys you hold) to let them out.");
  }
  function keyDo(mn, what, data) {
    const w3 = wards()[mn], deed = runsDeed(mn) || !!(w3 && w3.deed);
    if (sendTo(mn, deed ? "deedKey" : "dispKey", Object.assign({ do: what }, data || {}))) return "room";
    const words = { check: "checked in on your hardcore", letout: "let you out", end: "ended your hardcore" };
    if (!words[what]) return null;
    return beep(mn, "\u{1F5DD}\uFE0F " + myName() + " " + words[what] + ". [fd:" + what + "]") ? "beep" : null;
  }
  function initRing(mod2, more) {
    try {
      mod2.hookFunction("ChatRoomMessage", 11, (args, next) => {
        try {
          const data = args[0];
          if (data && data.Type === "Hidden" && data.Sender !== me()) {
            const m3 = read(data);
            if (m3) {
              if (m3.type === "deedKey" || m3.type === "dispKey") onKey(m3.from, m3, m3.type === "deedKey" ? "deed" : "disp");
              else if (m3.type === "deedHard" || m3.type === "dispHard") onWardHard(m3.from, m3, m3.type === "deedHard");
              else if (m3.type === "deedKeyState" || m3.type === "dispKeyState") {
                if (wards()[m3.from]) {
                  wardStates[m3.from] = m3;
                  changed();
                }
              } else if (m3.type === "deedAsk" || m3.type === "dispAsk") onWardAsk(m3.from);
              else more(m3);
            }
          }
        } catch (e3) {
          console.warn("[Deed] a message:", e3);
        }
        return next(args);
      });
    } catch (e3) {
      console.warn("[Deed] keyholders can't reach you:", e3);
    }
    try {
      mod2.hookFunction("ServerAccountBeep", 11, (args, next) => {
        try {
          const d3 = args[0], t3 = d3 && typeof d3.Message === "string" ? /\s*\[fd:(check|letout|end)\]\s*$/.exec(d3.Message) : null;
          if (d3 && t3) {
            if (isKey(d3.MemberNumber)) onKey(d3.MemberNumber, { do: t3[1] }, "beep");
            d3.Message = d3.Message.slice(0, t3.index);
          }
        } catch (e3) {
        }
        return next(args);
      });
    } catch (e3) {
    }
  }
  var _resetAsk = () => {
    askedAt2 = 0;
  };

  // deed/src/farm.ts
  var sig = "";
  var at = 0;
  function hello(force) {
    if (!here(BOT)) return false;
    const s3 = JSON.stringify([hardOn(), hardOn() ? Math.floor(dueAt() / 36e5) : 0, hardOn() ? keyholders() : []]);
    if (!force && s3 === sig && Date.now() - at < 30 * 6e4) return false;
    sig = s3;
    at = Date.now();
    return sendTo(BOT, "deedHello", { ver: VERSION, hard: hardOn(), due: hardOn() ? dueAt() : 0, keys: hardOn() ? keyholders() : [] });
  }
  function onFarmMsg(m3) {
    if (m3.from !== BOT || m3.type !== "deedWelcome") return false;
    const S3 = st(), stock = m3.stock === true;
    S3.stockAt = now();
    if (stock !== S3.stock) {
      S3.stock = stock;
      add(BOT, "set", stock ? "the farm has you on its books: the proprietors hold a key to you" : "you're off the farm's books: the proprietors don't hold your key any more", true);
      note(stock ? "\u{1F33E} You're on the farm's books, so the farm's proprietors hold a key to you too." : "\u{1F33E} You're off the farm's books: the proprietors don't hold a key to you any more.");
      announce();
    } else save();
    return true;
  }

  // deed/src/safeword.ts
  function safeword(from) {
    if (hardOn()) {
      add(me(), "safe", from === "game" ? "used the game's safeword: your body's free, and hardcore asks your keyholders" : "said the safeword in the Deed: hardcore asks your keyholders");
      askOut();
      return;
    }
    add(me(), "safe", from === "game" ? "used the game's safeword" : "said the safeword in the Deed");
    if (from === "deed") note("\u{1F54A}\uFE0F Nothin' in your Deed holds you just now. The game's own safeword frees your body any time.");
  }
  function initSafeword(mod2) {
    for (const f4 of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
      try {
        mod2.hookFunction(f4, 0, (args, next) => {
          const r3 = next(args);
          try {
            safeword("game");
          } catch (e3) {
          }
          return r3;
        });
      } catch (e3) {
      }
    }
  }

  // deed/src/migrate.ts
  var T2 = 4e12;
  var num2 = (v3, lo, hi2) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, v3)) : 0;
  function readDispensary() {
    try {
      const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings.FarmhandDispensary;
      if (typeof raw !== "string" || !raw || !W.LZString) return null;
      const txt = W.LZString.decompressFromBase64(raw), d3 = txt ? JSON.parse(txt) : null;
      if (!d3 || typeof d3 !== "object") return null;
      const H2 = d3.hard && typeof d3.hard === "object" ? d3.hard : {};
      const out = {
        keys: Array.isArray(d3.keys) ? [...new Set(d3.keys.filter(isMember))].slice(0, MAX_KEYS) : [],
        stock: d3.stock === true,
        hard: {
          on: H2.on === true,
          since: num2(H2.since, 0, T2),
          until: num2(H2.until, 0, T2),
          checkAt: num2(H2.checkAt, 0, T2),
          log: Array.isArray(H2.log) ? H2.log.filter((l3) => !!l3 && typeof l3 === "object").slice(-50).map((l3) => ({ t: num2(l3.t, 0, T2), by: Math.round(num2(l3.by, 0, 1e9)), what: clip(l3.what, 200) })) : []
        },
        wards: {}
      };
      if (d3.wards && typeof d3.wards === "object") {
        for (const [k3, x2] of Object.entries(d3.wards).slice(0, 50)) {
          if (!/^\d{1,9}$/.test(k3) || !x2 || typeof x2 !== "object") continue;
          const o3 = x2;
          out.wards[k3] = { name: oneLine(o3.name, 40), until: num2(o3.until, 0, T2), due: num2(o3.due, 0, T2), seen: num2(o3.seen, 0, T2), checked: num2(o3.checked, 0, T2), asked: num2(o3.asked, 0, T2) };
        }
      }
      return out;
    } catch (e3) {
      return null;
    }
  }
  function takeOver() {
    const S3 = st(), D3 = readDispensary(), said = [];
    const first = !S3.moved;
    if (D3 && first) {
      let n2 = 0;
      for (const k3 of D3.keys) if (k3 !== me() && !S3.keys.includes(k3) && S3.keys.length < MAX_KEYS) {
        S3.keys.push(k3);
        n2++;
      }
      if (n2) said.push(n2 + " keyholder" + (n2 === 1 ? "" : "s"));
      let w3 = 0;
      for (const [k3, x2] of Object.entries(D3.wards)) if (!S3.wards[k3]) {
        S3.wards[k3] = Object.assign({}, x2, { deed: false });
        w3++;
      }
      if (w3) said.push(w3 + " key" + (w3 === 1 ? "" : "s") + " you hold");
      if (D3.stock && !S3.stock) {
        S3.stock = true;
        said.push("your place on the farm's books");
      }
    }
    if (D3 && D3.hard.on && !S3.hard.on && D3.hard.since > S3.hard.ended && D3.hard.since > S3.hard.since) {
      const H2 = D3.hard, t3 = now();
      const until = H2.until ? Math.min(H2.until, Math.max(H2.since, H2.checkAt) + CHECK_DAYS * DAY) : 0;
      if (!(until && until <= t3)) {
        S3.hard = { on: true, since: H2.since, until, checkAt: H2.checkAt || H2.since, ended: S3.hard.ended };
        for (const l3 of H2.log) S3.ledger.push({ t: l3.t, by: l3.by, k: "move", what: "(Dispensary) " + l3.what });
        S3.ledger.sort((a3, b2) => a3.t - b2.t);
        said.push("your hardcore" + (until ? ", endin' on the same date" : ", with no end date"));
      }
    }
    if (first) S3.moved = now();
    if (said.length) add(me(), "move", "brought over from the Dispensary: " + said.join(", "), true);
    else if (first) save(true);
    return said;
  }

  // node_modules/preact/dist/preact.module.js
  var n;
  var l;
  var u;
  var t;
  var i;
  var r;
  var o;
  var e;
  var f;
  var c;
  var a;
  var s;
  var h;
  var p;
  var v;
  var y;
  var d = {};
  var w = [];
  var _ = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;
  var g = Array.isArray;
  function m(n2, l3) {
    for (var u4 in l3) n2[u4] = l3[u4];
    return n2;
  }
  function b(n2) {
    n2 && n2.parentNode && n2.parentNode.removeChild(n2);
  }
  function k(l3, u4, t3) {
    var i4, r3, o3, e3 = {};
    for (o3 in u4) "key" == o3 ? i4 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
    if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
    return x(l3, e3, i4, r3, null);
  }
  function x(n2, t3, i4, r3, o3) {
    var e3 = { type: n2, props: t3, key: i4, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
    return null == o3 && null != l.vnode && l.vnode(e3), e3;
  }
  function S2(n2) {
    return n2.children;
  }
  function C(n2, l3) {
    this.props = n2, this.context = l3;
  }
  function $(n2, l3) {
    if (null == l3) return n2.__ ? $(n2.__, n2.__i + 1) : null;
    for (var u4; l3 < n2.__k.length; l3++) if (null != (u4 = n2.__k[l3]) && null != u4.__e) return u4.__e;
    return "function" == typeof n2.type ? $(n2) : null;
  }
  function I(n2) {
    if (n2.__P && n2.__d) {
      var u4 = n2.__v, t3 = u4.__e, i4 = [], r3 = [], o3 = m({}, u4);
      o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n2.__P, o3, u4, n2.__n, n2.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i4, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i4, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
    }
  }
  function P(n2) {
    if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l3) {
      if (null != l3 && null != l3.__e) return n2.__e = n2.__c.base = l3.__e;
    }), P(n2);
  }
  function A(n2) {
    (!n2.__d && (n2.__d = true) && i.push(n2) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
  }
  function H() {
    try {
      for (var n2, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n2 = i.shift(), l3 = i.length, I(n2);
    } finally {
      i.length = H.__r = 0;
    }
  }
  function L(n2, l3, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h2, p3, v3, y3, _2, g2 = t3 && t3.__k || w, m3 = l3.length;
    for (f4 = T3(u4, l3, g2, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h2 = -1 != p3.__i && g2[p3.__i] || d, p3.__i = s3, _2 = q(n2, p3, h2, i4, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h2.ref != p3.ref && (h2.ref && J(h2.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n2), h2.__e && (h2.__e = null)) : "function" == typeof p3.type && void 0 !== _2 ? f4 = _2 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
    return u4.__e = y3, f4;
  }
  function T3(n2, l3, u4, t3, i4) {
    var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h2 = 0;
    for (n2.__k = new Array(i4), r3 = 0; r3 < i4; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S2, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h2, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i4 > a3 ? h2-- : i4 < a3 && h2++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h2-- : c3 == f4 + 1 ? h2++ : (c3 > f4 ? h2-- : h2++, o3.__u |= 4))) : n2.__k[r3] = null;
    if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
    return t3;
  }
  function j(n2, l3, u4) {
    var t3, i4;
    if ("function" == typeof n2.type) {
      for (t3 = n2.__k, i4 = 0; t3 && i4 < t3.length; i4++) t3[i4] && (t3[i4].__ = n2, l3 = j(t3[i4], l3, u4));
      return l3;
    }
    n2.__e != l3 && (l3 && n2.type && !l3.parentNode && (l3 = $(n2)), l3 = u4.insertBefore(n2.__e, l3 || null));
    do {
      l3 = l3 && l3.nextSibling;
    } while (null != l3 && 8 == l3.nodeType);
    return l3;
  }
  function O(n2, l3, u4, t3) {
    var i4, r3, o3, e3 = n2.key, f4 = n2.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
    if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
    if (t3 > (a3 ? 1 : 0)) {
      for (i4 = u4 - 1, r3 = u4 + 1; i4 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i4 >= 0 ? i4-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
    }
    return -1;
  }
  function z(n2, l3, u4) {
    "-" == l3[0] ? n2.setProperty(l3, null == u4 ? "" : u4) : n2[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
  }
  function N(n2, l3, u4, t3, i4) {
    var r3, o3;
    n: if ("style" == l3) if ("string" == typeof u4) n2.style.cssText = u4;
    else {
      if ("string" == typeof t3 && (n2.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n2.style, l3, "");
      if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n2.style, l3, u4[l3]);
    }
    else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n2 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n2.l || (n2.l = {}), n2.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n2.addEventListener(l3, r3 ? v : p, r3)) : n2.removeEventListener(l3, r3 ? v : p, r3);
    else {
      if ("http://www.w3.org/2000/svg" == i4) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n2) try {
        n2[l3] = null == u4 ? "" : u4;
        break n;
      } catch (n3) {
      }
      "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n2.removeAttribute(l3) : n2.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
    }
  }
  function V(n2) {
    return function(u4) {
      if (this.l) {
        var t3 = this.l[u4.type + n2];
        if (null == u4[c]) u4[c] = h++;
        else if (u4[c] < t3[a]) return;
        return t3(l.event ? l.event(u4) : u4);
      }
    };
  }
  function q(n2, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h2, p3, v3, y3, d3, _2, k3, x2, M, I2, P2, A2, H2, T4, j3, F = u4.type;
    if (void 0 !== u4.constructor) return null;
    128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
    n: if ("function" == typeof F) {
      h2 = e3.length;
      try {
        if (x2 = u4.props, M = F.prototype && F.prototype.render, I2 = (s3 = F.contextType) && i4[s3.__c], P2 = s3 ? I2 ? I2.props.value : s3.__ : i4, t3.__c ? k3 = (p3 = u4.__c = t3.__c).__ = p3.__E : (M ? u4.__c = p3 = new F(x2, P2) : (u4.__c = p3 = new C(x2, P2), p3.constructor = F, p3.render = Q), I2 && I2.sub(p3), p3.state || (p3.state = {}), p3.__n = i4, v3 = p3.__d = true, p3.__h = [], p3._sb = []), M && null == p3.__s && (p3.__s = p3.state), M && null != F.getDerivedStateFromProps && (p3.__s == p3.state && (p3.__s = m({}, p3.__s)), m(p3.__s, F.getDerivedStateFromProps(x2, p3.__s))), y3 = p3.props, d3 = p3.state, p3.__v = u4, v3) M && null == F.getDerivedStateFromProps && null != p3.componentWillMount && p3.componentWillMount(), M && null != p3.componentDidMount && p3.__h.push(p3.componentDidMount);
        else {
          if (M && null == F.getDerivedStateFromProps && x2 !== y3 && null != p3.componentWillReceiveProps && p3.componentWillReceiveProps(x2, P2), u4.__v == t3.__v || !p3.__e && null != p3.shouldComponentUpdate && false === p3.shouldComponentUpdate(x2, p3.__s, P2)) {
            u4.__v != t3.__v && (p3.props = x2, p3.state = p3.__s, p3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n3) {
              n3 && (n3.__ = u4);
            }), w.push.apply(p3.__h, p3._sb), p3._sb = [], p3.__h.length && e3.push(p3), f4 = $(t3);
            break n;
          }
          null != p3.componentWillUpdate && p3.componentWillUpdate(x2, p3.__s, P2), M && null != p3.componentDidUpdate && p3.__h.push(function() {
            p3.componentDidUpdate(y3, d3, _2);
          });
        }
        if (p3.context = P2, p3.props = x2, p3.__P = n2, p3.__e = false, A2 = l.__r, H2 = 0, M) p3.state = p3.__s, p3.__d = false, A2 && A2(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
        else do {
          p3.__d = false, A2 && A2(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
        } while (p3.__d && ++H2 < 25);
        p3.state = p3.__s, null != p3.getChildContext && (i4 = m(m({}, i4), p3.getChildContext())), M && !v3 && null != p3.getSnapshotBeforeUpdate && (_2 = p3.getSnapshotBeforeUpdate(y3, d3)), T4 = null != s3 && s3.type === S2 && null == s3.key ? E(s3.props.children) : s3, f4 = L(n2, g(T4) ? T4 : [T4], u4, t3, i4, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
      } catch (n3) {
        if (e3.length = h2, u4.__v = null, c3 || null != o3) {
          if (n3.then) {
            for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
            null != o3 && (o3[o3.indexOf(f4)] = null), u4.__e = f4;
          } else if (null != o3) for (j3 = o3.length; j3--; ) b(o3[j3]);
        } else u4.__e = t3.__e;
        null == u4.__k && (u4.__k = t3.__k || []), n3.then || B(u4), l.__e(n3, u4, t3);
      }
    } else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i4, r3, o3, e3, c3, a3);
    return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
  }
  function B(n2) {
    n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B));
  }
  function D(n2, u4, t3) {
    for (var i4 = 0; i4 < t3.length; i4++) J(t3[i4], t3[++i4], t3[++i4]);
    l.__c && l.__c(u4, n2), n2.some(function(u5) {
      try {
        n2 = u5.__h, u5.__h = [], n2.some(function(n3) {
          n3.call(u5);
        });
      } catch (n3) {
        l.__e(n3, u5.__v);
      }
    });
  }
  function E(n2) {
    return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m({}, n2);
  }
  function G(u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h2, p3, v3, y3, w3, _2, m3 = i4.props || d, k3 = t3.props, x2 = t3.type;
    if ("svg" == x2 ? o3 = "http://www.w3.org/2000/svg" : "math" == x2 ? o3 = "http://www.w3.org/1998/Math/MathML" : o3 || (o3 = "http://www.w3.org/1999/xhtml"), null != e3) {
      for (s3 = 0; s3 < e3.length; s3++) if ((y3 = e3[s3]) && "setAttribute" in y3 == !!x2 && (x2 ? y3.localName == x2 : 3 == y3.nodeType)) {
        u4 = y3, e3[s3] = null;
        break;
      }
    }
    if (null == u4) {
      if (null == x2) return document.createTextNode(k3);
      u4 = document.createElementNS(o3, x2, k3.is && k3), c3 && (l.__m && l.__m(t3, e3), c3 = false), e3 = null;
    }
    if (null == x2) m3 === k3 || c3 && u4.data == k3 || (u4.data = k3);
    else {
      if (e3 = "textarea" == x2 && null != k3.defaultValue ? null : e3 && n.call(u4.childNodes), !c3 && null != e3) for (m3 = {}, s3 = 0; s3 < u4.attributes.length; s3++) m3[(y3 = u4.attributes[s3]).name] = y3.value;
      for (s3 in m3) y3 = m3[s3], "dangerouslySetInnerHTML" == s3 ? p3 = y3 : "children" == s3 || s3 in k3 || "value" == s3 && "defaultValue" in k3 || "checked" == s3 && "defaultChecked" in k3 || N(u4, s3, null, y3, o3);
      for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h2 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _2 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
      if (h2) c3 || p3 && (h2.__html == p3.__html || h2.__html == u4.innerHTML) || (u4.innerHTML = h2.__html), t3.__k = [];
      else if (p3 && (u4.innerHTML = ""), L("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i4, r3, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i4.__k && $(i4, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
      c3 && "textarea" != x2 || (s3 = "value", "progress" == x2 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x2 && !w3 || "option" == x2 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _2 && _2 != u4[s3] && N(u4, s3, _2, m3[s3], o3));
    }
    return u4;
  }
  function J(n2, u4, t3) {
    try {
      if ("function" == typeof n2) {
        var i4 = "function" == typeof n2.__u;
        i4 && n2.__u(), i4 && null == u4 || (n2.__u = n2(u4));
      } else n2.current = u4;
    } catch (n3) {
      l.__e(n3, t3);
    }
  }
  function K(n2, u4, t3) {
    var i4, r3;
    if (l.unmount && l.unmount(n2), (i4 = n2.ref) && (i4.current && i4.current != n2.__e || J(i4, null, u4)), null != (i4 = n2.__c)) {
      if (i4.componentWillUnmount) try {
        i4.componentWillUnmount();
      } catch (n3) {
        l.__e(n3, u4);
      }
      i4.base = i4.__P = i4.__n = null;
    }
    if (i4 = n2.__k) for (r3 = 0; r3 < i4.length; r3++) i4[r3] && K(i4[r3], u4, t3 || "function" != typeof n2.type);
    t3 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
  }
  function Q(n2, l3, u4) {
    return this.constructor(n2, u4);
  }
  function R(u4, t3, i4) {
    var r3, o3, e3, f4;
    t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i4) ? null : i4 && i4.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i4 || t3).__k = k(S2, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i4 ? [i4] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i4 ? i4 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
  }
  n = w.slice, l = { __e: function(n2, l3, u4, t3) {
    for (var i4, r3, o3; l3 = l3.__; ) if ((i4 = l3.__c) && !i4.__) try {
      if ((r3 = i4.constructor) && null != r3.getDerivedStateFromError && (i4.setState(r3.getDerivedStateFromError(n2)), o3 = i4.__d), null != i4.componentDidCatch && (i4.componentDidCatch(n2, t3 || {}), o3 = i4.__d), o3) return i4.__E = i4;
    } catch (l4) {
      n2 = l4;
    }
    throw n2;
  } }, u = 0, t = function(n2) {
    return null != n2 && void 0 === n2.constructor;
  }, C.prototype.setState = function(n2, l3) {
    var u4;
    u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n2 && (n2 = n2(m({}, u4), this.props)), n2 && m(u4, n2), null != n2 && this.__v && (l3 && this._sb.push(l3), A(this));
  }, C.prototype.forceUpdate = function(n2) {
    this.__v && (this.__e = true, n2 && this.__h.push(n2), A(this));
  }, C.prototype.render = S2, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = function(n2, l3) {
    return n2.__v.__b - l3.__v.__b;
  }, H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

  // deed/src/ui/theme.ts
  var CSS = `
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
.tile.later small:after{content:" \xB7 later";color:var(--a)}
.foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--l);margin-top:16px;padding-top:12px}
.foot .info{flex:1;min-width:180px;color:var(--m);font-size:12px}
.card{background:var(--c);border:1px solid var(--l);border-radius:10px;padding:12px 14px;margin:0 0 12px}
.card.warn{border-color:var(--bad)}
.card.gold{border-color:var(--a)}
.btn{background:var(--c);border:1px solid var(--l);color:var(--t);border-radius:8px;padding:7px 13px;font:inherit;font-weight:600;cursor:pointer;margin:0 6px 6px 0;min-height:34px}
.btn:hover,.btn:focus-visible{border-color:var(--a)}
.btn.acc{background:var(--a);border-color:var(--a);color:var(--on-a)}
.btn.bad{border-color:var(--bad)}
.btn[disabled]{opacity:.45;cursor:not-allowed}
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
.say.bad{color:var(--bad)}
.ledger li{align-items:baseline}
.ledger .when{color:var(--m);font-size:12px;width:118px;flex:none}
.ledger .what{flex:1;min-width:160px}
a{color:var(--a);text-underline-offset:2px}a:hover{color:var(--t)}
.big{font-size:40px;line-height:1;margin-bottom:8px}
@media (max-width:520px){main{padding:12px}.bar .where{display:none}.ledger .when{width:auto}.ledger .what{flex-basis:100%}}
`;

  // deed/src/ui/nav.ts
  var MENU = { id: "menu", title: "Main menu" };
  var ui = { open: false, stack: [MENU], min: false, max: false, x: 40, y: 40, w: 760, h: 600 };
  var redraw = () => {
  };
  var onClose = () => {
  };
  function setRedraw(f4, close) {
    redraw = f4;
    onClose = close;
  }
  var draw = () => redraw();
  function go(s3) {
    ui.stack.push(s3);
    ui.min = false;
    redraw();
  }
  function back() {
    if (ui.stack.length > 1) {
      ui.stack.pop();
      redraw();
    } else onClose();
  }
  var current = () => ui.stack[ui.stack.length - 1] || MENU;

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
  var f2 = 0;
  var i2 = Array.isArray;
  function u2(e3, t3, n2, o3, i4, u4) {
    t3 || (t3 = {});
    var a3, c3, p3 = t3;
    if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
    var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i4, __self: u4 };
    if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
    return l.vnode && l.vnode(l3), l3;
  }

  // deed/src/ui/menu.tsx
  var TILES = [
    {
      icon: "\u{1F4DC}",
      name: "Deeds",
      small: "Contracts binding you, and your drafts",
      what: "Contracts that hold. A Deed is a list of clauses: one of the rules, or your own words, each carryin' its own punishment. Written, offered, signed, kept on both sides, and counted on the server's clock."
    },
    {
      icon: "\u{1F4CF}",
      name: "Rule book",
      small: "Speech, senses, body, gear, farm",
      what: "The rules a Deed can bind you to, in groups: speech, senses, body, gear, movement, rooms, and the farm's own."
    },
    {
      icon: "\u26D3\uFE0F",
      name: "Punishments & curses",
      small: "What's running, what's owed",
      what: "What happens when a clause is broken: a curse (gear that comes back if it's taken off), a rule forced on, a dose, or a farm punishment. What's runnin' now, and what's owed."
    },
    {
      icon: "\u{1F570}\uFE0F",
      name: "Shifts",
      small: "Stock, farmhand and drone time",
      what: "Time on the farm as somethin': livestock, farmhand, drone, or a swap between staff and stock. Only while you're on: bein' offline is never an offence."
    },
    { icon: "\u{1F511}", name: "Key ring", small: "Who holds you, hardcore", screen: "keys" },
    {
      icon: "\u{1F42E}",
      name: "Orders",
      small: "Whispered orders, who may give them",
      what: "Orders somebody can whisper to you (kneel, come here, say a line), and who may give which."
    },
    { icon: "\u{1F4D6}", name: "Ledger", small: "Everything kept and broken", screen: "ledger" },
    {
      icon: "\u{1F4CA}",
      name: "Tally",
      small: "Deeds kept, shifts worked",
      what: "Counts: Deeds kept and broken, shifts worked, punishments served."
    },
    {
      icon: "\u{1F525}",
      name: "Brand",
      small: "The branding ceremony",
      what: "The branding ceremony: hardcore's own, with a witness, sealed on both sides."
    },
    {
      icon: "\u{1F49E}",
      name: "Ties",
      small: "Names and who you belong to",
      what: "The names you're called, and who you belong to."
    },
    {
      icon: "\u{1F3E0}",
      name: "Rooms",
      small: "Saved room setups",
      what: "Room setups kept and put back with one click."
    },
    { icon: "\u2699\uFE0F", name: "Settings", small: "Colours, who reads your Ledger", screen: "settings" }
  ];
  function MenuScreen() {
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "tiles", children: TILES.map((t3) => /* @__PURE__ */ u2(
        "button",
        {
          class: "tile" + (t3.screen ? "" : " later"),
          title: t3.small,
          onClick: () => go(t3.screen ? { id: t3.screen, title: t3.name } : { id: "soon", title: t3.name, arg: t3.name }),
          children: [
            /* @__PURE__ */ u2("span", { class: "ico", "aria-hidden": "true", children: t3.icon }),
            /* @__PURE__ */ u2("span", { children: [
              /* @__PURE__ */ u2("b", { children: t3.name }),
              /* @__PURE__ */ u2("small", { children: t3.small })
            ] })
          ]
        }
      )) }),
      /* @__PURE__ */ u2("div", { class: "foot", children: [
        /* @__PURE__ */ u2("div", { class: "info", children: [
          "Deed v",
          VERSION,
          " \xB7 ",
          hardOn() ? /* @__PURE__ */ u2("span", { class: "chip bad", children: "\u{1F512} hardcore" }) : /* @__PURE__ */ u2("span", { class: "chip acc", children: "normal mode" }),
          serverKnown() ? " on the server's clock" : " waitin' for the server's clock"
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "changelog", title: "Changelog" }), children: "Changelog" })
      ] })
    ] });
  }

  // node_modules/preact/hooks/dist/hooks.module.js
  var t2;
  var r2;
  var u3;
  var i3;
  var o2 = 0;
  var f3 = [];
  var c2 = l;
  var e2 = c2.__b;
  var a2 = c2.__r;
  var v2 = c2.diffed;
  var l2 = c2.__c;
  var m2 = c2.unmount;
  var p2 = c2.__;
  function s2(n2, t3) {
    c2.__h && c2.__h(r2, n2, o2 || t3), o2 = 0;
    var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
    return n2 >= u4.__.length && u4.__.push({}), u4.__[n2];
  }
  function d2(n2) {
    return o2 = 1, y2(D2, n2);
  }
  function y2(n2, u4, i4) {
    var o3 = s2(t2++, 2);
    if (o3.t = n2, !o3.__c && (o3.__ = [i4 ? i4(u4) : D2(void 0, u4), function(n3) {
      var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n3);
      t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
    }], o3.__c = r2, !r2.__f)) {
      var f4 = function(n3, t3, r3) {
        if (!o3.__c.__H) return true;
        var u5 = false, i5 = o3.__c.props !== n3;
        if (o3.__c.__H.__.some(function(n4) {
          if (n4.__N) {
            u5 = true;
            var t4 = n4.__[0];
            n4.__ = n4.__N, n4.__N = void 0, t4 !== n4.__[0] && (i5 = true);
          }
        }), c3) {
          var f5 = c3.call(this, n3, t3, r3);
          return u5 ? f5 || i5 : f5;
        }
        return !u5 || i5;
      };
      r2.__f = true;
      var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
      r2.componentWillUpdate = function(n3, t3, r3) {
        if (this.__e) {
          var u5 = c3;
          c3 = void 0, f4(n3, t3, r3), c3 = u5;
        }
        e3 && e3.call(this, n3, t3, r3);
      }, r2.shouldComponentUpdate = f4;
    }
    return o3.__N || o3.__;
  }
  function j2() {
    for (var n2; n2 = f3.shift(); ) {
      var t3 = n2.__H;
      if (n2.__P && t3) try {
        t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
      } catch (r3) {
        t3.__h = [], c2.__e(r3, n2.__v);
      }
    }
  }
  c2.__b = function(n2) {
    r2 = null, e2 && e2(n2);
  }, c2.__ = function(n2, t3) {
    n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
  }, c2.__r = function(n2) {
    a2 && a2(n2), t2 = 0;
    var i4 = (r2 = n2.__c).__H;
    i4 && (u3 === r2 ? (i4.__h = [], r2.__h = [], i4.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })) : (i4.__h.some(z2), i4.__h.some(B2), i4.__h = [], t2 = 0)), u3 = r2;
  }, c2.diffed = function(n2) {
    v2 && v2(n2);
    var t3 = n2.__c;
    t3 && t3.__H && (t3.__H.__h.length && (1 !== f3.push(t3) && i3 === c2.requestAnimationFrame || ((i3 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u, n3.u = void 0);
    })), u3 = r2 = null;
  }, c2.__c = function(n2, t3) {
    t3.some(function(n3) {
      try {
        n3.__h.some(z2), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || B2(n4);
        });
      } catch (r3) {
        t3.some(function(n4) {
          n4.__h && (n4.__h = []);
        }), t3 = [], c2.__e(r3, n3.__v);
      }
    }), l2 && l2(n2, t3);
  }, c2.unmount = function(n2) {
    m2 && m2(n2);
    var t3, r3 = n2.__c;
    r3 && r3.__H && (r3.__H.__.some(function(n3) {
      try {
        z2(n3);
      } catch (n4) {
        t3 = n4;
      }
    }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
  };
  var k2 = "function" == typeof requestAnimationFrame;
  function w2(n2) {
    var t3, r3 = function() {
      clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n2);
    }, u4 = setTimeout(r3, 35);
    k2 && (t3 = requestAnimationFrame(r3));
  }
  function z2(n2) {
    var t3 = r2, u4 = n2.__c;
    "function" == typeof u4 && (n2.__c = void 0, u4()), r2 = t3;
  }
  function B2(n2) {
    var t3 = r2;
    n2.__c = n2.__(), r2 = t3;
  }
  function D2(n2, t3) {
    return "function" == typeof t3 ? t3(n2) : t3;
  }

  // deed/src/ui/fmt.ts
  function when(t3) {
    if (!t3) return "?";
    try {
      return new Date(t3).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (e3) {
      return new Date(t3).toISOString().slice(0, 16).replace("T", " ");
    }
  }
  function inDays(t3) {
    if (!t3) return "?";
    const d3 = Math.ceil((t3 - now()) / DAY);
    return d3 <= 0 ? "today" : d3 === 1 ? "tomorrow" : "in " + d3 + " days";
  }
  function ago(t3) {
    if (!t3) return "never";
    const m3 = Math.floor((now() - t3) / 6e4);
    if (m3 < 1) return "just now";
    if (m3 < 60) return m3 + " min ago";
    const h2 = Math.floor(m3 / 60);
    if (h2 < 24) return h2 + " hour" + (h2 === 1 ? "" : "s") + " ago";
    const d3 = Math.floor(h2 / 24);
    return d3 + " day" + (d3 === 1 ? "" : "s") + " ago";
  }

  // deed/src/ui/keys.tsx
  var WHY = {
    number: "That isn't a member number.",
    self: "You can't hold your own key.",
    already: "They already hold your key.",
    full: "That's " + MAX_KEYS + " keyholders: take one off first.",
    locked: "Not while you're locked in: who holds your key is locked in with you.",
    none: "They aren't one of yours."
  };
  var DAY_CHOICES = Array.from({ length: MAX_DAYS + 1 }, (_2, i4) => i4);
  var dayWord = (n2) => n2 ? n2 + " day" + (n2 === 1 ? "" : "s") : "No end date";
  function Keyholders() {
    const [num3, setNum] = d2(""), [say, setSay] = d2(""), [bad, setBad] = d2(false);
    const keys = keyholders(), locked = hardOn(), added = st().keys;
    const why = (mn) => mn === ownerOf() ? "your owner" : rankOf(mn) === "farm" ? "the farm's proprietor" : "added by you";
    const doAdd = () => {
      const r3 = addKey(num3.trim());
      setBad(!r3.ok);
      setSay(r3.ok ? "Added. They hold a key to you now." : WHY[r3.why || "number"]);
      if (r3.ok) setNum("");
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F511} Your keyholders" }),
      keys.length ? /* @__PURE__ */ u2("ul", { class: "list", children: keys.map((mn) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          /* @__PURE__ */ u2("b", { children: nameOf(mn) }),
          " ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            "#",
            mn
          ] })
        ] }),
        /* @__PURE__ */ u2("span", { class: "chip acc", children: why(mn) }),
        added.includes(mn) && !locked && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          removeKey(mn);
          setSay("");
        }, children: "Take off" })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody holds a key to you yet. Your owner always does; the farm's proprietors do if you're farm stock; or add somebody by member number." }),
      !locked && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2(
          "input",
          {
            "aria-label": "Member number",
            inputMode: "numeric",
            placeholder: "Member number",
            value: num3,
            size: 12,
            onInput: (e3) => setNum(e3.currentTarget.value),
            onKeyDown: (e3) => {
              if (e3.key === "Enter") doAdd();
            }
          }
        ),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: doAdd, children: "Add a keyholder" })
      ] }),
      say && /* @__PURE__ */ u2("div", { class: "say" + (bad ? " bad" : ""), children: say }),
      locked && /* @__PURE__ */ u2("p", { class: "muted", children: "You're locked in, so who holds your key is locked in with you." })
    ] });
  }
  function Hardcore() {
    const [days2, setDays] = d2(0), [sure, setSure] = d2(false), [say, setSay] = d2("");
    const H2 = st().hard, keys = keyholders();
    if (H2.on) {
      return /* @__PURE__ */ u2("div", { class: "card warn", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F512} Hardcore is on" }),
        /* @__PURE__ */ u2("p", { children: [
          "Locked in ",
          when(H2.since),
          ". ",
          H2.until ? "It ends " + inDays(H2.until) + " (" + when(H2.until) + ")." : "No end date: it lets go " + inDays(dueAt()) + " unless a keyholder checks in first. Bein' in a room with one counts."
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Last check-in: ",
          ago(H2.checkAt),
          ". Your own settings stay as they are; your keyholders can change them, let you out, or end it. The game's safeword always frees your body; here it asks your keyholders."
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          const n2 = askOut();
          setSay(n2 ? "Asked." : "");
          draw();
        }, children: "Ask to be let out" }),
        say && /* @__PURE__ */ u2("div", { class: "say", children: say })
      ] });
    }
    const go2 = () => {
      const r3 = lock(days2);
      setSay(r3.ok ? "" : r3.why === "nokey" ? "You need a keyholder first." : "");
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "Hardcore" }),
      /* @__PURE__ */ u2("p", { children: [
        "Hardcore locks your Deed for a while: you can't change your own settings, and your safeword asks your keyholders to let you out instead of liftin' things. It ends on its end date, or with none, after ",
        CHECK_DAYS,
        " days without a keyholder checkin' in."
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Only you can switch it on, for yourself. Your keyholders: ",
        keys.length ? keys.map((k3) => nameOf(k3)).join(", ") : "none yet",
        "."
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("label", { children: [
        "Ends after",
        " ",
        /* @__PURE__ */ u2("select", { "aria-label": "End date", value: String(days2), onChange: (e3) => setDays(Number(e3.currentTarget.value)), children: DAY_CHOICES.map((d3) => /* @__PURE__ */ u2("option", { value: String(d3), children: dayWord(d3) })) })
      ] }) }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: sure, onChange: (e3) => setSure(e3.currentTarget.checked) }),
        /* @__PURE__ */ u2("span", { children: "I understand: till it ends, only my keyholders can change my settings or let me out." })
      ] }),
      /* @__PURE__ */ u2("button", { class: "btn acc", disabled: !sure || !keys.length, onClick: go2, children: "Lock me in" }),
      say && /* @__PURE__ */ u2("div", { class: "say bad", children: say })
    ] });
  }
  function KeysYouHold() {
    const [say, setSay] = d2({}), [ext, setExt] = d2({}), [sure, setSure] = d2("");
    const list2 = Object.entries(wards()).filter(([k3]) => Number(k3) !== me());
    const tell = (mn, r3, what) => setSay(Object.assign({}, say, { [mn]: r3 === "room" ? what + ": sent." : r3 === "beep" ? what + ": sent by beep." : "They can't be reached just now (not here, and not your friend for a beep)." }));
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F5DD}\uFE0F Keys you hold" }),
      !list2.length && /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody's named you a keyholder yet. You'll see them here once you've shared a room with somebody in hardcore who holds you as one." }),
      /* @__PURE__ */ u2("ul", { class: "list", children: list2.map(([k3, w3]) => {
        const mn = Number(k3), d3 = ext[k3] || 0;
        return /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: nameOf(mn, w3.name) }),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "#",
              mn,
              " \xB7 ",
              w3.until ? "ends " + inDays(w3.until) : "lets go " + inDays(w3.due) + " without a check-in",
              " \xB7 seen ",
              ago(w3.seen)
            ] })
          ] }),
          w3.asked > w3.checked && /* @__PURE__ */ u2("span", { class: "chip bad", children: "askin' out" }),
          here(mn) && /* @__PURE__ */ u2("span", { class: "chip good", children: "here" }),
          /* @__PURE__ */ u2("div", { class: "row", style: { width: "100%" }, children: [
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => tell(k3, keyDo(mn, "check"), "Checked in"), children: "Check in" }),
            sure === k3 + ":letout" ? /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
              tell(k3, keyDo(mn, "letout"), "Let out");
              setSure("");
            }, children: "Yes, let them out" }) : /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(k3 + ":letout"), children: "Let out\u2026" }),
            sure === k3 + ":end" ? /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
              tell(k3, keyDo(mn, "end"), "Ended");
              setSure("");
            }, children: "Yes, end their hardcore" }) : /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(k3 + ":end"), children: "End\u2026" }),
            /* @__PURE__ */ u2("select", { "aria-label": "New end date", value: String(d3), onChange: (e3) => setExt(Object.assign({}, ext, { [k3]: Number(e3.currentTarget.value) })), children: DAY_CHOICES.map((n2) => /* @__PURE__ */ u2("option", { value: String(n2), children: n2 ? "End in " + dayWord(n2) : "No end date" })) }),
            /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), title: here(mn) ? "" : "In the same room only", onClick: () => tell(k3, keyDo(mn, "extend", { days: d3 }), "End date set"), children: "Set" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "theirs", title: nameOf(mn, w3.name), arg: mn }), children: "Their Deed" })
          ] }),
          say[k3] && /* @__PURE__ */ u2("div", { class: "say", style: { width: "100%" }, children: say[k3] })
        ] });
      }) })
    ] });
  }
  function KeysScreen() {
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2(Hardcore, {}),
      /* @__PURE__ */ u2(Keyholders, {}),
      /* @__PURE__ */ u2(KeysYouHold, {}),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        RANK_WORDS.farm[0].toUpperCase() + RANK_WORDS.farm.slice(1),
        " sits above your owner only if you're farm stock. Every change a keyholder makes is shown to you and kept in your Ledger."
      ] })
    ] });
  }

  // deed/src/ui/ledger.tsx
  var KIND_WORDS = { hard: "hardcore", key: "keys", ask: "askin' out", safe: "safeword", move: "brought over", read: "read", set: "settings" };
  var byWord = (mn, owner) => mn === owner ? owner === me() ? "you" : "them" : mn === BOT ? "the farm" : mn ? nameOf(mn) : "the Deed";
  function LedgerList(props) {
    const [kind, setKind] = d2("");
    const list2 = props.list.filter((e3) => !kind || e3.k === kind).slice().reverse();
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("select", { "aria-label": "Show", value: kind, onChange: (e3) => setKind(e3.currentTarget.value), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "Everything" }),
          Object.keys(KIND_WORDS).map((k3) => /* @__PURE__ */ u2("option", { value: k3, children: KIND_WORDS[k3] }))
        ] }),
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          list2.length,
          " entr",
          list2.length === 1 ? "y" : "ies"
        ] })
      ] }),
      list2.length ? /* @__PURE__ */ u2("ul", { class: "list ledger", children: list2.map((e3) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "when", children: when(e3.t) }),
        /* @__PURE__ */ u2("span", { class: "chip", children: KIND_WORDS[e3.k] || e3.k }),
        /* @__PURE__ */ u2("span", { class: "what", children: [
          e3.what,
          " ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            "\xB7 ",
            byWord(e3.by, props.owner)
          ] })
        ] })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nothin' written yet." })
    ] });
  }
  function LedgerScreen() {
    const r3 = READER_CHOICES.find((x2) => x2.id === st().readers) || READER_CHOICES[1];
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: "Everything your Deed does is written here: hardcore, your keyholders, askin' out, your safeword, and who's read it." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Who can read it: you, your owner",
          st().stock ? ", the farm and its proprietors" : "",
          r3.id === "none" ? "" : ", and " + r3.label.replace(/^\+ /, ""),
          ".",
          " ",
          /* @__PURE__ */ u2("a", { href: "#", onClick: (e3) => {
            e3.preventDefault();
            go({ id: "settings", title: "Settings" });
          }, children: "Change it" })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2(LedgerList, { list: entries(), owner: me() }) })
    ] });
  }

  // deed/src/ui/settings.tsx
  function SettingsScreen() {
    const S3 = st(), locked = hardOn();
    const setReaders = (v3) => {
      const c3 = READER_CHOICES.find((x2) => x2.id === v3);
      if (!c3 || locked || c3.id === S3.readers) return;
      S3.readers = c3.id;
      add(me(), "set", "who reads your Ledger: " + c3.label);
    };
    const flip = (k3) => {
      S3[k3] = !S3[k3];
      save();
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4D6} Who reads your Ledger" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Always: you, your owner",
          S3.stock ? ", and the farm with its proprietors (you're farm stock)" : ", and the farm with its proprietors if you're ever farm stock",
          "."
        ] }),
        /* @__PURE__ */ u2("select", { "aria-label": "Who else reads your Ledger", value: S3.readers, disabled: locked, onChange: (e3) => setReaders(e3.currentTarget.value), children: READER_CHOICES.map((c3) => /* @__PURE__ */ u2("option", { value: c3.id, children: c3.label })) }),
        locked && /* @__PURE__ */ u2("p", { class: "muted", children: "Locked while you're in hardcore." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Whoever reads it is written in it too, so you always know who's looked." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F3A8} The window" }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: S3.light, onChange: () => flip("light") }),
          /* @__PURE__ */ u2("span", { children: "The light version of the farm's colours" })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: S3.themed, onChange: () => flip("themed") }),
          /* @__PURE__ */ u2("span", { children: "Follow the Themed add-on's colours instead (if you run it)" })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F33E} About" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "The Farmhand's Deed v",
          VERSION,
          ". ",
          serverKnown() ? "Times run on the server's clock." : "Waitin' for the server's clock: nothin' that lets go on a date does till it's here.",
          S3.moved ? " Your keys and hardcore came over from the Dispensary " + when(S3.moved) + "." : ""
        ] })
      ] })
    ] });
  }

  // deed/src/ui/soon.tsx
  function SoonScreen(props) {
    const t3 = TILES.find((x2) => x2.name === props.name);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("div", { class: "big", "aria-hidden": "true", children: t3 ? t3.icon : "\u{1F33E}" }),
      /* @__PURE__ */ u2("h2", { children: t3 ? t3.name : props.name }),
      /* @__PURE__ */ u2("p", { children: t3 && t3.what ? t3.what : "" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Comin' later: the Deed's bein' built a piece at a time, and this piece isn't in yet." })
    ] });
  }

  // deed/src/ui/theirs.tsx
  function TheirsScreen(props) {
    const mn = props.mn, w3 = wards()[mn], L2 = theirLedger(mn), [asked, setAsked] = d2(false);
    const ver = deedVer(mn), name = nameOf(mn, w3 ? w3.name : "");
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          name,
          " ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            "#",
            mn
          ] })
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: here(mn) ? ver ? "Runs the Deed v" + ver + "." : "Doesn't seem to run the Deed." : "Not in your room just now." }),
        w3 && /* @__PURE__ */ u2("p", { children: [
          "You hold a key to them. ",
          w3.until ? "Their hardcore ends " + inDays(w3.until) + "." : "Their hardcore lets go " + inDays(w3.due) + " without a check-in.",
          " Last seen ",
          ago(w3.seen),
          "."
        ] }),
        w3 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "keys", title: "Key ring" }), children: "Their key, on your Key ring" })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4D6} Their Ledger" }),
        !L2 && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Their Deed decides who may read it: always their owner",
          ", ",
          "and the farm if they're farm stock, then whoever they let in."
        ] }),
        L2 && L2.no && /* @__PURE__ */ u2("p", { class: "muted", children: "They haven't let you read it." }),
        L2 && !L2.no && /* @__PURE__ */ u2(LedgerList, { list: L2.list, owner: mn }),
        /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            disabled: !here(mn) || !ver,
            title: here(mn) && ver ? "" : "In the same room, and they need the Deed",
            onClick: () => {
              setAsked(askLedger(mn));
            },
            children: L2 ? "Read it again" : "Ask to read it"
          }
        ),
        asked && !L2 && /* @__PURE__ */ u2("div", { class: "say", children: "Asked: their Deed answers if it lets you." })
      ] })
    ] });
  }

  // deed/src/ui/changelog.tsx
  var LOG = [
    { v: "0.1", what: [
      "The window: the main menu, the Key ring, the Ledger and Settings.",
      "One key ring and one hardcore switch for the farm's add-ons, brought over from the Dispensary with your keyholders, the keys you hold, and your hardcore if it's on.",
      "Every time counted on the server's clock.",
      "The Ledger: everything your Deed does, kept, and who may read it."
    ] }
  ];
  function ChangelogScreen() {
    return /* @__PURE__ */ u2("div", { children: LOG.map((e3) => /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h3", { children: [
        "v",
        e3.v
      ] }),
      /* @__PURE__ */ u2("ul", { children: e3.what.map((w3) => /* @__PURE__ */ u2("li", { children: w3 })) })
    ] })) });
  }

  // deed/src/ui/window.tsx
  var host = null;
  var mount = null;
  var closed = () => {
  };
  function whenClosed(f4) {
    closed = f4;
  }
  var phone = () => {
    const w3 = W.innerWidth || 1024;
    let coarse = false;
    try {
      coarse = typeof W.matchMedia === "function" && W.matchMedia("(pointer:coarse)").matches;
    } catch (e3) {
      coarse = false;
    }
    return w3 < 700 || coarse && w3 < 1e3;
  };
  function place() {
    const vw = W.innerWidth || 1024, vh = W.innerHeight || 768, saved = st().win;
    ui.w = Math.min(saved ? saved.w : 760, vw * 0.96);
    ui.h = Math.min(saved ? saved.h : 620, vh * 0.92);
    ui.x = saved ? Math.max(0, Math.min(saved.x, vw - 120)) : Math.max(8, (vw - ui.w) / 2);
    ui.y = saved ? Math.max(0, Math.min(saved.y, vh - 60)) : Math.max(8, (vh - ui.h) / 2);
  }
  function drag(e3) {
    if (ui.max || phone()) return;
    const sx = e3.clientX, sy = e3.clientY, ox = ui.x, oy = ui.y;
    const move = (ev) => {
      ui.x = Math.max(0, Math.min((W.innerWidth || 1024) - 120, ox + ev.clientX - sx));
      ui.y = Math.max(0, Math.min((W.innerHeight || 768) - 44, oy + ev.clientY - sy));
      draw2();
    };
    const up = () => {
      W.removeEventListener("pointermove", move);
      W.removeEventListener("pointerup", up);
      st().win = { x: ui.x, y: ui.y, w: ui.w, h: ui.h };
      save();
    };
    W.addEventListener("pointermove", move);
    W.addEventListener("pointerup", up);
    e3.preventDefault();
  }
  function Body(props) {
    const s3 = props.s;
    switch (s3.id) {
      case "keys":
        return /* @__PURE__ */ u2(KeysScreen, {});
      case "ledger":
        return /* @__PURE__ */ u2(LedgerScreen, {});
      case "settings":
        return /* @__PURE__ */ u2(SettingsScreen, {});
      case "soon":
        return /* @__PURE__ */ u2(SoonScreen, { name: String(s3.arg || "") });
      case "theirs":
        return /* @__PURE__ */ u2(TheirsScreen, { mn: Number(s3.arg) || 0 });
      case "changelog":
        return /* @__PURE__ */ u2(ChangelogScreen, {});
      default:
        return /* @__PURE__ */ u2(MenuScreen, {});
    }
  }
  function App() {
    const S3 = st(), cur = current(), deep = ui.stack.length > 1;
    const cls = "fd" + (S3.light ? " light" : "") + (S3.themed ? " themed" : "") + (ui.max ? " max" : "") + (phone() ? " phone" : "") + (ui.min ? " min" : "");
    return /* @__PURE__ */ u2("div", { class: cls, style: { left: ui.x + "px", top: ui.y + "px", width: ui.w + "px", height: ui.h + "px" }, role: "dialog", "aria-label": "The Farmhand's Deed", children: [
      /* @__PURE__ */ u2("div", { class: "bar", children: [
        deep && /* @__PURE__ */ u2("button", { title: "Back (Esc)", "aria-label": "Back", onClick: back, children: "\u2190" }),
        /* @__PURE__ */ u2("span", { class: "brand", title: "The Farmhand's Deed", children: deep ? "\u{1F33E} Deed" : "\u{1F33E} The Farmhand's Deed" }),
        /* @__PURE__ */ u2("span", { class: "where", children: cur.title }),
        /* @__PURE__ */ u2("span", { class: "grip", onPointerDown: drag }),
        /* @__PURE__ */ u2("button", { title: ui.min ? "Restore" : "Minimise", "aria-label": "Minimise", onClick: () => {
          ui.min = !ui.min;
          draw2();
        }, children: "\u2013" }),
        /* @__PURE__ */ u2("button", { title: ui.max ? "Restore size" : "Maximise", "aria-label": "Maximise", onClick: () => {
          ui.max = !ui.max;
          ui.min = false;
          draw2();
        }, children: "\u25A1" }),
        /* @__PURE__ */ u2("button", { title: "Close", "aria-label": "Close", onClick: closeWindow, children: "\u2715" })
      ] }),
      /* @__PURE__ */ u2("main", { children: /* @__PURE__ */ u2(Body, { s: cur }, ui.stack.length + ":" + cur.id + ":" + String(cur.arg || "")) })
    ] });
  }
  function draw2() {
    if (host && mount) R(/* @__PURE__ */ u2(App, {}), mount);
  }
  var windowOpen = () => !!host;
  function openWindow(first) {
    if (!host) {
      host = W.document.createElement("div");
      host.id = "farmhand-deed";
      const root = host.attachShadow({ mode: "open" });
      const style = W.document.createElement("style");
      style.textContent = CSS;
      root.appendChild(style);
      mount = W.document.createElement("div");
      root.appendChild(mount);
      for (const ev of ["keydown", "keyup", "keypress"]) host.addEventListener(ev, (e3) => {
        e3.stopPropagation();
        if (ev === "keydown" && e3.key === "Escape") {
          e3.preventDefault();
          back();
        }
      });
      W.document.body.appendChild(host);
      place();
    }
    ui.open = true;
    ui.min = false;
    ui.stack = first && first.id !== "menu" ? [MENU, first] : [MENU];
    draw2();
  }
  function closeWindow() {
    ui.open = false;
    if (host) {
      if (mount) R(null, mount);
      host.remove();
      host = null;
      mount = null;
    }
    try {
      closed();
    } catch (e3) {
    }
  }
  setRedraw(draw2, closeWindow);

  // deed/src/entry.ts
  var SCREENS = {
    keys: { id: "keys", title: "Key ring" },
    key: { id: "keys", title: "Key ring" },
    hardcore: { id: "keys", title: "Key ring" },
    ledger: { id: "ledger", title: "Ledger" },
    log: { id: "ledger", title: "Ledger" },
    settings: { id: "settings", title: "Settings" }
  };
  function open(what) {
    const s3 = what ? SCREENS[String(what).toLowerCase()] : void 0;
    openWindow(s3);
  }
  function initCommand() {
    if (typeof W.CommandCombine !== "function") return;
    try {
      W.CommandCombine([{
        Tag: "deed",
        Description: "[keys | ledger | settings | status | safeword]: open The Farmhand's Deed",
        Action: (args) => {
          const a3 = String(args || "").trim().toLowerCase();
          if (a3 === "safeword") {
            safeword("deed");
            return;
          }
          if (a3 === "status") {
            note(hardOn() ? "\u{1F512} Hardcore's on: it " + (dueAt() ? "lets go " + inDays(dueAt()) : "holds") + ". Your keyholders: " + keyholders().map((k3) => "#" + k3).join(", ") + "." : "Normal mode. Your keyholders: " + (keyholders().map((k3) => "#" + k3).join(", ") || "none yet") + ". /deed opens the Deed.");
            return;
          }
          open(a3);
        }
      }]);
    } catch (e3) {
      console.warn("[Deed] /deed:", e3);
    }
  }
  var ICON = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#21170f" stroke="#c9a35b" stroke-width="4"/><path d="M20 18h20l6 6v22H20z" fill="#efe3c8" stroke="#c9a35b" stroke-width="2"/><path d="M25 28h16M25 34h16M25 40h10" stroke="#3a2a18" stroke-width="2.5"/><circle cx="43" cy="44" r="7" fill="#a33a30"/></svg>'
  );
  function initProfile(mod2) {
    try {
      mod2.hookFunction("InformationSheetMenuButtons", 5, (args, next) => {
        const list2 = next(args);
        try {
          const C2 = args[0], mn = C2 && C2.MemberNumber, mine = !!C2 && (typeof C2.IsPlayer === "function" && C2.IsPlayer() || mn === me());
          if (Array.isArray(list2) && typeof W.InformationSheetMenuButton === "function" && isMember(mn) && (mine || runsDeed(mn))) {
            const tip = mine ? "The Farmhand's Deed" : "The Farmhand's Deed (they run v" + deedVer(mn) + ")";
            list2.push(W.InformationSheetMenuButton("farmhand-deed-button", () => {
              try {
                if (typeof W.InformationSheetExit === "function") W.InformationSheetExit();
              } catch (e3) {
              }
              openWindow(mine ? void 0 : { id: "theirs", title: "#" + mn, arg: mn });
            }, ICON, tip));
          }
        } catch (e3) {
          console.warn("[Deed] the profile button:", e3);
        }
        return list2;
      });
    } catch (e3) {
    }
  }
  var onOurPage = false;
  function initExtPage() {
    if (typeof W.PreferenceRegisterExtensionSetting !== "function") return;
    try {
      W.PreferenceRegisterExtensionSetting({
        Identifier: MOD_NAME,
        ButtonText: "The Farmhand's Deed",
        Image: ICON,
        load: () => {
          onOurPage = true;
          openWindow();
        },
        run: () => {
        },
        click: () => {
        },
        exit: () => {
          onOurPage = false;
          closeWindow();
          return true;
        },
        unload: () => {
          onOurPage = false;
          closeWindow();
        }
      });
    } catch (e3) {
      console.warn("[Deed] its page couldn't go in the game's Extensions:", e3);
    }
    whenClosed(() => {
      if (!onOurPage) return;
      onOurPage = false;
      try {
        if (typeof W.PreferenceSubscreenExtensionsClear === "function") W.PreferenceSubscreenExtensionsClear();
      } catch (e3) {
      }
    });
  }

  // deed/src/index.ts
  var sdk = import_bondage_club_mod_sdk.default.default || import_bondage_club_mod_sdk.default;
  if (W.__farmDeed) {
    console.warn("[Deed] Two copies of The Farmhand's Deed are installed. Delete the older one in Tampermonkey, then reload.");
    throw new Error("The Farmhand's Deed: another copy is already running");
  }
  var mod = sdk.registerMod({ name: MOD_NAME, fullName: "The Farmhand's Deed", version: VERSION });
  W.__farmDeed = VERSION;
  initClock(mod);
  var started = false;
  var account = 0;
  function start() {
    if (started) return;
    started = true;
    account = me();
    load();
    initRing(mod, (m3) => onPeerMsg(m3) || onLedgerMsg(m3) || onFarmMsg(m3));
    initPeers(mod, () => {
      announce();
      hello(true);
    });
    initSafeword(mod);
    initProfile(mod);
    initExtPage();
    initCommand();
    onChange(() => {
      if (windowOpen()) draw2();
    });
    whenHardChanges(() => hello(true));
    const moved = takeOver();
    if (moved.length) setTimeout(() => note("Your keys came over from the Dispensary: " + moved.join(", ") + ". The Deed holds them now; /deed opens it."), 4e3);
    setInterval(() => {
      try {
        if (me() && me() !== account) {
          account = me();
          closeWindow();
          load();
          takeOver();
        }
        tick();
        hello(false);
      } catch (e3) {
        console.warn("[Deed] tick:", e3);
      }
    }, 3e4);
    console.log("[Deed] v" + VERSION + " loaded");
  }
  var boot = setInterval(() => {
    const P2 = W.Player;
    if (!P2 || typeof P2.MemberNumber !== "number" || !P2.ExtensionSettings) return;
    clearInterval(boot);
    try {
      start();
    } catch (e3) {
      console.warn("[Deed] didn't start:", e3);
    }
  }, 1e3);
  W.FarmhandDeed = Object.freeze({
    version: VERSION,
    ready: () => started,
    hard: () => started ? hardState() : null,
    keyholders: () => started ? keyholders().slice() : [],
    isKey: (mn) => started && isKey(mn),
    rank: (mn) => started ? rankOf(Number(mn)) : "public",
    stock: () => started && st().stock,
    askOut: () => started ? askOut() : 0,
    open: (what) => {
      if (started) open(what);
    }
  });
  if (W.__FARMHAND_TEST__) W.__deed = { st, now, serverKnown, tick, hardOn, keyholders, isKey, askOut, wards, onKey, lock, unlock, addKey, removeKey, keyDo, rankOf, canRead, runsDeed, safeword, takeOver, open, closeWindow, _resetAsk, askLedger, theirLedger };
})();
