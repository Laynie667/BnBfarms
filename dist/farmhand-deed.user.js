// ==UserScript==
// @name         BnB Farm — The Farmhand's Deed
// @namespace    bnbfarm
// @version      0.35.0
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
        function n3(o4) {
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
          const e4 = [], t4 = /* @__PURE__ */ new Map(), n4 = /* @__PURE__ */ new Set();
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
${a4}`), t4.set(e5, a4), n4.add(r5.name);
            }
          }
          e4.sort((o5, e5) => e5.priority - o5.priority);
          const r4 = function(o5, e5) {
            if (0 === e5.size) return o5;
            let t5 = o5.toString().replaceAll("\r\n", "\n");
            for (const [n5, r5] of e5.entries()) t5.includes(n5) || c3(`ModSDK: Patching ${o5.name}: Patch ${n5} not applied`), t5 = t5.replaceAll(n5, r5);
            return (0, eval)(`(${t5})`);
          }(o4.original, t4);
          let i5 = function(e5) {
            var t5, i6;
            const a4 = null === (i6 = (t5 = m3.errorReporterHooks).hookChainExit) || void 0 === i6 ? void 0 : i6.call(t5, o4.name, n4), c4 = r4.apply(this, e5);
            return null == a4 || a4(), c4;
          };
          for (let t5 = e4.length - 1; t5 >= 0; t5--) {
            const n5 = e4[t5], r5 = i5;
            i5 = function(e5) {
              var t6, i6;
              const a4 = null === (i6 = (t6 = m3.errorReporterHooks).hookEnter) || void 0 === i6 ? void 0 : i6.call(t6, o4.name, n5.mod), c4 = n5.hook.apply(this, [e5, (o5) => {
                if (1 !== arguments.length || !Array.isArray(e5)) throw new Error(`Mod ${n5.mod} failed to call next hook: Expected args to be array, got ${typeof o5}`);
                return r5.call(this, o5);
              }]);
              return null == a4 || a4(), c4;
            };
          }
          return { hooks: e4, patches: t4, patchesSources: n4, enter: i5, final: r4 };
        }
        function l3(o4, e4 = false) {
          let r4 = i4.get(o4);
          if (r4) e4 && (r4.precomputed = s3(r4));
          else {
            let e5 = window;
            const a4 = o4.split(".");
            for (let t4 = 0; t4 < a4.length - 1; t4++) if (e5 = e5[a4[t4]], !n3(e5)) throw new Error(`ModSDK: Function ${o4} to be patched not found; ${a4.slice(0, t4 + 1).join(".")} is not object`);
            const c4 = e5[a4[a4.length - 1]];
            if ("function" != typeof c4) throw new Error(`ModSDK: Function ${o4} to be patched not found`);
            const l4 = function(o5) {
              let e6 = -1;
              for (const n4 of t3.encode(o5)) {
                let o6 = 255 & (e6 ^ n4);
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
          }, s4 = (o5, t5) => (...n4) => {
            var i6, a5;
            const c5 = null === (a5 = (i6 = m3.errorReporterHooks).apiEndpointEnter) || void 0 === a5 ? void 0 : a5.call(i6, o5, g3.name);
            g3.loaded || e3(`Mod ${r4} attempted to call SDK function after being unloaded`);
            const s5 = t5(...n4);
            return null == c5 || c5(), s5;
          }, p4 = { unload: s4("unload", () => u4(g3)), hookFunction: s4("hookFunction", (o5, t5, n4) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5), a5 = c4(i6);
            "number" != typeof t5 && e3(`Mod ${r4} failed to hook function '${o5}': Expected priority number, got ${typeof t5}`), "function" != typeof n4 && e3(`Mod ${r4} failed to hook function '${o5}': Expected hook function, got ${typeof n4}`);
            const s5 = { mod: g3.name, priority: t5, hook: n4 };
            return a5.hooks.push(s5), d3(), () => {
              const o6 = a5.hooks.indexOf(s5);
              o6 >= 0 && (a5.hooks.splice(o6, 1), d3());
            };
          }), patchFunction: s4("patchFunction", (o5, t5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5), a5 = c4(i6);
            n3(t5) || e3(`Mod ${r4} failed to patch function '${o5}': Expected patches object, got ${typeof t5}`);
            for (const [n4, i7] of Object.entries(t5)) "string" == typeof i7 ? a5.patches.set(n4, i7) : null === i7 ? a5.patches.delete(n4) : e3(`Mod ${r4} failed to patch function '${o5}': Invalid format of patch '${n4}'`);
            d3();
          }), removePatches: s4("removePatches", (o5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to patch a function: Expected function name string, got ${typeof o5}`);
            const t5 = l3(o5);
            c4(t5).patches.clear(), d3();
          }), callOriginal: s4("callOriginal", (o5, t5, n4) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to call a function: Expected function name string, got ${typeof o5}`);
            const i6 = l3(o5);
            return Array.isArray(t5) || e3(`Mod ${r4} failed to call a function: Expected args array, got ${typeof t5}`), i6.original.apply(null != n4 ? n4 : globalThis, t5);
          }), getOriginalHash: s4("getOriginalHash", (o5) => {
            "string" == typeof o5 && o5 || e3(`Mod ${r4} failed to get hash: Expected function name string, got ${typeof o5}`);
            return l3(o5).originalHash;
          }) }, g3 = { name: o4.name, fullName: o4.fullName, version: o4.version, repository: o4.repository, allowReplace: i5, api: p4, loaded: true, patching: /* @__PURE__ */ new Map() };
          return f4.set(o4.name, g3), Object.freeze(p4);
        }
        function h4() {
          const o4 = [];
          for (const e4 of f4.values()) o4.push({ name: e4.name, fullName: e4.fullName, version: e4.version, repository: e4.repository });
          return o4;
        }
        let m3;
        const y3 = void 0 === window.bcModSdk ? window.bcModSdk = function() {
          const e4 = { version: o3, apiVersion: 1, registerMod: g2, getModsInfo: h4, getPatchingInfo: p3, errorReporterHooks: Object.seal({ apiEndpointEnter: null, hookEnter: null, hookChainExit: null }) };
          return m3 = e4, Object.freeze(e4);
        }() : (n3(window.bcModSdk) || e3("Failed to init Mod SDK: Name already in use"), 1 !== window.bcModSdk.apiVersion && e3(`Failed to init Mod SDK: Different version already loaded ('1.2.0' vs '${window.bcModSdk.version}')`), window.bcModSdk.version !== o3 && alert(`Mod SDK warning: Loading different but compatible versions ('1.2.0' vs '${window.bcModSdk.version}')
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
    const P4 = W.Player || {};
    return String(P4.Nickname || P4.Name || "Somebody").slice(0, 40);
  };
  function nameOf(mn, fallback) {
    const c3 = roomChar(mn);
    if (c3) return String(c3.Nickname || c3.Name || "#" + mn).slice(0, 40);
    return fallback ? String(fallback).slice(0, 40) : "#" + mn;
  }
  var who = (mn, fallback) => {
    const n3 = nameOf(mn, fallback);
    return n3 === "#" + mn ? n3 : n3 + " (" + mn + ")";
  };
  var isMember = (v3) => typeof v3 === "number" && Number.isInteger(v3) && v3 > 0 && v3 < 1e9;

  // deed/src/config.ts
  var VERSION = true ? "0.35.0" : "0.0.0";
  var BOT = 260239;
  var PROPRIETORS = [221397, 232922];
  var PRIVATE_SELF = [221397];
  var KEY = "FarmhandDeed";
  var MOD_NAME = "FarmhandDeed";
  var DAY = 864e5;
  var CHECK_DAYS = 30;
  var MAX_DAYS = 30;
  var MAX_KEYS = 10;
  var MAX_MISTRESSES = 20;
  var MAX_STAFF = 150;
  var LEDGER_MAX = 400;
  var ASK_GAP = 5 * 6e4;

  // deed/src/ranks.ts
  var RANKS = ["self", "farm", "owner", "key", "staff", "lover", "mistress", "white", "friend", "public", "blocked"];
  var ix = (r3) => RANKS.indexOf(r3);
  var isRank = (v3) => typeof v3 === "string" && RANKS.includes(v3);

  // deed/src/text.ts
  function clip(s3, n3) {
    return String(s3 == null ? "" : s3).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, "").slice(0, n3);
  }
  function oneLine(s3, n3) {
    return clip(s3, n3 * 2).replace(/\s+/g, " ").trim().slice(0, n3);
  }
  function local(text, css) {
    try {
      if (typeof W.ChatRoomSendLocal !== "function" || W.CurrentScreen !== "ChatRoom") return false;
      const d3 = W.document.createElement("div");
      d3.style.cssText = css + ";white-space:pre-wrap";
      d3.textContent = text;
      W.ChatRoomSendLocal(d3.outerHTML);
      return true;
    } catch (e3) {
      return false;
    }
  }
  function note(text, color) {
    return local("\u{1F4DC} " + clip(text, 2e3), "color:" + (color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : "#c9a35b"));
  }
  var voice = (text) => local("\u201C" + oneLine(text, 200) + "\u201D", "color:#a67fd4;font-style:italic");

  // deed/src/store.ts
  var KINDS = ["hard", "key", "ask", "safe", "move", "read", "set", "perm", "rule", "broke", "pun", "curse", "deed", "order", "shift", "brand"];
  var OLD_READERS = { none: "owner", keys: "key", lovers: "lover", white: "white", friends: "friend", all: "public" };
  var PERM_ID = /^[a-z][a-z0-9.]{0,30}$/;
  var MEMO_ID = /^[a-z][a-zA-Z0-9.]{0,40}$/;
  var fresh = () => ({
    v: 1,
    keys: [],
    stock: false,
    stockAt: 0,
    hard: { on: false, since: 0, until: 0, checkAt: 0, ended: 0 },
    wards: {},
    ledger: [],
    perms: {},
    preset: "switch",
    mistresses: [],
    staff: [],
    rules: {},
    bookCond: null,
    limits: {},
    breaks: {},
    memo: {},
    pun: {},
    running: [],
    curses: {},
    curseNever: [],
    deeds: { mine: {}, wrote: {} },
    tally: {},
    stats: { wear: {}, rules: {} },
    names: {},
    rooms: {},
    orders: {},
    brand: { on: null, offer: null, given: [] },
    shifts: { plans: [], now: null, week: { start: 0, ms: 0 }, done: {} },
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
    const perms = obj(d3.perms);
    if (perms) {
      for (const [k3, v3] of Object.entries(perms).slice(0, 200)) {
        const x2 = obj(v3);
        if (PERM_ID.test(k3) && x2 && isRank(x2.min) && x2.min !== "blocked") s3.perms[k3] = { min: x2.min, self: x2.self !== false };
      }
    } else if (typeof d3.readers === "string" && OLD_READERS[d3.readers]) {
      const min = OLD_READERS[d3.readers];
      if (min !== "key") {
        s3.perms.ledger = { min, self: true };
        s3.preset = "";
      }
    }
    if (typeof d3.preset === "string" && /^[a-z]{0,12}$/.test(d3.preset)) s3.preset = d3.preset;
    const members2 = (v3, max) => Array.isArray(v3) ? [...new Set(v3.filter(isMember))].filter((m3) => m3 !== me()).slice(0, max) : [];
    s3.mistresses = members2(d3.mistresses, MAX_MISTRESSES);
    s3.staff = members2(d3.staff, MAX_STAFF);
    const rules = obj(d3.rules);
    if (rules) {
      for (const [k3, v3] of Object.entries(rules).slice(0, 300)) if (PERM_ID.test(k3) && obj(v3)) s3.rules[k3] = v3;
    }
    if (obj(d3.bookCond)) s3.bookCond = d3.bookCond;
    const limits = obj(d3.limits);
    if (limits) {
      for (const [k3, v3] of Object.entries(limits).slice(0, 300)) if (PERM_ID.test(k3) && (v3 === "limited" || v3 === "never")) s3.limits[k3] = v3;
    }
    const breaks = obj(d3.breaks);
    if (breaks) {
      for (const [k3, v3] of Object.entries(breaks).slice(0, 300)) if (PERM_ID.test(k3) && Array.isArray(v3)) s3.breaks[k3] = v3.filter((t3) => typeof t3 === "number" && isFinite(t3) && t3 > 0 && t3 < T).slice(-50);
    }
    const pun = obj(d3.pun);
    if (pun) {
      for (const [k3, v3] of Object.entries(pun).slice(0, 30)) if (/^p[a-z0-9]{1,12}$/.test(k3) && obj(v3)) s3.pun[k3] = v3;
    }
    if (Array.isArray(d3.running)) s3.running = d3.running.filter((x2) => obj(x2)).slice(0, 20);
    const cu = obj(d3.curses);
    if (cu) {
      for (const [k3, v3] of Object.entries(cu).slice(0, 60)) if (/^[A-Za-z0-9]{1,40}$/.test(k3) && obj(v3)) s3.curses[k3] = v3;
    }
    if (Array.isArray(d3.curseNever)) s3.curseNever = d3.curseNever.filter((x2) => typeof x2 === "string" && /^[A-Za-z0-9]{1,40}$/.test(x2)).slice(0, 200);
    const dd = obj(d3.deeds);
    if (dd) for (const side of ["mine", "wrote"]) {
      const o3 = obj(dd[side]);
      if (o3) {
        for (const [k3, v3] of Object.entries(o3).slice(0, 60)) if (/^d[a-z0-9]{8}$/.test(k3) && obj(v3)) s3.deeds[side][k3] = v3;
      }
    }
    const memo2 = obj(d3.memo);
    if (memo2) {
      for (const [k3, v3] of Object.entries(memo2).slice(0, 200)) if (MEMO_ID.test(k3) && (typeof v3 === "string" && v3.length <= 2e4 || typeof v3 === "number" && isFinite(v3) || typeof v3 === "boolean")) s3.memo[k3] = v3;
    }
    const ta = obj(d3.tally);
    if (ta) {
      for (const [k3, v3] of Object.entries(ta).slice(0, 40)) if (/^[a-zA-Z]{1,16}$/.test(k3) && typeof v3 === "number" && isFinite(v3) && v3 >= 0) s3.tally[k3] = Math.min(v3, T);
    }
    const sx = obj(d3.stats);
    for (const side of ["wear", "rules"]) {
      const o3 = sx ? obj(sx[side]) : null;
      if (o3) {
        for (const [k3, v3] of Object.entries(o3).slice(0, 150)) if (k3.length >= 1 && k3.length <= 50 && !/[<>]/.test(k3) && typeof v3 === "number" && isFinite(v3) && v3 > 0) s3.stats[side][k3] = Math.min(v3, T);
      }
    }
    const nm = obj(d3.names);
    if (nm) for (const [k3, v3] of Object.entries(nm).slice(0, 200)) {
      const x2 = obj(v3);
      if (/^[1-9][0-9]{0,8}$/.test(k3) && x2 && typeof x2.n === "string" && x2.n.length > 0 && x2.n.length <= 20 && !/[<>]/.test(x2.n))
        s3.names[k3] = { n: x2.n, must: x2.must === true, by: typeof x2.by === "number" && isFinite(x2.by) ? x2.by : 0, t: typeof x2.t === "number" && isFinite(x2.t) ? Math.min(x2.t, T) : 0 };
    }
    const ro = obj(d3.rooms);
    if (ro) for (const [k3, v3] of Object.entries(ro).slice(0, 12)) {
      const x2 = obj(v3);
      if (!/^r[a-z0-9]{6,10}$/.test(k3) || !x2 || typeof x2.code !== "string" || !x2.code || x2.code.length > 12e3 || !/^[A-Za-z0-9+/=$-]+$/.test(x2.code)) continue;
      s3.rooms[k3] = { name: oneLine(x2.name, 40) || "A room", at: num(x2.at, 0, T, 0), code: x2.code, map: x2.map === true, from: oneLine(x2.from, 40) };
    }
    const od = obj(d3.orders);
    if (od) {
      for (const [k3, v3] of Object.entries(od).slice(0, 30)) if (/^[a-z]{2,10}$/.test(k3) && (v3 === "off" || isRank(v3) && v3 !== "self" && v3 !== "blocked")) s3.orders[k3] = v3;
    }
    const bd = obj(d3.brand), oneBrand = (v3) => {
      const x2 = obj(v3);
      if (!x2 || typeof x2.id !== "string" || !/^b[a-z0-9]{6,12}$/.test(x2.id) || !isMember(x2.by)) return null;
      const stt = x2.st === "sealed" || x2.st === "taken" ? x2.st : "offered";
      return {
        id: x2.id,
        by: x2.by,
        byName: oneLine(x2.byName, 40),
        words: oneLine(x2.words, 100),
        slots: (Array.isArray(x2.slots) ? x2.slots : []).filter((g2) => typeof g2 === "string" && /^[A-Za-z0-9]{1,40}$/.test(g2)).slice(0, 12),
        at: num(x2.at, 0, T, 0),
        witness: isMember(x2.witness) ? x2.witness : 0,
        wName: oneLine(x2.wName, 40),
        st: stt,
        asked: isMember(x2.asked) ? x2.asked : 0
      };
    };
    if (bd) {
      s3.brand.on = oneBrand(bd.on);
      s3.brand.offer = oneBrand(bd.offer);
      if (s3.brand.on && s3.brand.on.st !== "sealed") s3.brand.on = null;
      s3.brand.given = (Array.isArray(bd.given) ? bd.given : []).slice(-30).map((v3) => obj(v3)).filter((x2) => !!x2 && typeof x2.id === "string" && isMember(x2.to)).map((x2) => ({ id: oneLine(x2.id, 14), to: x2.to, name: oneLine(x2.name, 40), words: oneLine(x2.words, 100), at: num(x2.at, 0, T, 0), wName: oneLine(x2.wName, 40) }));
    }
    const sh = obj(d3.shifts);
    if (sh) {
      const kind = (v3) => v3 === "hand" || v3 === "drone" ? v3 : "stock", mode = (v3) => v3 === "len" || v3 === "week" ? v3 : "days";
      const id = (v3) => typeof v3 === "string" && /^s[a-z0-9]{6,10}$/.test(v3) ? v3 : "";
      s3.shifts.plans = (Array.isArray(sh.plans) ? sh.plans : []).slice(0, 16).map((v3) => obj(v3)).filter((x2) => !!x2 && !!id(x2.id)).map((x2) => ({
        id: id(x2.id),
        kind: kind(x2.kind),
        dkind: oneLine(x2.dkind, 20) || "labour",
        name: oneLine(x2.name, 40),
        mode: mode(x2.mode),
        days: (Array.isArray(x2.days) ? x2.days : []).filter((n4) => Number.isInteger(n4) && n4 >= 0 && n4 <= 6).slice(0, 7),
        from: Math.round(num(x2.from, 0, 1439, 540)),
        to: Math.round(num(x2.to, 1, 1440, 600)),
        mins: Math.round(num(x2.mins, 15, 720, 60)),
        hours: Math.round(num(x2.hours, 1, 60, 5)),
        auto: x2.auto !== false,
        pauses: Math.round(num(x2.pauses, 0, 5, 3)),
        early: x2.early !== false,
        dress: x2.dress !== false,
        by: isMember(x2.by) ? x2.by : 0,
        at: num(x2.at, 0, T, 0),
        ...typeof x2.pun === "string" && /^p[a-z0-9]{1,12}$/.test(x2.pun) ? { pun: x2.pun } : {},
        ...typeof x2.ct === "string" && /^d[a-z0-9]{8}$/.test(x2.ct) ? { ct: x2.ct, cn: Math.round(num(x2.cn, 0, 40, 0)) } : {}
      }));
      const n3 = obj(sh.now);
      if (n3 && id(n3.id)) s3.shifts.now = {
        id: id(n3.id),
        kind: kind(n3.kind),
        dkind: oneLine(n3.dkind, 20) || "labour",
        name: oneLine(n3.name, 40),
        mode: mode(n3.mode),
        start: num(n3.start, 0, T, 0),
        until: num(n3.until, 0, T, 0),
        need: num(n3.need, 0, 1e10, 0),
        worked: num(n3.worked, 0, 1e10, 0),
        last: num(n3.last, 0, T, 0),
        paused: num(n3.paused, 0, T, 0),
        pausesLeft: Math.round(num(n3.pausesLeft, 0, 5, 0)),
        early: n3.early !== false,
        dress: n3.dress === true
      };
      const wk = obj(sh.week);
      if (wk) s3.shifts.week = { start: num(wk.start, 0, T, 0), ms: num(wk.ms, 0, 1e10, 0) };
      const dn = obj(sh.done);
      if (dn) {
        for (const [k3, v3] of Object.entries(dn).slice(0, 12)) if (id(k3) && typeof v3 === "string" && v3.length <= 12) s3.shifts.done[k3] = v3;
      }
    }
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
    const go3 = () => {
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
    if (soon) go3();
    else saveT = setTimeout(go3, 1500);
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
      mod2.hookFunction("ServerInfo", 0, (args, next2) => {
        try {
          const d3 = args[0];
          heard(d3 && typeof d3 === "object" ? d3.Time : void 0);
        } catch (e3) {
        }
        return next2(args);
      });
    } catch (e3) {
      console.warn("[Deed] the server's clock can't be heard:", e3);
    }
  }

  // deed/src/private.ts
  var privateMe = () => PRIVATE_SELF.includes(me());
  var seesAll = (mn) => !privateMe() || mn === me();
  function onlyTheirs(list3, mn, made) {
    return seesAll(mn) ? list3 : list3.filter(made);
  }

  // deed/src/ladder.ts
  var list = (v3) => Array.isArray(v3) ? v3.filter(isMember) : [];
  var ownerOf = () => {
    const o3 = W.Player && W.Player.Ownership;
    const n3 = o3 && o3.MemberNumber;
    return isMember(n3) && n3 !== me() ? n3 : 0;
  };
  var isFarm = (mn) => st().stock && (mn === BOT || PROPRIETORS.includes(mn) && !privateMe()) && mn !== me();
  var loversOf = () => list((W.Player && W.Player.Lovership || []).map((l3) => l3 && l3.MemberNumber)).filter((m3) => m3 !== me());
  function rankOf(mn) {
    if (!isMember(mn)) return "blocked";
    if (mn === me()) return "self";
    const P4 = W.Player || {}, S7 = st();
    if (list(P4.BlackList).includes(mn) || list(P4.GhostList).includes(mn)) return "blocked";
    if (isFarm(mn)) return "farm";
    if (ownerOf() === mn) return "owner";
    if (S7.keys.includes(mn)) return "key";
    if (S7.stock && S7.staff.includes(mn)) return "staff";
    if (loversOf().includes(mn)) return "lover";
    if (S7.mistresses.includes(mn)) return "mistress";
    if (list(P4.WhiteList).includes(mn)) return "white";
    if (list(P4.FriendList).includes(mn)) return "friend";
    return "public";
  }
  var RANK_WORDS = {
    self: "you",
    farm: "the farm",
    owner: "your owner",
    key: "your keyholder",
    staff: "farm staff",
    lover: "your lover",
    mistress: "your mistress",
    white: "on your whitelist",
    friend: "your friend",
    public: "nobody of yours",
    blocked: "on your blacklist"
  };
  var THEIR_WORDS = {
    self: "them",
    farm: "the farm, to them",
    owner: "their owner",
    key: "their keyholder",
    staff: "farm staff, to them",
    lover: "their lover",
    mistress: "their mistress",
    white: "on their whitelist",
    friend: "their friend",
    public: "nobody special to them",
    blocked: "blocked"
  };
  var UP_FROM = {
    self: "Only you",
    farm: "The farm (if you're farm stock)",
    owner: "Your owner and up",
    key: "Keyholders and up",
    staff: "Farm staff and up",
    lover: "Lovers and up",
    mistress: "Mistresses and up",
    white: "Your whitelist and up",
    friend: "Your friends and up",
    public: "Anyone but your blacklist",
    blocked: "Nobody"
  };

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

  // deed/src/peers.ts
  var peers = {};
  var runsDeed = (mn) => !!peers[mn] && here(mn);
  var deedVer = (mn) => peers[mn] ? peers[mn].ver : "";
  var since = {};
  function sweepPeers() {
    const t3 = Date.now();
    for (const k3 of Object.keys(peers)) if (!here(+k3)) delete peers[+k3];
    for (const k3 of Object.keys(since)) if (!here(+k3)) delete since[+k3];
    for (const k3 of Object.keys(asked)) if (!here(+k3)) delete asked[+k3];
    for (const c3 of W.ChatRoomCharacter || []) if (c3 && typeof c3.MemberNumber === "number" && !since[c3.MemberNumber]) since[c3.MemberNumber] = t3;
  }
  var hereSince = (mn) => here(mn) ? since[mn] || 0 : 0;
  var asked = {};
  var askedAt = (mn) => asked[mn] || 0;
  function ping(mn, pressed) {
    if (!here(mn) || mn === me() || mn === BOT) return false;
    if (!pressed && Date.now() - (asked[mn] || 0) < 6e4) return false;
    asked[mn] = Date.now();
    return sendTo(mn, "deedHi", { ver: VERSION });
  }
  function diceFolk() {
    const out = [];
    for (const c3 of W.ChatRoomCharacter || []) {
      const mn = c3 && c3.MemberNumber;
      if (typeof mn !== "number" || mn === me() || mn === BOT) continue;
      if (!peers[mn]) ping(mn);
      out.push({ mn, name: String(c3.Nickname || c3.Name || "#" + mn), deed: !!peers[mn] });
    }
    return out.sort((a3, b2) => Number(b2.deed) - Number(a3.deed) || a3.name.localeCompare(b2.name));
  }
  function peerTick() {
    if (!inRoom()) return;
    sweepPeers();
    const t3 = Date.now();
    let n3 = 0;
    for (const c3 of W.ChatRoomCharacter || []) {
      const mn = c3 && c3.MemberNumber;
      if (typeof mn !== "number" || mn === me() || mn === BOT || peers[mn] || t3 - (since[mn] || t3) < 2e4 || t3 - (asked[mn] || 0) < 15 * 6e4) continue;
      ping(mn, true);
      if (++n3 >= 3) break;
    }
  }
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
      mod2.hookFunction("ChatRoomSync", 11, (args, next2) => {
        const r3 = next2(args);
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
    setTimeout(() => {
      try {
        if (inRoom()) {
          hi();
          after();
        }
      } catch (e3) {
      }
    }, 2500);
    setInterval(peerTick, 2e4);
  }

  // deed/src/parts.ts
  var dosing = () => {
    const d3 = disp();
    return d3 && typeof d3.dose === "function" && typeof d3.book === "function" ? d3 : null;
  };
  function disp() {
    try {
      const D4 = W.FarmhandDispensary, p3 = D4 && typeof D4.deedPart === "function" ? D4.deedPart() : null;
      return p3 && typeof p3.letOut === "function" && typeof p3.mirror === "function" ? p3 : null;
    } catch (e3) {
      return null;
    }
  }
  function companion() {
    try {
      const C4 = W.FarmhandCompanion;
      return C4 && typeof C4.hardPrefs === "function" && typeof C4.setHardPrefs === "function" ? C4 : null;
    } catch (e3) {
      return null;
    }
  }

  // deed/src/tally.ts
  var TALLY_KEYS = [
    "signed",
    "kept",
    "early",
    "safeworded",
    "clause",
    "broke",
    "pun",
    "punLifted",
    "curseBack",
    "hard",
    "hardMs",
    "shifts",
    "shiftMs",
    "shiftEarly",
    "orders",
    "ordersMissed",
    "brands",
    "boundMs",
    "gaggedMs",
    "blindMs",
    "deafMs",
    "chasteMs",
    "pluggedMs",
    "kneelMs",
    "edgeMs"
  ];
  function bump(k3, n3) {
    const T4 = st().tally, by = typeof n3 === "number" && isFinite(n3) ? Math.max(0, n3) : 1;
    if (!by) return;
    if (!T4.since) T4.since = now();
    T4[k3] = Math.min(4e12, (T4[k3] || 0) + by);
    save();
  }
  var count = (k3) => st().tally[k3] || 0;
  var since2 = () => st().tally.since || 0;
  function tallyAll() {
    const out = {};
    for (const k3 of TALLY_KEYS) out[k3] = count(k3);
    out.since = since2();
    return out;
  }
  function span(ms) {
    const m3 = Math.max(0, Math.round(ms / 6e4)), d3 = Math.floor(m3 / 1440), h4 = Math.floor(m3 % 1440 / 60), mm = m3 % 60;
    if (d3) return d3 + " day" + (d3 === 1 ? "" : "s") + (h4 ? " " + h4 + " h" : "");
    if (h4) return h4 + " h" + (mm ? " " + mm + " min" : "");
    return mm + " min";
  }
  var yes = (P4, f4) => {
    try {
      return typeof P4[f4] === "function" && !!P4[f4].call(P4);
    } catch (e3) {
      return false;
    }
  };
  function stateNow() {
    const P4 = W.Player;
    if (!P4 || !Array.isArray(P4.Appearance)) return {};
    const A2 = P4.ArousalSettings || {};
    return {
      boundMs: yes(P4, "IsRestrained") || typeof P4.CanInteract === "function" && !yes(P4, "CanInteract"),
      gaggedMs: yes(P4, "IsGagged"),
      blindMs: yes(P4, "IsBlind"),
      deafMs: yes(P4, "IsDeaf"),
      chasteMs: yes(P4, "IsChaste"),
      pluggedMs: yes(P4, "IsPlugged") || yes(P4, "IsVulvaFull") || yes(P4, "IsAssFull"),
      kneelMs: yes(P4, "IsKneeling"),
      edgeMs: A2.Active !== "Inactive" && Number(A2.Progress) >= 90
    };
  }
  function gearNow() {
    const P4 = W.Player, out = /* @__PURE__ */ new Set();
    for (const x2 of P4 && Array.isArray(P4.Appearance) ? P4.Appearance : []) {
      const it = x2;
      const g2 = it && it.Asset && it.Asset.Group;
      if (!g2 || g2.Category !== "Item" || !String(g2.Name || "").startsWith("Item")) continue;
      const name = String(it.Craft && it.Craft.Name || it.Asset.Description || it.Asset.Name || "").replace(/[<>]/g, "").trim().slice(0, 50);
      if (name) out.add(name);
    }
    return [...out];
  }
  var lastTick = 0;
  var ticks = 0;
  function statTick(at3) {
    const t3 = typeof at3 === "number" ? at3 : Date.now(), dt = lastTick ? Math.min(12e4, Math.max(0, t3 - lastTick)) : 0;
    lastTick = t3;
    if (!dt) return;
    const T4 = st().tally, on2 = stateNow();
    let any = false;
    for (const [k3, v3] of Object.entries(on2)) if (v3) {
      T4[k3] = Math.min(4e12, (T4[k3] || 0) + dt);
      any = true;
    }
    const W2 = st().stats.wear;
    for (const g2 of gearNow()) {
      W2[g2] = Math.min(4e12, (W2[g2] || 0) + dt);
      any = true;
    }
    const keys = Object.keys(W2);
    if (keys.length > 150) for (const k3 of keys.sort((a3, b2) => W2[a3] - W2[b2]).slice(0, keys.length - 150)) delete W2[k3];
    if (any && !T4.since) T4.since = now();
    if (any && ++ticks % 10 === 0) save();
  }
  function initStats() {
    setInterval(() => {
      try {
        statTick();
      } catch (e3) {
      }
    }, 6e4);
  }
  function bumpRule(id) {
    const R3 = st().stats.rules;
    R3[id] = Math.min(4e12, (R3[id] || 0) + 1);
  }
  function statLists() {
    const S7 = st().stats, top = (o3, n3) => Object.entries(o3).sort((a3, b2) => b2[1] - a3[1]).slice(0, n3);
    return { wear: top(S7.wear, 12), rules: top(S7.rules, 12) };
  }

  // deed/src/ring.ts
  var hardOn = () => st().hard.on;
  function keyholders() {
    const out = [], o3 = ownerOf();
    if (o3) out.push(o3);
    if (st().stock && !privateMe()) {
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
  var who2 = (mn) => mn === me() ? "you" : nameOf(mn, st().wards[mn] ? st().wards[mn].name : "");
  var days = (n3) => n3 + " day" + (n3 === 1 ? "" : "s");
  var clampDays = (v3) => Math.max(0, Math.min(MAX_DAYS, Math.round(Number(v3) || 0)));
  function mirrorKeys() {
    mirror();
  }
  function mirror() {
    try {
      const D4 = disp();
      if (D4) {
        const H2 = st().hard;
        D4.mirror({ on: H2.on, since: H2.since, until: H2.until, checkAt: H2.checkAt, keys: st().keys.slice() });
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
    const why = setRole(me(), "key", v3, true);
    return why ? { ok: false, why } : { ok: true };
  }
  function removeKey(v3) {
    const why = setRole(me(), "key", v3, false);
    return why ? { ok: false, why } : { ok: true };
  }
  function lock(d3) {
    if (hardOn()) return { ok: false, why: "on" };
    if (!keyholders().length) return { ok: false, why: "nokey" };
    const t3 = now(), n3 = clampDays(d3), S7 = st();
    S7.hard = { on: true, since: t3, until: n3 ? t3 + n3 * DAY : 0, checkAt: t3, ended: S7.hard.ended };
    bump("hard");
    add(me(), "hard", n3 ? "locked in for " + days(n3) : "locked in with no end date", true);
    note("\u{1F512} Hardcore's on. " + (n3 ? "It ends in " + days(n3) + "." : "With no end date, it lets go after " + CHECK_DAYS + " days without a keyholder checkin' in.") + " Your keyholders: " + keyholders().map(who2).join(", ") + ".");
    hardChanged();
    return { ok: true };
  }
  function unlock(by, why) {
    if (!hardOn()) return false;
    const H2 = st().hard;
    if (H2.since) bump("hardMs", now() - H2.since);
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
    const H2 = st().hard, t3 = now(), last2 = H2.checkAt;
    H2.checkAt = t3;
    if (t3 - last2 > DAY) add(by, "key", "checked in");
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
    let n3 = 0;
    for (const k3 of keys) {
      if (sendTo(k3, runsDeed(k3) ? "deedAsk" : "dispAsk", { name })) n3++;
      else if (beep(k3, "\u{1F5DD}\uFE0F " + name + " (" + me() + ") is askin' to be let out of hardcore. With The Farmhand's Deed: open it, Key ring. With the Dispensary: its page, Keys you hold. With the Companion: /keys letout " + me() + ".")) n3++;
    }
    add(me(), "ask", "asked to be let out");
    note("\u{1F5DD}\uFE0F Hardcore holds. " + (n3 ? "Your keyholders have been asked to let you out: " + keys.map(who2).join(", ") + "." : "None of your keyholders could be reached just now."));
    return n3;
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
      const D4 = disp();
      if (D4) extra = D4.keyState() || {};
    } catch (e3) {
      extra = {};
    }
    let comp = null;
    try {
      const C4 = companion();
      comp = C4 ? C4.hardPrefs() : null;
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
    const H2 = st().hard, nm = who2(by), act = String(m3.do || "");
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
      const said3 = [];
      try {
        const D4 = disp();
        if (D4) {
          const n3 = D4.letOut(by);
          said3.push(n3 + " dose" + (n3 === 1 ? "" : "s") + " lifted");
        }
      } catch (e3) {
      }
      add(by, "key", "let you out" + (said3.length ? " (" + said3.join(", ") + ")" : ""), true);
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
      const n3 = clampDays(m3.days), t3 = now();
      H2.until = n3 ? t3 + n3 * DAY : 0;
      H2.checkAt = t3;
      add(by, "hard", n3 ? "set the end to " + days(n3) + " from now" : "took the end date away", true);
      note("\u{1F5DD}\uFE0F " + nm + " " + (n3 ? "set your hardcore to end in " + days(n3) + "." : "took your end date away. A keyholder checks in every " + CHECK_DAYS + " days instead."));
      hardChanged();
      return true;
    }
    if (act === "set") {
      const said3 = [];
      try {
        const D4 = disp();
        if (D4) said3.push(...D4.keySet(by, m3));
      } catch (e3) {
      }
      try {
        const C4 = companion();
        const want = m3.companion;
        if (C4 && want && typeof want === "object") said3.push(...C4.setHardPrefs(want));
      } catch (e3) {
      }
      if (!said3.length) return true;
      add(by, "set", "changed " + said3.join(", "), true);
      note("\u{1F5DD}\uFE0F " + nm + " changed your settings: " + said3.join("; ") + ".");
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
    note("\u{1F5DD}\uFE0F " + who2(from) + " is askin' to be let out of hardcore. Open the Deed (Key ring, Keys you hold) to let them out.");
  }
  function keyDo(mn, what2, data) {
    const w3 = wards()[mn], deed = runsDeed(mn) || !!(w3 && w3.deed);
    if (sendTo(mn, deed ? "deedKey" : "dispKey", Object.assign({ do: what2 }, data || {}))) return "room";
    const words2 = { check: "checked in on your hardcore", letout: "let you out", end: "ended your hardcore" };
    if (!words2[what2]) return null;
    return beep(mn, "\u{1F5DD}\uFE0F " + myName() + " " + words2[what2] + ". [fd:" + what2 + "]") ? "beep" : null;
  }
  function initRing(mod2, more) {
    try {
      mod2.hookFunction("ChatRoomMessage", 11, (args, next2) => {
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
        return next2(args);
      });
    } catch (e3) {
      console.warn("[Deed] keyholders can't reach you:", e3);
    }
    try {
      mod2.hookFunction("ServerAccountBeep", 11, (args, next2) => {
        try {
          const d3 = args[0], t3 = d3 && typeof d3.Message === "string" ? /\s*\[fd:(check|letout|end)\]\s*$/.exec(d3.Message) : null;
          if (d3 && t3) {
            if (isKey(d3.MemberNumber)) onKey(d3.MemberNumber, { do: t3[1] }, "beep");
            d3.Message = d3.Message.slice(0, t3.index);
          }
        } catch (e3) {
        }
        return next2(args);
      });
    } catch (e3) {
    }
  }
  var _resetAsk = () => {
    askedAt2 = 0;
  };

  // deed/src/perms.ts
  var PERMS = [
    {
      id: "view",
      group: "Your Deed",
      label: "See your Deed",
      about: "Look at your Deed from theirs: who you belong to, who may do what, and your hardcore.",
      def: { min: "white", self: true },
      floor: "owner",
      hasSelf: false
    },
    {
      id: "ledger",
      group: "Your Deed",
      label: "Read your Ledger",
      about: "Everythin' your Deed's written down. Whoever reads it is written in it too.",
      def: { min: "key", self: true },
      floor: "owner",
      hasSelf: false
    },
    {
      id: "perms",
      group: "Your Deed",
      label: "Change who may do what",
      about: "These settings. Nobody can give a say-so a place higher than their own.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "rules",
      group: "Rule book",
      label: "Put rules on you",
      about: "Switch rules on and off, set them, and say when they hold. Your limits stay yours.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "rules.limited",
      group: "Rule book",
      label: "Rules you've marked limited",
      about: "The rules you've marked limited need this say-so as well.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "punish",
      group: "Rule book",
      label: "Punish you",
      about: "Make punishments, say what breakin' a rule brings, give them and lift them.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "curses",
      group: "Rule book",
      label: "Curse you",
      about: "Curse your slots (what's on them comes back), switch curses on and off, and lift them.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "orders",
      group: "Orders",
      label: "Say who may give which order",
      about: "Your Orders page: who may whisper you which order. Nobody sets one higher than their own place.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "shifts",
      group: "Shifts",
      label: "Set your shifts",
      about: "Your Shifts page: when you're on shift for the farm, as what, and its pauses.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    // (Dec 25, Laynie: "keyholders could open the farmhand companion settings, dispensary settings, and deed settings to
    // alter them ... of the ones they hold keys for"): addonsets.ts. You change your own in the add-ons themselves.
    {
      id: "settings",
      group: "Your add-ons",
      label: "Change your add-on settings",
      about: "Your Farmhand Companion's switches (what the farm may do to you, and the farm's own) and your Dispensary's (who can dose you, its clock, which doses can take you), from your Deed's page. Never your limits, your privacy, or how things look on your screen. You're told every change, and your safeword (outside hardcore) puts them back.",
      def: { min: "key", self: true },
      floor: "self",
      hasSelf: false
    },
    // (Dec 25) the notebook in your Ledger, and readin' notes out to the room: notes.ts
    {
      id: "notes",
      group: "Your Ledger",
      label: "Write in your notebook",
      about: "Praise, a scoldin', or a note, up to 4,000 letters, in your Ledger's notebook. With it they can take notes out too; whoever wrote one can always take theirs.",
      def: { min: "lover", self: true },
      floor: "owner",
      hasSelf: true
    },
    {
      id: "readout",
      group: "Your Ledger",
      label: "Make you read a note out loud",
      about: "Your Deed says a note from your notebook to the room for you, who wrote it first. Whoever wrote a note can always have it read.",
      def: { min: "key", self: true },
      floor: "owner",
      hasSelf: false
    },
    // (Dec 25, like BC+'s Relationships) names.ts
    {
      id: "names",
      group: "Your Deed",
      label: "Name the people you know",
      about: "What you call somebody: the name you see in place of theirs, and whether it's the only one you may use for them.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    },
    {
      id: "roles",
      group: "Your Deed",
      label: "Change your keyholders and mistresses",
      about: "Add somebody or take them off, at their own place or below it. Keyholders stay as they are while you're in hardcore.",
      def: { min: "owner", self: true },
      floor: "self",
      hasSelf: true
    }
  ];
  var byId = (id) => PERMS.find((p3) => p3.id === id);
  var say = (id) => {
    const P4 = byId(id), s3 = st().perms[id];
    return s3 ? { min: s3.min, self: s3.self } : P4 ? { ...P4.def } : { min: "self", self: true };
  };
  function may(mn, id) {
    const P4 = byId(id);
    if (!P4) return false;
    const r3 = rankOf(mn);
    if (r3 === "blocked") return false;
    if (r3 === "self") {
      if (!P4.hasSelf) return true;
      if (hardOn()) return false;
      return say(id).self;
    }
    if (hardOn() && isKey(mn) && (id === "view" || id === "perms" || id === "roles" || id === "rules" || id === "rules.limited" || id === "punish" || id === "curses" || id === "settings")) return true;
    if (P4.floor !== "self" && ix(r3) <= ix(P4.floor)) return true;
    return ix(r3) <= ix(say(id).min);
  }
  var topFor = (by) => {
    const r3 = rankOf(by);
    return r3 === "self" ? 0 : ix(r3);
  };
  var placesFor = (by, id) => {
    const P4 = byId(id);
    if (!P4) return [];
    const lo = Math.max(ix(P4.floor), topFor(by));
    return RANKS.filter((r3) => r3 !== "blocked" && ix(r3) >= lo);
  };
  var hasSay = (by, id) => rankOf(by) !== "self" && may(by, "perms") && (may(by, id) || hardOn() && isKey(by));
  var SAY_WHY = {
    nosuch: "There's no such say-so.",
    bad: "That isn't a place on the ladder.",
    blocked: "You're blocked.",
    locked: "Not while you're in hardcore: your keyholders hold the say.",
    yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
    nosay: "You don't have the say for that.",
    floor: "Your owner (and the farm, for farm stock) always keep that one.",
    above: "Nobody can give a say-so a place higher than their own.",
    safeword: "You can't give it yourself back: somebody with the say does, or your safeword does.",
    same: "It's already that."
  };
  function canSet(by, id, min, self) {
    const P4 = byId(id);
    if (!P4) return "nosuch";
    if (!isRank(min) || min === "blocked" || self !== void 0 && typeof self !== "boolean") return "bad";
    const r3 = rankOf(by), cur2 = say(id);
    if (r3 === "blocked") return "blocked";
    if (r3 === "self") {
      if (hardOn()) return "locked";
      if (!say("perms").self) return "yours";
    } else if (!hasSay(by, id)) return "nosay";
    if (ix(min) < ix(P4.floor)) return "floor";
    if (r3 !== "self" && ix(min) < ix(r3)) return "above";
    const newSelf = P4.hasSelf && typeof self === "boolean" ? self : cur2.self;
    if (r3 === "self" && newSelf && !cur2.self) return "safeword";
    if (min === cur2.min && newSelf === cur2.self) return "same";
    return null;
  }
  function setSay(by, id, min, self) {
    const why = canSet(by, id, min, self);
    if (why) return why;
    const P4 = byId(id), cur2 = say(id), S7 = st();
    const next2 = { min, self: P4.hasSelf && typeof self === "boolean" ? self : cur2.self };
    S7.perms[id] = next2;
    S7.preset = "";
    const bits = [];
    if (next2.min !== cur2.min) bits.push(UP_FROM[next2.min].toLowerCase());
    if (next2.self !== cur2.self) bits.push(next2.self ? "you have it over yourself again" : "you no longer have it over yourself");
    const what2 = "\u201C" + P4.label + "\u201D: " + bits.join("; ");
    add(by, "perm", (by === me() ? "set " : nameOf(by) + " set ") + what2, true);
    if (by !== me()) note("\u2696\uFE0F " + who(by) + " changed your Deed: " + what2 + ".");
    return null;
  }
  var PRESETS = [
    {
      id: "charge",
      name: "In charge",
      about: "Only you change your Deed. Your lovers can see it, and your owner reads your Ledger.",
      set: {
        view: { min: "lover", self: true },
        ledger: { min: "owner", self: true },
        perms: { min: "self", self: true },
        roles: { min: "self", self: true },
        rules: { min: "self", self: true },
        "rules.limited": { min: "self", self: true },
        punish: { min: "self", self: true },
        curses: { min: "self", self: true },
        settings: { min: "self", self: true }
      }
    },
    {
      id: "switch",
      name: "Switch",
      about: "You and your owner change it. Your whitelist can see it, and your keyholders read your Ledger. (Where every Deed starts.)",
      set: {
        view: { min: "white", self: true },
        ledger: { min: "key", self: true },
        perms: { min: "owner", self: true },
        roles: { min: "owner", self: true },
        rules: { min: "owner", self: true },
        "rules.limited": { min: "owner", self: true },
        punish: { min: "owner", self: true },
        curses: { min: "owner", self: true },
        settings: { min: "key", self: true }
      }
    },
    {
      id: "stock",
      name: "Livestock",
      about: "Your keyholders change it, and so can you. Your whitelist can see it.",
      set: {
        view: { min: "white", self: true },
        ledger: { min: "key", self: true },
        perms: { min: "key", self: true },
        roles: { min: "key", self: true },
        rules: { min: "key", self: true },
        "rules.limited": { min: "owner", self: true },
        punish: { min: "key", self: true },
        curses: { min: "key", self: true },
        settings: { min: "key", self: true }
      }
    },
    {
      id: "property",
      name: "Property",
      about: "Your keyholders change it, and you can't: you've given your say away. Somebody with the say gives it back, or your safeword does (outside hardcore). Your lovers read your Ledger.",
      set: {
        view: { min: "white", self: true },
        ledger: { min: "lover", self: true },
        perms: { min: "key", self: false },
        roles: { min: "key", self: false },
        rules: { min: "key", self: false },
        "rules.limited": { min: "key", self: false },
        punish: { min: "key", self: false },
        curses: { min: "key", self: false },
        settings: { min: "key", self: true }
      }
    }
  ];
  function canPreset() {
    return hardOn() ? "locked" : !say("perms").self ? "yours" : null;
  }
  function putPreset(id) {
    const p3 = PRESETS.find((x2) => x2.id === id), S7 = st();
    if (!p3 || canPreset()) return false;
    for (const [k3, v3] of Object.entries(p3.set)) S7.perms[k3] = { ...v3 };
    S7.preset = p3.id;
    add(me(), "perm", "put on the " + p3.name + " preset", true);
    return true;
  }
  var presetName = () => {
    const p3 = PRESETS.find((x2) => x2.id === st().preset);
    return p3 ? p3.name : "your own";
  };
  function giveBack() {
    const S7 = st();
    let n3 = 0;
    for (const P4 of PERMS) if (P4.hasSelf && !say(P4.id).self) {
      S7.perms[P4.id] = { ...say(P4.id), self: true };
      n3++;
    }
    if (n3) {
      S7.preset = "";
      save(true);
    }
    return n3;
  }
  var ROLE_WHY = {
    number: "That isn't a member number.",
    self: "Not yourself.",
    already: "They're already there.",
    none: "They aren't there.",
    full: "That list's full: take somebody off first.",
    locked: "Not while you're in hardcore.",
    yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
    nosay: "You don't have the say for that.",
    above: "Nobody can put somebody in a place higher than their own.",
    bad: "There's no such place."
  };
  var ROLE_LIST = { key: "keys", mistress: "mistresses" };
  var ROLE_MAX = { key: MAX_KEYS, mistress: MAX_MISTRESSES };
  var ROLE_WORD = { key: "keyholder", mistress: "mistress" };
  function canRole(by, role, v3, on2) {
    if (role !== "key" && role !== "mistress") return "bad";
    const mn = Math.round(Number(v3));
    if (!isMember(mn)) return "number";
    if (mn === me()) return "self";
    const r3 = rankOf(by), S7 = st(), list3 = S7[ROLE_LIST[role]];
    if (r3 === "blocked") return "nosay";
    if (role === "key" && hardOn()) return "locked";
    if (r3 === "self") {
      if (hardOn()) return "locked";
      if (!say("roles").self) return "yours";
    } else {
      if (!may(by, "roles")) return "nosay";
      if (ix(role) < ix(r3)) return "above";
    }
    if (on2) {
      if (list3.includes(mn) || role === "key" && keyholders().includes(mn)) return "already";
      if (list3.length >= ROLE_MAX[role]) return "full";
    } else if (!list3.includes(mn)) return "none";
    return null;
  }
  function setRole(by, role, v3, on2) {
    const why = canRole(by, role, v3, on2);
    if (why) return why;
    const mn = Math.round(Number(v3)), S7 = st(), list3 = S7[ROLE_LIST[role]];
    if (on2) list3.push(mn);
    else list3.splice(list3.indexOf(mn), 1);
    const them = who(mn), word = ROLE_WORD[role];
    const what2 = on2 ? "added " + them + " as " + (role === "key" ? "a keyholder" : "a mistress") : "took " + them + " off your " + word + (role === "key" ? "s" : "es");
    add(by, role === "key" ? "key" : "perm", (by === me() ? "" : nameOf(by) + " ") + what2, true);
    if (by !== me()) note("\u2696\uFE0F " + who(by) + " " + what2 + ".");
    if (role === "key") mirrorKeys();
    return null;
  }
  var theirs = {};
  var theirDeed = (mn) => theirs[mn] || null;
  var expect = {};
  var expecting = (mn) => !!expect[mn] && Date.now() - expect[mn] < 6e4;
  var askDeed = (mn) => {
    expect[mn] = Date.now();
    return sendTo(mn, "deedPermAsk", {});
  };
  var askSet = (mn, id, min, self) => {
    expect[mn] = Date.now();
    return sendTo(mn, "deedPermSet", self === void 0 ? { id, min } : { id, min, self });
  };
  var askRole = (mn, role, who3, on2) => {
    expect[mn] = Date.now();
    return sendTo(mn, "deedRoleSet", { role, mn: who3, on: on2 });
  };
  function viewFor(mn) {
    const S7 = st();
    return {
      name: myName(),
      you: rankOf(mn),
      hard: hardOn(),
      preset: S7.preset,
      stock: S7.stock,
      owner: ownerOf(),
      keys: onlyTheirs(S7.keys.slice(), mn, (k3) => k3 === mn),
      mistresses: onlyTheirs(S7.mistresses.slice(), mn, (k3) => k3 === mn),
      // (a private Deed: private.ts)
      perms: PERMS.map((P4) => {
        const s3 = say(P4.id);
        return { id: P4.id, min: s3.min, self: s3.self, may: hasSay(mn, P4.id), places: placesFor(mn, P4.id) };
      }),
      roles: { key: !hardOn() && may(mn, "roles") && ix("key") >= topFor(mn), mistress: may(mn, "roles") && ix("mistress") >= topFor(mn) }
    };
  }
  var members = (v3, max) => Array.isArray(v3) ? v3.filter(isMember).slice(0, max) : [];
  function cleanView(m3) {
    const perms = [];
    for (const x2 of Array.isArray(m3.perms) ? m3.perms.slice(0, 200) : []) {
      const o3 = x2 && typeof x2 === "object" ? x2 : null;
      if (!o3 || !byId(String(o3.id)) || !isRank(o3.min)) continue;
      perms.push({ id: String(o3.id), min: o3.min, self: o3.self !== false, may: o3.may === true, places: Array.isArray(o3.places) ? o3.places.filter(isRank).filter((r3) => r3 !== "blocked") : [] });
    }
    const roles = m3.roles && typeof m3.roles === "object" ? m3.roles : {};
    return {
      at: now(),
      no: false,
      why: "",
      name: oneLine(m3.name, 40),
      you: isRank(m3.you) ? m3.you : "public",
      hard: m3.hard === true,
      preset: typeof m3.preset === "string" ? oneLine(m3.preset, 12) : "",
      stock: m3.stock === true,
      perms,
      owner: isMember(m3.owner) ? m3.owner : 0,
      keys: members(m3.keys, MAX_KEYS),
      mistresses: members(m3.mistresses, MAX_MISTRESSES),
      roles: { key: roles.key === true, mistress: roles.mistress === true }
    };
  }
  var sent = {};
  function slow(mn) {
    const t3 = Date.now(), l3 = sent[mn] = (sent[mn] || []).filter((x2) => t3 - x2 < 6e4);
    if (l3.length >= 20) return true;
    l3.push(t3);
    return false;
  }
  var lookedAt = {};
  function onPermMsg(m3) {
    const from = m3.from;
    if (m3.type === "deedPermAsk") {
      if (!may(from, "view")) {
        sendTo(from, "deedPermNo", { why: "view" });
        return true;
      }
      if (Date.now() - (lookedAt[from] || 0) > 36e5) {
        lookedAt[from] = Date.now();
        add(from, "read", "looked at your Deed");
      }
      sendTo(from, "deedPerms", viewFor(from));
      return true;
    }
    if (m3.type === "deedPermSet" || m3.type === "deedRoleSet") {
      if (slow(from)) {
        sendTo(from, "deedPermNo", { why: "slow" });
        return true;
      }
      const why = m3.type === "deedPermSet" ? setSay(from, String(m3.id || ""), m3.min, typeof m3.self === "boolean" ? m3.self : void 0) : setRole(from, m3.role, m3.mn, m3.on === true);
      if (why) sendTo(from, "deedPermNo", { why });
      if (may(from, "view")) sendTo(from, "deedPerms", viewFor(from));
      return true;
    }
    if (m3.type === "deedPerms") {
      if (expecting(from)) {
        theirs[from] = cleanView(m3);
        changed();
      }
      return true;
    }
    if (m3.type === "deedPermNo") {
      if (expecting(from)) {
        const why = typeof m3.why === "string" ? m3.why : "";
        const words2 = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : SAY_WHY[why] || ROLE_WHY[why] || "Their Deed said no.";
        const had = theirs[from];
        theirs[from] = had && why !== "view" ? { ...had, why: words2 } : { ...had || cleanView({ type: "", from }), no: why === "view", why: words2 };
        changed();
      }
      return true;
    }
    return false;
  }
  var _resetPerms = () => {
    for (const k3 of Object.keys(sent)) delete sent[Number(k3)];
    for (const k3 of Object.keys(lookedAt)) delete lookedAt[Number(k3)];
  };

  // deed/src/ledger.ts
  function add(by, k3, what2, soon) {
    const S7 = st();
    S7.ledger.push({ t: now(), by: isMember(by) ? by : 0, k: k3, what: clip(what2, 200) });
    if (S7.ledger.length > LEDGER_MAX) S7.ledger.splice(0, S7.ledger.length - LEDGER_MAX);
    save(soon);
  }
  var entries = () => st().ledger.slice();
  var pairs = (x2, ok) => (Array.isArray(x2) ? x2 : []).slice(0, 12).filter((p3) => Array.isArray(p3) && typeof p3[0] === "string" && ok(p3[0]) && typeof p3[1] === "number" && isFinite(p3[1]) && p3[1] > 0).map((p3) => [p3[0], p3[1]]);
  var theirs2 = {};
  var theirLedger = (mn) => theirs2[mn] || null;
  var askedAt3 = {};
  var askLedger = (mn) => {
    askedAt3[mn] = Date.now();
    return sendTo(mn, "deedLedgerAsk", {});
  };
  var wasAsked = (mn) => {
    const t3 = askedAt3[mn];
    if (!t3 || Date.now() - t3 > 6e4) return false;
    delete askedAt3[mn];
    return true;
  };
  var readAt = {};
  function onLedgerMsg(m3) {
    if (m3.type === "deedLedgerAsk") {
      if (!may(m3.from, "ledger")) {
        sendTo(m3.from, "deedLedgerNo", {});
        return true;
      }
      sendTo(m3.from, "deedLedger", { name: myName(), list: onlyTheirs(entries(), m3.from, (e3) => e3.by === m3.from).slice(-150), tally: seesAll(m3.from) ? tallyAll() : void 0, lists: seesAll(m3.from) ? statLists() : void 0 });
      if (m3.from !== me() && now() - (readAt[m3.from] || 0) > 36e5) {
        readAt[m3.from] = now();
        add(m3.from, "read", "read your Ledger");
      }
      return true;
    }
    if (m3.type === "deedLedger") {
      if (!wasAsked(m3.from)) return true;
      const list3 = Array.isArray(m3.list) ? m3.list : [];
      const ta = m3.tally && typeof m3.tally === "object" ? m3.tally : null, tally = {};
      if (ta) {
        for (const [k3, v3] of Object.entries(ta).slice(0, 40)) if (/^[a-zA-Z]{1,16}$/.test(k3) && typeof v3 === "number" && isFinite(v3) && v3 >= 0) tally[k3] = v3;
      }
      const li = m3.lists && typeof m3.lists === "object" ? m3.lists : null;
      const lists = li ? { wear: pairs(li.wear, (k3) => k3.length <= 50 && !/[<>]/.test(k3)), rules: pairs(li.rules, (k3) => /^[a-z][a-zA-Z0-9.]{0,40}$/.test(k3)) } : void 0;
      theirs2[m3.from] = { at: now(), name: oneLine(m3.name, 40), no: false, tally: ta ? tally : void 0, lists, list: list3.slice(-150).map((x2) => {
        const o3 = x2 && typeof x2 === "object" ? x2 : {};
        return { t: typeof o3.t === "number" && isFinite(o3.t) ? o3.t : 0, by: isMember(o3.by) ? o3.by : 0, k: typeof o3.k === "string" ? o3.k : "set", what: clip(o3.what, 200) };
      }) };
      changed();
      return true;
    }
    if (m3.type === "deedLedgerNo") {
      if (wasAsked(m3.from)) {
        theirs2[m3.from] = { at: now(), name: "", list: [], no: true };
        changed();
      }
      return true;
    }
    return false;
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
  function m(n3, l3) {
    for (var u4 in l3) n3[u4] = l3[u4];
    return n3;
  }
  function b(n3) {
    n3 && n3.parentNode && n3.parentNode.removeChild(n3);
  }
  function k(l3, u4, t3) {
    var i4, r3, o3, e3 = {};
    for (o3 in u4) "key" == o3 ? i4 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
    if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
    return x(l3, e3, i4, r3, null);
  }
  function x(n3, t3, i4, r3, o3) {
    var e3 = { type: n3, props: t3, key: i4, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
    return null == o3 && null != l.vnode && l.vnode(e3), e3;
  }
  function S2(n3) {
    return n3.children;
  }
  function C(n3, l3) {
    this.props = n3, this.context = l3;
  }
  function $(n3, l3) {
    if (null == l3) return n3.__ ? $(n3.__, n3.__i + 1) : null;
    for (var u4; l3 < n3.__k.length; l3++) if (null != (u4 = n3.__k[l3]) && null != u4.__e) return u4.__e;
    return "function" == typeof n3.type ? $(n3) : null;
  }
  function I(n3) {
    if (n3.__P && n3.__d) {
      var u4 = n3.__v, t3 = u4.__e, i4 = [], r3 = [], o3 = m({}, u4);
      o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n3.__P, o3, u4, n3.__n, n3.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i4, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i4, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
    }
  }
  function P(n3) {
    if (null != (n3 = n3.__) && null != n3.__c) return n3.__e = n3.__c.base = null, n3.__k.some(function(l3) {
      if (null != l3 && null != l3.__e) return n3.__e = n3.__c.base = l3.__e;
    }), P(n3);
  }
  function A(n3) {
    (!n3.__d && (n3.__d = true) && i.push(n3) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
  }
  function H() {
    try {
      for (var n3, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n3 = i.shift(), l3 = i.length, I(n3);
    } finally {
      i.length = H.__r = 0;
    }
  }
  function L(n3, l3, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h4, p3, v3, y3, _2, g2 = t3 && t3.__k || w, m3 = l3.length;
    for (f4 = T2(u4, l3, g2, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h4 = -1 != p3.__i && g2[p3.__i] || d, p3.__i = s3, _2 = q(n3, p3, h4, i4, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h4.ref != p3.ref && (h4.ref && J(h4.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n3), h4.__e && (h4.__e = null)) : "function" == typeof p3.type && void 0 !== _2 ? f4 = _2 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
    return u4.__e = y3, f4;
  }
  function T2(n3, l3, u4, t3, i4) {
    var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h4 = 0;
    for (n3.__k = new Array(i4), r3 = 0; r3 < i4; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n3.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n3.__k[r3] = x(S2, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n3.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n3.__k[r3] = o3, f4 = r3 + h4, o3.__ = n3, o3.__b = n3.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i4 > a3 ? h4-- : i4 < a3 && h4++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h4-- : c3 == f4 + 1 ? h4++ : (c3 > f4 ? h4-- : h4++, o3.__u |= 4))) : n3.__k[r3] = null;
    if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
    return t3;
  }
  function j(n3, l3, u4) {
    var t3, i4;
    if ("function" == typeof n3.type) {
      for (t3 = n3.__k, i4 = 0; t3 && i4 < t3.length; i4++) t3[i4] && (t3[i4].__ = n3, l3 = j(t3[i4], l3, u4));
      return l3;
    }
    n3.__e != l3 && (l3 && n3.type && !l3.parentNode && (l3 = $(n3)), l3 = u4.insertBefore(n3.__e, l3 || null));
    do {
      l3 = l3 && l3.nextSibling;
    } while (null != l3 && 8 == l3.nodeType);
    return l3;
  }
  function O(n3, l3, u4, t3) {
    var i4, r3, o3, e3 = n3.key, f4 = n3.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
    if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
    if (t3 > (a3 ? 1 : 0)) {
      for (i4 = u4 - 1, r3 = u4 + 1; i4 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i4 >= 0 ? i4-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
    }
    return -1;
  }
  function z(n3, l3, u4) {
    "-" == l3[0] ? n3.setProperty(l3, null == u4 ? "" : u4) : n3[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
  }
  function N(n3, l3, u4, t3, i4) {
    var r3, o3;
    n: if ("style" == l3) if ("string" == typeof u4) n3.style.cssText = u4;
    else {
      if ("string" == typeof t3 && (n3.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n3.style, l3, "");
      if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n3.style, l3, u4[l3]);
    }
    else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n3 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n3.l || (n3.l = {}), n3.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n3.addEventListener(l3, r3 ? v : p, r3)) : n3.removeEventListener(l3, r3 ? v : p, r3);
    else {
      if ("http://www.w3.org/2000/svg" == i4) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n3) try {
        n3[l3] = null == u4 ? "" : u4;
        break n;
      } catch (n4) {
      }
      "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n3.removeAttribute(l3) : n3.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
    }
  }
  function V(n3) {
    return function(u4) {
      if (this.l) {
        var t3 = this.l[u4.type + n3];
        if (null == u4[c]) u4[c] = h++;
        else if (u4[c] < t3[a]) return;
        return t3(l.event ? l.event(u4) : u4);
      }
    };
  }
  function q(n3, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h4, p3, v3, y3, d3, _2, k3, x2, M, I3, P4, A2, H2, T4, j3, F = u4.type;
    if (void 0 !== u4.constructor) return null;
    128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
    n: if ("function" == typeof F) {
      h4 = e3.length;
      try {
        if (x2 = u4.props, M = F.prototype && F.prototype.render, I3 = (s3 = F.contextType) && i4[s3.__c], P4 = s3 ? I3 ? I3.props.value : s3.__ : i4, t3.__c ? k3 = (p3 = u4.__c = t3.__c).__ = p3.__E : (M ? u4.__c = p3 = new F(x2, P4) : (u4.__c = p3 = new C(x2, P4), p3.constructor = F, p3.render = Q), I3 && I3.sub(p3), p3.state || (p3.state = {}), p3.__n = i4, v3 = p3.__d = true, p3.__h = [], p3._sb = []), M && null == p3.__s && (p3.__s = p3.state), M && null != F.getDerivedStateFromProps && (p3.__s == p3.state && (p3.__s = m({}, p3.__s)), m(p3.__s, F.getDerivedStateFromProps(x2, p3.__s))), y3 = p3.props, d3 = p3.state, p3.__v = u4, v3) M && null == F.getDerivedStateFromProps && null != p3.componentWillMount && p3.componentWillMount(), M && null != p3.componentDidMount && p3.__h.push(p3.componentDidMount);
        else {
          if (M && null == F.getDerivedStateFromProps && x2 !== y3 && null != p3.componentWillReceiveProps && p3.componentWillReceiveProps(x2, P4), u4.__v == t3.__v || !p3.__e && null != p3.shouldComponentUpdate && false === p3.shouldComponentUpdate(x2, p3.__s, P4)) {
            u4.__v != t3.__v && (p3.props = x2, p3.state = p3.__s, p3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n4) {
              n4 && (n4.__ = u4);
            }), w.push.apply(p3.__h, p3._sb), p3._sb = [], p3.__h.length && e3.push(p3), f4 = $(t3);
            break n;
          }
          null != p3.componentWillUpdate && p3.componentWillUpdate(x2, p3.__s, P4), M && null != p3.componentDidUpdate && p3.__h.push(function() {
            p3.componentDidUpdate(y3, d3, _2);
          });
        }
        if (p3.context = P4, p3.props = x2, p3.__P = n3, p3.__e = false, A2 = l.__r, H2 = 0, M) p3.state = p3.__s, p3.__d = false, A2 && A2(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
        else do {
          p3.__d = false, A2 && A2(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
        } while (p3.__d && ++H2 < 25);
        p3.state = p3.__s, null != p3.getChildContext && (i4 = m(m({}, i4), p3.getChildContext())), M && !v3 && null != p3.getSnapshotBeforeUpdate && (_2 = p3.getSnapshotBeforeUpdate(y3, d3)), T4 = null != s3 && s3.type === S2 && null == s3.key ? E(s3.props.children) : s3, f4 = L(n3, g(T4) ? T4 : [T4], u4, t3, i4, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
      } catch (n4) {
        if (e3.length = h4, u4.__v = null, c3 || null != o3) {
          if (n4.then) {
            for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
            null != o3 && (o3[o3.indexOf(f4)] = null), u4.__e = f4;
          } else if (null != o3) for (j3 = o3.length; j3--; ) b(o3[j3]);
        } else u4.__e = t3.__e;
        null == u4.__k && (u4.__k = t3.__k || []), n4.then || B(u4), l.__e(n4, u4, t3);
      }
    } else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i4, r3, o3, e3, c3, a3);
    return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
  }
  function B(n3) {
    n3 && (n3.__c && (n3.__c.__e = true), n3.__k && n3.__k.some(B));
  }
  function D(n3, u4, t3) {
    for (var i4 = 0; i4 < t3.length; i4++) J(t3[i4], t3[++i4], t3[++i4]);
    l.__c && l.__c(u4, n3), n3.some(function(u5) {
      try {
        n3 = u5.__h, u5.__h = [], n3.some(function(n4) {
          n4.call(u5);
        });
      } catch (n4) {
        l.__e(n4, u5.__v);
      }
    });
  }
  function E(n3) {
    return "object" != typeof n3 || null == n3 || n3.__b > 0 ? n3 : g(n3) ? n3.map(E) : void 0 !== n3.constructor ? null : m({}, n3);
  }
  function G(u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h4, p3, v3, y3, w3, _2, m3 = i4.props || d, k3 = t3.props, x2 = t3.type;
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
      for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h4 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _2 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
      if (h4) c3 || p3 && (h4.__html == p3.__html || h4.__html == u4.innerHTML) || (u4.innerHTML = h4.__html), t3.__k = [];
      else if (p3 && (u4.innerHTML = ""), L("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i4, r3, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i4.__k && $(i4, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
      c3 && "textarea" != x2 || (s3 = "value", "progress" == x2 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x2 && !w3 || "option" == x2 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _2 && _2 != u4[s3] && N(u4, s3, _2, m3[s3], o3));
    }
    return u4;
  }
  function J(n3, u4, t3) {
    try {
      if ("function" == typeof n3) {
        var i4 = "function" == typeof n3.__u;
        i4 && n3.__u(), i4 && null == u4 || (n3.__u = n3(u4));
      } else n3.current = u4;
    } catch (n4) {
      l.__e(n4, t3);
    }
  }
  function K(n3, u4, t3) {
    var i4, r3;
    if (l.unmount && l.unmount(n3), (i4 = n3.ref) && (i4.current && i4.current != n3.__e || J(i4, null, u4)), null != (i4 = n3.__c)) {
      if (i4.componentWillUnmount) try {
        i4.componentWillUnmount();
      } catch (n4) {
        l.__e(n4, u4);
      }
      i4.base = i4.__P = i4.__n = null;
    }
    if (i4 = n3.__k) for (r3 = 0; r3 < i4.length; r3++) i4[r3] && K(i4[r3], u4, t3 || "function" != typeof n3.type);
    t3 || b(n3.__e), n3.__c = n3.__ = n3.__e = void 0;
  }
  function Q(n3, l3, u4) {
    return this.constructor(n3, u4);
  }
  function R(u4, t3, i4) {
    var r3, o3, e3, f4;
    t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i4) ? null : i4 && i4.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i4 || t3).__k = k(S2, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i4 ? [i4] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i4 ? i4 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
  }
  n = w.slice, l = { __e: function(n3, l3, u4, t3) {
    for (var i4, r3, o3; l3 = l3.__; ) if ((i4 = l3.__c) && !i4.__) try {
      if ((r3 = i4.constructor) && null != r3.getDerivedStateFromError && (i4.setState(r3.getDerivedStateFromError(n3)), o3 = i4.__d), null != i4.componentDidCatch && (i4.componentDidCatch(n3, t3 || {}), o3 = i4.__d), o3) return i4.__E = i4;
    } catch (l4) {
      n3 = l4;
    }
    throw n3;
  } }, u = 0, t = function(n3) {
    return null != n3 && void 0 === n3.constructor;
  }, C.prototype.setState = function(n3, l3) {
    var u4;
    u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n3 && (n3 = n3(m({}, u4), this.props)), n3 && m(u4, n3), null != n3 && this.__v && (l3 && this._sb.push(l3), A(this));
  }, C.prototype.forceUpdate = function(n3) {
    this.__v && (this.__e = true, n3 && this.__h.push(n3), A(this));
  }, C.prototype.render = S2, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = function(n3, l3) {
    return n3.__v.__b - l3.__v.__b;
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

  // deed/src/ui/nav.ts
  var MENU = { id: "menu", title: "Main menu" };
  var ui = { open: false, stack: [MENU], min: false, max: false, x: 40, y: 40, w: 760, h: 600, from: 0 };
  var redraw = () => {
  };
  var onClose = () => {
  };
  var toProfile = () => {
  };
  function setRedraw(f4, close, profile) {
    redraw = f4;
    onClose = close;
    if (profile) toProfile = profile;
  }
  var backToProfile = () => !!ui.from && ui.stack.length <= 2;
  var draw = () => redraw();
  function go(s3) {
    ui.stack.push(s3);
    ui.min = false;
    redraw();
  }
  function back() {
    if (backToProfile()) {
      const mn = ui.from;
      onClose();
      toProfile(mn);
      return;
    }
    if (ui.stack.length > 1) {
      ui.stack.pop();
      redraw();
    } else onClose();
  }
  var current = () => ui.stack[ui.stack.length - 1] || MENU;

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
  var f2 = 0;
  var i2 = Array.isArray;
  function u2(e3, t3, n3, o3, i4, u4) {
    t3 || (t3 = {});
    var a3, c3, p3 = t3;
    if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
    var l3 = { type: e3, props: p3, key: n3, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i4, __self: u4 };
    if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
    return l.vnode && l.vnode(l3), l3;
  }

  // deed/src/ui/menu.tsx
  var TILES = [
    {
      icon: "\u{1F4DC}",
      name: "Deeds",
      small: "Contracts binding you, and your drafts",
      screen: "deeds",
      what: "Contracts that hold. A Deed is a list of clauses: one of the rules, or your own words, each carryin' its own punishment. Written, offered, signed, kept on both sides, and counted on the server's clock."
    },
    { icon: "\u{1F4CF}", name: "Rule book", small: "Speech, senses, body, gear, farm", screen: "rules" },
    {
      icon: "\u26D3\uFE0F",
      name: "Punishments & curses",
      small: "What's running, what's owed",
      screen: "punish",
      what: "What happens when a clause is broken: a curse (gear that comes back if it's taken off), a rule forced on, a dose, or a farm punishment. What's runnin' now, and what's owed."
    },
    {
      icon: "\u{1F570}\uFE0F",
      name: "Shifts",
      small: "Stock, farmhand and drone time",
      screen: "shifts",
      what: "Time on the farm as somethin': livestock, farmhand, drone, or a swap between staff and stock. Only while you're on: bein' offline is never an offence."
    },
    { icon: "\u{1F511}", name: "Key ring", small: "Who holds you, hardcore", screen: "keys" },
    {
      icon: "\u{1F42E}",
      name: "Orders",
      small: "Whispered orders, who may give them",
      screen: "orders",
      what: "Orders somebody can whisper to you (kneel, come here, say a line), and who may give which."
    },
    { icon: "\u{1F4D6}", name: "Ledger", small: "Everything kept and broken", screen: "ledger" },
    {
      icon: "\u{1F4CA}",
      name: "Tally",
      small: "Deeds kept, shifts worked",
      screen: "tally",
      what: "Counts: Deeds kept and broken, shifts worked, punishments served."
    },
    {
      icon: "\u{1F525}",
      name: "Brand",
      small: "The branding ceremony",
      screen: "brand",
      what: "The branding ceremony: hardcore's own, with a witness, sealed on both sides."
    },
    {
      icon: "\u{1F3B2}",
      name: "Dice",
      small: "Rolls, and super dice for stakes",
      screen: "dice",
      what: "Any dice rolled out loud, and super dice: a game of rounds against somebody, each of you settin' what the other pays for every round they lose."
    },
    { icon: "\u{1F49E}", name: "Ties", small: "Who you belong to, who may do what", screen: "ties" },
    {
      icon: "\u{1F3E0}",
      name: "Rooms",
      small: "Saved room setups",
      screen: "rooms",
      what: "Room setups kept and put back with one click."
    },
    { icon: "\u2699\uFE0F", name: "Settings", small: "Colours, and how the Deed's doin'", screen: "settings" }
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
  function s2(n3, t3) {
    c2.__h && c2.__h(r2, n3, o2 || t3), o2 = 0;
    var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
    return n3 >= u4.__.length && u4.__.push({}), u4.__[n3];
  }
  function d2(n3) {
    return o2 = 1, y2(D2, n3);
  }
  function y2(n3, u4, i4) {
    var o3 = s2(t2++, 2);
    if (o3.t = n3, !o3.__c && (o3.__ = [i4 ? i4(u4) : D2(void 0, u4), function(n4) {
      var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n4);
      t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
    }], o3.__c = r2, !r2.__f)) {
      var f4 = function(n4, t3, r3) {
        if (!o3.__c.__H) return true;
        var u5 = false, i5 = o3.__c.props !== n4;
        if (o3.__c.__H.__.some(function(n5) {
          if (n5.__N) {
            u5 = true;
            var t4 = n5.__[0];
            n5.__ = n5.__N, n5.__N = void 0, t4 !== n5.__[0] && (i5 = true);
          }
        }), c3) {
          var f5 = c3.call(this, n4, t3, r3);
          return u5 ? f5 || i5 : f5;
        }
        return !u5 || i5;
      };
      r2.__f = true;
      var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
      r2.componentWillUpdate = function(n4, t3, r3) {
        if (this.__e) {
          var u5 = c3;
          c3 = void 0, f4(n4, t3, r3), c3 = u5;
        }
        e3 && e3.call(this, n4, t3, r3);
      }, r2.shouldComponentUpdate = f4;
    }
    return o3.__N || o3.__;
  }
  function h2(n3, u4) {
    var i4 = s2(t2++, 3);
    !c2.__s && C2(i4.__H, u4) && (i4.__ = n3, i4.u = u4, r2.__H.__h.push(i4));
  }
  function j2() {
    for (var n3; n3 = f3.shift(); ) {
      var t3 = n3.__H;
      if (n3.__P && t3) try {
        t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
      } catch (r3) {
        t3.__h = [], c2.__e(r3, n3.__v);
      }
    }
  }
  c2.__b = function(n3) {
    r2 = null, e2 && e2(n3);
  }, c2.__ = function(n3, t3) {
    n3 && t3.__k && t3.__k.__m && (n3.__m = t3.__k.__m), p2 && p2(n3, t3);
  }, c2.__r = function(n3) {
    a2 && a2(n3), t2 = 0;
    var i4 = (r2 = n3.__c).__H;
    i4 && (u3 === r2 ? (i4.__h = [], r2.__h = [], i4.__.some(function(n4) {
      n4.__N && (n4.__ = n4.__N), n4.u = n4.__N = void 0;
    })) : (i4.__h.some(z2), i4.__h.some(B2), i4.__h = [], t2 = 0)), u3 = r2;
  }, c2.diffed = function(n3) {
    v2 && v2(n3);
    var t3 = n3.__c;
    t3 && t3.__H && (t3.__H.__h.length && (1 !== f3.push(t3) && i3 === c2.requestAnimationFrame || ((i3 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n4) {
      n4.u && (n4.__H = n4.u, n4.u = void 0);
    })), u3 = r2 = null;
  }, c2.__c = function(n3, t3) {
    t3.some(function(n4) {
      try {
        n4.__h.some(z2), n4.__h = n4.__h.filter(function(n5) {
          return !n5.__ || B2(n5);
        });
      } catch (r3) {
        t3.some(function(n5) {
          n5.__h && (n5.__h = []);
        }), t3 = [], c2.__e(r3, n4.__v);
      }
    }), l2 && l2(n3, t3);
  }, c2.unmount = function(n3) {
    m2 && m2(n3);
    var t3, r3 = n3.__c;
    r3 && r3.__H && (r3.__H.__.some(function(n4) {
      try {
        z2(n4);
      } catch (n5) {
        t3 = n5;
      }
    }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
  };
  var k2 = "function" == typeof requestAnimationFrame;
  function w2(n3) {
    var t3, r3 = function() {
      clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n3);
    }, u4 = setTimeout(r3, 35);
    k2 && (t3 = requestAnimationFrame(r3));
  }
  function z2(n3) {
    var t3 = r2, u4 = n3.__c;
    "function" == typeof u4 && (n3.__c = void 0, u4()), r2 = t3;
  }
  function B2(n3) {
    var t3 = r2;
    n3.__c = n3.__(), r2 = t3;
  }
  function C2(n3, t3) {
    return !n3 || n3.length !== t3.length || t3.some(function(t4, r3) {
      return t4 !== n3[r3];
    });
  }
  function D2(n3, t3) {
    return "function" == typeof t3 ? t3(n3) : t3;
  }

  // deed/src/rules/types.ts
  var GROUPS = [
    { id: "speech", icon: "\u{1F5E3}\uFE0F", name: "Speech", about: "What you may say, and how it comes out." },
    { id: "senses", icon: "\u{1F442}", name: "Senses", about: "What you hear and see." },
    { id: "body", icon: "\u{1F404}", name: "Body", about: "Kneelin', poses, and what you may feel." },
    { id: "items", icon: "\u26D3\uFE0F", name: "Items and locks", about: "Freein', tyin', locks, keys and your wardrobe." },
    { id: "rooms", icon: "\u{1F6AA}", name: "Rooms", about: "Where you may go, and when you may leave." },
    { id: "social", icon: "\u{1F4AC}", name: "Social", about: "Greetings, your lists, and who you belong to in the game." },
    { id: "settings", icon: "\u{1F39B}\uFE0F", name: "Game settings", about: "The game's own settings, pinned where they're set." },
    { id: "quota", icon: "\u{1F4CA}", name: "Quotas", about: "What you owe each day (or each shift): the farm's milk and drone quotas, and the Deed's own. Short counts as a break." },
    { id: "farm", icon: "\u{1F33E}", name: "The farm", about: "The farm's own rules." }
  ];
  var freshPun = () => ({ ids: [], n: 1, win: 5, again: "stack" });
  function cleanPunCfg(raw) {
    const x2 = raw && typeof raw === "object" ? raw : {};
    const ids = Array.isArray(x2.ids) ? [...new Set(x2.ids.filter((i4) => typeof i4 === "string" && /^p[a-z0-9]{1,12}$/.test(i4)))].slice(0, 10) : [];
    const int3 = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, Math.round(v3))) : d3;
    const out = { ids, n: int3(x2.n, 1, 50, 1), win: int3(x2.win, 1, 1440, 5), again: x2.again === "restart" || x2.again === "ignore" ? x2.again : "stack" };
    if (x2.climb === true) out.climb = true;
    return out;
  }
  var freshCond = () => ({
    any: false,
    rooms: "any",
    names: [],
    namesIn: true,
    who: "",
    whoHere: true,
    members: [],
    membersHere: true,
    from: -1,
    to: -1,
    until: 0,
    days: [],
    state: {},
    arMin: 0,
    arMax: 100,
    pMin: 0,
    pMax: -1,
    farm: "",
    map: ""
  });

  // deed/src/rules/cond.ts
  var roomChars = () => (W.ChatRoomCharacter || []).map((c3) => c3 && c3.MemberNumber).filter((m3) => isMember(m3) && m3 !== me());
  function roomPrivate() {
    const R3 = W.ChatRoomData;
    try {
      if (typeof W.ChatRoomDataIsPrivate === "function" && R3) return !!W.ChatRoomDataIsPrivate(R3);
    } catch (e3) {
    }
    return !!(R3 && (R3.Private === true || Array.isArray(R3.Visibility) && !R3.Visibility.includes("All")));
  }
  var mapRoom = () => {
    const m3 = W.ChatRoomData && W.ChatRoomData.MapData;
    return !!m3 && typeof m3.Type === "string" && m3.Type !== "Never";
  };
  var roomName = () => String(W.ChatRoomData && W.ChatRoomData.Name || "");
  var inWindow = (from, to, minute2) => from === to ? true : from < to ? minute2 >= from && minute2 < to : minute2 >= from || minute2 < to;
  var pl = () => W.Player || null;
  function ask(name) {
    const p3 = pl(), f4 = p3 && p3[name];
    try {
      return typeof f4 === "function" ? !!f4.call(p3) : null;
    } catch (e3) {
      return null;
    }
  }
  function level(name) {
    const p3 = pl(), f4 = p3 && p3[name];
    try {
      return typeof f4 === "function" ? Number(f4.call(p3)) || 0 : 0;
    } catch (e3) {
      return 0;
    }
  }
  var worn = (group) => {
    try {
      return typeof W.InventoryGet === "function" && W.Player ? W.InventoryGet(W.Player, group) : null;
    } catch (e3) {
      return null;
    }
  };
  function leashed() {
    const by = W.ChatRoomLeashPlayer;
    if (typeof by === "number" && by > 0) return true;
    const it = worn("ItemNeckRestraints");
    return !!it && /leash|chain|rope/i.test(String(it.Asset && it.Asset.Name || ""));
  }
  function tranced() {
    const p3 = pl();
    const s3 = p3 && p3.LSCG && p3.LSCG.StateModule && p3.LSCG.StateModule.states;
    return Array.isArray(s3) && s3.some((x2) => !!x2 && x2.type === "hypnotized" && x2.active === true);
  }
  var hooks = {};
  var stateHook = (k3, f4) => {
    hooks[k3] = f4;
  };
  var STATES = [
    { id: "bound", label: "arms bound", is: () => ask("CanInteract") === false },
    { id: "legs", label: "legs bound (can't walk)", is: () => ask("CanWalk") === false },
    { id: "gagged", label: "gagged", is: () => ask("CanTalk") === false },
    { id: "blind", label: "blindfolded", is: () => level("GetBlindLevel") > 0 || ask("IsBlind") === true },
    { id: "deaf", label: "hearin' muffled", is: () => level("GetDeafLevel") > 0 },
    { id: "kneeling", label: "kneelin'", is: () => ask("IsKneeling") === true },
    { id: "collared", label: "collared", is: () => !!worn("ItemNeck") },
    { id: "leashed", label: "leashed", is: leashed },
    { id: "naked", label: "naked", is: () => ask("IsNaked") === true },
    { id: "chaste", label: "in chastity", is: () => ask("IsChaste") === true || ask("IsVulvaChaste") === true },
    { id: "tranced", label: "in a trance (LSCG)", is: tranced },
    { id: "denied", label: "denied (your denial switch)", is: () => !!hooks.denied && hooks.denied() },
    { id: "shift", label: "on a shift", is: () => !!hooks.shift && hooks.shift() },
    { id: "hard", label: "in hardcore", is: () => hardOn() }
  ];
  var STATE_OF = new Map(STATES.map((s3) => [s3.id, s3]));
  var isStateKey = (k3) => typeof k3 === "string" && STATE_OF.has(k3);
  var arousal = () => {
    const a3 = W.Player && W.Player.ArousalSettings;
    const n3 = a3 ? Number(a3.Progress) : 0;
    return isFinite(n3) ? Math.max(0, Math.min(100, n3)) : 0;
  };
  var asking = false;
  function met(c3) {
    if (c3.until && now() >= c3.until) return false;
    if (asking) return false;
    asking = true;
    try {
      return parts(c3);
    } finally {
      asking = false;
    }
  }
  function parts(c3) {
    const out = [];
    const d3 = c3.from >= 0 || c3.days.length ? /* @__PURE__ */ new Date() : null;
    if (d3 && c3.from >= 0 && c3.to >= 0) out.push(inWindow(c3.from, c3.to, d3.getHours() * 60 + d3.getMinutes()));
    if (d3 && c3.days.length) out.push(c3.days.includes(d3.getDay()));
    for (const k3 of Object.keys(c3.state)) {
      const s3 = STATE_OF.get(k3);
      if (s3) out.push(s3.is() === c3.state[k3]);
    }
    if (c3.arMin > 0 || c3.arMax < 100) {
      const a3 = arousal();
      out.push(a3 >= c3.arMin && a3 <= c3.arMax);
    }
    const R3 = inRoom() && !!W.ChatRoomData;
    const people = R3 ? roomChars() : [];
    if (c3.rooms !== "any") out.push(R3 && c3.rooms === "private" === roomPrivate());
    if (c3.names.length) {
      const n3 = roomName().toLowerCase();
      out.push(R3 && c3.names.some((f4) => n3.includes(f4)) === c3.namesIn);
    }
    if (c3.who) out.push(R3 && people.some((m3) => {
      const r3 = rankOf(m3);
      return r3 !== "blocked" && ix(r3) <= ix(c3.who);
    }) === c3.whoHere);
    if (c3.members.length) out.push(R3 && c3.members.some((m3) => people.includes(m3)) === c3.membersHere);
    if (c3.pMin > 0 || c3.pMax >= 0) {
      const n3 = people.filter((m3) => m3 !== BOT).length;
      out.push(R3 && n3 >= c3.pMin && (c3.pMax < 0 || n3 <= c3.pMax));
    }
    if (c3.farm) out.push(R3 && people.includes(BOT) === (c3.farm === "in"));
    if (c3.map) out.push(R3 && mapRoom() === (c3.map === "map"));
    if (!out.length) return true;
    return c3.any ? out.some(Boolean) : out.every(Boolean);
  }
  var minute = (v3) => typeof v3 === "number" && Number.isInteger(v3) && v3 >= 0 && v3 < 1440 ? v3 : -1;
  var intIn = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, Math.round(v3))) : d3;
  function cleanCond(raw) {
    const c3 = freshCond(), d3 = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
    if (!d3) return c3;
    c3.any = d3.any === true;
    if (d3.rooms === "public" || d3.rooms === "private") c3.rooms = d3.rooms;
    if (Array.isArray(d3.names)) c3.names = d3.names.map((x2) => oneLine(x2, 40).toLowerCase()).filter((x2) => x2.length > 0).slice(0, 10);
    c3.namesIn = d3.namesIn !== false;
    if (isRank(d3.who) && d3.who !== "blocked" && d3.who !== "self") c3.who = d3.who;
    c3.whoHere = d3.whoHere !== false;
    if (Array.isArray(d3.members)) c3.members = [...new Set(d3.members.filter(isMember))].slice(0, 20);
    c3.membersHere = d3.membersHere !== false;
    c3.from = minute(d3.from);
    c3.to = minute(d3.to);
    if (c3.from < 0 || c3.to < 0) {
      c3.from = -1;
      c3.to = -1;
    }
    c3.until = typeof d3.until === "number" && isFinite(d3.until) && d3.until > 0 && d3.until < 4e12 ? d3.until : 0;
    if (Array.isArray(d3.days)) c3.days = [...new Set(d3.days.filter((x2) => Number.isInteger(x2) && x2 >= 0 && x2 <= 6))].sort();
    if (c3.days.length === 7) c3.days = [];
    if (d3.state && typeof d3.state === "object" && !Array.isArray(d3.state)) {
      for (const [k3, v3] of Object.entries(d3.state)) if (isStateKey(k3) && typeof v3 === "boolean") c3.state[k3] = v3;
    }
    c3.arMin = intIn(d3.arMin, 0, 100, 0);
    c3.arMax = intIn(d3.arMax, 0, 100, 100);
    if (c3.arMin > c3.arMax) [c3.arMin, c3.arMax] = [c3.arMax, c3.arMin];
    c3.pMin = intIn(d3.pMin, 0, 50, 0);
    c3.pMax = intIn(d3.pMax, -1, 50, -1);
    if (c3.pMax >= 0 && c3.pMin > c3.pMax) c3.pMin = c3.pMax;
    if (d3.farm === "in" || d3.farm === "out") c3.farm = d3.farm;
    if (d3.map === "map" || d3.map === "flat") c3.map = d3.map;
    return c3;
  }
  var hhmm = (m3) => String(Math.floor(m3 / 60)).padStart(2, "0") + ":" + String(m3 % 60).padStart(2, "0");
  var DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function condBits(c3, them) {
    const bits = [], you = them ? "they're" : "you're", your = them ? "their" : "your";
    if (c3.rooms !== "any") bits.push("in " + c3.rooms + " rooms");
    if (c3.names.length) bits.push((c3.namesIn ? "in rooms named " : "not in rooms named ") + c3.names.map((n3) => "\u201C" + n3 + "\u201D").join(" or "));
    if (c3.farm) bits.push(c3.farm === "in" ? "in the farm's room" : "anywhere but the farm's room");
    if (c3.map) bits.push(c3.map === "map" ? "in map rooms" : "in rooms without a map");
    if (c3.who) bits.push((c3.whoHere ? "while " : "while no ") + c3.who + " or higher is in the room");
    if (c3.members.length) bits.push((c3.membersHere ? "while " : "while none of ") + c3.members.map((m3) => "#" + m3).join(", ") + " is there");
    if (c3.pMax === 0) bits.push("while nobody else is there");
    else if (c3.pMin > 0 && c3.pMax > 0) bits.push("while " + c3.pMin + " to " + c3.pMax + " others are there");
    else if (c3.pMin > 0) bits.push("while at least " + c3.pMin + " other" + (c3.pMin === 1 ? " is" : "s are") + " there");
    else if (c3.pMax > 0) bits.push("while at most " + c3.pMax + " other" + (c3.pMax === 1 ? " is" : "s are") + " there");
    for (const s3 of STATES) if (typeof c3.state[s3.id] === "boolean") bits.push((c3.state[s3.id] ? "while " + you + " " : "while " + you + " not ") + s3.label);
    if (c3.arMin > 0 && c3.arMax < 100) bits.push("while " + your + " arousal is " + c3.arMin + " to " + c3.arMax);
    else if (c3.arMin > 0) bits.push("while " + your + " arousal is " + c3.arMin + " or more");
    else if (c3.arMax < 100) bits.push("while " + your + " arousal is " + c3.arMax + " or less");
    if (c3.from >= 0) bits.push("from " + hhmm(c3.from) + " to " + hhmm(c3.to));
    if (c3.days.length) bits.push("on " + c3.days.map((x2) => DAY_NAMES[x2]).join(", "));
    return bits;
  }
  function condWords(c3, them) {
    const bits = condBits(c3, them);
    const end = c3.until ? "until " + new Date(c3.until).toLocaleString(void 0, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
    if (!bits.length) return end || "always";
    const when2 = c3.any && bits.length > 1 ? "any of: " + bits.join("; or ") : bits.join(", ");
    return end ? when2 + ", " + end : when2;
  }

  // deed/src/rules/engine.ts
  var DEFS = /* @__PURE__ */ new Map();
  function register(...defs3) {
    for (const d3 of defs3) DEFS.set(d3.id, d3);
  }
  var defOf = (id) => DEFS.get(id);
  var allDefs = () => [...DEFS.values()];
  function cleanSet(s3, v3) {
    switch (s3.kind) {
      case "toggle":
        return typeof v3 === "boolean" ? v3 : s3.def;
      case "number": {
        const n3 = Number(v3), k3 = Math.pow(10, s3.dec || 0);
        return Number.isFinite(n3) ? Math.max(s3.min ?? 0, Math.min(s3.max ?? 1e6, Math.round(n3 * k3) / k3)) : s3.def;
      }
      case "choice":
        return (s3.options || []).some((o3) => o3.id === v3) ? v3 : s3.def;
      case "picks":
        return Array.isArray(v3) ? [...new Set(v3.filter((x2) => (s3.options || []).some((o3) => o3.id === x2)))] : s3.def;
      case "text":
        return typeof v3 === "string" ? clip(v3, s3.maxLen || 200) : s3.def;
      case "rank":
        return isRank(v3) && v3 !== "blocked" && v3 !== "self" ? v3 : s3.def;
      case "words":
        return Array.isArray(v3) ? v3.map((x2) => oneLine(x2, s3.maxLen || 60)).filter((x2) => x2.length > 0).slice(0, s3.maxItems || 30) : s3.def;
      case "members":
        return Array.isArray(v3) ? [...new Set(v3.filter(isMember))].filter((m3) => m3 !== me()).slice(0, s3.maxItems || 20) : s3.def;
      case "pairs":
        return Array.isArray(v3) ? v3.filter((p3) => Array.isArray(p3) && p3.length === 2).map((p3) => [oneLine(p3[0], s3.maxLen || 40), oneLine(p3[1], s3.maxLen || 40)]).filter((p3) => p3[0].length > 0 && (!s3.memberKeys || isMember(Number(p3[0])))).slice(0, s3.maxItems || 30) : s3.def;
    }
    return s3.def;
  }
  var defaults = (d3) => Object.fromEntries(d3.settings.map((s3) => [s3.id, Array.isArray(s3.def) ? s3.def.slice() : s3.def]));
  function cleanState(d3, raw) {
    const x2 = raw && typeof raw === "object" ? raw : {}, set = defaults(d3), rs = x2.set && typeof x2.set === "object" ? x2.set : {};
    for (const s3 of d3.settings) if (s3.id in rs) set[s3.id] = cleanSet(s3, rs[s3.id]);
    return {
      on: x2.on === true,
      enforce: d3.canEnforce ? x2.enforce !== false : false,
      log: d3.canLog ? x2.log !== false : false,
      set,
      own: x2.own === true,
      cond: cleanCond(x2.cond),
      by: isMember(x2.by) ? x2.by : 0,
      at: typeof x2.at === "number" && isFinite(x2.at) ? x2.at : 0,
      pun: cleanPunCfg(x2.pun),
      ...typeof x2.ct === "string" && DEAL_ID.test(x2.ct) ? { ct: x2.ct } : {}
    };
  }
  var DEAL_ID = /^d[a-z0-9]{8}$/;
  var dealLive = () => false;
  function whenDealLive(f4) {
    dealLive = f4;
  }
  var dealHolds = (ct) => {
    try {
      return !!ct && dealLive(ct);
    } catch (e3) {
      return false;
    }
  };
  var heldByDeal = (id) => {
    const s3 = st().rules[id];
    return s3 && s3.ct && dealHolds(s3.ct) ? s3.ct : "";
  };
  var MERGE = { "speech.banned": "words", "speech.title": "titles", "speech.swap": "pairs", "social.voice": "lines" };
  var waiting = null;
  function mergeFrom(f4) {
    waiting = f4;
  }
  function settingAll(id, key) {
    const base = setting(id, key);
    if (MERGE[id] !== key || !waiting || !Array.isArray(base)) return base;
    const keyOf = (x2) => String(Array.isArray(x2) ? x2[0] : x2).toLowerCase().trim();
    const out = [...base], seen2 = new Set(out.map(keyOf));
    for (const s3 of waiting(id)) {
      const l3 = s3 && s3[key];
      if (Array.isArray(l3)) for (const x2 of l3) {
        const k3 = keyOf(x2);
        if (k3 && !seen2.has(k3)) {
          seen2.add(k3);
          out.push(x2);
        }
      }
    }
    return out;
  }
  function cleanSettings(id, raw) {
    const d3 = DEFS.get(id), out = d3 ? defaults(d3) : {}, x2 = raw && typeof raw === "object" ? raw : {};
    if (d3) {
      for (const s3 of d3.settings) if (s3.id in x2) out[s3.id] = cleanSet(s3, x2[s3.id]);
    }
    return out;
  }
  function cleanRules() {
    const S7 = st();
    for (const k3 of Object.keys(S7.rules)) {
      const d3 = DEFS.get(k3);
      if (d3) S7.rules[k3] = cleanState(d3, S7.rules[k3]);
      else delete S7.rules[k3];
    }
    S7.bookCond = S7.bookCond ? cleanCond(S7.bookCond) : null;
    for (const k3 of Object.keys(S7.limits)) if (!DEFS.has(k3)) delete S7.limits[k3];
  }
  function state(id) {
    const d3 = DEFS.get(id), s3 = st().rules[id];
    if (s3) return s3;
    return d3 ? cleanState(d3, {}) : { on: false, enforce: false, log: false, set: {}, own: false, cond: freshCond(), by: 0, at: 0, pun: cleanPunCfg(null) };
  }
  var bookCond = () => st().bookCond || freshCond();
  var limitOf = (id) => st().limits[id] || "open";
  var condOf = (id) => {
    const s3 = state(id);
    return s3.own ? s3.cond : bookCond();
  };
  function reachable(mn) {
    if (!isMember(mn) || mn === me()) return false;
    if (mn === BOT || PROPRIETORS.includes(mn)) return true;
    const r3 = rankOf(mn);
    return r3 === "owner" || r3 === "key" || r3 === "farm";
  }
  function holds(id) {
    const s3 = st().rules[id];
    return !!s3 && s3.on && limitOf(id) !== "never" && DEFS.has(id) && met(condOf(id));
  }
  var enforced = (id) => holds(id) && state(id).enforce;
  var logged = (id) => holds(id) && state(id).log;
  function setting(id, key) {
    const s3 = state(id), d3 = DEFS.get(id), sd = d3 && d3.settings.find((x2) => x2.id === key);
    return key in s3.set ? s3.set[key] : sd ? sd.def : void 0;
  }
  var memo = (k3) => st().memo[k3];
  function remember(k3, v3, soon) {
    const m3 = st().memo;
    if (v3 === void 0) {
      if (!(k3 in m3)) return;
      delete m3[k3];
    } else {
      if (m3[k3] === v3) return;
      m3[k3] = v3;
    }
    save(soon);
  }
  var statusOf = () => {
    const out = {};
    for (const d3 of DEFS.values()) if (d3.status && st().rules[d3.id] && st().rules[d3.id].on) {
      try {
        out[d3.id] = oneLine(d3.status(), 160);
      } catch (e3) {
      }
    }
    return out;
  };
  var ruleStatus = (id) => {
    const d3 = DEFS.get(id);
    try {
      return d3 && d3.status ? oneLine(d3.status(), 160) : "";
    } catch (e3) {
      return "";
    }
  };
  var lastBreak = {};
  var onBreak = () => {
  };
  function whenBroken(f4) {
    onBreak = f4;
  }
  function breach(id, what2, stopped2) {
    const d3 = DEFS.get(id);
    if (!d3 || !holds(id)) return;
    if (stopped2) note("\u{1F4CF} " + what2);
    const S7 = st(), t3 = now();
    (S7.breaks[id] = S7.breaks[id] || []).push(t3);
    if (S7.breaks[id].length > 50) S7.breaks[id].splice(0, S7.breaks[id].length - 50);
    bump("broke");
    bumpRule(id);
    if (state(id).log && t3 - (lastBreak[id] || 0) > 6e4) {
      lastBreak[id] = t3;
      add(me(), "broke", (stopped2 ? "tried to break" : "broke") + " \u201C" + d3.name + "\u201D");
    } else save();
    try {
      onBreak(id);
    } catch (e3) {
    }
  }
  var RULE_WHY = {
    nosuch: "There's no such rule.",
    locked: "Not while you're in hardcore: your keyholders hold the say.",
    never: "That's one of their limits: nobody puts it on them.",
    nosay: "You don't have the say for that.",
    limited: "They've marked that one limited: it needs the say-so for limited rules.",
    yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
    same: "Nothin' changed.",
    bad: "That doesn't fit the rule.",
    contract: "A Deed holds that one: it comes off when the Deed ends."
  };
  var selfOff = () => false;
  function whenSelfOff(f4) {
    selfOff = f4;
  }
  var handsOff = () => {
    try {
      return selfOff();
    } catch (e3) {
      return false;
    }
  };
  function canRule(by, id, turningOn) {
    const d3 = DEFS.get(id);
    if (!d3) return "nosuch";
    if (heldByDeal(id)) return "contract";
    const r3 = rankOf(by), lim = limitOf(id);
    if (r3 === "blocked") return "nosay";
    if (lim === "never" && turningOn) return "never";
    if (r3 === "self" && hardOn()) return "locked";
    if (r3 === "self" && handsOff()) return "yours";
    if (!may(by, "rules")) return r3 === "self" ? "yours" : "nosay";
    if (lim === "limited" && !may(by, "rules.limited")) return r3 === "self" ? "yours" : "limited";
    return null;
  }
  function setRule(by, id, patch) {
    const d3 = DEFS.get(id);
    if (!d3) return "nosuch";
    if (heldByDeal(id)) return "contract";
    const cur2 = state(id), next2 = { ...cur2, set: { ...cur2.set }, cond: { ...cur2.cond } };
    if (typeof patch.on === "boolean") next2.on = patch.on;
    if (typeof patch.enforce === "boolean" && d3.canEnforce) next2.enforce = patch.enforce;
    if (typeof patch.log === "boolean" && d3.canLog) next2.log = patch.log;
    if (patch.set && typeof patch.set === "object") {
      for (const s3 of d3.settings) if (s3.id in patch.set) next2.set[s3.id] = cleanSet(s3, patch.set[s3.id]);
    }
    if (typeof patch.own === "boolean") next2.own = patch.own;
    if (patch.cond !== void 0) next2.cond = cleanCond(patch.cond);
    if (patch.pun !== void 0) next2.pun = cleanPunCfg(patch.pun);
    const punOnly = JSON.stringify({ ...next2, pun: cur2.pun }) === JSON.stringify(cur2), punChanged = JSON.stringify(next2.pun) !== JSON.stringify(cur2.pun);
    if (!punOnly) {
      const why = canRule(by, id, next2.on && !cur2.on);
      if (why) return why;
    }
    if (punChanged) {
      const r3 = rankOf(by);
      if (r3 === "blocked") return "nosay";
      if (r3 === "self" && hardOn()) return "locked";
      if (r3 === "self" && handsOff()) return "yours";
      if (!may(by, "punish")) return r3 === "self" ? "yours" : "nosay";
    }
    if (JSON.stringify(next2) === JSON.stringify(cur2) && st().rules[id]) return "same";
    next2.by = by;
    next2.at = now();
    st().rules[id] = next2;
    const what2 = !cur2.on && next2.on ? "put \u201C" + d3.name + "\u201D on you" : cur2.on && !next2.on ? "took \u201C" + d3.name + "\u201D off you" : punOnly ? "set what breakin' \u201C" + d3.name + "\u201D brings" : "changed \u201C" + d3.name + "\u201D";
    add(by, "rule", (by === me() ? what2.replace(/ you$/, " yourself") : nameOf(by) + " " + what2) + (next2.on ? " (" + condWords(next2.own ? next2.cond : bookCond()) + ")" : ""), true);
    if (by !== me()) note("\u{1F4CF} " + who(by) + " " + what2 + ".");
    return null;
  }
  function setBookCond(by, cond) {
    const r3 = rankOf(by);
    if (r3 === "blocked") return "nosay";
    if (r3 === "self" && hardOn()) return "locked";
    if (r3 === "self" && handsOff()) return "yours";
    if (!may(by, "rules")) return r3 === "self" ? "yours" : "nosay";
    const c3 = cleanCond(cond);
    st().bookCond = c3;
    add(by, "rule", (by === me() ? "" : nameOf(by) + " ") + "set when the Rule book holds: " + condWords(c3), true);
    if (by !== me()) note("\u{1F4CF} " + who(by) + " set when your Rule book holds: " + condWords(c3) + ".");
    return null;
  }
  function setLimit(id, lim) {
    if (!DEFS.has(id)) return "nosuch";
    if (hardOn()) return "locked";
    if (lim !== "open" && heldByDeal(id)) return "contract";
    if (lim !== "open" && lim !== "limited" && lim !== "never") return "bad";
    const S7 = st(), d3 = DEFS.get(id);
    if (lim === "open") delete S7.limits[id];
    else S7.limits[id] = lim;
    if (lim === "never" && S7.rules[id] && S7.rules[id].on) S7.rules[id].on = false;
    add(me(), "rule", "your limit on \u201C" + d3.name + "\u201D: " + lim, true);
    return null;
  }
  function liftForSafeword(hard) {
    const S7 = st(), off = [];
    for (const [id, s3] of Object.entries(S7.rules)) {
      const d3 = DEFS.get(id);
      if (!s3.on || !d3 || hard && !d3.talk) continue;
      s3.on = false;
      s3.by = me();
      s3.at = now();
      off.push(d3.name);
    }
    if (off.length) add(me(), "rule", "the safeword took off: " + off.join(", "), true);
    return off;
  }
  function tickRules() {
    const S7 = st(), t3 = now();
    for (const [id, s3] of Object.entries(S7.rules)) {
      if (s3.on && s3.own && s3.cond.until && t3 >= s3.cond.until) {
        s3.on = false;
        s3.cond.until = 0;
        add(0, "rule", "\u201C" + (DEFS.get(id) || { name: id }).name + "\u201D came off: its time was up", true);
        note("\u{1F4CF} \u201C" + (DEFS.get(id) || { name: id }).name + "\u201D came off: its time was up.");
      }
    }
    if (S7.bookCond && S7.bookCond.until && t3 >= S7.bookCond.until) {
      S7.bookCond = { ...S7.bookCond, until: 0 };
      for (const s3 of Object.values(S7.rules)) if (!s3.own) s3.on = false;
      add(0, "rule", "the Rule book's time was up: its rules came off", true);
      note("\u{1F4CF} Your Rule book's time was up: the rules followin' it came off.");
    }
  }
  var theirs3 = {};
  var theirRules = (mn) => theirs3[mn] || null;
  var expect2 = {};
  var expecting2 = (mn) => !!expect2[mn] && Date.now() - expect2[mn] < 6e4;
  var askRules = (mn) => {
    expect2[mn] = Date.now();
    return sendTo(mn, "deedRulesAsk", {});
  };
  var askRuleSet = (mn, id, patch) => {
    expect2[mn] = Date.now();
    return sendTo(mn, "deedRuleSet", { id, patch });
  };
  var askBookSet = (mn, cond) => {
    expect2[mn] = Date.now();
    return sendTo(mn, "deedBookSet", { cond });
  };
  function viewFor2(mn) {
    const S7 = st();
    const rules = seesAll(mn) ? S7.rules : Object.fromEntries(Object.entries(S7.rules).filter(([, r3]) => r3 && r3.by === mn));
    return { name: myName(), rules, limits: S7.limits, book: bookCond(), may: may(mn, "rules"), limited: may(mn, "rules.limited"), hard: hardOn(), status: statusOf() };
  }
  var sentAt = {};
  var slow2 = (mn) => {
    const t3 = Date.now(), l3 = sentAt[mn] = (sentAt[mn] || []).filter((x2) => t3 - x2 < 6e4);
    if (l3.length >= 30) return true;
    l3.push(t3);
    return false;
  };
  function onRuleMsg(m3) {
    const from = m3.from;
    if (m3.type === "deedRulesAsk") {
      if (!may(from, "view")) {
        sendTo(from, "deedRulesNo", { why: "view" });
        return true;
      }
      sendTo(from, "deedRules", viewFor2(from));
      return true;
    }
    if (m3.type === "deedRuleSet" || m3.type === "deedBookSet") {
      if (slow2(from)) {
        sendTo(from, "deedRulesNo", { why: "slow" });
        return true;
      }
      const why = m3.type === "deedRuleSet" ? setRule(from, String(m3.id || ""), m3.patch && typeof m3.patch === "object" ? m3.patch : {}) : setBookCond(from, m3.cond);
      if (why && why !== "same") sendTo(from, "deedRulesNo", { why });
      if (may(from, "view")) sendTo(from, "deedRules", viewFor2(from));
      return true;
    }
    if (m3.type === "deedRules") {
      if (!expecting2(from)) return true;
      const rules = {}, limits = {};
      const rr = m3.rules && typeof m3.rules === "object" ? m3.rules : {};
      for (const [k3, v3] of Object.entries(rr).slice(0, 300)) {
        const d3 = DEFS.get(k3);
        if (d3) rules[k3] = cleanState(d3, v3);
      }
      const ll = m3.limits && typeof m3.limits === "object" ? m3.limits : {};
      for (const [k3, v3] of Object.entries(ll).slice(0, 300)) if (DEFS.has(k3) && (v3 === "limited" || v3 === "never")) limits[k3] = v3;
      const status = {}, ss = m3.status && typeof m3.status === "object" ? m3.status : {};
      for (const [k3, v3] of Object.entries(ss).slice(0, 50)) if (DEFS.has(k3) && typeof v3 === "string") status[k3] = oneLine(v3, 160);
      theirs3[from] = { at: now(), no: false, why: "", name: oneLine(m3.name, 40), rules, limits, book: cleanCond(m3.book), may: m3.may === true, limited: m3.limited === true, hard: m3.hard === true, status };
      changed();
      return true;
    }
    if (m3.type === "deedRulesNo") {
      if (!expecting2(from)) return true;
      const why = typeof m3.why === "string" ? m3.why : "";
      const words2 = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : RULE_WHY[why] || "Their Deed said no.";
      const had = theirs3[from];
      theirs3[from] = had && why !== "view" ? { ...had, why: words2 } : { at: now(), no: why === "view", why: words2, name: "", rules: {}, limits: {}, book: freshCond(), may: false, limited: false, hard: false, status: {} };
      changed();
      return true;
    }
    return false;
  }
  var _resetRules = () => {
    for (const k3 of Object.keys(sentAt)) delete sentAt[Number(k3)];
    for (const k3 of Object.keys(lastBreak)) delete lastBreak[k3];
  };

  // shared/species.js
  var WORDS = {
    cow: "cow",
    cows: "cow",
    cattle: "cow",
    heifer: "cow",
    hucow: "cow",
    bovine: "cow",
    calf: "cow",
    dairy: "cow",
    moo: "cow",
    cowgirl: "cow",
    bull: "bull",
    ox: "bull",
    steer: "bull",
    pony: "pony",
    filly: "pony",
    foal: "pony",
    colt: "pony",
    ponygirl: "pony",
    ponyboy: "pony",
    horse: "horse",
    mare: "horse",
    stallion: "horse",
    equine: "horse",
    deer: "deer",
    doe: "deer",
    fawn: "deer",
    stag: "deer",
    reindeer: "deer",
    pig: "pig",
    piggy: "pig",
    piglet: "pig",
    sow: "pig",
    hog: "pig",
    swine: "pig",
    oink: "pig",
    boar: "pig",
    pup: "pup",
    puppy: "pup",
    pupper: "pup",
    pupgirl: "pup",
    pupboy: "pup",
    dog: "dog",
    doggy: "dog",
    doggie: "dog",
    hound: "dog",
    canine: "dog",
    bitch: "dog",
    kitt: "kitt",
    kitty: "kitt",
    kitten: "kitt",
    kittie: "kitt",
    kit: "kitt",
    kitteh: "kitt",
    neko: "kitt",
    catgirl: "kitt",
    catboy: "kitt",
    cat: "cat",
    feline: "cat",
    tomcat: "cat",
    pussycat: "kitt",
    goblin: "goblin",
    gob: "goblin",
    gobbo: "goblin",
    bunny: "bunny",
    bun: "bunny",
    bunbun: "bunny",
    rabbit: "rabbit",
    hare: "rabbit",
    fox: "fox",
    vixen: "fox",
    foxy: "fox",
    kitsune: "fox",
    wolf: "wolf",
    lupine: "wolf",
    wolfie: "wolf",
    goat: "goat",
    nanny: "goat",
    billy: "goat",
    kid: "goat",
    sheep: "sheep",
    lamb: "sheep",
    ewe: "sheep",
    ram: "sheep",
    dragon: "dragon",
    dragoness: "dragon",
    drake: "dragon",
    wyrm: "dragon",
    wyvern: "dragon",
    draconic: "dragon",
    drakeling: "dragon",
    kobold: "dragon",
    dragonborn: "dragon",
    rat: "rat",
    ratty: "rat",
    rattie: "rat",
    ratgirl: "rat",
    ratboy: "rat",
    ratslut: "rat",
    rodent: "rat",
    mouse: "rat",
    mousey: "rat",
    mice: "rat"
  };
  var ENDINGS = /(girl|boy|gal|guy|kin|slut|sluts|whore|toy|pet|bimbo|s)$/;
  var known2 = (w3) => {
    if (WORDS[w3]) return WORDS[w3];
    const cut = w3.replace(ENDINGS, "");
    if (cut !== w3 && cut.length > 1) {
      if (WORDS[cut]) return WORDS[cut];
      const again = cut.replace(ENDINGS, "");
      if (WORDS[again]) return WORDS[again];
    }
    if (/ves$/.test(w3) && WORDS[w3.replace(/ves$/, "f")]) return WORDS[w3.replace(/ves$/, "f")];
    return null;
  };
  var INSIDE = Object.keys(WORDS).filter((w3) => w3.length >= 3).sort((a3, b2) => b2.length - a3.length);
  function speciesKeyOf(text) {
    const low = String(text || "").toLowerCase().replace(/[^a-z\s\/-]/g, " ").replace(/\s+/g, " ").trim();
    if (!low) return null;
    const whole = low.replace(/[\s\/-]+/g, "");
    if (known2(whole)) return known2(whole);
    const words2 = low.split(/[\s\/-]+/).filter(Boolean);
    for (const w3 of words2) {
      const k3 = known2(w3);
      if (k3) return k3;
    }
    for (const w3 of words2) {
      const hit = INSIDE.find((x2) => w3.startsWith(x2) || w3.endsWith(x2));
      if (hit) return WORDS[hit];
    }
    return null;
  }

  // shared/noises.js
  var NOISES = {
    cow: ["moo", "mooo", "mrrrm"],
    bull: ["moo", "hrrmph"],
    pony: ["neigh", "nicker", "whinny"],
    horse: ["neigh", "whinny", "nicker"],
    pup: ["arf", "woof", "awoo", "whine"],
    dog: ["woof", "arf", "ruff", "whine"],
    kitty: ["mew", "nya", "mrrp", "purr"],
    cat: ["meow", "mrrp", "purr"],
    bunny: ["squeak", "eep"],
    rabbit: ["squeak", "eep"],
    pig: ["oink", "snrk"],
    goat: ["baa", "maa"],
    sheep: ["baa", "baaa"],
    fox: ["yip", "ack"],
    wolf: ["awoo", "grr", "growl", "howl"],
    deer: ["bleat", "mweh"],
    goblin: ["heh", "nngh"],
    rat: ["squeak", "eek", "chitter"],
    dragon: ["rawr", "grr", "hsss", "rumble"],
    kitt: ["mew", "nya", "mrrp", "purr"]
  };
  var ANIMALS = Object.keys(NOISES).filter((k3) => k3 !== "kitt");
  var noisesOf = (species) => NOISES[String(species || "").toLowerCase()] || NOISES[speciesKeyOf(species)] || NOISES.cow;
  function mooify(text, species, share) {
    const say2 = noisesOf(species);
    const keep5 = 1 - (typeof share === "number" ? Math.max(0, Math.min(1, share)) : 0.5);
    return String(text).replace(/[A-Za-z']{3,}/g, (w3) => {
      if (Math.random() < keep5) return w3;
      const n3 = say2[Math.floor(Math.random() * say2.length)];
      return w3[0] === w3[0].toUpperCase() ? n3[0].toUpperCase() + n3.slice(1) : n3;
    });
  }
  function tongueSpeak(text, species, x2) {
    const say2 = noisesOf(species), n3 = () => say2[Math.floor(Math.random() * say2.length)];
    const cap2 = (w3, v3) => /[A-Z]/.test(w3[0]) ? v3[0].toUpperCase() + v3.slice(1) : v3;
    x2 = Math.max(1, Math.round(Number(x2) || 1));
    if (x2 >= 3) return String(text).replace(/[A-Za-z][A-Za-z']*/g, (w3) => cap2(w3, n3()));
    if (x2 === 2) return mooify(text, species, 0.5);
    const words2 = String(text).split(" "), out = [];
    words2.forEach((w3, i4) => {
      out.push(w3);
      if (i4 < words2.length - 1 && Math.random() < 0.25) out.push("*" + n3() + "*");
    });
    if (out.length === words2.length) out.splice(words2.length > 1 ? 1 + Math.floor(Math.random() * (words2.length - 1)) : 1, 0, "*" + n3() + "*");
    return out.join(" ");
  }

  // deed/src/rules/speech.ts
  function parts2(s3) {
    let ranges = [];
    try {
      if (typeof W.SpeechGetOOCRanges === "function") ranges = [...W.SpeechGetOOCRanges(s3)];
      else throw 0;
    } catch (e3) {
      ranges = [];
      const re = /\([^)]*\)?/g;
      let m3;
      while (m3 = re.exec(s3)) ranges.push({ start: m3.index, length: m3[0].length });
    }
    ranges.sort((a3, b2) => a3.start - b2.start);
    const out = [];
    let pos = 0;
    for (const r3 of ranges) {
      if (r3.start > pos) out.push({ text: s3.slice(pos, r3.start), ooc: false });
      out.push({ text: s3.slice(r3.start, r3.start + r3.length), ooc: true });
      pos = r3.start + r3.length;
    }
    if (pos < s3.length) out.push({ text: s3.slice(pos), ooc: false });
    return out;
  }
  var spoken = (s3) => parts2(s3).filter((p3) => !p3.ooc).map((p3) => p3.text).join(" ").replace(/\s+/g, " ").trim();
  var hasOOC = (s3) => parts2(s3).some((p3) => p3.ooc);
  var onlyOOC = (s3) => hasOOC(s3) && !/[\p{L}\p{N}]/u.test(spoken(s3));
  var onSpoken = (s3, f4) => parts2(s3).map((p3) => p3.ooc || !/\S/.test(p3.text) ? p3.text : f4(p3.text)).join("");
  var esc = (t3) => t3.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  var hasWord = (text, w3) => new RegExp("(^|[^\\p{L}\\p{N}])" + esc(w3) + "($|[^\\p{L}\\p{N}])", "iu").test(text);
  var wordsOf = (text) => text.split(/\s+/).map((w3) => w3.replace(/[^\p{L}\p{N}'-]/gu, "")).filter((w3) => w3.length > 0);
  var plain = (t3) => t3.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  var animalOpts = ANIMALS.map((a3) => ({ id: a3, label: a3[0].toUpperCase() + a3.slice(1) }));
  var RANK_OPTS = [{ id: "owner", label: "your owner" }, { id: "key", label: "keyholders" }, { id: "lover", label: "lovers" }, { id: "mistress", label: "mistresses" }, { id: "white", label: "your whitelist" }, { id: "friend", label: "friends" }];
  var S3 = (d3) => ({ group: "speech", from: "both", ...d3 });
  var SPEECH = [
    S3({
      id: "speech.banned",
      name: "Forbidden words",
      about: "Words you may not say.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "words", kind: "words", label: "Forbidden words", def: [], maxLen: 60, maxItems: 40 }, { id: "emotes", kind: "toggle", label: "In emotes too", def: false }]
    }),
    S3({
      id: "speech.must",
      name: "Words you must say",
      about: "Every message needs one of these words in it.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "words", kind: "words", label: "Words (one of them)", def: ["Miss"], maxLen: 60, maxItems: 20 }, { id: "emotes", kind: "toggle", label: "In emotes too", def: false }]
    }),
    S3({
      id: "speech.doll",
      name: "Doll talk",
      about: "Short words, few of them.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "words", kind: "number", label: "Most words a message", def: 5, min: 1, max: 30 }, { id: "len", kind: "number", label: "Most letters a word", def: 6, min: 2, max: 20 }]
    }),
    S3({
      id: "speech.least",
      name: "Say at least",
      about: "No one-word answers: every message has at least this many words.",
      canEnforce: true,
      canLog: true,
      from: "BC+",
      settings: [{ id: "words", kind: "number", label: "Fewest words a message", def: 5, min: 2, max: 30 }]
    }),
    S3({
      id: "speech.phrases",
      name: "Only set phrases",
      about: "You may say these, and nothin' else.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "phrases", kind: "words", label: "Phrases", def: ["Yes Miss", "No Miss", "Thank you Miss", "Please Miss"], maxLen: 120, maxItems: 30 }]
    }),
    S3({
      id: "speech.sounds",
      name: "Only sounds",
      about: "Nothin' but these sounds, stretched as long as you like (moo, mooooo).",
      canEnforce: true,
      canLog: true,
      from: "BCX",
      settings: [{ id: "sounds", kind: "words", label: "Sounds", def: ["moo"], maxLen: 20, maxItems: 10 }]
    }),
    S3({
      id: "speech.talk",
      name: "Speakin' out loud",
      about: "No talkin' to the room, or only now and then. Whispers and emotes aren't counted.",
      canEnforce: true,
      canLog: true,
      from: "BCX",
      settings: [
        { id: "mode", kind: "choice", label: "Out loud", def: "never", options: [{ id: "never", label: "never" }, { id: "limit", label: "only now and then" }] },
        { id: "per", kind: "number", label: "Messages a minute, now and then", def: 2, min: 1, max: 30 }
      ]
    }),
    S3({
      id: "speech.emote",
      name: "Emotes",
      about: "No emotes (*kneels*), or only now and then.",
      canEnforce: true,
      canLog: true,
      settings: [
        { id: "mode", kind: "choice", label: "Emotes", def: "never", options: [{ id: "never", label: "never" }, { id: "limit", label: "only now and then" }] },
        { id: "per", kind: "number", label: "Emotes a minute, now and then", def: 2, min: 1, max: 30 }
      ]
    }),
    S3({
      id: "speech.whisper",
      name: "Whisperin'",
      about: "Whisper only to those you're allowed to.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "rank", kind: "choice", label: "You may whisper to", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }]
    }),
    S3({
      id: "speech.title",
      name: "Titles",
      about: "Talk to them, or about them, and their title comes with it.",
      canEnforce: true,
      canLog: true,
      from: "BCX",
      settings: [{ id: "titles", kind: "pairs", label: "Member number, then their title", def: [], maxLen: 30, maxItems: 20, hint: "221397 \u2192 Miss", memberKeys: true }]
    }),
    S3({
      id: "speech.swap",
      name: "Swapped words",
      about: "Say one word, and another comes out.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "pairs", kind: "pairs", label: "Word, then what comes out", def: [["I", "this one"], ["me", "this one"]], maxLen: 40, maxItems: 30 }]
    }),
    S3({ id: "speech.shout", name: "No shoutin'", about: "ALL CAPS comes out quiet.", canEnforce: true, canLog: true, from: "BC+", settings: [] }),
    S3({
      id: "speech.animal",
      name: "Speak like your animal",
      about: "Your words come out as your animal's noises, some or all of them.",
      canEnforce: false,
      canLog: false,
      settings: [
        { id: "animal", kind: "choice", label: "Animal", def: "cow", options: animalOpts },
        { id: "share", kind: "number", label: "How much of it (percent)", def: 50, min: 5, max: 100 }
      ]
    }),
    S3({
      id: "speech.falter",
      name: "Falterin' speech",
      about: "W-words c-come out st-stutterin'.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "how", kind: "choice", label: "How badly", def: "2", options: [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "4", label: "barely gets it out" }] }]
    }),
    S3({
      id: "speech.garble",
      name: "Garbled speech",
      about: "You sound gagged, even when you're not.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "level", kind: "number", label: "How gagged (1 to 20)", def: 5, min: 1, max: 20 }]
    }),
    S3({
      id: "speech.hear",
      name: "Whispers to you",
      about: "Whispers from those below who you may hear are kept from you. A whisper with OOC in it always reaches you.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "rank", kind: "choice", label: "You hear whispers from", def: "owner", options: RANK_OPTS }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }]
    }),
    S3({
      id: "speech.ooc",
      name: "No OOC",
      about: "No talkin' out of character (in brackets), or only while you're gagged. Whispers to your owner, keyholders and the farm always go, and your safeword lifts it, even in hardcore.",
      canEnforce: true,
      canLog: true,
      talk: true,
      settings: [{ id: "when", kind: "choice", label: "No OOC", def: "always", options: [{ id: "always", label: "at all" }, { id: "gagged", label: "while you're gagged" }] }]
    }),
    S3({
      id: "speech.beepOut",
      name: "Beeps you send",
      about: "No beeps, or beeps with no words in them. Your owner, keyholders and the farm can always be beeped, and your safeword lifts it, even in hardcore.",
      canEnforce: true,
      canLog: true,
      talk: true,
      settings: [
        { id: "mode", kind: "choice", label: "Beeps", def: "none", options: [{ id: "none", label: "none" }, { id: "plain", label: "with no words in them" }] },
        { id: "rank", kind: "choice", label: "Except to", def: "owner", options: RANK_OPTS },
        { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }
      ]
    }),
    S3({
      id: "speech.beepIn",
      name: "Beeps to you",
      about: "Beeps from below who you may hear are kept from you. Your owner, keyholders and the farm always get through, and your safeword lifts it, even in hardcore.",
      canEnforce: false,
      canLog: false,
      talk: true,
      from: "BCX",
      settings: [
        { id: "rank", kind: "choice", label: "You get beeps from", def: "owner", options: RANK_OPTS },
        { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
        { id: "tell", kind: "toggle", label: "Tell them their beep didn't reach you", def: true }
      ]
    }),
    S3({ id: "speech.retype", name: "Retype it", about: "When a rule stops a message, it's wiped from your box: type it again, properly.", canEnforce: false, canLog: false, from: "BCX", settings: [] })
  ];
  register(...SPEECH);
  function allowed(id, mn) {
    if (!isMember(mn)) return false;
    if (reachable(mn)) return true;
    if ((setting(id, "members") || []).includes(mn)) return true;
    const r3 = rankOf(mn), min = setting(id, "rank");
    return r3 !== "blocked" && ix(r3) <= ix(min);
  }
  var recent = { "speech.talk": [], "speech.emote": [] };
  var tooMany = (id) => {
    const t3 = Date.now(), l3 = recent[id] = recent[id].filter((x2) => t3 - x2 < 6e4);
    return setting(id, "mode") !== "limit" || l3.length >= setting(id, "per");
  };
  var nameIn = (text, mn) => {
    const n3 = nameOf(mn);
    return n3 !== "#" + mn && n3.length > 1 && hasWord(text, n3);
  };
  var collapse = (w3) => w3.toLowerCase().replace(/[^\p{L}]/gu, "").replace(/(\p{L})\1+/gu, "$1");
  var gagged = () => {
    const P4 = W.Player;
    try {
      return !!P4 && typeof P4.CanTalk === "function" && !P4.CanTalk();
    } catch (e3) {
      return false;
    }
  };
  function oocWhy(type, msg, target) {
    if (!holds("speech.ooc") || type !== "Chat" && type !== "Whisper" || !hasOOC(msg)) return null;
    if (setting("speech.ooc", "when") === "gagged" && !gagged()) return null;
    if (type === "Whisper" && reachable(target)) return null;
    return setting("speech.ooc", "when") === "gagged" ? "no OOC while you're gagged" : "no OOC";
  }
  var extras = [];
  function addCheck(f4) {
    extras.push(f4);
  }
  function check(type, msg, target) {
    if (type === "Chat" && (enforced("speech.ooc") || logged("speech.ooc"))) {
      const w3 = oocWhy(type, msg, target);
      if (w3) return { id: "speech.ooc", why: w3 };
    }
    if (onlyOOC(msg)) return null;
    for (const f4 of extras) {
      try {
        const r3 = f4(type, msg, target);
        if (r3) return r3;
      } catch (e3) {
      }
    }
    const said3 = spoken(msg), emote = type === "Emote";
    if (!said3) return null;
    const tests = [
      ["speech.banned", () => {
        if (emote && !setting("speech.banned", "emotes")) return null;
        const w3 = (settingAll("speech.banned", "words") || []).find((x2) => hasWord(said3, x2));
        return w3 ? "you may not say \u201C" + w3 + "\u201D" : null;
      }],
      ["speech.must", () => {
        if (emote && !setting("speech.must", "emotes")) return null;
        const l3 = setting("speech.must", "words") || [];
        return l3.length && !l3.some((x2) => hasWord(said3, x2)) ? "it needs one of: " + l3.join(", ") : null;
      }],
      ["speech.talk", () => type === "Chat" && tooMany("speech.talk") ? setting("speech.talk", "mode") === "never" ? "you may not speak out loud (whisper, or use brackets for OOC)" : "not so often: wait a bit" : null],
      ["speech.emote", () => emote && tooMany("speech.emote") ? setting("speech.emote", "mode") === "never" ? "no emotes" : "not so many emotes: wait a bit" : null],
      ["speech.whisper", () => type === "Whisper" && isMember(target) && target !== me() && !allowed("speech.whisper", target) ? "you may not whisper to " + nameOf(target) : null],
      ["speech.title", () => {
        for (const [who3, title] of settingAll("speech.title", "titles") || []) {
          const mn = Number(who3);
          if (!isMember(mn) || !title) continue;
          if (type === "Whisper" && target === mn || nameIn(said3, mn)) {
            if (!hasWord(said3, title)) return nameOf(mn) + " is \u201C" + title + "\u201D to you";
          }
        }
        return null;
      }],
      ["speech.doll", () => {
        if (emote) return null;
        const w3 = wordsOf(said3), most = setting("speech.doll", "words"), len = setting("speech.doll", "len");
        return w3.length > most ? "too many words (" + most + " at most)" : w3.some((x2) => x2.length > len) ? "a word's too long (" + len + " letters at most)" : null;
      }],
      ["speech.least", () => {
        if (emote) return null;
        const n3 = setting("speech.least", "words");
        return wordsOf(said3).length < n3 ? "say more: " + n3 + " words at least" : null;
      }],
      ["speech.phrases", () => {
        if (emote) return null;
        const l3 = setting("speech.phrases", "phrases") || [];
        return l3.some((p3) => plain(p3) === plain(said3)) ? null : "you may only say: " + l3.join(" / ");
      }],
      ["speech.sounds", () => {
        if (emote) return null;
        const l3 = (setting("speech.sounds", "sounds") || []).map(collapse).filter((x2) => x2);
        return wordsOf(said3).every((w3) => l3.includes(collapse(w3)) || !collapse(w3)) ? null : "only sounds: " + (setting("speech.sounds", "sounds") || []).join(", ");
      }],
      ["speech.shout", () => !emote && !enforced("speech.shout") && said3.replace(/[^\p{L}]/gu, "").length >= 4 && said3 === said3.toUpperCase() && said3 !== said3.toLowerCase() ? "no shoutin'" : null]
    ];
    for (const [id, f4] of tests) if (holds(id) && (enforced(id) || logged(id))) {
      const why = f4();
      if (why) return { id, why };
    }
    return null;
  }
  function change(type, msg) {
    if (type === "Emote") return msg;
    let out = msg;
    if (holds("speech.swap")) {
      for (const [from, to] of settingAll("speech.swap", "pairs") || []) if (from) out = onSpoken(out, (t3) => t3.replace(new RegExp("(^|[^\\p{L}\\p{N}])" + esc(from) + "(?=$|[^\\p{L}\\p{N}])", "giu"), (_m, pre) => pre + to));
    }
    if (enforced("speech.shout")) {
      const said3 = spoken(out);
      if (said3.replace(/[^\p{L}]/gu, "").length >= 4 && said3 === said3.toUpperCase() && said3 !== said3.toLowerCase()) {
        out = onSpoken(out, (t3) => t3.toLowerCase());
        breach("speech.shout", "Your Rule book quieted that: no shoutin'.", true);
      }
    }
    if (holds("speech.animal")) {
      const a3 = setting("speech.animal", "animal"), sh = setting("speech.animal", "share");
      out = onSpoken(out, (t3) => sh >= 100 ? tongueSpeak(t3, a3, 3) : mooify(t3, a3, sh / 100));
    }
    if (holds("speech.falter")) {
      const n3 = Number(setting("speech.falter", "how")) || 2;
      out = typeof W.SpeechTransformStutter === "function" ? W.SpeechTransformStutter(out, n3) : onSpoken(out, (t3) => t3.replace(/\b(\p{L})/gu, (m3) => Math.random() < n3 / 5 ? m3 + "-" + m3 : m3));
    }
    if (holds("speech.garble") && typeof W.SpeechTransformGagGarble === "function") out = W.SpeechTransformGagGarble(out, setting("speech.garble", "level"), false);
    return out;
  }
  var STOP = "__deedStop";
  var own = 0;
  var stopped = false;
  function sayAsDeed(f4) {
    own++;
    try {
      f4();
    } finally {
      own--;
    }
  }
  var mark = (o3) => {
    try {
      Object.defineProperty(o3, STOP, { value: true, enumerable: false });
    } catch (e3) {
    }
  };
  var isMarked = (o3) => !!o3 && typeof o3 === "object" && o3[STOP] === true;
  function initSpeech(mod2) {
    try {
      mod2.hookFunction("ChatRoomSendChat", 10, (args, next2) => {
        const box = W.document.getElementById("InputChat"), before2 = box ? box.value : "";
        stopped = false;
        const r3 = next2(args);
        if (stopped && box && !holds("speech.retype")) {
          box.value = before2;
          try {
            box.dispatchEvent(new InputEvent("input"));
          } catch (e3) {
          }
        }
        stopped = false;
        return r3;
      });
    } catch (e3) {
    }
    try {
      mod2.hookFunction("ChatRoomGenerateChatRoomChatMessage", 10, (args, next2) => {
        const [type, msg] = args;
        if (own || typeof msg !== "string" || type !== "Chat" && type !== "Whisper" && type !== "Emote") return next2(args);
        const target = type === "Whisper" ? Number(W.ChatRoomTargetMemberNumber) : -1;
        const hit = check(type, msg, target);
        if (hit && (hit.force || enforced(hit.id))) {
          if (hit.force) note("\u2696\uFE0F That doesn't go: " + hit.why + ".");
          else breach(hit.id, "Your Rule book stops that: " + hit.why + ".", true);
          const out = next2(args);
          mark(out);
          stopped = true;
          return out;
        }
        if (hit) breach(hit.id, hit.why, false);
        args[1] = change(type, msg);
        if (onlyOOC(msg)) return next2(args);
        if (type === "Chat" && holds("speech.talk")) recent["speech.talk"].push(Date.now());
        if (type === "Emote" && holds("speech.emote")) recent["speech.emote"].push(Date.now());
        return next2(args);
      });
    } catch (e3) {
    }
    mod2.hookFunction("ServerSend", 10, (args, next2) => {
      if (args[0] === "ChatRoomChat" && isMarked(args[1])) {
        stopped = true;
        return;
      }
      if (args[0] === "ChatRoomChat" && !own && args[1] && args[1].Type === "Whisper") {
        const d3 = args[1], t3 = Number(d3.Target), raw = (d3.Dictionary || []).find((x2) => x2 && typeof x2.Original === "string");
        const text = raw ? String(raw.Original) : String(d3.Content || "");
        if (holds("speech.whisper") && enforced("speech.whisper") && t3 !== me() && !onlyOOC(text) && !allowed("speech.whisper", t3)) {
          mark(d3);
          breach("speech.whisper", "Your Rule book stops that: you may not whisper to " + nameOf(t3) + ".", true);
          stopped = true;
          return;
        }
        const ooc = oocWhy("Whisper", text, t3);
        if (ooc && enforced("speech.ooc")) {
          mark(d3);
          breach("speech.ooc", "Your Rule book stops that: " + ooc + " (your owner, keyholders and the farm can always be whispered).", true);
          stopped = true;
          return;
        }
        if (ooc && logged("speech.ooc")) breach("speech.ooc", ooc, false);
      }
      return next2(args);
    });
    mod2.hookFunction("ChatRoomMessage", 12, (args, next2) => {
      const d3 = args[0];
      if (isMarked(d3)) return;
      if (d3 && d3.Type === "Whisper" && isMember(d3.Sender) && d3.Sender !== me() && holds("speech.hear") && typeof d3.Content === "string" && !hasOOC(d3.Content) && !allowed("speech.hear", d3.Sender)) return;
      return next2(args);
    });
  }
  var told = {};
  function beepWhy(target, msg) {
    if (!holds("speech.beepOut") || !isMember(target) || allowed("speech.beepOut", target)) return null;
    if (setting("speech.beepOut", "mode") === "plain" && !String(msg || "").trim()) return null;
    return setting("speech.beepOut", "mode") === "plain" ? "no words in your beeps to " + nameOf(target) : "no beeps to " + nameOf(target);
  }
  function initBeeps(mod2) {
    try {
      mod2.hookFunction("ServerSendBeepMessage", 10, (args, next2) => {
        const [target, msg] = args;
        const why = own ? null : beepWhy(Number(target), msg);
        if (why && enforced("speech.beepOut")) {
          breach("speech.beepOut", "Your Rule book stops that: " + why + ". Your owner, keyholders and the farm can always be beeped.", true);
          return;
        }
        if (why && logged("speech.beepOut")) breach("speech.beepOut", why, false);
        return next2(args);
      });
    } catch (e3) {
    }
    mod2.hookFunction("ServerAccountBeep", 5, (args, next2) => {
      const d3 = args[0];
      try {
        if (d3 && !d3.BeepType && isMember(d3.MemberNumber) && holds("speech.beepIn") && !allowed("speech.beepIn", d3.MemberNumber) && !/\[fd:/.test(String(d3.Message || ""))) {
          if (setting("speech.beepIn", "tell") && Date.now() - (told[d3.MemberNumber] || 0) > 6e5 && typeof W.ServerSend === "function") {
            told[d3.MemberNumber] = Date.now();
            W.ServerSend("AccountBeep", { MemberNumber: d3.MemberNumber, BeepType: "", Message: "(The Farmhand's Deed: your beep didn't reach me just now.)" });
          }
          return;
        }
      } catch (e3) {
      }
      return next2(args);
    });
  }
  var _resetSpeech = () => {
    for (const k3 of Object.keys(told)) delete told[Number(k3)];
    recent["speech.talk"] = [];
    recent["speech.emote"] = [];
    stopped = false;
  };

  // deed/src/rules/gear.ts
  var LOCKS = [
    { id: "", label: "no lock" },
    { id: "MetalPadlock", label: "a metal padlock" },
    { id: "IntricatePadlock", label: "an intricate padlock" },
    { id: "ExclusivePadlock", label: "an exclusive padlock" },
    { id: "OwnerPadlock", label: "your owner's padlock" },
    { id: "LoverPadlock", label: "a lover's padlock" }
  ];
  var LOCK_KEYS = [
    "LockedBy",
    "LockMemberNumber",
    "LockMemberName",
    "LockMessage",
    "EnableRandomInput",
    "RemoveItem",
    "ShowTimer",
    "CombinationNumber",
    "Password",
    "Hint",
    "LockSet",
    "LockPickSeed",
    "MemberNumberList",
    "RemoveTimer",
    "MemberNumberListKeys"
  ];
  var clone = (v3) => v3 === void 0 ? v3 : JSON.parse(JSON.stringify(v3));
  function strip(p3) {
    if (!p3 || typeof p3 !== "object") return void 0;
    const c3 = { ...p3 };
    for (const k3 of LOCK_KEYS) delete c3[k3];
    if (Array.isArray(c3.Effect)) {
      const e3 = c3.Effect.filter((x2) => x2 !== "Lock");
      if (e3.length) c3.Effect = e3;
      else delete c3.Effect;
    }
    return Object.keys(c3).length ? c3 : void 0;
  }
  var worn2 = (group) => typeof W.InventoryGet === "function" && W.Player ? W.InventoryGet(W.Player, group) : null;
  function capture(group) {
    const it = worn2(group);
    if (!it || !it.Asset) return null;
    const s3 = { asset: it.Asset.Name, name: oneLine(it.Craft && typeof it.Craft.Name === "string" && it.Craft.Name || it.Asset.Description || it.Asset.Name, 60) };
    if (it.Color !== void 0) s3.color = clone(it.Color);
    if (typeof it.Difficulty === "number") s3.difficulty = it.Difficulty;
    const p3 = strip(clone(it.Property));
    if (p3) s3.property = p3;
    if (it.Craft && typeof it.Craft === "object") s3.craft = clone(it.Craft);
    return JSON.stringify(s3).length <= 8e3 ? s3 : null;
  }
  function cleanSpec(raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || typeof x2.asset !== "string" || !/^[A-Za-z0-9_]{1,60}$/.test(x2.asset)) return null;
    const s3 = { asset: x2.asset, name: oneLine(x2.name || x2.asset, 60) };
    if (typeof x2.color === "string" || Array.isArray(x2.color)) s3.color = clone(x2.color);
    if (typeof x2.difficulty === "number" && isFinite(x2.difficulty)) s3.difficulty = Math.max(-10, Math.min(100, Math.round(x2.difficulty)));
    if (x2.property && typeof x2.property === "object" && !Array.isArray(x2.property)) s3.property = strip(clone(x2.property));
    if (x2.craft && typeof x2.craft === "object" && !Array.isArray(x2.craft)) s3.craft = clone(x2.craft);
    return JSON.stringify(s3).length <= 8e3 ? s3 : null;
  }
  function known3(group, asset) {
    try {
      return typeof W.AssetGet === "function" && !!W.AssetGet(W.Player && W.Player.AssetFamily || "Female3DCG", group, asset);
    } catch (e3) {
      return false;
    }
  }
  function itemGroups() {
    const g2 = Array.isArray(W.AssetGroup) ? W.AssetGroup : [];
    return g2.filter((x2) => x2 && x2.Category === "Item" && typeof x2.Name === "string").map((x2) => ({ id: x2.Name, label: oneLine(x2.Description || x2.Name, 40) }));
  }
  var lockFits = (lock2) => {
    const P4 = W.Player;
    if (lock2 === "OwnerPadlock") return !!(P4 && P4.Ownership && P4.Ownership.MemberNumber);
    if (lock2 === "LoverPadlock") {
      try {
        return P4 && typeof P4.GetLoversNumbers === "function" && P4.GetLoversNumbers().length > 0;
      } catch (e3) {
        return false;
      }
    }
    return true;
  };
  function lockOn(group, lock2, holder2) {
    const it = worn2(group);
    if (!lock2 || !it || !lockFits(lock2) || typeof W.InventoryLock !== "function") return false;
    if (it.Property && it.Property.LockedBy) return it.Property.LockedBy === lock2;
    if (typeof W.InventoryDoesItemAllowLock === "function" && !W.InventoryDoesItemAllowLock(it)) return false;
    try {
      const c3 = holder2 === me() ? W.Player : (W.ChatRoomCharacter || []).find((x2) => x2 && x2.MemberNumber === holder2) || null;
      W.InventoryLock(W.Player, it, lock2, c3, false);
      const p3 = worn2(group);
      if (p3 && p3.Property && p3.Property.LockedBy === lock2 && !c3 && holder2 > 0) p3.Property.LockMemberNumber = holder2;
      return !!(p3 && p3.Property && p3.Property.LockedBy === lock2);
    } catch (e3) {
      return false;
    }
  }
  function unlock2(group) {
    const it = worn2(group);
    try {
      if (it && it.Property && it.Property.LockedBy && typeof W.InventoryUnlock === "function") W.InventoryUnlock(W.Player, it, false);
    } catch (e3) {
    }
  }
  function wear(group, s3, lock2, holder2) {
    if (typeof W.InventoryWear !== "function" || !W.Player) return false;
    try {
      W.InventoryWear(W.Player, s3.asset, group, s3.color ?? null, s3.difficulty ?? null, me(), s3.craft ?? null, false);
      const now2 = worn2(group);
      if (!now2 || now2.Asset.Name !== s3.asset) return false;
      if (s3.property) now2.Property = clone(s3.property);
      if (lock2) lockOn(group, lock2, holder2);
      return true;
    } catch (e3) {
      return false;
    }
  }
  function takeOff(group) {
    unlock2(group);
    try {
      if (typeof W.InventoryRemove === "function") W.InventoryRemove(W.Player, group, false);
    } catch (e3) {
    }
  }
  var lockedWith = (group) => {
    const it = worn2(group);
    return it && it.Property && typeof it.Property.LockedBy === "string" ? it.Property.LockedBy : "";
  };
  function push() {
    try {
      if (typeof W.CharacterRefresh === "function") W.CharacterRefresh(W.Player, false);
      if (typeof W.ServerPlayerIsInChatRoom === "function" && W.ServerPlayerIsInChatRoom() && typeof W.ChatRoomCharacterUpdate === "function") W.ChatRoomCharacterUpdate(W.Player);
      else if (typeof W.ServerPlayerAppearanceSync === "function") W.ServerPlayerAppearanceSync();
    } catch (e3) {
    }
  }
  var VOLATILE = ["RemoveTimer", "ShowTimer", "MemberNumber", "LockMemberNumber"];
  var canon = (v3) => {
    const walk = (x2) => Array.isArray(x2) ? x2.map(walk) : x2 && typeof x2 === "object" ? Object.keys(x2).sort().reduce((o3, k3) => {
      o3[k3] = walk(x2[k3]);
      return o3;
    }, {}) : x2;
    return JSON.stringify(walk(v3 === void 0 ? null : v3));
  };
  var comparable = (p3) => {
    const s3 = strip(p3) || {};
    for (const k3 of VOLATILE) delete s3[k3];
    return s3;
  };
  function matches(group, s3, strict) {
    const it = worn2(group);
    if (!it || it.Asset.Name !== s3.asset) return false;
    if (!strict) return true;
    return canon(it.Color ?? null) === canon(s3.color ?? null) && canon(comparable(it.Property)) === canon(comparable(s3.property)) && canon(it.Craft ?? null) === canon(s3.craft ?? null);
  }
  function restyle(group, s3) {
    const it = worn2(group);
    if (!it || it.Asset.Name !== s3.asset) return false;
    const lockBits = {};
    if (it.Property) {
      for (const k3 of LOCK_KEYS) if (k3 in it.Property) lockBits[k3] = it.Property[k3];
    }
    const fx = it.Property && Array.isArray(it.Property.Effect) && it.Property.Effect.includes("Lock");
    it.Color = clone(s3.color) ?? "Default";
    if (typeof s3.difficulty === "number") it.Difficulty = s3.difficulty;
    const p3 = { ...clone(s3.property) || {}, ...lockBits };
    if (fx) p3.Effect = [...Array.isArray(p3.Effect) ? p3.Effect : [], "Lock"];
    it.Property = p3;
    if (s3.craft) it.Craft = clone(s3.craft);
    else delete it.Craft;
    return true;
  }
  function adopt(group, s3) {
    const c3 = capture(group);
    if (!c3 || c3.asset !== s3.asset) return;
    s3.color = c3.color;
    s3.difficulty = c3.difficulty;
    s3.property = c3.property;
    s3.craft = c3.craft;
  }
  function curseGroups() {
    const g2 = Array.isArray(W.AssetGroup) ? W.AssetGroup : [], fam = W.Player && W.Player.AssetFamily || "Female3DCG";
    return g2.filter((x2) => x2 && typeof x2.Name === "string" && (!x2.Family || x2.Family === fam) && (x2.Category === "Item" || x2.Category === "Appearance" && (x2.Clothing || x2.AllowCustomize))).map((x2) => ({ id: x2.Name, label: oneLine(x2.Description || x2.Name, 40), body: x2.Category === "Appearance" && !x2.Clothing, bare: x2.AllowNone !== false }));
  }

  // deed/src/rules/outfit.ts
  var clone2 = (v3) => v3 === void 0 ? v3 : JSON.parse(JSON.stringify(v3));
  var GROUP = /^[A-Za-z0-9]{1,40}$/;
  var ASSET = /^[A-Za-z0-9_]{1,60}$/;
  var MAX_PIECES = 40;
  var MAX_OUTFIT = 2e4;
  function kindOf(group) {
    const g2 = (Array.isArray(W.AssetGroup) ? W.AssetGroup : []).find((x2) => x2 && x2.Name === group);
    if (!g2) return null;
    if (g2.Category === "Item") return "item";
    if (g2.Category === "Appearance") return g2.Clothing ? "cloth" : g2.AllowCustomize ? "body" : null;
    return null;
  }
  var KIND_WORDS = { item: "restraints and toys", cloth: "clothes", body: "the body's own (hair, eyes...)" };
  function cleanCraft(raw, maker) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || typeof x2.Item !== "string" || !ASSET.test(x2.Item)) return null;
    const c3 = {};
    for (const k3 of ["Name", "Description", "Item", "Property", "Color", "Private", "ItemProperty", "TypeRecord", "DifficultyFactor", "MemberNumber", "MemberName", "Effects"]) if (k3 in x2) c3[k3] = clone2(x2[k3]);
    c3.Name = oneLine(c3.Name || x2.Item, 40) || x2.Item;
    if (typeof c3.Description === "string") c3.Description = String(c3.Description).slice(0, 1e3);
    c3.Lock = "";
    if (maker) {
      c3.MemberNumber = maker;
      c3.MemberName = nameOf(maker);
    }
    return JSON.stringify(c3).length <= 6e3 ? c3 : null;
  }
  function rowOf(r3) {
    const x2 = r3 && typeof r3 === "object" ? r3 : null;
    if (!x2) return null;
    let group = "", name = "";
    if (typeof x2.Group === "string" && typeof x2.Name === "string") {
      group = x2.Group;
      name = x2.Name;
    } else if (typeof x2.G === "string" && typeof x2.A === "string") {
      group = x2.G;
      name = x2.A;
    } else if (typeof x2.Asset === "string") {
      const p3 = x2.Asset.split("/");
      group = p3[1] || "";
      name = p3[2] || "";
    } else if (x2.Asset && typeof x2.Asset === "object") {
      const a3 = x2.Asset;
      name = String(a3.Name || "");
      group = String(a3.Group && a3.Group.Name || x2.Group || "");
    }
    if (!GROUP.test(group) || !ASSET.test(name)) return null;
    return { group, name, color: x2.Color ?? x2.C, difficulty: typeof x2.Difficulty === "number" ? x2.Difficulty : void 0, property: x2.Property, craft: x2.Craft };
  }
  function readOutfit(code) {
    let data = Array.isArray(code) ? code : null;
    if (!data) {
      const text = typeof code === "string" ? code.trim() : "";
      if (!text) return { pieces: [], skipped: 0, why: "Paste an outfit code first." };
      if (text.length > 2e5) return { pieces: [], skipped: 0, why: "That code's far too long." };
      let json = "";
      if (/^[[{]/.test(text)) json = text;
      else {
        try {
          json = W.LZString && W.LZString.decompressFromBase64(text.replace(/\s+/g, "")) || "";
        } catch (e3) {
          json = "";
        }
      }
      try {
        data = JSON.parse(json);
      } catch (e3) {
        data = null;
      }
    }
    const o3 = data && typeof data === "object" && !Array.isArray(data) ? data : null;
    const rows = Array.isArray(data) ? data : o3 && Array.isArray(o3.Appearance) ? o3.Appearance : o3 && Array.isArray(o3.items) ? o3.items : o3 && Array.isArray(o3.Items) ? o3.Items : null;
    if (!rows) return { pieces: [], skipped: 0, why: "That isn't an outfit code the Deed can read." };
    const pieces2 = [], seen2 = /* @__PURE__ */ new Set();
    let skipped = 0, size = 0;
    for (const r3 of rows.slice(0, 300)) {
      const x2 = rowOf(r3), kind = x2 ? kindOf(x2.group) : null;
      if (!x2 || !kind || seen2.has(x2.group) || !known3(x2.group, x2.name) || pieces2.length >= MAX_PIECES) {
        skipped++;
        continue;
      }
      const s3 = { asset: x2.name, name: x2.name };
      if (typeof x2.color === "string" || Array.isArray(x2.color)) s3.color = clone2(x2.color);
      if (typeof x2.difficulty === "number" && isFinite(x2.difficulty)) s3.difficulty = Math.max(-10, Math.min(100, Math.round(x2.difficulty)));
      const p3 = x2.property && typeof x2.property === "object" && !Array.isArray(x2.property) ? strip(clone2(x2.property)) : void 0;
      if (p3) s3.property = p3;
      const c3 = x2.craft ? cleanCraft(x2.craft) : null;
      if (c3) {
        s3.craft = c3;
        s3.name = String(c3.Name);
      } else {
        try {
          const a3 = W.AssetGet && W.AssetGet(W.Player && W.Player.AssetFamily || "Female3DCG", x2.group, x2.name);
          if (a3 && a3.Description) s3.name = oneLine(a3.Description, 60) || x2.name;
        } catch (e3) {
        }
      }
      const n3 = JSON.stringify(s3).length;
      if (n3 > 8e3 || size + n3 > MAX_OUTFIT) {
        skipped++;
        continue;
      }
      size += n3;
      seen2.add(x2.group);
      pieces2.push({ group: x2.group, kind, item: s3 });
    }
    return { pieces: pieces2, skipped, why: pieces2.length ? "" : "Nothin' in that code is somethin' the game knows." };
  }
  function packOutfit(pieces2) {
    const rows = pieces2.map((p3) => {
      const r3 = { Group: p3.group, Name: p3.item.asset };
      if (p3.item.color !== void 0) r3.Color = p3.item.color;
      if (typeof p3.item.difficulty === "number") r3.Difficulty = p3.item.difficulty;
      if (p3.item.property) r3.Property = p3.item.property;
      if (p3.item.craft) r3.Craft = p3.item.craft;
      return r3;
    });
    const json = JSON.stringify(rows);
    try {
      if (W.LZString) return W.LZString.compressToBase64(json);
    } catch (e3) {
    }
    return json;
  }
  var onlyKinds = (pieces2, kinds) => pieces2.filter((p3) => kinds.includes(p3.kind));
  function wornOutfit(kinds) {
    const P4 = W.Player, out = [];
    if (!P4 || !Array.isArray(P4.Appearance)) return out;
    for (const it of P4.Appearance) {
      const g2 = it && it.Asset && it.Asset.Group && it.Asset.Group.Name, k3 = g2 ? kindOf(g2) : null;
      if (!g2 || !k3 || !kinds.includes(k3) || out.some((x2) => x2.group === g2)) continue;
      const s3 = { asset: it.Asset.Name, name: oneLine(it.Craft && it.Craft.Name || it.Asset.Description || it.Asset.Name, 60) };
      if (it.Color !== void 0) s3.color = clone2(it.Color);
      if (typeof it.Difficulty === "number") s3.difficulty = it.Difficulty;
      const p3 = strip(clone2(it.Property));
      if (p3) s3.property = p3;
      if (it.Craft && typeof it.Craft === "object") s3.craft = clone2(it.Craft);
      if (JSON.stringify(s3).length <= 8e3) out.push({ group: g2, kind: k3, item: s3 });
    }
    let size = 0;
    return out.filter((p3) => {
      size += JSON.stringify(p3.item).length;
      return size <= MAX_OUTFIT;
    }).slice(0, MAX_PIECES);
  }
  function keptOutfits() {
    const out = [];
    try {
      const L2 = W.LSCG && typeof W.LSCG.Outfits === "function" ? W.LSCG.Outfits() : null;
      const names2 = L2 && typeof L2.GetOutfitNames === "function" ? L2.GetOutfitNames() : [];
      if (Array.isArray(names2)) {
        for (const n3 of names2.slice(0, 80)) if (typeof n3 === "string" && n3) out.push({ id: "lscg:" + n3, label: oneLine(n3, 40), from: "LSCG" });
      }
    } catch (e3) {
    }
    try {
      const M = W.mbs && W.mbs.wheelOutfits && typeof W.mbs.wheelOutfits.getNames === "function" ? W.mbs.wheelOutfits.getNames() : [];
      if (Array.isArray(M)) {
        for (const n3 of M.slice(0, 80)) if (typeof n3 === "string" && n3) out.push({ id: "mbs:" + n3, label: oneLine(n3, 40), from: "MBS" });
      }
    } catch (e3) {
    }
    try {
      const P4 = W.Player, ward = P4 && Array.isArray(P4.Wardrobe) ? P4.Wardrobe : [], names2 = P4 && Array.isArray(P4.WardrobeCharacterNames) ? P4.WardrobeCharacterNames : [];
      ward.slice(0, 200).forEach((w3, i4) => {
        if (Array.isArray(w3) && w3.length) out.push({ id: "ward:" + i4, label: "slot " + (i4 + 1) + (typeof names2[i4] === "string" && names2[i4] ? " (" + oneLine(names2[i4], 30) + ")" : ""), from: "wardrobe" });
      });
    } catch (e3) {
    }
    return out;
  }
  function keptOutfit(id) {
    const none2 = { pieces: [], skipped: 0, why: "That outfit's gone." };
    try {
      if (id.startsWith("lscg:")) {
        const L2 = W.LSCG && typeof W.LSCG.Outfits === "function" ? W.LSCG.Outfits() : null, code = L2 && typeof L2.GetOutfitCode === "function" ? L2.GetOutfitCode(id.slice(5)) : null;
        return code ? readOutfit(code) : none2;
      }
      if (id.startsWith("mbs:")) {
        const b2 = W.mbs.wheelOutfits.getByName(id.slice(4));
        return b2 && Array.isArray(b2.items) ? readOutfit(b2.items) : none2;
      }
      if (id.startsWith("ward:")) {
        const P4 = W.Player, w3 = P4 && Array.isArray(P4.Wardrobe) ? P4.Wardrobe[Number(id.slice(5))] : null;
        return Array.isArray(w3) ? readOutfit(w3) : none2;
      }
      if (id === "worn") {
        const p3 = wornOutfit(["item", "cloth", "body"]);
        return { pieces: p3, skipped: 0, why: p3.length ? "" : "You've nothin' on." };
      }
    } catch (e3) {
    }
    return none2;
  }
  var outfitWords = (pieces2) => {
    const n3 = (k3) => pieces2.filter((p3) => p3.kind === k3).length, parts3 = [];
    if (n3("item")) parts3.push(n3("item") + " restraint" + (n3("item") === 1 ? "" : "s"));
    if (n3("cloth")) parts3.push(n3("cloth") + " piece" + (n3("cloth") === 1 ? "" : "s") + " of clothin'");
    if (n3("body")) parts3.push(n3("body") + " of the body's own");
    return parts3.join(", ") || "nothin'";
  };
  var fitCache = /* @__PURE__ */ new Map();
  function craftSlots(item) {
    if (!ASSET.test(item)) return [];
    const had = fitCache.get(item);
    if (had) return had;
    const groups = (Array.isArray(W.AssetGroup) ? W.AssetGroup : []).filter((g2) => g2 && typeof g2.Name === "string" && (g2.Category === "Item" || g2.Category === "Appearance" && g2.Clothing)).map((g2) => g2.Name).filter((g2) => known3(g2, item));
    fitCache.set(item, groups);
    return groups;
  }
  function myCrafts(withPrivate) {
    const list3 = W.Player && Array.isArray(W.Player.Crafting) ? W.Player.Crafting : [];
    const out = [];
    list3.forEach((c3, i4) => {
      const x2 = c3 && typeof c3 === "object" ? c3 : null;
      if (!x2 || typeof x2.Item !== "string" || !withPrivate && x2.Private === true) return;
      const groups = craftSlots(x2.Item);
      if (!groups.length) return;
      out.push({ i: i4, name: oneLine(x2.Name || x2.Item, 40) || String(x2.Item), item: x2.Item, desc: oneLine(x2.Description, 120), priv: x2.Private === true, groups });
    });
    return out.slice(0, 120);
  }
  function craftSpec(i4, group, nameIs, withPrivate) {
    const list3 = W.Player && Array.isArray(W.Player.Crafting) ? W.Player.Crafting : [];
    const x2 = Number.isInteger(i4) && list3[i4] && typeof list3[i4] === "object" ? list3[i4] : null;
    if (!x2 || typeof x2.Item !== "string" || x2.Private === true && !withPrivate || !craftSlots(x2.Item).includes(group)) return null;
    if (nameIs !== void 0 && oneLine(x2.Name || x2.Item, 40) !== nameIs) return null;
    const c3 = cleanCraft(x2, me());
    return c3 ? { asset: x2.Item, name: String(c3.Name), craft: c3 } : null;
  }
  function sentCraftSpec(raw, group, maker) {
    const c3 = cleanCraft(raw, maker);
    if (!c3 || !craftSlots(String(c3.Item)).includes(group)) return null;
    return { asset: String(c3.Item), name: String(c3.Name), craft: c3 };
  }
  var SRC_FROMS = ["worn", "named", "craft", "theirs", "code"];
  var SRC_WHY = {
    empty: "There's nothin' worn there to take.",
    unknown: "The game doesn't know that thing in that slot.",
    nocraft: "That craft won't go there (or it's gone, or it's private).",
    nocode: "That outfit has nothin' for that slot."
  };
  function specFrom(x2, group, by) {
    const from = SRC_FROMS.includes(x2.from) ? x2.from : "named";
    if (from === "worn") {
      const s3 = capture(group);
      return s3 ? { spec: s3, why: null } : { spec: null, why: "empty" };
    }
    if (from === "craft") {
      const s3 = sentCraftSpec(x2.craft, group, by);
      return s3 ? { spec: s3, why: null } : { spec: null, why: "nocraft" };
    }
    if (from === "theirs") {
      const s3 = craftSpec(Number(x2.ci), group, typeof x2.cn === "string" ? x2.cn : void 0, by === me());
      return s3 ? { spec: s3, why: null } : { spec: null, why: "nocraft" };
    }
    if (from === "code") {
      const p3 = readOutfit(x2.code).pieces.find((q2) => q2.group === group);
      return p3 ? { spec: p3.item, why: null } : { spec: null, why: "nocode" };
    }
    const a3 = typeof x2.asset === "string" ? x2.asset.trim() : "";
    if (!known3(group, a3)) return { spec: null, why: "unknown" };
    return { spec: { asset: a3, name: a3 }, why: null };
  }
  function cleanSrc(x2) {
    const from = SRC_FROMS.includes(x2.from) ? x2.from : "named", o3 = { from };
    if (from === "named") o3.asset = typeof x2.asset === "string" ? x2.asset.slice(0, 60) : "";
    if (from === "craft") {
      const c3 = cleanCraft(x2.craft);
      if (c3) o3.craft = c3;
    }
    if (from === "theirs") {
      o3.ci = Number.isInteger(x2.ci) ? x2.ci : -1;
      o3.cn = typeof x2.cn === "string" ? x2.cn.slice(0, 40) : "";
    }
    if (from === "code") o3.code = typeof x2.code === "string" ? x2.code.slice(0, 6e4) : "";
    return o3;
  }

  // deed/src/rules/curse.ts
  var MAX = 60;
  var tries = {};
  var restAt = {};
  var lastTry = {};
  var toldAt = {};
  var noLock = {};
  var GROUP2 = /^[A-Za-z0-9]{1,40}$/;
  var curses = () => st().curses;
  var curseList = () => Object.values(curses());
  var slotOf = (g2) => curseGroups().find((x2) => x2.id === g2);
  var slotName = (g2) => {
    const s3 = slotOf(g2);
    return s3 ? s3.label : g2;
  };
  function cleanCurse(g2, raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || !GROUP2.test(g2)) return null;
    const items = (Array.isArray(x2.items) ? x2.items : []).slice(0, 12).map(cleanSpec).filter((s3) => !!s3);
    const sl = slotOf(g2), body = !!sl && sl.body;
    return {
      group: g2,
      on: x2.on !== false,
      items,
      strict: x2.strict === true,
      bare: (x2.bare === true || !items.length) && (!sl || sl.bare),
      lock: !body && LOCKS.some((l3) => l3.id === x2.lock) ? String(x2.lock) : "",
      ours: x2.ours === true,
      cond: cleanCond(x2.cond),
      end: x2.end === "lift" ? "lift" : "off",
      by: isMember(x2.by) ? x2.by : 0,
      at: typeof x2.at === "number" && isFinite(x2.at) ? x2.at : 0,
      ...typeof x2.pun === "string" && /^p[a-z0-9]{1,12}$/.test(x2.pun) ? { pun: x2.pun } : {}
    };
  }
  function cleanCurses() {
    const S7 = st(), c3 = {};
    for (const [k3, v3] of Object.entries(S7.curses || {}).slice(0, MAX)) {
      const x2 = cleanCurse(k3, v3);
      if (x2) c3[k3] = x2;
    }
    S7.curses = c3;
    S7.curseNever = (S7.curseNever || []).filter((g2) => typeof g2 === "string" && GROUP2.test(g2)).slice(0, 200);
  }
  var CURSE_WHY = {
    nosay: "You don't have the say for that.",
    locked: "Not while you're in hardcore: your keyholders hold the say.",
    yours: "You've given that say away.",
    nosuch: "There's no curse there.",
    full: "That's as many as there can be.",
    bad: "That doesn't make a curse.",
    never: "That slot's one of their limits: it's never cursed.",
    had: "That slot's cursed already.",
    body: "The body's own can't be locked or left bare.",
    none: "There was nothin' there to curse.",
    punning: "A punishment laid that one: it lifts when the punishment's lifted or over.",
    ...SRC_WHY
  };
  function canCurse(by) {
    const r3 = rankOf(by);
    if (r3 === "blocked") return "nosay";
    if (r3 === "self" && hardOn()) return "locked";
    if (r3 === "self" && handsOff()) return "yours";
    if (!may(by, "curses")) return r3 === "self" ? "yours" : "nosay";
    return null;
  }
  var neverCursed = (g2) => st().curseNever.includes(g2);
  function setNever(g2, never) {
    if (hardOn()) return "locked";
    if (!GROUP2.test(g2)) return "bad";
    const S7 = st(), has = S7.curseNever.includes(g2);
    if (never === has) return null;
    S7.curseNever = never ? [...S7.curseNever, g2] : S7.curseNever.filter((x2) => x2 !== g2);
    if (never && curses()[g2]) {
      lose(g2);
      delete curses()[g2];
    }
    add(me(), "curse", "your limit: " + slotName(g2) + (never ? " is never cursed" : " may be cursed"), true);
    changed();
    return null;
  }
  var tellThem = (by, what2) => {
    if (by !== me()) note("\u{1FA84} " + who(by) + " " + what2 + ".");
  };
  function addCurse(by, g2, opt, put2) {
    const w3 = canCurse(by);
    if (w3) return w3;
    const sl = slotOf(g2);
    if (!sl) return "bad";
    if (neverCursed(g2)) return "never";
    if (curses()[g2]) return "had";
    if (Object.keys(curses()).length >= MAX) return "full";
    if (sl.body && typeof opt.lock === "string" && opt.lock) return "body";
    if (put2) {
      if (!wear(g2, put2, "", by || me())) return "bad";
      adopt(g2, put2);
    }
    const s3 = capture(g2);
    const c3 = cleanCurse(g2, { on: true, items: s3 ? [s3] : [], strict: opt.strict !== false, bare: !s3 || opt.bare === true, lock: opt.lock, cond: opt.cond, end: opt.end, by, at: now() });
    if (!c3) return "bad";
    curses()[g2] = c3;
    fresh2(g2);
    add(by, "curse", (by === me() ? "cursed" : nameOf(by) + " cursed") + " your " + sl.label + ": " + what(c3), true);
    tellThem(by, "cursed your " + sl.label + ": " + what(c3));
    check2(c3, true);
    push();
    changed();
    return null;
  }
  function allowWorn(by, g2) {
    const w3 = canCurse(by);
    if (w3) return w3;
    const c3 = curses()[g2];
    if (!c3) return "nosuch";
    const s3 = capture(g2);
    if (!s3) return "bad";
    if (c3.items.some((x2) => x2.asset === s3.asset)) c3.items = c3.items.map((x2) => x2.asset === s3.asset ? s3 : x2);
    else if (c3.items.length >= 12) return "full";
    else c3.items.push(s3);
    add(by, "curse", (by === me() ? "allowed" : nameOf(by) + " allowed") + " " + s3.name + " on your cursed " + slotName(g2), true);
    tellThem(by, "allowed " + s3.name + " on your cursed " + slotName(g2));
    changed();
    return null;
  }
  function allowAlso(by, g2, s3) {
    const w3 = canCurse(by);
    if (w3) return w3;
    const c3 = curses()[g2];
    if (!c3) return "nosuch";
    if (c3.items.some((x2) => x2.asset === s3.asset)) c3.items = c3.items.map((x2) => x2.asset === s3.asset ? s3 : x2);
    else if (c3.items.length >= 12) return "full";
    else c3.items.push(s3);
    add(by, "curse", (by === me() ? "allowed" : nameOf(by) + " allowed") + " " + s3.name + " on your cursed " + slotName(g2), true);
    tellThem(by, "allowed " + s3.name + " on your cursed " + slotName(g2));
    changed();
    return null;
  }
  function curseMany(by, kinds, opt, pieces2, empty, pun) {
    if (!pun) {
      const w3 = canCurse(by);
      if (w3) return { n: 0, why: w3 };
    }
    const slots = curseGroups().filter((s3) => {
      const k3 = kindOf(s3.id);
      return !!k3 && kinds.includes(k3);
    });
    let n3 = 0, full = false;
    const names2 = [];
    for (const sl of slots) {
      const g2 = sl.id, piece = pieces2 ? pieces2.find((p3) => p3.group === g2) : void 0;
      if (pieces2 && !piece) continue;
      if (neverCursed(g2) || curses()[g2]) continue;
      if (Object.keys(curses()).length >= MAX) {
        full = true;
        break;
      }
      if (piece) {
        if (!wear(g2, piece.item, "", by || me())) continue;
        adopt(g2, piece.item);
      }
      const s3 = capture(g2);
      if (!s3 && (!empty || sl.body || !sl.bare)) continue;
      const c3 = cleanCurse(g2, { on: true, items: s3 ? [s3] : [], strict: opt.strict !== false, bare: !s3, lock: sl.body ? "" : opt.lock, cond: pun ? void 0 : opt.cond, end: opt.end, by, at: now(), pun });
      if (!c3) continue;
      curses()[g2] = c3;
      fresh2(g2);
      check2(c3, true);
      n3++;
      names2.push(sl.label);
    }
    if (!n3) return { n: 0, why: full ? "full" : "none" };
    if (!pun) {
      const words2 = n3 === 1 ? "your " + names2[0] : n3 + " slots (" + names2.slice(0, 6).join(", ") + (n3 > 6 ? "..." : "") + ")";
      add(by, "curse", (by === me() ? "cursed " : nameOf(by) + " cursed ") + words2, true);
      tellThem(by, "cursed " + words2);
    }
    push();
    changed();
    return { n: n3, why: null };
  }
  function liftPunCurses(pun) {
    let n3 = 0;
    for (const c3 of curseList()) if (c3.pun === pun) {
      lose(c3.group);
      delete curses()[c3.group];
      n3++;
    }
    if (n3) changed();
    return n3;
  }
  var punCursed = (pun) => curseList().filter((c3) => c3.pun === pun).map((c3) => c3.group);
  function setCurse(by, g2, p3) {
    const w3 = canCurse(by);
    if (w3) return w3;
    const c3 = curses()[g2];
    if (!c3) return "nosuch";
    if (c3.pun && p3.on === false) return "punning";
    const sl = slotOf(g2);
    if (sl && sl.body && typeof p3.lock === "string" && p3.lock) return "body";
    const was = c3.on;
    const n3 = cleanCurse(g2, {
      ...c3,
      ...typeof p3.on === "boolean" ? { on: p3.on } : {},
      ...typeof p3.strict === "boolean" ? { strict: p3.strict } : {},
      ...typeof p3.bare === "boolean" ? { bare: p3.bare } : {},
      ...typeof p3.lock === "string" ? { lock: p3.lock } : {},
      ...p3.cond !== void 0 ? { cond: p3.cond } : {},
      ...p3.end === "off" || p3.end === "lift" ? { end: p3.end } : {},
      by,
      at: now()
    });
    if (!n3) return "bad";
    if (was && !n3.on) lose(g2);
    if (n3.lock !== c3.lock && c3.ours && lockedWith(g2) === c3.lock) {
      unlock2(g2);
      n3.ours = false;
      push();
    }
    curses()[g2] = n3;
    fresh2(g2);
    const words2 = was && !n3.on ? "switched off the curse on your " + slotName(g2) : !was && n3.on ? "switched on the curse on your " + slotName(g2) : "changed the curse on your " + slotName(g2);
    add(by, "curse", by === me() ? words2.replace(" your ", " your own ") : nameOf(by) + " " + words2, true);
    tellThem(by, words2);
    changed();
    return null;
  }
  function liftCurse(by, g2) {
    const w3 = canCurse(by);
    if (w3) return w3;
    if (!curses()[g2]) return "nosuch";
    if (curses()[g2].pun) return "punning";
    lose(g2);
    delete curses()[g2];
    add(by, "curse", (by === me() ? "lifted the curse on your own " : nameOf(by) + " lifted the curse on your ") + slotName(g2), true);
    tellThem(by, "lifted the curse on your " + slotName(g2));
    changed();
    return null;
  }
  function unweld(g2, by) {
    const c3 = curses()[g2];
    if (!c3 || c3.by !== by) return false;
    lose(g2);
    delete curses()[g2];
    changed();
    return true;
  }
  function fresh2(g2) {
    delete tries[g2];
    delete restAt[g2];
    delete lastTry[g2];
    delete noLock[g2];
  }
  function lose(g2) {
    fresh2(g2);
    const c3 = curses()[g2];
    if (c3 && c3.ours && c3.lock && lockedWith(g2) === c3.lock) {
      unlock2(g2);
      push();
    }
    if (c3) c3.ours = false;
  }
  function what(c3) {
    const things = c3.items.length ? c3.items.map((s3) => s3.name).join(" or ") + (c3.bare ? ", or bare" : "") : "kept bare";
    return things + (c3.strict && c3.items.length ? ", just as it is" : "") + (c3.lock ? ", locked" : "");
  }
  var whenWords = (c3) => condWords(c3.cond) + (c3.cond.until ? ", then " + (c3.end === "lift" ? "lifted" : "switched off") : "");
  function told2(g2, text) {
    const t3 = Date.now();
    if (t3 - (toldAt[g2] || 0) > 1e4) {
      toldAt[g2] = t3;
      note("\u{1FA84} " + text);
    }
  }
  function check2(c3, first) {
    const g2 = c3.group, t3 = Date.now();
    if (t3 < (restAt[g2] || 0)) return false;
    if (heldByPun(g2)) return false;
    if (!met(c3.cond)) {
      tries[g2] = 0;
      return false;
    }
    const it = worn2(g2), sl = slotOf(g2), bareOK = !sl || sl.bare;
    let act = "";
    let spec;
    if (!it) {
      if (!c3.bare && c3.items.length) {
        act = "add";
        spec = c3.items[0];
      }
    } else {
      spec = c3.items.find((s3) => s3.asset === it.Asset.Name);
      if (!spec) {
        if (!c3.items.length) act = bareOK ? "remove" : "";
        else if (!c3.bare || !bareOK) {
          act = "swap";
          spec = c3.items[0];
        } else act = "remove";
      } else if (c3.strict && !matches(g2, spec, true)) act = "update";
      else if (c3.lock && !lockedWith(g2) && !noLock[g2]) act = "lock";
    }
    if (!act) {
      tries[g2] = 0;
      return false;
    }
    if (!first && t3 - (lastTry[g2] || 0) < 1200) return false;
    lastTry[g2] = t3;
    if (!first) tries[g2] = (tries[g2] || 0) + 1;
    if (tries[g2] > 4) {
      restAt[g2] = t3 + 6e4;
      tries[g2] = 0;
      told2(g2, "The curse on your " + slotName(g2) + " can't hold just now, and rests a minute.");
      return false;
    }
    const holder2 = c3.by || me();
    if (act === "lock") {
      if (lockOn(g2, c3.lock, holder2)) {
        c3.ours = true;
        save();
      } else noLock[g2] = true;
      return !noLock[g2];
    }
    if (act === "remove") {
      takeOff(g2);
      if (!first) bump("curseBack");
      if (!first) told2(g2, "Your " + slotName(g2) + " is cursed: that comes off.");
      return true;
    }
    if (act === "update" && spec) {
      restyle(g2, spec);
      adopt(g2, spec);
      if (!first) {
        bump("curseBack");
        told2(g2, "Your " + slotName(g2) + " is cursed: it's put back just as it was.");
      }
      save();
      return true;
    }
    if (spec && wear(g2, spec, "", holder2)) {
      delete noLock[g2];
      adopt(g2, spec);
      if (c3.lock) {
        if (lockOn(g2, c3.lock, holder2)) c3.ours = true;
        else noLock[g2] = true;
      }
      if (!first) {
        bump("curseBack");
        told2(g2, "Your " + slotName(g2) + " is cursed: " + spec.name + " comes back.");
      }
      save();
      return true;
    }
    return false;
  }
  function curseTick() {
    const P4 = W.Player;
    if (!P4 || !P4.MemberNumber || !Array.isArray(P4.Appearance)) return;
    let dirty = false;
    const t3 = now();
    for (const c3 of curseList()) {
      if (!c3.on) continue;
      if (c3.cond.until && t3 >= c3.cond.until) {
        lose(c3.group);
        if (c3.end === "lift") delete curses()[c3.group];
        else {
          c3.on = false;
          c3.cond = { ...c3.cond, until: 0 };
        }
        add(0, "curse", "the curse on your " + slotName(c3.group) + (c3.end === "lift" ? " lifted" : " ran out") + ": its time was up", true);
        note("\u{1FA84} The curse on your " + slotName(c3.group) + (c3.end === "lift" ? " has lifted" : " has run out") + ".");
        changed();
        continue;
      }
      if (check2(c3)) dirty = true;
    }
    if (dirty) push();
  }
  function curseSafeword(hard, from) {
    if (hard && from !== "game") return 0;
    let n3 = 0;
    for (const c3 of curseList()) if (c3.on) {
      lose(c3.group);
      c3.on = false;
      n3++;
    }
    if (n3) {
      add(me(), "curse", (from === "game" ? "the game's safeword" : "your safeword") + " switched off " + n3 + " curse" + (n3 === 1 ? "" : "s"), true);
      changed();
    }
    return n3;
  }
  var theirs4 = {};
  var expect3 = {};
  var expecting3 = (mn) => !!expect3[mn] && Date.now() - expect3[mn] < 6e4;
  var sentAt2 = {};
  var slow3 = (mn) => {
    const t3 = Date.now(), l3 = sentAt2[mn] = (sentAt2[mn] || []).filter((x2) => t3 - x2 < 6e4);
    if (l3.length >= 30) return true;
    l3.push(t3);
    return false;
  };
  var theirCurses = (mn) => theirs4[mn] || null;
  var askCurses = (mn) => {
    expect3[mn] = Date.now();
    return sendTo(mn, "deedCurseAsk", {});
  };
  var askCurseDo = (mn, op, data) => {
    expect3[mn] = Date.now();
    return sendTo(mn, "deedCurseDo", { op, ...data });
  };
  var viewFor3 = (mn) => ({ curses: onlyTheirs(curseList(), mn, (c3) => c3.by === mn), never: st().curseNever.slice(), may: !canCurse(mn) });
  function onCurseMsg(m3) {
    const from = m3.from;
    if (m3.type === "deedCurseAsk") {
      if (!may(from, "view")) {
        sendTo(from, "deedCurseNo", { why: "view" });
        return true;
      }
      sendTo(from, "deedCurse", viewFor3(from));
      return true;
    }
    if (m3.type === "deedCurseDo") {
      if (slow3(from)) {
        sendTo(from, "deedCurseNo", { why: "slow" });
        return true;
      }
      const op = String(m3.op || ""), g2 = typeof m3.group === "string" ? m3.group : "", set = m3.set && typeof m3.set === "object" ? m3.set : {};
      const src = m3.src && typeof m3.src === "object" ? m3.src : null;
      let why = "bad";
      if ((op === "add" || op === "also") && src && src.from !== "worn") {
        const f4 = specFrom(src, g2, from);
        why = !f4.spec ? canCurse(from) || f4.why || "bad" : op === "add" ? addCurse(from, g2, set, f4.spec) : allowAlso(from, g2, f4.spec);
      } else if (op === "many") why = curseMany(from, cleanKinds(m3.kinds), set, typeof m3.code === "string" && m3.code ? readOutfit(m3.code).pieces : null, m3.empty === true).why;
      else why = op === "add" ? addCurse(from, g2, set) : op === "allow" ? allowWorn(from, g2) : op === "set" ? setCurse(from, g2, set) : op === "lift" ? liftCurse(from, g2) : "bad";
      if (why) sendTo(from, "deedCurseNo", { why });
      if (may(from, "view")) sendTo(from, "deedCurse", viewFor3(from));
      return true;
    }
    if (m3.type === "deedCurse") {
      if (!expecting3(from)) return true;
      const l3 = Array.isArray(m3.curses) ? m3.curses : [];
      const cs = l3.slice(0, MAX).map((x2) => x2 && typeof x2 === "object" ? cleanCurse(String(x2.group || ""), x2) : null).filter((x2) => !!x2);
      const nv = (Array.isArray(m3.never) ? m3.never : []).filter((g2) => typeof g2 === "string" && GROUP2.test(g2)).slice(0, 200);
      theirs4[from] = { at: now(), curses: cs, never: nv, may: m3.may === true, why: theirs4[from] ? theirs4[from].why : "" };
      changed();
      return true;
    }
    if (m3.type === "deedCurseNo") {
      if (!expecting3(from)) return true;
      const why = typeof m3.why === "string" ? m3.why : "";
      const words2 = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : CURSE_WHY[why] || "Their Deed said no.";
      theirs4[from] = { ...theirs4[from] || { at: now(), curses: [], never: [], may: false }, why: words2 };
      changed();
      return true;
    }
    return false;
  }
  var cleanKinds = (v3) => {
    const l3 = (Array.isArray(v3) ? v3 : []).filter((k3) => k3 === "item" || k3 === "cloth" || k3 === "body");
    return l3.length ? [...new Set(l3)] : ["item"];
  };
  function initCurses() {
    setInterval(curseTick, 1500);
  }

  // deed/src/shifts.ts
  var KIND_WORD = { stock: "livestock", hand: "a farmhand", drone: "a drone" };
  var SHIFT_WORD = { stock: "livestock", hand: "farmhand", drone: "drone" };
  var DAY_WORDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var PAUSE_MS = 15 * 6e4;
  var MAX_PLANS = 6;
  var SHIFT_RULE = {
    id: "farm.shifts",
    group: "farm",
    from: "both",
    name: "Keep your shifts",
    canEnforce: false,
    canLog: true,
    settings: [],
    about: "Leavin' a shift early while you're on (clockin' out, or leavin' the farm) counts as breakin' this, unless a keyholder lets you off. Bein' offline never does; the safeword never does."
  };
  register(SHIFT_RULE);
  var S4 = () => st().shifts;
  var plans = () => S4().plans;
  var own2 = (p3) => !p3.pun && !p3.ct;
  var boundWords = (p3) => p3.pun ? "owed: a punishment" : p3.ct ? "a Deed holds it" : "";
  var BOUND_WHY = (p3) => p3.pun ? "A punishment set that one: it goes when it's worked, or the punishment's lifted." : "A Deed holds that one: it goes when the Deed ends.";
  var owedRest = {};
  var boundHooks = [];
  var whenBound = (f4) => {
    boundHooks.push(f4);
  };
  var onShift = () => S4().now;
  var newId = () => "s" + Math.random().toString(36).slice(2, 9).padEnd(7, "0");
  var local2 = (t3) => new Date(t3);
  var dayKey = (t3) => {
    const d3 = local2(t3);
    return d3.getFullYear() + "-" + (d3.getMonth() + 1) + "-" + d3.getDate();
  };
  var minOfDay = (t3) => {
    const d3 = local2(t3);
    return d3.getHours() * 60 + d3.getMinutes();
  };
  var hm = (m3) => String(Math.floor(m3 / 60) % 24).padStart(2, "0") + ":" + String(m3 % 60).padStart(2, "0");
  var onFarm = () => inRoom() && here(BOT);
  var weekStart = (t3) => {
    const d3 = local2(t3);
    d3.setHours(0, 0, 0, 0);
    d3.setDate(d3.getDate() - (d3.getDay() + 6) % 7);
    return d3.getTime();
  };
  function planWords(p3) {
    const as = "as " + KIND_WORD[p3.kind] + (p3.kind === "drone" ? " (" + p3.dkind + ")" : "");
    if (p3.mode === "days") return (p3.days.length === 7 ? "every day" : p3.days.map((d3) => DAY_WORDS[d3]).join(", ")) + ", " + hm(p3.from) + " to " + hm(p3.to) + ", " + as;
    if (p3.mode === "len") return span(p3.mins * 6e4) + " from clockin' in, " + as;
    return p3.hours + " hours a week, any time, " + as;
  }
  var clampN = (v3, lo, hi2, d3) => {
    const n3 = Number(v3);
    return isFinite(n3) ? Math.round(Math.max(lo, Math.min(hi2, n3))) : d3;
  };
  function setPlan(by, id, p3) {
    if (!may(by, "shifts")) return "That isn't yours to change.";
    const was = id ? plans().find((x2) => x2.id === id) : void 0;
    if (id && !was) return "There's no such shift.";
    if (was && !own2(was)) return BOUND_WHY(was);
    if (!was && plans().filter(own2).length >= MAX_PLANS) return "Six shifts at most.";
    if (was && S4().now && S4().now.id === id) return "Not while you're on it.";
    const n3 = makePlan(was, p3, by);
    if (typeof n3 === "string") return n3;
    S4().plans = was ? plans().map((x2) => x2.id === n3.id ? n3 : x2) : [...plans(), n3];
    add(by, "shift", (by === me() ? "" : nameOf(by) + " ") + (was ? "changed a shift: " : "set a shift: ") + planWords(n3));
    if (by !== me()) note("\u{1F570}\uFE0F " + who(by) + (was ? " changed" : " set") + " a shift of yours: " + planWords(n3) + ".");
    save();
    changed();
    return "";
  }
  function makePlan(was, p3, by) {
    const mode = p3.mode === "len" || p3.mode === "week" ? p3.mode : p3.mode === "days" ? "days" : was ? was.mode : "days";
    const days2 = Array.isArray(p3.days) ? [...new Set(p3.days.filter((n4) => Number.isInteger(n4) && n4 >= 0 && n4 <= 6))].sort() : was ? was.days : [1, 2, 3, 4, 5];
    const from = clampN(p3.from, 0, 1439, was ? was.from : 540), to = clampN(p3.to, 1, 1440, was ? was.to : 600);
    if (mode === "days" && (!days2.length || to <= from)) return "Pick its days, and an end after its start.";
    const n3 = {
      id: was ? was.id : newId(),
      kind: p3.kind === "hand" || p3.kind === "drone" || p3.kind === "stock" ? p3.kind : was ? was.kind : "stock",
      dkind: oneLine(p3.dkind, 20) || (was ? was.dkind : "labour"),
      name: p3.name !== void 0 ? oneLine(p3.name, 40) : was ? was.name : "",
      mode,
      days: days2,
      from,
      to,
      mins: clampN(p3.mins, 15, 720, was ? was.mins : 60),
      hours: clampN(p3.hours, 1, 60, was ? was.hours : 5),
      auto: p3.auto !== void 0 ? p3.auto === true : was ? was.auto : true,
      pauses: clampN(p3.pauses, 0, 5, was ? was.pauses : 3),
      early: p3.early !== void 0 ? p3.early === true : was ? was.early : true,
      dress: p3.dress !== void 0 ? p3.dress === true : was ? was.dress : true,
      by,
      at: now()
    };
    return n3;
  }
  function planSetWords(p3) {
    const n3 = makePlan(void 0, p3, 0);
    return typeof n3 === "string" ? { ok: false, words: n3 } : { ok: true, words: planWords(n3) };
  }
  var boundCount = () => plans().filter((x2) => !own2(x2)).length;
  function bindPlan(tag, p3, by) {
    const had = plans().find((x2) => tag.pun && x2.pun === tag.pun || tag.ct && x2.ct === tag.ct && x2.cn === tag.cn);
    if (had) return "";
    if (plans().length - plans().filter(own2).length >= 10) return "That's as many bound shifts as the Deed keeps.";
    const n3 = makePlan(void 0, tag.pun ? { ...p3, mode: "len", auto: true } : p3, by);
    if (typeof n3 === "string") return n3;
    if (tag.pun) n3.pun = tag.pun;
    else if (tag.ct) {
      n3.ct = tag.ct;
      n3.cn = tag.cn || 0;
    }
    S4().plans = [...plans(), n3];
    add(by, "shift", (tag.pun ? "owed a shift (a punishment): " : "a Deed's shift: ") + planWords(n3));
    save();
    changed();
    return "";
  }
  function owedLonger(pun, mins5, restart) {
    const p3 = plans().find((x2) => x2.pun === pun);
    if (!p3) return false;
    p3.mins = Math.max(15, Math.min(720, restart ? mins5 : p3.mins + mins5));
    save();
    changed();
    return true;
  }
  function dropBound(tag, by) {
    const gone = plans().filter((x2) => tag.pun && x2.pun === tag.pun || tag.ct && x2.ct === tag.ct);
    if (!gone.length) return 0;
    const n3 = S4().now;
    if (n3 && gone.some((x2) => x2.id === n3.id)) finish("gone", by);
    S4().plans = plans().filter((x2) => !gone.includes(x2));
    save();
    changed();
    return gone.length;
  }
  function dropPlan(by, id) {
    if (!may(by, "shifts")) return "That isn't yours to change.";
    const p3 = plans().find((x2) => x2.id === id);
    if (!p3) return "There's no such shift.";
    if (!own2(p3)) return BOUND_WHY(p3);
    if (S4().now && S4().now.id === id) return "Not while you're on it.";
    S4().plans = plans().filter((x2) => x2.id !== id);
    add(by, "shift", (by === me() ? "" : nameOf(by) + " ") + "took off a shift: " + planWords(p3));
    save();
    changed();
    return "";
  }
  var told3 = null;
  var farmSaid = () => told3;
  function tellFarm(on2, why) {
    const n3 = S4().now;
    if (on2 && n3) sendTo(BOT, "deedShift", { on: true, kind: n3.kind, until: n3.until, name: n3.name, dress: n3.dress && n3.kind !== "drone" });
    else sendTo(BOT, "deedShift", { on: false, why: why || "" });
  }
  var companion2 = () => W.FarmhandCompanion;
  function clockIn(id, how) {
    if (S4().now) return "You're on a shift already.";
    const p3 = plans().find((x2) => x2.id === id);
    if (!p3) return "There's no such shift.";
    const t3 = now();
    let until = 0, need = 0;
    if (p3.mode === "days") {
      const m3 = minOfDay(t3);
      if (!p3.days.includes(local2(t3).getDay()) || m3 >= p3.to || m3 < p3.from - 15) return "It isn't time for that one: " + planWords(p3) + ".";
      if (S4().done[p3.id] === dayKey(t3)) return "You've done today's.";
      const d3 = local2(t3);
      d3.setHours(0, 0, 0, 0);
      until = d3.getTime() + p3.to * 6e4;
    } else if (p3.mode === "len") need = p3.mins * 6e4;
    else {
      if (S4().week.start !== weekStart(t3)) S4().week = { start: weekStart(t3), ms: 0 };
      need = Math.max(0, p3.hours * 36e5 - S4().week.ms);
      if (!need) return "This week's hours are done.";
    }
    S4().now = { id: p3.id, kind: p3.kind, dkind: p3.dkind, name: p3.name, mode: p3.mode, start: t3, until, need, worked: 0, last: t3, paused: 0, pausesLeft: p3.pauses, early: p3.early && p3.mode !== "week", dress: p3.dress };
    add(me(), "shift", "clocked in" + (how === "auto" ? " (by itself)" : "") + ": " + planWords(p3));
    note("\u{1F570}\uFE0F On shift as " + KIND_WORD[p3.kind] + (p3.name ? ", " + p3.name : "") + (until ? ", till " + hm(p3.to) : need ? ", " + span(need) + " of it" : "") + ". Time counts while you're on." + (p3.pauses ? " Pauses: " + p3.pauses + " of 15 minutes." : ""));
    if (p3.kind === "drone") {
      const C4 = companion2();
      const r3 = C4 && typeof C4.droneShift === "function" ? C4.droneShift(p3.dkind, Math.ceil((until ? until - t3 : need) / 36e5)) : null;
      if (r3 && !r3.ok) note("\u{1F916} The drone card says: " + r3.why + ".");
    }
    tellFarm(true);
    save();
    changed();
    return "";
  }
  function finish(how, by) {
    const n3 = S4().now;
    if (!n3) return;
    S4().now = null;
    const pl2 = plans().find((x2) => x2.id === n3.id);
    if (n3.mode === "days" && how !== "early") S4().done[n3.id] = dayKey(n3.start);
    if (n3.worked > 0) bump("shiftMs", n3.worked);
    if (how === "done") bump("shifts");
    if (how === "early") bump("shiftEarly");
    const what2 = SHIFT_WORD[n3.kind] + " shift" + (n3.name ? " (" + n3.name + ")" : "") + ", " + span(n3.worked) + " worked";
    add(by, "shift", how === "done" ? "worked a " + what2 : how === "early" ? "left a " + what2 + " early" : how === "let" ? nameOf(by) + " let you off a " + what2 : how === "gone" ? "a " + what2 + " ended with what set it" : "the safeword ended a " + what2);
    note("\u{1F570}\uFE0F " + (how === "done" ? "Shift's done: " : how === "early" ? "You left your shift early: " : how === "let" ? who(by) + " let you off your shift: " : how === "gone" ? "Your shift's over, with what set it: " : "Your safeword ended your shift: ") + what2 + ".");
    if (how === "early" && n3.early && holds(SHIFT_RULE.id)) breach(SHIFT_RULE.id, "left a " + what2 + " early", false);
    if (n3.kind === "drone") {
      const C4 = companion2();
      if (C4 && typeof C4.droneShiftEnd === "function") C4.droneShiftEnd();
    }
    tellFarm(false, how);
    if (pl2 && pl2.pun) {
      if (how === "early") {
        pl2.mins = Math.max(15, pl2.mins - Math.floor(n3.worked / 6e4));
        owedRest[pl2.id] = now() + 10 * 6e4;
      } else if (how !== "gone") S4().plans = plans().filter((x2) => x2 !== pl2);
    }
    save();
    changed();
    if (pl2 && (pl2.pun || pl2.ct) && how !== "gone") for (const f4 of boundHooks) {
      try {
        f4(pl2, how, by, n3.worked);
      } catch (e3) {
      }
    }
  }
  function clockOut() {
    const n3 = S4().now;
    if (!n3) return "You're not on a shift.";
    const due = n3.mode === "days" ? now() >= n3.until : n3.mode === "len" ? n3.worked >= n3.need : true;
    finish(due ? "done" : n3.mode === "week" ? "done" : "early", me());
    return "";
  }
  function pause() {
    const n3 = S4().now;
    if (!n3) return "You're not on a shift.";
    if (n3.paused) {
      n3.paused = 0;
      n3.last = now();
      note("\u{1F570}\uFE0F Back on shift.");
      save();
      changed();
      return "";
    }
    if (n3.pausesLeft <= 0) return "No pauses left this shift.";
    n3.pausesLeft--;
    n3.paused = now() + PAUSE_MS;
    add(me(), "shift", "paused the shift (15 minutes; " + n3.pausesLeft + " left)");
    note("\u{1F570}\uFE0F Paused for 15 minutes. Press it again when you're back.");
    save();
    changed();
    return "";
  }
  function shiftSafeword() {
    if (!S4().now) return false;
    finish("safeword", me());
    return true;
  }
  var wasOnFarm = false;
  function shiftTick() {
    const t3 = now(), n3 = S4().now;
    if (n3) {
      if (n3.paused && t3 >= n3.paused) {
        n3.paused = 0;
        n3.last = t3;
        note("\u{1F570}\uFE0F Your pause is over: back on shift.");
      }
      const dt = Math.max(0, Math.min(t3 - n3.last, 6e4));
      n3.last = t3;
      if (!n3.paused && inRoom()) {
        n3.worked += dt;
        if (n3.mode === "week") {
          if (S4().week.start !== weekStart(t3)) S4().week = { start: weekStart(t3), ms: 0 };
          S4().week.ms += dt;
        }
      }
      if (n3.mode === "days" && t3 >= n3.until || n3.mode !== "days" && n3.need && n3.worked >= n3.need) {
        finish("done", me());
        return;
      }
      const farm2 = onFarm();
      if (wasOnFarm && !farm2 && inRoom() && n3.early && !n3.paused && n3.kind !== "drone" && t3 - n3.start > 6e4) {
        finish("early", me());
        wasOnFarm = false;
        return;
      }
      if (farm2 && !wasOnFarm) tellFarm(true);
      wasOnFarm = farm2;
      save();
      return;
    }
    wasOnFarm = false;
    if (!inRoom()) return;
    if (onFarm()) {
      for (const p3 of plans()) if (p3.pun && p3.auto && t3 >= (owedRest[p3.id] || 0)) {
        clockIn(p3.id, "auto");
        return;
      }
    }
    const m3 = minOfDay(t3), day = local2(t3).getDay();
    for (const p3 of plans()) if (p3.auto && p3.mode === "days" && p3.days.includes(day) && m3 >= p3.from && m3 < p3.to && S4().done[p3.id] !== dayKey(t3)) {
      clockIn(p3.id, "auto");
      return;
    }
  }
  function onShiftMsg(m3) {
    if (m3.type === "deedShiftOk") {
      if (m3.from !== BOT) return true;
      told3 = { on: m3.on === true, kind: oneLine(m3.kind, 10), said: oneLine(m3.said, 300) };
      if (told3.said) note("\u{1F33E} " + told3.said);
      changed();
      return true;
    }
    if (m3.type === "deedShiftsAsk") {
      if (rankOf(m3.from) !== "blocked") sendTo(m3.from, "deedShifts", shiftsFor(m3.from));
      return true;
    }
    if (m3.type === "deedShifts") {
      onTheirShifts(m3);
      return true;
    }
    if (m3.type === "deedShiftSet" || m3.type === "deedShiftDrop") {
      const id = String(m3.id || "").slice(0, 12);
      const w3 = m3.type === "deedShiftSet" ? setPlan(m3.from, id, m3.p && typeof m3.p === "object" ? m3.p : {}) : dropPlan(m3.from, id);
      sendTo(m3.from, "deedShiftSaid", { ok: !w3, why: w3 });
      if (!w3) sendTo(m3.from, "deedShifts", shiftsFor(m3.from));
      return true;
    }
    if (m3.type === "deedShiftSaid") {
      if (asked2[m3.from] && Date.now() - asked2[m3.from] < 12e4) {
        said = { from: m3.from, ok: m3.ok === true, why: oneLine(m3.why, 200) };
        changed();
      }
      return true;
    }
    if (m3.type === "deedShiftOff") {
      if (S4().now && (isKey(m3.from) || rankOf(m3.from) === "owner" || rankOf(m3.from) === "farm")) finish("let", m3.from);
      return true;
    }
    return false;
  }
  function letOff(mn) {
    return sendTo(mn, "deedShiftOff", {});
  }
  var theirs5 = {};
  var asked2 = {};
  var said = null;
  var theirShifts = (mn) => theirs5[mn] || null;
  var shiftSaid = () => said;
  function askShifts(mn) {
    asked2[mn] = Date.now();
    return sendTo(mn, "deedShiftsAsk", {});
  }
  function sendShiftSet(mn, id, p3) {
    asked2[mn] = Date.now();
    said = null;
    return sendTo(mn, "deedShiftSet", { id, p: p3 });
  }
  function sendShiftDrop(mn, id) {
    asked2[mn] = Date.now();
    said = null;
    return sendTo(mn, "deedShiftDrop", { id });
  }
  var seesShifts = (mn) => may(mn, "shifts") || isKey(mn) || rankOf(mn) === "owner" || rankOf(mn) === "farm";
  function shiftsFor(mn) {
    if (!seesShifts(mn)) return { no: true };
    const n3 = S4().now;
    return {
      plans: plans(),
      set: may(mn, "shifts"),
      now: n3 ? { kind: n3.kind, name: n3.name, worked: n3.worked, left: n3.mode === "days" ? Math.max(0, n3.until - now()) : Math.max(0, n3.need - n3.worked), paused: !!n3.paused } : null
    };
  }
  var KINDS2 = ["stock", "hand", "drone"];
  function cleanPlan(v3) {
    const x2 = v3 && typeof v3 === "object" ? v3 : {};
    const id = String(x2.id || "");
    if (!/^s[a-z0-9]{6,10}$/.test(id)) return null;
    const kind = KINDS2.includes(x2.kind) ? x2.kind : "stock", mode = x2.mode === "len" || x2.mode === "week" ? x2.mode : "days";
    return {
      id,
      kind,
      dkind: oneLine(x2.dkind, 20) || "labour",
      name: oneLine(x2.name, 40),
      mode,
      days: (Array.isArray(x2.days) ? x2.days : []).filter((d3) => Number.isInteger(d3) && d3 >= 0 && d3 <= 6).slice(0, 7),
      from: clampN(x2.from, 0, 1439, 540),
      to: clampN(x2.to, 1, 1440, 600),
      mins: clampN(x2.mins, 15, 720, 60),
      hours: clampN(x2.hours, 1, 60, 5),
      auto: x2.auto !== false,
      pauses: clampN(x2.pauses, 0, 5, 3),
      early: x2.early !== false,
      dress: x2.dress !== false,
      by: 0,
      at: 0
    };
  }
  function onTheirShifts(m3) {
    if (!asked2[m3.from] || Date.now() - asked2[m3.from] > 12e4) return;
    const n3 = m3.now && typeof m3.now === "object" ? m3.now : null;
    theirs5[m3.from] = {
      at: Date.now(),
      no: m3.no === true,
      set: m3.set === true,
      plans: (Array.isArray(m3.plans) ? m3.plans : []).slice(0, MAX_PLANS).map(cleanPlan).filter((p3) => !!p3),
      now: n3 ? { kind: KINDS2.includes(n3.kind) ? n3.kind : "stock", name: oneLine(n3.name, 40), worked: clampN(n3.worked, 0, 1e9, 0), left: clampN(n3.left, 0, 1e9, 0), paused: n3.paused === true } : null
    };
    changed();
  }
  function initShifts() {
    setInterval(shiftTick, 2e4);
  }

  // deed/src/duel.ts
  var D3 = () => W.document;
  var el = null;
  var cur = null;
  var curMine = false;
  var actEl = null;
  var shopOpen = false;
  var mineG = "";
  var spin = null;
  var fade = null;
  var rollCb = null;
  var watchCb = () => true;
  var toolsCb = null;
  var toolCb = null;
  var closed = /* @__PURE__ */ new Set();
  function initDuel(onRoll, watching, tools, onTool) {
    rollCb = onRoll;
    watchCb = watching;
    toolsCb = tools || null;
    toolCb = onTool || null;
  }
  var CSS2 = "#deed-duel{position:fixed;z-index:62;font:13px/1.3 sans-serif;color:#f6e9ff;background:linear-gradient(160deg,rgba(40,10,48,.94),rgba(12,4,22,.94));border:2px solid #c45ad6;border-radius:12px;box-shadow:0 0 24px rgba(196,90,214,.55);padding:10px 12px 12px;user-select:none}#deed-duel .top{display:flex;align-items:center;gap:8px}#deed-duel .rd{flex:1;text-align:center;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#e6b3ef}#deed-duel .x{background:none;border:0;color:#e6b3ef;cursor:pointer;font-size:15px}#deed-duel .ring{display:flex;align-items:stretch;gap:8px;margin-top:6px}#deed-duel .vs{align-self:center;font:italic 900 22px sans-serif;color:#ff7ad9;text-shadow:0 0 8px #ff2fb4}#deed-duel .pl{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(230,179,239,.35);border-radius:8px;padding:6px 8px;transition:box-shadow .3s}#deed-duel .pl.turn{box-shadow:0 0 0 2px #ffd36e,0 0 12px #ffd36e}#deed-duel .pl.down{animation:deedDuelShake .5s;background:rgba(255,40,90,.25)}#deed-duel .pl.champ{box-shadow:0 0 0 2px #ffd36e,0 0 18px #ffb43c;background:rgba(255,200,80,.16)}#deed-duel .pl.beat{opacity:.55;filter:saturate(.5)}#deed-duel .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#deed-duel .bar{height:8px;border-radius:4px;background:rgba(0,0,0,.5);margin:5px 0 3px;overflow:hidden}#deed-duel .bar i{display:block;height:100%;border-radius:4px;transition:width .6s ease;background:linear-gradient(90deg,#ff3d7f,#ffb347)}#deed-duel .bar i.hi{background:linear-gradient(90deg,#4fe08a,#b6f36a)}#deed-duel .bar i.mid{background:linear-gradient(90deg,#ffd36e,#ffb347)}#deed-duel .ner{font-size:11px;color:#e6b3ef}#deed-duel .pips{font-size:12px;letter-spacing:2px;color:#ff7ad9}#deed-duel .mid{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:8px}#deed-duel .die{min-width:64px;height:64px;border-radius:14px;display:flex;align-items:center;justify-content:center;font:900 30px sans-serif;color:#2a0a33;background:#fff4fb;box-shadow:inset 0 -4px 0 #e2b6ea,0 0 14px rgba(255,122,217,.6)}#deed-duel .die.spin{animation:deedDuelSpin .18s linear infinite}#deed-duel .die.land{animation:deedDuelLand .35s ease-out}#deed-duel .die.one{background:#ff3d7f;color:#fff;box-shadow:0 0 24px #ff2fb4}#deed-duel .dn{font-size:11px;color:#e6b3ef;text-align:center}#deed-duel .ban{margin-top:8px;text-align:center;font:900 17px sans-serif;letter-spacing:.04em;color:#ffd36e;text-shadow:0 0 8px rgba(255,180,60,.7)}#deed-duel .ban.pop{animation:deedDuelPop .45s ease-out}#deed-duel .sub{text-align:center;font-size:12px;color:#f6e9ff;margin-top:2px;min-height:15px}#deed-duel .kit{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:8px}#deed-duel .kit button{padding:3px 7px;border-radius:6px;border:1px solid #c45ad6;background:rgba(196,90,214,.18);color:#f6e9ff;cursor:pointer;font:600 11px sans-serif}#deed-duel .kit button:disabled{opacity:.45;cursor:default}#deed-duel .kit .why{flex-basis:100%;text-align:center;font-size:11px;color:#ffb3c7}#deed-duel .kit button.buy{border-style:dashed;background:rgba(255,211,110,.12)}#deed-duel .kit button.free{border-color:#4fe08a;background:rgba(79,224,138,.15)}#deed-duel .shop{display:block;margin:8px auto 0;padding:3px 10px;border-radius:6px;border:1px solid #c45ad6;background:none;color:#e6b3ef;cursor:pointer;font:600 11px sans-serif}#deed-duel .mode{display:inline-block;margin-left:6px;padding:0 5px;border-radius:4px;font-weight:700;letter-spacing:.06em}#deed-duel .mode.hard{background:#ff3d7f;color:#fff}#deed-duel .mode.free{background:#4fe08a;color:#0c2a16}#deed-duel .go{margin-top:8px;width:100%;padding:7px;border-radius:8px;border:0;cursor:pointer;font:700 14px sans-serif;color:#2a0a33;background:linear-gradient(90deg,#ffd36e,#ff7ad9);box-shadow:0 0 12px rgba(255,122,217,.7)}@keyframes deedDuelSpin{0%{transform:rotate(-8deg) scale(.96)}50%{transform:rotate(8deg) scale(1.04)}100%{transform:rotate(-8deg) scale(.96)}}@keyframes deedDuelLand{0%{transform:scale(1.5)}70%{transform:scale(.92)}100%{transform:scale(1)}}@keyframes deedDuelPop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}@keyframes deedDuelShake{0%,100%{transform:none}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}";
  var h3 = (tag, cls, text) => {
    const e3 = D3().createElement(tag);
    if (cls) e3.className = cls;
    if (text !== void 0) e3.textContent = text;
    return e3;
  };
  function style() {
    if (D3().getElementById("deed-duel-css")) return;
    const s3 = D3().createElement("style");
    s3.id = "deed-duel-css";
    s3.textContent = CSS2;
    (D3().head || D3().body).appendChild(s3);
  }
  function place() {
    if (!el) return;
    const c3 = D3().getElementById("MainCanvas");
    const r3 = c3 ? c3.getBoundingClientRect() : { left: 0, top: 0, width: W.innerWidth || 1200, height: 600 };
    const w3 = Math.max(280, Math.min(440, r3.width * 0.42));
    el.style.width = w3 + "px";
    el.style.left = Math.round(r3.left + r3.width / 4 - w3 / 2) + "px";
    el.style.top = Math.round(r3.top + 10) + "px";
  }
  function plate(s3, turn, down, end = "") {
    const p3 = h3("div", "pl" + (turn ? " turn" : "") + (down ? " down" : "") + (end ? " " + end : ""));
    p3.appendChild(h3("div", "nm", s3.name));
    const bar = h3("div", "bar"), fill2 = h3("i", s3.nerve > 60 ? "hi" : s3.nerve > 25 ? "mid" : "");
    fill2.style.width = Math.max(2, Math.min(100, s3.nerve)) + "%";
    bar.appendChild(fill2);
    p3.appendChild(bar);
    p3.appendChild(h3("div", "ner", "nerve " + s3.nerve + "/100"));
    p3.appendChild(h3("div", "pips", s3.won ? "\u2665".repeat(Math.min(10, s3.won)) : "\xA0"));
    return p3;
  }
  function duelHide(g2) {
    if (g2 && cur && cur.g !== g2) return;
    if (spin) {
      clearInterval(spin);
      spin = null;
    }
    if (fade) {
      clearTimeout(fade);
      fade = null;
    }
    if (el) {
      try {
        el.remove();
      } catch (e3) {
      }
    }
    el = null;
    cur = null;
    actEl = null;
  }
  var duelNow = () => cur;
  function duelClose(g2) {
    closed.add(g2);
    duelHide(g2);
  }
  function duelOpen(g2) {
    closed.delete(g2);
  }
  function duelShow(ev, mine3) {
    if (closed.has(ev.g) || W.CurrentScreen !== "ChatRoom" || !D3().body) return;
    if (!mine3 && !watchCb()) return;
    if (!mine3 && cur && mineG && cur.g === mineG && ev.g !== mineG) return;
    style();
    if (mine3) mineG = ev.g;
    cur = ev;
    if (fade) {
      clearTimeout(fade);
      fade = null;
    }
    if (!el) {
      el = D3().createElement("div");
      el.id = "deed-duel";
      D3().body.appendChild(el);
    }
    place();
    el.textContent = "";
    const over = ev.kind === "over", top = h3("div", "top"), x2 = h3("button", "x", "\u2715");
    const rd = h3("div", "rd", "\u{1F3B2} Super dice \xB7 " + (over ? "match over" : "round " + Math.min(ev.r, ev.rounds) + " of " + ev.rounds));
    if (ev.mode) rd.appendChild(h3("span", "mode " + ev.mode, ev.mode === "free" ? "free play" : "hard mode"));
    x2.title = "Close";
    x2.onclick = () => duelClose(ev.g);
    top.appendChild(rd);
    top.appendChild(x2);
    el.appendChild(top);
    const ring = h3("div", "ring"), fell = ev.kind === "down" ? ev.by : 0;
    const endA = over && ev.a.won !== ev.b.won ? ev.a.won > ev.b.won ? "champ" : "beat" : "", endB = endA === "champ" ? "beat" : endA === "beat" ? "champ" : "";
    ring.appendChild(plate(ev.a, ev.next === ev.a.mn && !over, fell === ev.a.mn, endA));
    ring.appendChild(h3("div", "vs", "VS"));
    ring.appendChild(plate(ev.b, ev.next === ev.b.mn && !over, fell === ev.b.mn, endB));
    el.appendChild(ring);
    const mid = h3("div", "mid"), dieBox = h3("div", ""), rolledNow = !!(ev.by && ev.n), die = h3("div", "die", over ? "\u{1F3C6}" : rolledNow ? "" : "?");
    dieBox.appendChild(die);
    dieBox.appendChild(h3("div", "dn", over ? "" : rolledNow ? "1d" + ev.sides : ev.nextSides ? "next: 1d" + ev.nextSides : ""));
    mid.appendChild(dieBox);
    el.appendChild(mid);
    const ban = h3("div", "ban", ev.banner), sub = h3("div", "sub", ev.sub);
    el.appendChild(ban);
    el.appendChild(sub);
    curMine = mine3;
    actEl = h3("div", "act");
    el.appendChild(actEl);
    fillAct(actEl, ev, mine3, "");
    if (spin) {
      clearInterval(spin);
      spin = null;
    }
    if (ev.by && ev.n) {
      const t0 = Date.now(), s3 = Math.max(2, ev.sides);
      die.classList.add("spin");
      ban.style.visibility = "hidden";
      sub.style.visibility = "hidden";
      spin = setInterval(() => {
        if (Date.now() - t0 < 850) {
          die.textContent = String(1 + Math.floor(Math.random() * s3));
          return;
        }
        if (spin) clearInterval(spin);
        spin = null;
        die.textContent = String(ev.n);
        die.classList.remove("spin");
        die.classList.add("land");
        if (ev.n === 1) die.classList.add("one");
        ban.style.visibility = "";
        sub.style.visibility = "";
        ban.classList.add("pop");
      }, 60);
    } else ban.classList.add("pop");
    if (over) fade = setTimeout(() => duelHide(ev.g), 3e4);
  }
  function fillAct(box, ev, mine3, said3) {
    box.textContent = "";
    if (!mine3 || ev.kind === "over" || !rollCb || ev.next === -1) return;
    const t3 = toolsCb ? toolsCb(ev.g) : { busy: false, list: [] }, turn = ev.next === me();
    const why = h3("div", "why", said3);
    const tap = (x2, mode) => {
      const w3 = toolCb ? toolCb(ev.g, x2.k, mode) : "";
      if (actEl === box && cur) fillAct(box, cur, curMine, w3);
    };
    if (turn && t3.list.length) {
      const row = h3("div", "kit");
      for (const x2 of t3.list) {
        const use = t3.free || x2.n > 0, kb = h3("button", t3.free ? "free" : use ? "" : "buy", x2.label + (t3.free ? " \xB7 free" : use ? " \xD7" + x2.n : " \xB7 " + (x2.price || "")));
        kb.title = x2.title + (t3.free ? " Free play: it costs nothin'." : use ? "" : " You hold none: this buys one (" + (x2.price || "") + ") and uses it.");
        kb.disabled = t3.busy || !use && !x2.canBuy;
        kb.onclick = () => tap(x2, "use");
        row.appendChild(kb);
      }
      row.appendChild(why);
      box.appendChild(row);
    } else if (!turn && t3.list.length && !t3.free) {
      const sb = h3("button", "shop", shopOpen ? "\u{1F6D2} Close the shop" : "\u{1F6D2} Stock up for your turn");
      sb.onclick = () => {
        shopOpen = !shopOpen;
        fillAct(box, ev, mine3, "");
      };
      box.appendChild(sb);
      if (shopOpen) {
        const row = h3("div", "kit");
        for (const x2 of t3.list) {
          const kb = h3("button", "buy", "Buy " + x2.label + " \xB7 " + (x2.price || "") + (x2.n ? " (" + x2.n + ")" : ""));
          kb.title = x2.title;
          kb.disabled = t3.busy || !x2.canBuy;
          kb.onclick = () => tap(x2, "buy");
          row.appendChild(kb);
        }
        row.appendChild(why);
        box.appendChild(row);
      } else if (said3) box.appendChild(why);
    } else if (said3) box.appendChild(why);
    if (turn) {
      const b2 = h3("button", "go", t3.busy ? "\u23F3 Waitin' on the farm..." : "\u{1F3B2} Roll 1d" + ev.nextSides);
      b2.disabled = t3.busy;
      b2.onclick = () => {
        b2.disabled = true;
        if (rollCb) rollCb(ev.g);
      };
      box.appendChild(b2);
    }
  }
  function duelRefresh(said3 = "") {
    if (el && cur && actEl) fillAct(actEl, cur, curMine, said3);
  }
  function duelTick() {
    if (el && W.CurrentScreen !== "ChatRoom") duelHide();
    else if (el) place();
  }

  // deed/src/deeds.ts
  var END_WORDS = { either: "either of you", writer: "the writer only", keys: "the writer or your keyholders", farm: "the farm (its proprietors)" };
  var MAX_CLAUSES = 20;
  var MAX_PUNS = 6;
  var MAX_LIVE = 10;
  var MAX_OFFERS = 5;
  var MAX_MINS = 30 * 1440;
  var FREE_DAYS = 30;
  var WHEN_FROM = "0.35.0";
  var DAY2 = 864e5;
  var SEAL = "FarmhandDeedSeal";
  var int = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, Math.round(v3))) : d3;
  var str = (v3, n3) => oneLine(typeof v3 === "string" ? v3 : "", n3);
  function cleanMake(raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || !["item", "rule", "lines", "dose", "krypto", "outfit", "curse", "shift"].includes(String(x2.kind))) return null;
    const m3 = { kind: x2.kind, name: str(x2.name, 40), mins: int(x2.mins, 0, 10080, 30), tell: x2.tell === true };
    if (x2.kind === "item") Object.assign(m3, cleanSrc(x2), { group: str(x2.group, 40), lock: str(x2.lock, 40), off: x2.off !== false });
    if (x2.kind === "outfit" || x2.kind === "curse") Object.assign(m3, cleanSrc(x2), {
      group: str(x2.group, 40),
      lock: str(x2.lock, 40),
      off: x2.off !== false,
      kinds: (Array.isArray(x2.kinds) ? x2.kinds : []).filter((k3) => k3 === "item" || k3 === "cloth" || k3 === "body"),
      empty: x2.empty === true,
      strict: x2.strict !== false
    });
    if (x2.kind === "shift" && x2.shift && typeof x2.shift === "object") m3.shift = x2.shift;
    if (x2.kind === "rule") {
      m3.rule = str(x2.rule, 40);
      if (x2.rset && typeof x2.rset === "object" && defOf(String(m3.rule))) m3.rset = cleanSettings(String(m3.rule), x2.rset);
    }
    if (x2.kind === "lines") Object.assign(m3, { text: str(x2.text, 200), count: int(x2.count, 1, 100, 10), quiet: x2.quiet !== false });
    if (x2.kind === "dose") {
      const ds = Array.isArray(x2.doses) ? x2.doses.slice(0, 4) : [];
      m3.doses = ds.map((o3) => {
        const d3 = o3 && typeof o3 === "object" ? o3 : {};
        return { id: str(d3.id, 30), strength: str(d3.strength, 10), p: str(d3.p, 60), lu: str(d3.lu, 8), len: int(d3.len, 0, 10080, 0), hook: Array.isArray(d3.hook) ? d3.hook.slice(0, 5).map((h4) => str(h4, 160)).filter(Boolean) : void 0 };
      });
      Object.assign(m3, { how: str(x2.how, 8), every: int(x2.every, 5, 240, 30) });
    }
    return m3;
  }
  function cleanClause(raw, nPuns) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2) return null;
    const pc = cleanPunCfg({ ids: [], n: x2.n, win: x2.win, again: x2.again });
    const pi = Array.isArray(x2.pi) ? [...new Set(x2.pi.filter((i4) => Number.isInteger(i4) && i4 >= 0 && i4 < nPuns))].slice(0, MAX_PUNS) : [];
    const c3 = { k: x2.k === "rule" ? "rule" : x2.k === "shift" ? "shift" : "text", rule: "", set: {}, text: "", pi, n: pc.n, win: pc.win, again: pc.again };
    if (x2.climb === true && pi.length > 1) c3.climb = true;
    if (c3.k === "rule") {
      const r3 = str(x2.rule, 40);
      if (!defOf(r3)) return null;
      c3.rule = r3;
      c3.set = cleanSettings(r3, x2.set);
      if (x2.cond && typeof x2.cond === "object") c3.cond = bareCond(cleanCond(x2.cond));
    } else if (c3.k === "shift") {
      c3.sp = cleanSp(x2.sp);
      const w3 = planSetWords(c3.sp);
      if (!w3.ok) return null;
      c3.text = w3.words;
    } else {
      c3.text = str(x2.text, 300);
      if (!c3.text) return null;
    }
    return c3;
  }
  function cleanSp(v3) {
    const x2 = v3 && typeof v3 === "object" ? v3 : {};
    const n3 = (k3, lo, hi2, d3) => int(x2[k3], lo, hi2, d3);
    return {
      kind: x2.kind === "hand" || x2.kind === "drone" ? x2.kind : "stock",
      dkind: str(x2.dkind, 20) || "labour",
      name: str(x2.name, 40),
      mode: x2.mode === "len" || x2.mode === "week" ? x2.mode : "days",
      days: Array.isArray(x2.days) ? x2.days.filter((d3) => Number.isInteger(d3) && d3 >= 0 && d3 <= 6) : [1, 2, 3, 4, 5],
      from: n3("from", 0, 1439, 540),
      to: n3("to", 1, 1440, 600),
      mins: n3("mins", 15, 720, 60),
      hours: n3("hours", 1, 60, 5),
      auto: x2.auto !== false,
      pauses: n3("pauses", 0, 5, 3),
      early: x2.early !== false,
      dress: x2.dress !== false
    };
  }
  var bareCond = (c3) => ({ ...c3, until: 0 });
  var always = (c3) => !c3 || condWords(c3) === "always";
  var hasWhen = (c3) => !always(c3.cond) || c3.clauses.some((k3) => k3.k === "rule" && !always(k3.cond));
  var whenOf = (c3, k3) => k3.k === "rule" && k3.cond && !always(k3.cond) ? k3.cond : c3.cond;
  var isEnd = (v3) => v3 === "either" || v3 === "writer" || v3 === "keys" || v3 === "farm";
  var isSt = (v3) => v3 === "draft" || v3 === "offered" || v3 === "signed" || v3 === "ended" || v3 === "declined";
  var FARM_LETS_GO = ["body.orgasm"];
  var LET_GO = "Your orgasms: the farm let this clause go. Denial is a switch now, in your keyholders' hands (and the farm's conditioning, if you let it).";
  var letGo = (c3) => ({ k: "text", rule: "", set: {}, text: LET_GO, pi: [], n: c3.n, win: c3.win, again: c3.again });
  function cleanDeal(id, raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || !DEAL_ID.test(id)) return null;
    let codes = 0;
    const puns = (Array.isArray(x2.puns) ? x2.puns : []).slice(0, MAX_PUNS).map(cleanMake).filter((p3) => !!p3).filter((p3) => {
      const n3 = typeof p3.code === "string" ? p3.code.length : 0;
      codes += n3;
      return codes <= 48e3;
    });
    const clauses = (Array.isArray(x2.clauses) ? x2.clauses : []).slice(0, MAX_CLAUSES).map((c3) => cleanClause(c3, puns.length)).filter((c3) => !!c3).map((c3) => x2.writer === BOT && c3.k === "rule" && FARM_LETS_GO.includes(c3.rule) ? letGo(c3) : c3);
    const rules = clauses.filter((c3) => c3.k === "rule").map((c3) => c3.rule);
    if (new Set(rules).size !== rules.length) return null;
    const T4 = 4e12;
    return {
      id,
      title: str(x2.title, 60) || "A Deed",
      note: str(x2.note, 1e3),
      writer: isMember(x2.writer) ? x2.writer : 0,
      signer: isMember(x2.signer) ? x2.signer : 0,
      clauses,
      puns,
      mins: int(x2.mins, 0, MAX_MINS, 1440),
      end: isEnd(x2.end) ? x2.end : "writer",
      hard: x2.hard === true,
      cond: bareCond(cleanCond(x2.cond)),
      st: isSt(x2.st) ? x2.st : "draft",
      at: int(x2.at, 0, T4, 0),
      signedAt: int(x2.signedAt, 0, T4, 0),
      until: int(x2.until, 0, T4, 0),
      endedAt: int(x2.endedAt, 0, T4, 0),
      how: str(x2.how, 20),
      seen: int(x2.seen, 0, T4, 0),
      told: x2.told !== false,
      pmap: Array.isArray(x2.pmap) ? x2.pmap.slice(0, MAX_PUNS).map((p3) => typeof p3 === "string" && /^p[a-z0-9]{1,12}$/.test(p3) ? p3 : "") : [],
      was: x2.was && typeof x2.was === "object" ? x2.was : {}
    };
  }
  var terms = (c3) => ({ id: c3.id, title: c3.title, note: c3.note, writer: c3.writer, signer: c3.signer, clauses: c3.clauses, puns: c3.puns, mins: c3.mins, end: c3.end, hard: c3.hard, cond: c3.cond });
  var mine = () => st().deeds.mine;
  var wrote = () => st().deeds.wrote;
  var dealsMine = () => Object.values(mine()).sort((a3, b2) => b2.at - a3.at);
  var dealsWrote = () => Object.values(wrote()).sort((a3, b2) => b2.at - a3.at);
  var dealOf = (id) => mine()[id] || wrote()[id];
  var live = (c3) => !!c3 && c3.st === "signed" && (!c3.until || now() < c3.until);
  function cleanDeeds() {
    for (const side of [mine(), wrote()]) for (const k3 of Object.keys(side)) {
      const c3 = cleanDeal(k3, side[k3]);
      if (c3) side[k3] = c3;
      else delete side[k3];
    }
    for (const id of FARM_LETS_GO) {
      const s3 = st().rules[id], c3 = s3 && s3.ct ? mine()[s3.ct] : void 0;
      if (!c3 || c3.writer !== BOT) continue;
      const w3 = c3.was[id];
      if (w3 && typeof w3 === "object") {
        const r3 = JSON.parse(JSON.stringify(w3));
        delete r3.ct;
        st().rules[id] = r3;
      } else delete st().rules[id];
      delete c3.was[id];
      add(BOT, "deed", "the farm let go of the orgasm clause in \u201C" + c3.title + "\u201D");
      try {
        takeOver(id, c3.id);
      } catch (e3) {
      }
    }
    for (const s3 of Object.values(st().rules)) if (s3.ct && !live(mine()[s3.ct])) delete s3.ct;
    trim();
  }
  function trim() {
    for (const side of [mine(), wrote()]) {
      const done2 = Object.values(side).filter((c3) => c3.st === "ended" || c3.st === "declined").sort((a3, b2) => (b2.endedAt || b2.at) - (a3.endedAt || a3.at));
      for (const c3 of done2.slice(15)) delete side[c3.id];
    }
  }
  var newId2 = () => {
    let id = "";
    do
      id = "d" + Math.random().toString(36).slice(2, 10).padEnd(8, "0");
    while (dealOf(id));
    return id;
  };
  var left = (c3) => !c3.until ? "till it's released" : mins((c3.until - now()) / 6e4) + " left";
  function mins(m3) {
    m3 = Math.max(0, Math.round(m3));
    const d3 = Math.floor(m3 / 1440), h4 = Math.floor(m3 % 1440 / 60), r3 = m3 % 60;
    return [d3 ? d3 + " day" + (d3 === 1 ? "" : "s") : "", h4 ? h4 + " h" : "", !d3 && r3 ? r3 + " min" : ""].filter(Boolean).join(" ") || "0 min";
  }
  var lengthWords = (c3) => c3.mins ? mins(c3.mins) : "till it's released";
  var clauseWords = (c3, k3) => k3.k === "rule" ? "\u201C" + (defOf(k3.rule) || { name: k3.rule }).name + "\u201D" : k3.k === "shift" ? "a shift: " + k3.text : "\u201C" + k3.text + "\u201D";
  function setWords(rule, set) {
    const d3 = defOf(rule);
    if (!d3) return "";
    const out = [];
    for (const s3 of d3.settings) {
      const v3 = s3.id in set ? set[s3.id] : s3.def;
      let w3 = "";
      if (s3.kind === "toggle") w3 = v3 === true ? "yes" : "no";
      else if (s3.kind === "choice" || s3.kind === "rank") w3 = ((s3.options || []).find((o3) => o3.id === v3) || { label: String(v3) }).label;
      else if (s3.kind === "picks") w3 = Array.isArray(v3) ? v3.map((x2) => ((s3.options || []).find((o3) => o3.id === x2) || { label: String(x2) }).label).join(", ") : "";
      else if (s3.kind === "members") w3 = Array.isArray(v3) ? v3.map((m3) => nameOf(Number(m3))).join(", ") : "";
      else if (s3.kind === "pairs") w3 = Array.isArray(v3) ? v3.map((p3) => Array.isArray(p3) ? p3[0] + " = " + p3[1] : "").join("; ") : "";
      else if (Array.isArray(v3)) w3 = v3.map((x2) => "\u201C" + x2 + "\u201D").join(", ");
      else w3 = String(v3 === void 0 || v3 === null ? "" : v3);
      if (w3 && w3 !== "\u201C\u201D") out.push((s3.label ? s3.label.replace(/\s*\(.*\)$/, "") + ": " : "") + w3);
    }
    return out.join(" \xB7 ");
  }
  var gearWords = (x2) => x2.from === "worn" ? "what they're wearin' there when they sign" : x2.from === "craft" ? "the writer's craft " + (x2.craft && typeof x2.craft === "object" ? "\u201C" + str(x2.craft.Name, 40) + "\u201D" : "") : x2.from === "theirs" ? "their own craft \u201C" + str(x2.cn, 40) + "\u201D" : x2.from === "code" ? "that slot's piece of an outfit" : str(x2.asset, 60);
  var kindWords = (v3) => {
    const k3 = Array.isArray(v3) && v3.length ? v3 : ["item"];
    return k3.map((y3) => y3 === "item" ? "restraints" : y3 === "cloth" ? "clothes" : "the body's own").join(" and ");
  };
  function makeWords(m3) {
    const x2 = m3, len = Number(x2.mins) > 0 ? ", " + mins(Number(x2.mins)) : "";
    switch (x2.kind) {
      case "lines":
        return x2.count + " lines of \u201C" + str(x2.text, 200) + "\u201D" + (x2.quiet !== false ? " (no talkin' out loud till they're written)" : "") + (Number(x2.mins) > 0 ? ", over anyway after " + mins(Number(x2.mins)) : "");
      case "rule":
        return "\u201C" + (defOf(String(x2.rule)) || { name: String(x2.rule) }).name + "\u201D forced on" + (Number(x2.mins) > 0 ? len : ", till it's lifted");
      case "item":
        return gearWords(x2) + " on " + str(x2.group, 40) + (x2.lock ? ", locked" : "") + (Number(x2.mins) > 0 ? len : ", till it's lifted");
      case "outfit":
        return (x2.from === "worn" ? "what they're wearin' when they sign (" + kindWords(x2.kinds) + "), held on" : "an outfit put on them and held (" + kindWords(x2.kinds) + ")") + (x2.lock ? ", locked" : "") + (Number(x2.mins) > 0 ? len : ", till it's lifted");
      case "curse":
        return (x2.from === "code" ? "an outfit put on them and cursed" : ["craft", "theirs", "named"].includes(String(x2.from)) && x2.group ? gearWords(x2) + " put on " + str(x2.group, 40) + " and cursed" : "the " + kindWords(x2.kinds) + " they're wearin' cursed" + (x2.empty === true ? ", the bare slots kept bare" : "")) + (x2.lock ? ", locked" : "") + (Number(x2.mins) > 0 ? len : ", till it's lifted");
      case "shift": {
        const s3 = x2.shift && typeof x2.shift === "object" ? x2.shift : {};
        return "a " + mins(int(s3.mins, 15, 720, 60)) + " shift owed as " + (s3.kind === "hand" ? "a farmhand" : s3.kind === "drone" ? "a drone (" + str(s3.dkind, 20) + ")" : "livestock") + (Number(x2.mins) > 0 ? ", to be worked within " + mins(Number(x2.mins)) : ", till it's worked");
      }
      case "dose":
        return "a dose: " + (Array.isArray(x2.doses) ? x2.doses.map((d3) => str(d3.id, 30) + (d3.strength && d3.strength !== "whole" ? " (" + str(d3.strength, 10) + ")" : "")).join(", ") : "") + (x2.how && x2.how !== "once" ? ", " + { later: "time-release", drip: "on a drip", shot: "an injector" }[String(x2.how)] : "");
      case "krypto":
        return "their kryptonite, from the farm's books" + len;
    }
    return String(x2.kind);
  }
  var punLabel = (c3, i4) => c3.puns[i4] ? str(c3.puns[i4].name, 40) || String(c3.puns[i4].kind) : "";
  var brings = (c3, k3) => k3.pi.length ? (k3.n > 1 ? "after " + k3.n + " breaks in " + mins(k3.win) + ": " : "") + (k3.climb && k3.pi.length > 1 ? "a ladder, one step at a time: first " + k3.pi.map((i4) => punLabel(c3, i4)).filter(Boolean).join(", then ") + " (broken again inside a week, it's the next step up; the top holds; a clean week starts it back at the bottom)" : k3.pi.map((i4) => punLabel(c3, i4)).filter(Boolean).join(", ") + (k3.again === "restart" ? " (broken again, it starts over)" : k3.again === "ignore" ? "" : " (broken again, it stacks)")) : "nothin' but a mark in your Ledger";
  function sealRead() {
    try {
      const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[SEAL];
      if (typeof raw !== "string" || !raw || !W.LZString) return [];
      const o3 = JSON.parse(W.LZString.decompressFromBase64(raw) || "[]");
      return Array.isArray(o3) ? o3.filter((x2) => x2 && DEAL_ID.test(String(x2.i)) && isMember(x2.w)).slice(0, 30) : [];
    } catch (e3) {
      return [];
    }
  }
  function sealWrite(s3) {
    try {
      if (!W.Player || !W.Player.ExtensionSettings || !W.LZString) return;
      W.Player.ExtensionSettings[SEAL] = W.LZString.compressToBase64(JSON.stringify(s3.slice(-30)));
      if (typeof W.ServerPlayerExtensionSettingsSync === "function") W.ServerPlayerExtensionSettingsSync(SEAL);
    } catch (e3) {
    }
  }
  var sealed = (id, w3) => sealRead().some((x2) => x2.i === id && x2.w === w3 && (!x2.u || x2.u > now()));
  var sealOn = (c3) => sealWrite(sealRead().filter((x2) => x2.i !== c3.id && (!x2.u || x2.u > now())).concat([{ i: c3.id, w: c3.writer, u: c3.until }]));
  var sealOff = (id) => {
    const s3 = sealRead();
    if (s3.some((x2) => x2.i === id)) sealWrite(s3.filter((x2) => x2.i !== id));
  };
  function newDraft() {
    const c3 = cleanDeal(newId2(), { writer: me(), st: "draft", at: now(), mins: 1440, end: "writer" });
    wrote()[c3.id] = c3;
    save();
    changed();
    return c3;
  }
  function putDraft(id, patch) {
    const c3 = wrote()[id];
    if (!c3 || c3.st !== "draft") return "That's not a draft of yours any more.";
    const next2 = cleanDeal(id, { ...c3, ...patch, id, writer: me(), st: "draft" });
    if (!next2) return "That doesn't fit: one clause a rule.";
    wrote()[id] = next2;
    save();
    changed();
    return "";
  }
  function dropDraft(id) {
    const c3 = wrote()[id];
    if (!c3 || c3.st !== "draft" && c3.st !== "ended" && c3.st !== "declined") return false;
    delete wrote()[id];
    save();
    changed();
    return true;
  }
  function offer(id, to) {
    const c3 = wrote()[id];
    if (!c3 || c3.st !== "draft") return "That's not a draft of yours.";
    if (!isMember(to) || to === me()) return "Offer it to somebody else.";
    if (!runsDeed(to)) {
      if (here(to)) {
        ping(to, true);
        return "Checkin' their Deed's there: try again in a few seconds.";
      }
      return "They need to be in the room, with the Deed.";
    }
    if (!c3.clauses.length) return "A Deed needs a clause or two first.";
    if (hasWhen(c3) && !verAtLeast(deedVer(to), WHEN_FROM)) return "Their Deed's too old for a \u201Cwhen\u201D: it would hold these rules all the time. They need " + WHEN_FROM + " or newer (or take the \u201Cwhen\u201D off).";
    c3.signer = to;
    c3.st = "offered";
    c3.at = now();
    if (!sendTo(to, "deedOffer", { c: terms(c3) })) {
      c3.st = "draft";
      return "It didn't send: try again in a moment.";
    }
    add(me(), "deed", "offered the Deed \u201C" + c3.title + "\u201D to " + nameOf(to), true);
    save();
    changed();
    return "";
  }
  var tookBack = /* @__PURE__ */ new Set();
  function withdraw(id) {
    const c3 = wrote()[id];
    if (!c3 || c3.st !== "offered") return false;
    tookBack.add(id);
    const to = c3.signer;
    c3.st = "draft";
    c3.signer = 0;
    save();
    changed();
    if (to && here(to)) sendTo(to, "deedWithdraw", { id });
    return true;
  }
  var SIGN_WHY = {
    nosuch: "That offer isn't here any more.",
    blocked: "You've blocked the writer.",
    never: "One of its rules is a limit of yours: it can't be signed.",
    held: "Another Deed of yours holds one of its rules already.",
    hardkeys: "You're in hardcore and the writer doesn't hold a key: your keyholders would have to add them first.",
    full: "You've as many Deeds runnin' as the Deed holds.",
    pun: "One of its punishments can't be made on your Deed",
    shifts: "You've as many shifts held by Deeds and punishments as the Deed keeps."
  };
  function signCheck(c3) {
    if (c3.st !== "offered" || c3.signer !== me()) return { why: "nosuch" };
    if (rankOf(c3.writer) === "blocked") return { why: "blocked" };
    for (const k3 of c3.clauses) if (k3.k === "rule") {
      if (limitOf(k3.rule) === "never") return { why: "never", what: (defOf(k3.rule) || { name: k3.rule }).name };
    }
    const sh = c3.clauses.filter((k3) => k3.k === "shift").length;
    if (sh && boundCount() + sh > 10) return { why: "shifts" };
    if (c3.hard && hardOn() && !isKey(c3.writer)) return { why: "hardkeys" };
    if (dealsMine().filter(live).length >= MAX_LIVE) return { why: "full" };
    return null;
  }
  function apply(c3, fresh4) {
    c3.clauses.forEach((k3, n3) => {
      if (k3.k === "shift" && k3.sp) bindPlan({ ct: c3.id, cn: n3 }, k3.sp, c3.writer);
    });
    for (const k3 of c3.clauses) if (k3.k === "rule" && !heldByOther(k3.rule, c3.id)) applyRule(c3, k3, fresh4);
  }
  function applyRule(c3, k3, fresh4) {
    const d3 = defOf(k3.rule);
    if (!d3) return;
    if (fresh4) c3.was[k3.rule] = st().rules[k3.rule] ? JSON.parse(JSON.stringify(st().rules[k3.rule])) : null;
    st().rules[k3.rule] = {
      on: true,
      enforce: d3.canEnforce,
      log: d3.canLog,
      set: cleanSettings(k3.rule, k3.set),
      own: true,
      cond: JSON.parse(JSON.stringify(whenOf(c3, k3))),
      by: c3.writer,
      at: now(),
      pun: { ids: k3.pi.map((i4) => c3.pmap[i4]).filter(Boolean), n: k3.n, win: k3.win, again: k3.again, ...k3.climb ? { climb: true } : {} },
      ct: c3.id
    };
  }
  var heldByOther = (rule, id) => {
    const h4 = heldByDeal(rule);
    return !!h4 && h4 !== id;
  };
  function waitsBehind(c3, k3) {
    if (k3.k !== "rule") return null;
    const h4 = heldByDeal(k3.rule);
    return h4 && h4 !== c3.id ? mine()[h4] || null : null;
  }
  var adds = (rule) => !!MERGE[rule];
  var quiet = false;
  function takeOver(rule, from) {
    if (quiet) return null;
    const next2 = dealsMine().filter((d3) => d3.id !== from && live(d3) && d3.clauses.some((k4) => k4.k === "rule" && k4.rule === rule)).sort((a3, b2) => (a3.signedAt || 0) - (b2.signedAt || 0))[0];
    if (!next2) return null;
    const k3 = next2.clauses.find((x2) => x2.k === "rule" && x2.rule === rule);
    applyRule(next2, k3, true);
    return next2;
  }
  mergeFrom((rule) => dealsMine().filter((c3) => live(c3) && heldByOther(rule, c3.id)).flatMap((c3) => c3.clauses.filter((k3) => k3.k === "rule" && k3.rule === rule).map((k3) => cleanSettings(rule, k3.set))));
  function makePuns(c3) {
    c3.pmap = [];
    for (const m3 of c3.puns) {
      const r3 = putPun(c3.writer, m3, c3.id);
      if (r3.why) {
        dropDealPuns(c3.id);
        c3.pmap = [];
        return { ok: false, why: "\u201C" + (str(m3.name, 40) || String(m3.kind)) + "\u201D: " + (PUN_WHY[r3.why] || r3.why) };
      }
      c3.pmap.push(r3.id);
    }
    return { ok: true };
  }
  function sign(id) {
    const c3 = mine()[id];
    if (!c3) return SIGN_WHY.nosuch;
    const bad = signCheck(c3);
    if (bad) return SIGN_WHY[bad.why] + (bad.what ? " (" + bad.what + ")" : "");
    const p3 = makePuns(c3);
    if (!p3.ok) return SIGN_WHY.pun + ": " + p3.why;
    if (c3.hard) {
      if (!isKey(c3.writer)) addKey(c3.writer);
      if (!hardOn()) lock(c3.mins ? Math.min(30, Math.max(1, Math.ceil(c3.mins / 1440))) : 0);
    }
    c3.was = {};
    apply(c3, true);
    c3.st = "signed";
    c3.signedAt = now();
    c3.until = c3.mins ? c3.signedAt + c3.mins * 6e4 : 0;
    c3.seen = now();
    c3.told = true;
    sealOn(c3);
    bump("signed");
    add(c3.writer, "deed", "signed the Deed \u201C" + c3.title + "\u201D written by " + nameOf(c3.writer) + " (" + lengthWords(c3) + ")", true);
    note("You signed \u201C" + c3.title + "\u201D. It holds " + (c3.until ? "for " + mins(c3.mins) : "till it's released") + ".");
    sendTo(c3.writer, "deedAnswer", { id: c3.id, ok: true, signedAt: c3.signedAt, until: c3.until });
    save(true);
    changed();
    return "";
  }
  function decline(id) {
    const c3 = mine()[id];
    if (!c3 || c3.st !== "offered") return false;
    c3.st = "declined";
    c3.endedAt = now();
    sendTo(c3.writer, "deedAnswer", { id: c3.id, ok: false });
    add(c3.writer, "deed", "turned down the Deed \u201C" + c3.title + "\u201D from " + nameOf(c3.writer), true);
    save();
    changed();
    return true;
  }
  var HOW_WORDS = {
    time: "its time ran out",
    writer: "the writer let you go",
    signer: "you ended it",
    keys: "a keyholder ended it",
    farm: "the farm ended it",
    safeword: "your safeword ended it",
    freedom: "you took your freedom",
    gone: "it was wiped",
    plea: "the farm freed you, at your askin'"
  };
  function mayEnd(c3, by) {
    if (!live(c3)) return false;
    if (by === c3.writer) return true;
    if (by === me()) return c3.end === "either";
    if (c3.end === "keys" && isKey(by)) return true;
    if (c3.end === "farm" && (PROPRIETORS.includes(by) || by === BOT)) return true;
    return false;
  }
  function release(c3) {
    const took = {};
    for (const k3 of c3.clauses) {
      if (k3.k !== "rule" || !st().rules[k3.rule] || st().rules[k3.rule].ct !== c3.id) continue;
      const w3 = c3.was[k3.rule];
      if (w3 && typeof w3 === "object") {
        const s3 = JSON.parse(JSON.stringify(w3));
        delete s3.ct;
        st().rules[k3.rule] = s3;
      } else delete st().rules[k3.rule];
      const next2 = takeOver(k3.rule, c3.id);
      if (next2) (took[next2.id] = took[next2.id] || { d: next2, rules: [] }).rules.push((defOf(k3.rule) || { name: k3.rule }).name);
    }
    for (const t3 of Object.values(took)) note("\u23F3 \u201C" + t3.d.title + "\u201D (" + nameOf(t3.d.writer) + "'s) takes its turn: " + t3.rules.join(", ") + (t3.rules.length > 1 ? " are" : " is") + " its now.");
    for (let n3 = 0; n3 < c3.clauses.length; n3++) delete st().breaks["deal." + c3.id + "." + n3];
    dropDealPuns(c3.id);
    dropBound({ ct: c3.id }, c3.writer);
  }
  function endDeal(id, how, by) {
    const c3 = mine()[id];
    if (!c3 || c3.st !== "signed") return false;
    release(c3);
    c3.st = "ended";
    c3.endedAt = now();
    c3.how = how;
    sealOff(c3.id);
    bump(how === "time" ? "kept" : how === "safeword" ? "safeworded" : "early");
    c3.told = how === "writer" ? true : !!(here(c3.writer) && sendTo(c3.writer, "deedEnded", { id: c3.id, how }));
    add(by || me(), "deed", "\u201C" + c3.title + "\u201D (" + nameOf(c3.writer) + "'s) ended: " + (HOW_WORDS[how] || how) + (by && by !== me() && by !== c3.writer ? " (" + nameOf(by) + ")" : ""), true);
    note("\u201C" + c3.title + "\u201D is over: " + (HOW_WORDS[how] || how) + ".");
    save(true);
    changed();
    return true;
  }
  function endIt(id) {
    const c3 = mine()[id], w3 = wrote()[id];
    if (c3) {
      if (!mayEnd(c3, me())) return "This one isn't yours to end: ask to be let out.";
      endDeal(id, "signer", me());
      return "";
    }
    if (w3 && w3.st === "signed") {
      if (!here(w3.signer)) return "They need to be in the room for that.";
      sendTo(w3.signer, "deedEnd", { id });
      return "";
    }
    return "There's no such Deed.";
  }
  var missed = {};
  var wardHard = (mn) => {
    const w3 = wards()[mn];
    return !!w3 && (w3.until > Date.now() || w3.due > Date.now());
  };
  function missing() {
    sweepPeers();
    const t3 = Date.now();
    const watch = /* @__PURE__ */ new Set();
    for (const c3 of dealsWrote()) if (c3.st === "signed" && (!c3.until || t3 < c3.until)) watch.add(c3.signer);
    for (const k3 of Object.keys(wards())) if (wardHard(+k3)) watch.add(+k3);
    for (const mn of watch) {
      const s3 = hereSince(mn);
      if (!s3 || runsDeed(mn) || t3 - s3 < 3 * 6e4 || Date.now() - (missed[mn] || 0) < 6 * 36e5) continue;
      if (!askedAt(mn) || Date.now() - askedAt(mn) < 6e4) {
        if (!askedAt(mn)) ping(mn, true);
        continue;
      }
      missed[mn] = Date.now();
      const bound = dealsWrote().filter((c3) => c3.signer === mn && c3.st === "signed").map((c3) => "\u201C" + c3.title + "\u201D");
      add(mn, "deed", nameOf(mn) + " was here without the Deed runnin'" + (bound.length ? " (bound by " + bound.join(", ") + ")" : " (in hardcore, with your key)"), true);
      note("" + who(mn) + " is here without the Deed runnin'" + (bound.length ? ", and your Deed " + bound.join(", ") + " binds them." : ", and you hold a key to their hardcore."));
    }
  }
  function plea(id, why) {
    const hard = id === "hard", c3 = hard ? void 0 : mine()[id];
    if (!hard && !live(c3)) return "There's no such Deed holdin' you.";
    if (hard && !hardOn()) return "You're not in hardcore.";
    const w3 = oneLine(why, 600);
    if (w3.length < 3) return "Tell the farm why: only the proprietors read it.";
    if (Date.now() - (Number(memo("plea." + id)) || 0) < 10 * 6e4) return "You asked a little while ago: they've got it.";
    remember("plea." + id, Date.now());
    const title = c3 ? c3.title : "";
    const ok = here(BOT) ? sendTo(BOT, "deedPlea", { id: hard ? "" : id, hard, title, why: w3 }) : beep(BOT, "?plea " + (hard ? "hardcore" : id) + " " + w3);
    add(me(), "ask", "asked the farm to free you from " + (hard ? "hardcore" : "\u201C" + title + "\u201D"), true);
    return ok ? "" : "The farm couldn't be reached just now. Try again in a little while.";
  }
  var pleaded = (id) => Date.now() - (Number(memo("plea." + id)) || 0) < 30 * DAY2;
  function onFree(m3) {
    if (m3.hard === true) {
      if (!pleaded("hard") || !hardOn()) return;
      unlock(BOT, "the farm freed you, at your askin'");
    } else {
      const id = typeof m3.id === "string" ? m3.id : "", c3 = mine()[id];
      if (!c3 || !live(c3) || !pleaded(id)) return;
      endDeal(id, "plea", BOT);
    }
    remember("plea." + (m3.hard === true ? "hard" : String(m3.id)), void 0);
  }
  function freedomDue(c3) {
    return live(c3) && !c3.until && now() - (c3.seen || c3.signedAt) > FREE_DAYS * DAY2;
  }
  function takeFreedom(id) {
    const c3 = mine()[id];
    if (!c3 || !freedomDue(c3)) return false;
    return endDeal(id, "freedom", me());
  }
  function dealsSafeword() {
    const out = [];
    quiet = true;
    try {
      for (const c3 of dealsMine()) if (live(c3)) {
        if (endDeal(c3.id, "safeword", me())) out.push("\u201C" + c3.title + "\u201D");
      }
    } finally {
      quiet = false;
    }
    return out;
  }
  var askedOut = {};
  function askLetOut(id) {
    const c3 = mine()[id];
    if (!live(c3)) return 0;
    if (Date.now() - (askedOut[id] || 0) < 5 * 6e4) return -1;
    askedOut[id] = Date.now();
    let n3 = 0;
    for (const mn of [c3.writer, ...keyholders()].filter((x2, i4, a3) => a3.indexOf(x2) === i4 && x2 !== me())) {
      if (here(mn) && sendTo(mn, "deedOutAsk", { id, title: c3.title })) n3++;
      else if (beep(mn, "(The Farmhand's Deed) " + nameOf(me()) + " asks to be let out of the Deed \u201C" + c3.title + "\u201D.")) n3++;
    }
    add(me(), "ask", "asked to be let out of \u201C" + c3.title + "\u201D (" + n3 + " told)", true);
    return n3;
  }
  function markBroken(id, n3) {
    const w3 = wrote()[id];
    if (!w3 || w3.st !== "signed" || !w3.clauses[n3] || w3.clauses[n3].k !== "text") return "There's no such clause.";
    if (!here(w3.signer)) return "They need to be in the room for that.";
    sendTo(w3.signer, "deedBroke", { id, n: n3 });
    return "";
  }
  function broke(c3, n3, by) {
    const k3 = c3.clauses[n3];
    if (!k3 || k3.k !== "text" && k3.k !== "shift" || !live(c3)) return;
    const key = "deal." + c3.id + "." + n3, S7 = st();
    (S7.breaks[key] = S7.breaks[key] || []).push(now());
    if (S7.breaks[key].length > 50) S7.breaks[key].splice(0, S7.breaks[key].length - 50);
    bump("clause");
    if (k3.k === "shift") {
      add(me(), "broke", "left a shift early: " + k3.text + " (the Deed \u201C" + c3.title + "\u201D)", true);
      note("You left a shift your Deed \u201C" + c3.title + "\u201D holds you to early: that breaks it (" + k3.text + ").");
    } else {
      add(by, "broke", nameOf(by) + " marked \u201C" + k3.text + "\u201D broken (the Deed \u201C" + c3.title + "\u201D)", true);
      note("" + who(by) + " says you broke \u201C" + k3.text + "\u201D (your Deed \u201C" + c3.title + "\u201D).");
    }
    onClauseBroken(key, { ids: k3.pi.map((i4) => c3.pmap[i4]).filter(Boolean), n: k3.n, win: k3.win, again: k3.again, climb: k3.climb }, k3.text, c3.writer);
    save();
    changed();
  }
  var mayMark = (c3, by) => by === c3.writer || isKey(by) || c3.end === "farm" && (PROPRIETORS.includes(by) || by === BOT || st().staff.includes(by));
  var kept = {};
  function dealTick() {
    if (!me()) return;
    const t3 = now();
    for (const c3 of dealsMine()) {
      if (c3.st !== "signed") {
        if (c3.st === "ended" && !c3.told && here(c3.writer) && sendTo(c3.writer, "deedEnded", { id: c3.id, how: c3.how })) {
          c3.told = true;
          save();
        }
        continue;
      }
      if (c3.until && t3 >= c3.until) {
        endDeal(c3.id, "time", 0);
        continue;
      }
      if ((c3.writer === BOT ? PROPRIETORS.some(here) : here(c3.writer)) && t3 - c3.seen > 6e4) {
        c3.seen = t3;
        save();
      }
    }
    missing();
    for (const c3 of dealsWrote()) {
      if (c3.st !== "signed") continue;
      if (c3.until && t3 >= c3.until) {
        c3.st = "ended";
        c3.how = "time";
        c3.endedAt = c3.until;
        save();
        changed();
        continue;
      }
      if (runsDeed(c3.signer) && Date.now() - (kept[c3.id] || 0) > 10 * 6e4) {
        kept[c3.id] = Date.now();
        sendTo(c3.signer, "deedKeep", { c: { ...terms(c3), signedAt: c3.signedAt, until: c3.until, pmap: [] } });
      }
    }
  }
  var theirs6 = {};
  var theirDeeds = (mn) => theirs6[mn] || null;
  function askDeeds(mn) {
    return sendTo(mn, "deedDealsAsk", {});
  }
  function viewFor4(mn) {
    const list3 = dealsMine().filter((c3) => c3.st === "signed" || c3.st === "ended").slice(0, 20);
    return onlyTheirs(list3, mn, (c3) => c3.writer === mn);
  }
  function onDealMsg(m3) {
    const from = m3.from;
    if (!/^deed(Offer|Answer|Keep|End|Ended|Gone|Broke|OutAsk|DealsAsk|Deals|Free|Withdraw)$/.test(m3.type)) return false;
    if (!isMember(from) || from === me()) return true;
    if (rankOf(from) === "blocked") return true;
    const id = typeof m3.id === "string" && DEAL_ID.test(m3.id) ? m3.id : "";
    switch (m3.type) {
      case "deedFree":
        if (from === BOT) onFree(m3);
        return true;
      case "deedOffer": {
        const raw = m3.c && typeof m3.c === "object" ? m3.c : null;
        if (!raw || typeof raw.id !== "string" || dealOf(raw.id)) return true;
        const c3 = cleanDeal(raw.id, { ...raw, st: "offered", at: now(), signedAt: 0, until: 0, endedAt: 0, pmap: [], was: {} });
        if (!c3 || c3.writer !== from || c3.signer !== me() || !c3.clauses.length) return true;
        if (dealsMine().filter((x2) => x2.st === "offered").length >= MAX_OFFERS) return true;
        mine()[c3.id] = c3;
        save();
        changed();
        if (diceSigns(c3.id, from)) return true;
        note("" + who(from) + " offers you a Deed: \u201C" + c3.title + "\u201D. /deed deeds to read it in full, and sign it or turn it down.");
        return true;
      }
      case "deedAnswer": {
        const c3 = wrote()[id];
        if (m3.ok === true && id && (c3 ? c3.st === "draft" : tookBack.has(id))) {
          sendTo(from, "deedEnd", { id });
          return true;
        }
        if (!c3 || c3.st !== "offered" || c3.signer !== from) return true;
        if (m3.ok === true) {
          const t3 = now(), at3 = typeof m3.signedAt === "number" && Math.abs(m3.signedAt - t3) < 36e5 ? m3.signedAt : t3;
          c3.st = "signed";
          c3.signedAt = at3;
          c3.until = c3.mins ? at3 + c3.mins * 6e4 : 0;
          add(from, "deed", nameOf(from) + " signed your Deed \u201C" + c3.title + "\u201D (" + lengthWords(c3) + ")", true);
          note("" + who(from) + " signed your Deed \u201C" + c3.title + "\u201D.");
        } else {
          c3.st = "declined";
          c3.endedAt = now();
          add(from, "deed", nameOf(from) + " turned down your Deed \u201C" + c3.title + "\u201D", true);
          note("" + who(from) + " turned down your Deed \u201C" + c3.title + "\u201D.");
        }
        save();
        changed();
        return true;
      }
      case "deedKeep": {
        const raw = m3.c && typeof m3.c === "object" ? m3.c : null;
        if (!raw || typeof raw.id !== "string") return true;
        const have = mine()[raw.id];
        if (have) {
          if (have.writer !== from) return true;
          if (live(have)) {
            have.seen = now();
            save();
          } else if (have.st === "ended") sendTo(from, "deedEnded", { id: have.id, how: have.how });
          return true;
        }
        const c3 = cleanDeal(raw.id, { ...raw, st: "signed", at: now(), endedAt: 0, pmap: [], was: {} });
        if (!c3 || c3.writer !== from || c3.signer !== me() || !c3.signedAt) return true;
        if (!sealed(c3.id, from) || c3.until && now() >= c3.until) {
          sendTo(from, "deedGone", { id: c3.id });
          return true;
        }
        if (makePuns(c3).ok) {
          apply(c3, false);
          c3.seen = now();
          c3.told = true;
          mine()[c3.id] = c3;
          add(from, "deed", "the Deed \u201C" + c3.title + "\u201D came back from " + nameOf(from) + "'s copy, with its time served", true);
          note("Your Deed \u201C" + c3.title + "\u201D with " + who(from) + " is back: a wiped Deed doesn't end one. " + left(c3) + ".");
          save(true);
          changed();
        }
        return true;
      }
      case "deedWithdraw": {
        const c3 = mine()[id];
        if (!c3 || c3.st !== "offered" || c3.writer !== from) return true;
        delete mine()[id];
        save();
        changed();
        note("" + who(from) + " took back their offer: \u201C" + c3.title + "\u201D. Nothin' to sign there now.");
        return true;
      }
      case "deedEnd": {
        const c3 = mine()[id];
        if (!c3 || !mayEnd(c3, from)) return true;
        endDeal(id, from === c3.writer ? "writer" : c3.end === "farm" && (PROPRIETORS.includes(from) || from === BOT) ? "farm" : "keys", from);
        return true;
      }
      case "deedEnded":
      case "deedGone": {
        const c3 = wrote()[id];
        if (!c3 || c3.signer !== from || c3.st !== "signed" && c3.st !== "offered") return true;
        c3.st = "ended";
        c3.endedAt = now();
        c3.how = m3.type === "deedGone" ? "gone" : typeof m3.how === "string" ? str(m3.how, 20) : "";
        add(from, "deed", "your Deed \u201C" + c3.title + "\u201D with " + nameOf(from) + " ended: " + (HOW_WORDS[c3.how] || c3.how).replace(/^you /, "they ").replace(/^your /, "their "), true);
        note("Your Deed \u201C" + c3.title + "\u201D with " + who(from) + " is over: " + (HOW_WORDS[c3.how] || c3.how).replace(/^you /, "they ").replace(/^your /, "their ") + ".");
        save();
        changed();
        return true;
      }
      case "deedBroke": {
        const c3 = mine()[id];
        if (!c3 || !mayMark(c3, from)) return true;
        broke(c3, int(m3.n, 0, MAX_CLAUSES, -1), from);
        return true;
      }
      case "deedOutAsk": {
        const c3 = wrote()[id];
        if (c3 && c3.signer === from && c3.st === "signed") {
          note("" + who(from) + " asks to be let out of your Deed \u201C" + c3.title + "\u201D. /deed deeds to let them go.");
          add(from, "ask", nameOf(from) + " asked to be let out of \u201C" + c3.title + "\u201D", true);
        } else if (!c3) note("" + who(from) + " asks to be let out of their Deed \u201C" + str(m3.title, 60) + "\u201D. If you hold a key and it lets keyholders end it, their Deeds are on their page (/deed, then their name).");
        return true;
      }
      case "deedDealsAsk": {
        if (!may(from, "view") && !dealsMine().some((c3) => c3.writer === from)) {
          sendTo(from, "deedDeals", { no: true, why: "Their Deed doesn't let you see that." });
          return true;
        }
        sendTo(from, "deedDeals", { list: viewFor4(from).map((c3) => ({ ...terms(c3), st: c3.st, signedAt: c3.signedAt, until: c3.until, endedAt: c3.endedAt, how: c3.how })), end: viewFor4(from).filter((c3) => mayEnd(c3, from)).map((c3) => c3.id) });
        return true;
      }
      case "deedDeals": {
        const list3 = (Array.isArray(m3.list) ? m3.list : []).slice(0, 20).map((x2) => cleanDeal(String(x2.id || ""), x2)).filter((c3) => !!c3 && c3.signer === from);
        theirs6[from] = { at: now(), list: list3, no: m3.no === true, why: typeof m3.why === "string" ? str(m3.why, 120) : "" };
        changed();
        return true;
      }
    }
    return true;
  }
  function initDeeds() {
    cleanDeeds();
    whenDealLive((ct) => live(mine()[ct]));
    whenBound((pl2, how) => {
      if (pl2.ct && how === "early") {
        const c3 = mine()[pl2.ct];
        if (c3) broke(c3, pl2.cn || 0, c3.writer);
      }
    });
  }
  var pmapName = (c3, i4) => {
    const id = c3.pmap[i4], d3 = id ? punOf(id) : void 0;
    return d3 ? d3.name + " (" + summary(d3) + ")" : str(c3.puns[i4] && c3.puns[i4].name, 40) || String(c3.puns[i4] && c3.puns[i4].kind);
  };
  var _deeds = { mine, wrote, sealRead, sealWrite, kept, reset: () => {
    theirs6 = {};
    askedOut = {};
    tookBack.clear();
    for (const k3 of Object.keys(kept)) delete kept[k3];
  } };

  // deed/src/dicekit.ts
  var KIT_KEYS = ["up4", "up6", "up8", "up10", "max", "half", "third"];
  var isKit = (k3) => typeof k3 === "string" && KIT_KEYS.includes(k3);
  var isCut = (k3) => k3 === "half" || k3 === "third";
  var KIT_NAMES = {
    up4: "a d4 dice-up",
    up6: "a d6 dice-up",
    up8: "a d8 dice-up",
    up10: "a d10 dice-up",
    max: "a max roll",
    half: "a sabotage (half)",
    third: "a sabotage (a third)"
  };
  var KIT_SHORT = { up4: "+1d4", up6: "+1d6", up8: "+1d8", up10: "+1d10", max: "\u2B50 Max roll", half: "\u2702 Cut them \xBD", third: "\u2702 Cut them \u2153" };
  var KIT_ABOUT = {
    up4: "A d4 added to your roll, never past the die. It can save a 1.",
    up6: "A d6 added to your roll, never past the die.",
    up8: "A d8 added to your roll, never past the die.",
    up10: "A d10 added to your roll, never past the die.",
    max: "Your roll lands one under the die. Nothin' cuts it.",
    half: "Their next roll cut in half, rounded down.",
    third: "Their next roll cut to a third, rounded down."
  };
  var MONEY_PRICE = { up4: 20, up6: 30, up8: 40, up10: 50, max: 150, half: 40, third: 70 };
  var RIBBON_PRICE = { up4: 10, up6: 15, up8: 20, up10: 25, max: 60, half: 20, third: 35 };
  var KIT_MAX = 20;
  var CUT = 0.1;
  var onFarm2 = () => here(BOT);
  var cap = (s3) => s3.charAt(0).toUpperCase() + s3.slice(1);
  var none = () => ({ up4: 0, up6: 0, up8: 0, up10: 0, max: 0, half: 0, third: 0 });
  var farm = null;
  var askedAt4 = 0;
  var farmKit = () => farm;
  function askKit(force = false) {
    if (!onFarm2() || !force && Date.now() - askedAt4 < 3e4) return;
    askedAt4 = Date.now();
    sendTo(BOT, "deedDiceKitAsk", {});
  }
  function takeFarmKit(m3) {
    if (m3.from !== BOT) return "";
    const k3 = m3.kit && typeof m3.kit === "object" ? m3.kit : {}, p3 = m3.prices && typeof m3.prices === "object" ? m3.prices : {};
    const kit = none(), prices = { ...RIBBON_PRICE };
    for (const x2 of KIT_KEYS) {
      const n3 = Number(k3[x2]);
      if (isFinite(n3) && n3 > 0) kit[x2] = Math.min(99, Math.floor(n3));
      const q2 = Number(p3[x2]);
      if (isFinite(q2) && q2 >= 0) prices[x2] = Math.floor(q2);
    }
    const was = farm;
    farm = { books: m3.books === true, kit, ribbons: Math.max(0, Math.floor(Number(m3.ribbons) || 0)), prices, at: Date.now() };
    const no = oneLine(m3.no, 160);
    if (no) note("\u{1F3B2} " + no);
    else if (was) {
      for (const x2 of KIT_KEYS) if (kit[x2] > was.kit[x2]) note("\u{1F3B2} " + cap(KIT_NAMES[x2]) + " in your farm dice kit (" + kit[x2] + " now). " + farm.ribbons + " ribbons left.");
    }
    changed();
    return no;
  }
  function ownKit() {
    const o3 = none();
    let m3 = null;
    try {
      m3 = JSON.parse(String(memo("dice.kit") || "{}"));
    } catch (e3) {
      m3 = null;
    }
    if (m3 && typeof m3 === "object") for (const k3 of KIT_KEYS) {
      const n3 = Number(m3[k3]);
      if (isFinite(n3) && n3 > 0) o3[k3] = Math.min(KIT_MAX, Math.floor(n3));
    }
    return o3;
  }
  function putOwn(o3) {
    remember("dice.kit", JSON.stringify(o3));
    changed();
  }
  function takeOwn(k3) {
    const o3 = ownKit();
    if (!(o3[k3] > 0)) return false;
    o3[k3]--;
    putOwn(o3);
    return true;
  }
  var kitCount = (k3, farmGame) => farmGame ? farm && farm.kit[k3] || 0 : ownKit()[k3];
  function money() {
    const P4 = W.Player, n3 = P4 ? Number(P4.Money) : 0;
    return isFinite(n3) ? Math.floor(n3) : 0;
  }
  function moneyMove(n3) {
    const P4 = W.Player;
    n3 = Math.round(n3);
    if (!P4 || !isFinite(n3) || !n3 || money() + n3 < 0) return false;
    P4.Money = money() + n3;
    try {
      const sync3 = W.ServerPlayerSync;
      if (typeof sync3 === "function") sync3();
    } catch (e3) {
    }
    return true;
  }
  function buyKit(k3, farmBuy = onFarm2()) {
    if (!isKit(k3)) return "No such thing.";
    if (farmBuy) {
      if (!onFarm2()) return "The farm girl's not here to sell you one.";
      if (farm && !farm.books) return "The farm store's for folks on the farm's books.";
      if (farm && farm.ribbons < farm.prices[k3]) return "That's " + farm.prices[k3] + " ribbons, and you've " + farm.ribbons + ".";
      return sendTo(BOT, "deedDiceBuy", { k: k3 }) ? "" : "It didn't send.";
    }
    const p3 = MONEY_PRICE[k3], o3 = ownKit();
    if (o3[k3] >= KIT_MAX) return "You've " + KIT_MAX + " of those already.";
    if (money() < p3) return "That's $" + p3 + ", and you've $" + money() + ".";
    if (!moneyMove(-p3)) return "The money didn't move.";
    o3[k3]++;
    putOwn(o3);
    note("\u{1F3B2} " + cap(KIT_NAMES[k3]) + " in your dice kit (" + o3[k3] + " now), for $" + p3 + ".");
    return "";
  }
  function work(base, sides, mods, upRoll) {
    const w3 = { v: base, base };
    const cut = mods.find((m3) => isCut(m3.k)), up = mods.find((m3) => /^up/.test(m3.k)), max = mods.some((m3) => m3.k === "max");
    if (cut) {
      w3.cut = cut.k;
      w3.v = Math.max(1, Math.floor(w3.v / (cut.k === "half" ? 2 : 3)));
    }
    if (up) {
      const s3 = Number(up.k.slice(2)), add2 = upRoll(s3);
      w3.up = { s: s3, add: add2 };
      w3.v = Math.min(sides, w3.v + add2);
    }
    if (max) {
      w3.max = true;
      w3.v = sides > 2 ? sides - 1 : 2;
    }
    return w3;
  }
  function workedWords(w3, cutBy) {
    if (!w3.cut && !w3.up && !w3.max) return "";
    const bits = [];
    if (w3.cut || w3.up || w3.max) bits.push("the die said " + w3.base);
    if (w3.cut) bits.push("\u2702 " + cutBy + "'s sabotage cut it to " + (w3.cut === "half" ? "half" : "a third"));
    if (w3.up) bits.push("\u{1F3B2} a d" + w3.up.s + " dice-up added " + w3.up.add);
    if (w3.max) bits.push("\u2B50 a max roll set it to " + w3.v);
    return bits.join(", ");
  }

  // deed/src/dice.ts
  var K2 = [
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ];
  function sha256(text) {
    const bytes = Array.from(new TextEncoder().encode(text)), len = bytes.length * 8;
    bytes.push(128);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i4 = 7; i4 >= 0; i4--) bytes.push(i4 >= 4 ? 0 : len >>> i4 * 8 & 255);
    const H2 = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225], w3 = new Array(64);
    const r3 = (x2, n3) => x2 >>> n3 | x2 << 32 - n3;
    for (let o3 = 0; o3 < bytes.length; o3 += 64) {
      for (let i4 = 0; i4 < 16; i4++) w3[i4] = bytes[o3 + i4 * 4] << 24 | bytes[o3 + i4 * 4 + 1] << 16 | bytes[o3 + i4 * 4 + 2] << 8 | bytes[o3 + i4 * 4 + 3];
      for (let i4 = 16; i4 < 64; i4++) {
        const s0 = r3(w3[i4 - 15], 7) ^ r3(w3[i4 - 15], 18) ^ w3[i4 - 15] >>> 3, s1 = r3(w3[i4 - 2], 17) ^ r3(w3[i4 - 2], 19) ^ w3[i4 - 2] >>> 10;
        w3[i4] = w3[i4 - 16] + s0 + w3[i4 - 7] + s1 | 0;
      }
      let [a3, b2, c3, d3, e3, f4, g2, h4] = H2;
      for (let i4 = 0; i4 < 64; i4++) {
        const t1 = h4 + (r3(e3, 6) ^ r3(e3, 11) ^ r3(e3, 25)) + (e3 & f4 ^ ~e3 & g2) + K2[i4] + w3[i4] | 0, t22 = (r3(a3, 2) ^ r3(a3, 13) ^ r3(a3, 22)) + (a3 & b2 ^ a3 & c3 ^ b2 & c3) | 0;
        h4 = g2;
        g2 = f4;
        f4 = e3;
        e3 = d3 + t1 | 0;
        d3 = c3;
        c3 = b2;
        b2 = a3;
        a3 = t1 + t22 | 0;
      }
      H2[0] = H2[0] + a3 | 0;
      H2[1] = H2[1] + b2 | 0;
      H2[2] = H2[2] + c3 | 0;
      H2[3] = H2[3] + d3 | 0;
      H2[4] = H2[4] + e3 | 0;
      H2[5] = H2[5] + f4 | 0;
      H2[6] = H2[6] + g2 | 0;
      H2[7] = H2[7] + h4 | 0;
    }
    return H2.map((x2) => (x2 >>> 0).toString(16).padStart(8, "0")).join("");
  }
  function rnd(n3) {
    try {
      const c3 = W.crypto;
      if (c3 && c3.getRandomValues) {
        const a3 = new Uint32Array(1);
        c3.getRandomValues(a3);
        return a3[0] % n3;
      }
    } catch (e3) {
    }
    return Math.floor(Math.random() * n3);
  }
  var secret = () => Array.from({ length: 8 }, () => rnd(65536).toString(16).padStart(4, "0")).join("");
  var room = (text) => {
    if (W.ChatRoomData && typeof W.ServerSend === "function") sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
  };
  function readDice(spec) {
    const m3 = /^\s*(\d{0,2})\s*d\s*(\d{1,4})\s*(?:([+-])\s*(\d{1,4}))?\s*$/i.exec(spec || "");
    if (!m3) return null;
    const n3 = m3[1] ? Number(m3[1]) : 1, s3 = Number(m3[2]), plus = m3[3] ? (m3[3] === "-" ? -1 : 1) * Number(m3[4]) : 0;
    return n3 >= 1 && n3 <= 20 && s3 >= 2 && s3 <= 1e3 ? { n: n3, s: s3, plus } : null;
  }
  function rollDice(spec, out = true) {
    const d3 = readDice(spec);
    if (!d3) return null;
    const dice = Array.from({ length: d3.n }, () => 1 + rnd(d3.s)), total = dice.reduce((a3, b2) => a3 + b2, 0) + d3.plus;
    const name = d3.n + "d" + d3.s + (d3.plus ? (d3.plus > 0 ? "+" : "") + d3.plus : "");
    if (out) room("\u{1F3B2} " + myName() + " rolls " + name + ": " + (dice.length > 1 || d3.plus ? dice.join(" + ") + (d3.plus ? (d3.plus > 0 ? " + " : " \u2212 ") + Math.abs(d3.plus) : "") + " = " : "") + total);
    return { spec: name, dice, plus: d3.plus, total };
  }
  var STOCK = [
    ["ItemArms", "LeatherCuffs", "leather cuffs"],
    ["ItemMouth", "BallGag", "a ball gag"],
    ["ItemHead", "LeatherBlindfold", "a blindfold"],
    ["ItemFeet", "LeatherAnkleCuffs", "ankle cuffs"],
    ["ItemLegs", "LeatherLegCuffs", "leg cuffs"],
    ["ItemHands", "LeatherMittens", "mittens"],
    ["ItemNeck", "LeatherCollar", "a collar"],
    ["ItemBoots", "BalletHeels", "ballet heels"],
    ["ItemTorso", "LeatherHarness", "a harness"]
  ];
  var MAX_ROUNDS = 10;
  var START = 100;
  var clamp = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, Math.round(v3))) : d3;
  var MAKE_KINDS = ["item", "rule", "lines", "dose", "outfit", "curse", "shift"];
  var MAKE_KEYS = ["kind", "name", "mins", "tell", "group", "from", "asset", "craft", "ci", "cn", "code", "lock", "off", "rule", "rset", "text", "count", "quiet", "doses", "how", "every", "kinds", "empty", "strict", "shift"];
  var MAKE_MAX = 4e4;
  function cleanMake2(x2) {
    const o3 = x2 && typeof x2 === "object" ? x2 : null;
    if (!o3 || !MAKE_KINDS.includes(String(o3.kind))) return null;
    const out = {};
    for (const k3 of MAKE_KEYS) if (o3[k3] !== void 0 && o3[k3] !== null) out[k3] = o3[k3];
    if (typeof out.name === "string") out.name = oneLine(out.name, 40);
    try {
      const s3 = JSON.stringify(out);
      return s3.length > MAKE_MAX ? null : JSON.parse(s3);
    } catch (e3) {
      return null;
    }
  }
  function cleanStake(x2, house = false) {
    const o3 = x2 && typeof x2 === "object" ? x2 : {};
    const k3 = ["slots", "lines", "rule", "pun", "deed", "make"].includes(o3.k) ? o3.k : "slots";
    if (k3 === "lines") return { k: k3, text: oneLine(o3.text, 120) || "I lost at dice", n: clamp(o3.n, 1, 30, 5) };
    if (k3 === "rule" && typeof o3.rule === "string" && defOf(o3.rule)) return { k: k3, rule: o3.rule, mins: clamp(o3.mins, 5, 240, 30) };
    if (k3 === "pun" && typeof o3.pid === "string" && /^[a-z0-9]{4,16}$/.test(o3.pid)) return { k: k3, pid: o3.pid, label: oneLine(o3.label, 60) };
    if (k3 === "deed" && !house && typeof o3.did === "string" && /^d[a-z0-9]{8}$/.test(o3.did)) return { k: k3, did: o3.did, label: oneLine(o3.label, 80) };
    if (k3 === "make") {
      const m3 = cleanMake2(o3.m);
      if (m3) return { k: k3, m: m3, label: oneLine(o3.label || m3.name, 60) };
    }
    return { k: "slots", n: clamp(o3.n, 1, 5, 1), mins: clamp(o3.mins, 5, 240, 15) };
  }
  var ladder = (rounds, list3, climb, house = false) => Array.from({ length: rounds }, (_2, i4) => Array.isArray(list3) && list3[i4] ? cleanStake(list3[i4], house) : { k: "slots", n: climb ? Math.min(5, i4 + 1) : 1, mins: 15 });
  function makeWords2(m3) {
    if (!m3) return "somethin' made for it";
    const k3 = String(m3.kind), nm = typeof m3.name === "string" && m3.name && m3.name !== KIND_NAMES[k3] ? "\u201C" + m3.name + "\u201D: " : "", mm = Number(m3.mins) || 0;
    const len = k3 === "lines" || k3 === "dose" || k3 === "shift" ? "" : ", " + mins2(mm);
    const slot = typeof m3.group === "string" ? " (" + m3.group.replace(/^Item/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase() + ")" : "";
    const craft = m3.craft && typeof m3.craft === "object" ? String(m3.craft.Name || "") : "";
    const piece = m3.from === "craft" ? craft || "a craft" : m3.from === "theirs" ? String(m3.cn || "") || "one of their own crafts" : m3.from === "worn" ? "what's on there now" : m3.from === "code" ? "a piece from an outfit code" : String(m3.asset || "a piece");
    let what2 = KIND_NAMES[k3] || "a punishment";
    if (k3 === "item") what2 = piece + slot + (m3.lock ? ", locked" : "");
    if (k3 === "outfit") what2 = "an outfit put on" + (m3.lock ? ", locked" : "");
    if (k3 === "curse") what2 = "a curse laid on" + (m3.from === "code" ? " an outfit" : m3.from === "now" || !m3.from ? " what's worn" : " " + piece + slot);
    if (k3 === "rule") what2 = "\u201C" + (defOf(String(m3.rule || "")) || { name: "a rule" }).name + "\u201D forced on" + (m3.rset ? ", set its own way" : "");
    if (k3 === "lines") what2 = "write \u201C" + oneLine(m3.text, 80) + "\u201D \xD7" + clamp(m3.count, 1, 100, 10);
    if (k3 === "shift") {
      const s3 = m3.shift || {};
      what2 = "a " + mins2(clamp(s3.mins, 15, 720, 60)) + " shift owed" + (s3.kind === "drone" ? " as a drone" : s3.kind === "hand" ? " as a farmhand" : "");
    }
    if (k3 === "dose") {
      const d3 = Array.isArray(m3.doses) ? m3.doses.map((x2) => String(x2 && (x2.name || x2.id) || "")).filter(Boolean) : [];
      what2 = "a dose: " + (d3.join(", ") || "the Dispensary's");
    }
    return nm + what2 + len;
  }
  function stakeWords(s3) {
    switch (s3.k) {
      case "slots":
        return (s3.n === 1 ? "a restraint" : s3.n + " restraints") + " for " + s3.mins + " min";
      case "lines":
        return "write \u201C" + s3.text + "\u201D \xD7" + s3.n;
      case "rule":
        return "\u201C" + (defOf(s3.rule) || { name: s3.rule }).name + "\u201D for " + s3.mins + " min";
      case "pun":
        return "\u201C" + (s3.label || "a punishment") + "\u201D";
      case "deed":
        return "sign the Deed \u201C" + (s3.label || "a Deed") + "\u201D";
      case "make":
        return "\u{1F528} " + makeWords2(s3.m);
    }
  }
  var DEFAULT = { k: "slots", n: 1, mins: 15 };
  var pick = (a3) => a3[rnd(a3.length)];
  var fill = (s3, v3) => s3.replace(/\{(\w+)\}/g, (_2, k3) => String(v3[k3] !== void 0 ? v3[k3] : ""));
  var roundsWord = (n3) => n3 === 1 ? "one round" : n3 + " rounds";
  var OPEN = [
    "\u{1F3B2}\u2694\uFE0F SUPER DICE! {a} squares up to {b}: {rounds}, 1d100 to open. Whoever rolls a 1 goes down and pays. {f} rolls first.",
    "\u{1F3B2}\u2694\uFE0F The ring's open! {a} and {b} face off over the dice, {rounds}. {f} shakes the die first, and the loser pays up.",
    "\u{1F3B2}\u2694\uFE0F {a} versus {b}, {rounds} of super dice. Somebody's endin' this on their knees. {f} rolls first.",
    "\u{1F3B2}\u2694\uFE0F Stakes are set and nobody's backin' down: {a} against {b}, {rounds}. {f} rolls first."
  ];
  var LOW = [
    "{n} rolls 1d{s}: {v}! That's a mean little die for {o}: one bad roll from goin' down.",
    "{n} rolls 1d{s}: {v}, and grins. {o} has to roll a d{v} now, and it shows.",
    "{n} rolls 1d{s}: {v}! {o}'s knees go weak at the sight of that d{v}.",
    "{n} rolls 1d{s}: {v}, and blows {o} a kiss. Good luck with that d{v}, pet."
  ];
  var SMALL = [
    "{n} rolls 1d{s}: {v}. The screws turn: {o} rolls a d{v} next.",
    "{n} rolls 1d{s}: {v}, and licks their lips. {o}'s up: d{v}.",
    "{n} rolls 1d{s}: {v}. {o} swallows hard: d{v} next.",
    "{n} rolls 1d{s}: {v}, and leans in close. Your d{v}, {o}."
  ];
  var MID = [
    "{n} rolls 1d{s}: {v}. {o}'s up: d{v}.",
    "{n} rolls 1d{s}: {v}. The die goes to {o}: d{v}.",
    "{n} rolls 1d{s}: {v}. Over to {o}, d{v}, and no pressure.",
    "{n} rolls 1d{s}: {v}. {o} gets a d{v}, and a long look."
  ];
  var BIG = [
    "{n} rolls 1d{s}: {v}. Barely a scratch: {o} gets a roomy d{v}.",
    "{n} rolls 1d{s}: {v}, and pouts. {o} gets off easy with a d{v}.",
    "{n} rolls 1d{s}: {v}. Plenty of slack for {o}: d{v} next."
  ];
  var DOWN = [
    "\u{1F4A5} {n} rolls 1d{s}: ONE! Down they go. {w} takes round {r}, and {n} pays: {f}.",
    "\u{1F4A5} A one! {n} crumples, and {w} takes round {r}. {n}'s forfeit: {f}.",
    "\u{1F4A5} {n} rolls 1d{s}: 1. Caught! {w} takes round {r}, and {n} pays up: {f}.",
    "\u{1F4A5} {n} rolls a 1 off a d{s} and goes weak at the knees. Round {r} to {w}. Forfeit: {f}."
  ];
  var WIN = [
    "\u{1F3C6} Match! {w} beats {l}, {x} to {y}. {l} pays up, every forfeit.",
    "\u{1F3C6} {w} takes the match, {x} to {y}. {l} can thank the dice later.",
    "\u{1F3C6} It's over: {w} wins, {x} rounds to {y}. {l}'s got some payin' to do."
  ];
  var DRAW = ["\u{1F3B2} A draw, {x} all. Everybody pays somethin'."];
  var FREE_WIN = ["\u{1F3C6} Match! {w} beats {l}, {x} to {y}. Free play: braggin' rights, and nothin' else.", "\u{1F3C6} {w} takes the match, {x} to {y}, just for the fun of it. {l} owes nothin' but a rematch."];
  var FREE_DRAW = ["\u{1F3B2} A draw, {x} all, and nothin' on it. Again?"];
  var HARD_WIN = ["\u{1F3C6} HARD MODE! {w} beats {l}, {x} to {y}, and {l} pays every round's forfeit, the ones they won too.", "\u{1F3C6} It's over, and it's hard mode: {w} wins {x} to {y}. {l} pays for every round, all of it."];
  var PRIDE = "nothin' but their pride";
  var MODES_FROM = "0.31.0";
  function verAtLeast(v3, want) {
    const a3 = String(v3 || "").split(".").map((x2) => parseInt(x2, 10) || 0), b2 = want.split(".").map((x2) => parseInt(x2, 10) || 0);
    for (let i4 = 0; i4 < 3; i4++) {
      if ((a3[i4] || 0) !== (b2[i4] || 0)) return (a3[i4] || 0) > (b2[i4] || 0);
    }
    return true;
  }
  var modeOf = (g2) => g2.free ? "free" : g2.hard ? "hard" : void 0;
  var LATE = "\u23F3 {n} took their sweet time, so the dice rolled themselves. ";
  var START_SUB = ["Dice in hand. Nobody wants to be the one on their knees.", "Whoever rolls a 1 pays.", "Stakes are set. Ready those knees.", "One die, two nerves, and somebody's payin'."];
  var HOUSE_OPEN = [
    "\u{1F3B2}\u2694\uFE0F {n} sits down to super dice against the house for their punishment, \u201C{p}\u201D: {rounds}. Every round they lose costs them. {n} rolls first.",
    "\u{1F3B2}\u2694\uFE0F The house deals {n} in: {rounds} of super dice for \u201C{p}\u201D. A 1 and they pay; beat the house and they slip free. {n} rolls first."
  ];
  var HOUSE_ROLL = [
    "The house rolls 1d{s}: {v}. {o} gets a d{v}.",
    "The house rolls 1d{s}: {v}, cold as you like. {o}'s up: d{v}.",
    "The house rolls 1d{s}: {v}. A d{v} for {o}, and the house waits."
  ];
  var HOUSE_LOW = [
    "The house rolls 1d{s}: {v}. A nasty little d{v} for {o}.",
    "The house rolls 1d{s}: {v}, and {o} goes pale: d{v}."
  ];
  var HOUSE_ME = [
    "{n} rolls 1d{s} against the house: {v}. The house rolls a d{v} next.",
    "{n} rolls 1d{s}: {v}. Over to the house: d{v}."
  ];
  var HOUSE_DOWN_ME = [
    "\u{1F4A5} {n} rolls a 1 against the house! Round {r} lost, and they pay: {f}.",
    "\u{1F4A5} A one! The house takes round {r} off {n}. Forfeit: {f}."
  ];
  var HOUSE_DOWN_IT = [
    "\u{1F4A5} The house rolls a 1! {n} slips free of round {r}.",
    "\u{1F4A5} The house goes bust on a d{s}: round {r} to {n}, no forfeit."
  ];
  function rollLine(n3, o3, s3, v3) {
    return fill(pick(v3 <= 3 ? LOW : v3 <= Math.max(10, s3 / 4) ? SMALL : v3 > s3 * 0.75 ? BIG : MID), { n: n3, o: o3, s: s3, v: v3 });
  }
  var games = {};
  var allGames = () => Object.values(games).sort((a3, b2) => b2.at - a3.at);
  var gameWith = (mn) => allGames().find((g2) => g2.them === mn && g2.st !== "done" && g2.st !== "off");
  var other = (s3) => s3 === "a" ? "b" : "a";
  var starter = (r3) => r3 % 2 === 1 ? "a" : "b";
  var rollAt = (seed, r3, i4, sides) => 1 + parseInt(sha256(seed + ":" + r3 + ":" + i4).slice(0, 8), 16) % sides;
  var turnOf = (g2) => g2.i % 2 === 0 ? starter(g2.r) : other(starter(g2.r));
  var newG = () => "g" + secret().slice(0, 10);
  var kitFresh = (farm2, rib) => ({ kitOk: true, farm: farm2, rib, pend: { a: [], b: [] }, uses: [], using: 0 });
  var ribWords = (g2) => !g2.rib ? "" : g2.farm ? "the winner takes a tenth of the loser's ribbons" : "the winner takes a tenth of the loser's money";
  var autoDefault = () => memo("dice.auto") === true;
  var watchDuels = () => memo("dice.watch") !== false;
  function setWatch(on2) {
    remember("dice.watch", on2);
    if (!on2) {
      const c3 = duelNow();
      if (c3 && !games[c3.g] && !houses[c3.g]) duelHide();
    }
    changed();
  }
  var AUTO_AFTER = 10 * 6e4;
  function _autoAfter(ms) {
    AUTO_AFTER = ms;
  }
  function challenge(mn, rounds, take, climb, auto = autoDefault(), rib = false, free = false, hard = false) {
    if (!isMember(mn) || mn === me()) return "Somebody else.";
    if (!here(mn) || !runsDeed(mn)) return "They need to be here, with the Deed.";
    if (rankOf(mn) === "blocked") return "Not somebody on your blacklist.";
    if (gameWith(mn)) return "You've a game with them already.";
    if ((free || hard) && !verAtLeast(deedVer(mn), MODES_FROM)) return "Their Deed's too old for " + (free ? "free play" : "hard mode") + ": they need " + MODES_FROM + " or newer.";
    if (free) {
      rib = false;
      hard = false;
    }
    const n3 = clamp(rounds, 1, MAX_ROUNDS, 1), sec = secret(), stakes = free ? [] : ladder(n3, take, climb);
    if (JSON.stringify(stakes).length > MAKE_MAX) return "That's too much to send: fewer outfit codes in the stakes.";
    const g2 = {
      g: newG(),
      side: "a",
      them: mn,
      rounds: n3,
      pay: [],
      take: stakes,
      st: "asked",
      sec,
      com: sha256(sec),
      tcom: "",
      tsec: "",
      seed: "",
      r: 1,
      i: 0,
      sides: START,
      won: 0,
      lost: 0,
      rolls: [],
      at: now(),
      why: "",
      wait: 0,
      auto: !!auto,
      ...kitFresh(onFarm2(), !!rib),
      free: !!free,
      hard: !!hard
    };
    if (!sendTo(mn, "deedDiceAsk", { g: g2.g, rounds: n3, stakes: g2.take, com: g2.com, kit: 1, farm: g2.farm, rib: g2.rib, modes: 1, free: g2.free ? 1 : 0, hard: g2.hard ? 1 : 0 })) return "It didn't send.";
    games[g2.g] = g2;
    remember("dice.auto", !!auto);
    changed();
    return "";
  }
  function accept(id, take, climb, auto = autoDefault()) {
    const g2 = games[id];
    if (!g2 || g2.side !== "b" || g2.st !== "offered") return "There's no such game waitin'.";
    const stakes = g2.free ? [] : ladder(g2.rounds, take, climb);
    if (JSON.stringify(stakes).length > MAKE_MAX) return "That's too much to send: fewer outfit codes in the stakes.";
    g2.take = stakes;
    g2.sec = secret();
    g2.com = sha256(g2.sec);
    g2.st = "ready";
    g2.at = now();
    g2.wait = Date.now();
    g2.auto = !!auto;
    sendTo(g2.them, "deedDiceYes", { g: g2.g, stakes: g2.take, com: g2.com, kit: g2.kitOk ? 1 : 0, farm: g2.farm, modes: 1, free: g2.free ? 1 : 0, hard: g2.hard ? 1 : 0 });
    remember("dice.auto", !!auto);
    changed();
    return "";
  }
  function go2(id) {
    const g2 = games[id];
    if (!g2 || g2.side !== "a" || g2.st !== "ready") return "There's nothin' to roll yet.";
    g2.st = "go";
    g2.wait = Date.now();
    sendTo(g2.them, "deedDiceGo", { g: g2.g, sec: g2.sec });
    add(g2.them, "dice", "cast the dice with " + nameOf(g2.them) + ": " + g2.rounds + " round" + (g2.rounds === 1 ? "" : "s") + " of super dice" + (g2.free ? ", free play" : g2.hard ? ", hard mode" : ""), true);
    changed();
    return "";
  }
  function backOut(id, why = "backed out") {
    const g2 = games[id];
    if (!g2 || g2.st === "done" || g2.st === "off") return false;
    const cast = g2.st === "go" || g2.st === "playing";
    g2.st = "off";
    g2.why = why;
    clearTimeout(timers[g2.g]);
    sendTo(g2.them, "deedDiceNo", { g: g2.g, why });
    if (cast) add(g2.them, "dice", "walked away from the dice with " + nameOf(g2.them) + " (" + why + ")", true);
    duelHide(g2.g);
    changed();
    return true;
  }
  function setAuto(on2, id) {
    remember("dice.auto", on2);
    for (const g2 of allGames()) if ((!id || g2.g === id) && g2.st !== "done" && g2.st !== "off") {
      g2.auto = on2;
      if (g2.st === "playing") next(g2);
    }
    for (const x2 of allHouses()) if ((!id || x2.id === id) && x2.st === "playing") {
      x2.auto = on2;
      hNext(x2);
    }
    changed();
  }
  function sidesOf(g2) {
    const inRound = g2.rolls.filter((x2) => x2.r === g2.r);
    const dieOf = (s3) => {
      for (let k3 = inRound.length - 1; k3 >= 0; k3--) if (inRound[k3].by !== s3) return inRound[k3].v;
      return START;
    };
    const mk = (s3) => ({ mn: s3 === g2.side ? me() : g2.them, name: s3 === g2.side ? myName() : nameOf(g2.them), nerve: dieOf(s3), won: s3 === g2.side ? g2.won : g2.lost });
    return { a: mk("a"), b: mk("b") };
  }
  function emit(g2, kind, by, sides, n3, banner, sub, out, nx, nxs) {
    const s3 = sidesOf(g2);
    if (kind === "down") {
      if (by === s3.a.mn) s3.a.nerve = 0;
      else s3.b.nerve = 0;
    }
    const ev = {
      g: g2.g,
      kind,
      a: s3.a,
      b: s3.b,
      r: g2.r,
      rounds: g2.rounds,
      by,
      sides,
      n: n3,
      mode: modeOf(g2),
      next: nx !== void 0 ? nx : g2.st === "playing" ? turnOf(g2) === g2.side ? me() : g2.them : 0,
      nextSides: nxs !== void 0 ? nxs : g2.sides,
      banner: oneLine(banner, 120),
      sub: oneLine(sub, 160)
    };
    try {
      duelShow(ev, true);
    } catch (e3) {
    }
    if (out) sendRoom("deedDiceShow", { ev });
  }
  function reshow(id) {
    duelOpen(id);
    const g2 = games[id];
    if (g2 && (g2.st === "playing" || g2.st === "done")) emit(g2, g2.st === "done" ? "over" : "start", 0, 0, 0, g2.st === "done" ? "Over" : "Round " + g2.r, "You " + g2.won + ", them " + g2.lost + ".", false);
    const x2 = houses[id];
    if (x2 && (x2.st === "playing" || x2.st === "done")) hEmit(x2, x2.st === "done" ? "over" : "start", 0, 0, 0, x2.st === "done" ? "Over" : "Round " + x2.r, "You " + x2.won + ", the house " + x2.lost + ".", false);
  }
  function begin(g2) {
    g2.seed = sha256(g2.side === "a" ? g2.sec + g2.tsec : g2.tsec + g2.sec);
    g2.st = "playing";
    g2.r = 1;
    g2.i = 0;
    g2.sides = START;
    g2.wait = Date.now();
    g2.downs = [];
    const first = starter(1) === g2.side ? myName() : nameOf(g2.them), a3 = g2.side === "a" ? myName() : nameOf(g2.them), b2 = g2.side === "a" ? nameOf(g2.them) : myName();
    const modeLine = g2.free ? " Free play: nothin' on it but pride, and the dice kit's on the house." : g2.hard ? " HARD MODE: whoever loses the match pays for every round." : "";
    if (g2.side === "a") room(fill(pick(OPEN), { a: a3, b: b2, rounds: roundsWord(g2.rounds), f: first }) + modeLine);
    emit(g2, "start", 0, 0, 0, "ROUND 1", (g2.free ? "Free play. " : g2.hard ? "Hard mode. " : "") + pick(START_SUB) + " " + first + " rolls first.", g2.side === "a");
    next(g2);
  }
  var timers = {};
  function next(g2) {
    if (g2.st !== "playing") return;
    if (turnOf(g2) !== g2.side) {
      g2.wait = Date.now();
      return;
    }
    clearTimeout(timers[g2.g]);
    const gap = g2.i === 0 && g2.r > 1 ? ROLL_GAP * 2 : ROLL_GAP;
    timers[g2.g] = setTimeout(() => rollMine(g2, !g2.auto), g2.auto ? gap : AUTO_AFTER);
    if (!g2.auto && !g2.told) {
      g2.told = true;
      note("\u{1F3B2} Your roll. Roll when you're ready, and tease them all you like meanwhile: the Roll button on the duel, /deed roll, or the \u{1F3B2} Dice page. Left 10 minutes, the dice roll themselves.");
    }
  }
  var ROLL_GAP = 2200;
  function _gap(ms) {
    ROLL_GAP = ms;
  }
  function rollMine(g2, late = false) {
    if (g2.st !== "playing" || turnOf(g2) !== g2.side) return false;
    if (g2.using) {
      if (Date.now() - g2.using < USE_WAIT) {
        clearTimeout(timers[g2.g]);
        timers[g2.g] = setTimeout(() => rollMine(g2, late), 600);
        return false;
      }
      g2.using = 0;
      note("\u{1F3B2} The farm didn't answer, so nothin' was spent.");
    }
    clearTimeout(timers[g2.g]);
    const w3 = worked(g2, g2.side), mods = g2.pend[g2.side].map((x2) => x2.u);
    sendTo(g2.them, "deedDiceRoll", { g: g2.g, r: g2.r, i: g2.i, n: w3.v, mods });
    g2.pend[g2.side] = [];
    rolled(g2, g2.side, w3.v, late, workedWords(w3, nameOf(g2.them)));
    return true;
  }
  var USE_WAIT = 1e4;
  function _useWait(ms) {
    USE_WAIT = ms;
  }
  var worked = (g2, by) => work(rollAt(g2.seed, g2.r, g2.i, g2.sides), g2.sides, g2.pend[by], (s3) => rollAt(g2.seed + ":up", g2.r, g2.i, s3));
  var KIT_LINES = {
    up: ["\u{1F3B2} {n} slaps down {k}! Their next roll gets a little help, never past the die.", "\u{1F3B2} {n} buys their luck: {k}, riding on the next roll."],
    max: ["\u2B50 {n} cracks open a MAX ROLL! Their next roll lands one under the die, and nothin' cuts it.", "\u2B50 {n} pays dear for a max roll. {o} watches their chances shrink."],
    cut: ["\u2702 {n} sabotages {o}! Their next roll gets cut {c}.", "\u2702 Dirty dice: {n} rigs {o}'s next roll, cut {c}."]
  };
  var kitLine = (k3, n3, o3) => fill(pick(KIT_LINES[isCut(k3) ? "cut" : k3 === "max" ? "max" : "up"]), { n: n3, o: o3, k: KIT_NAMES[k3], c: k3 === "half" ? "in half" : "to a third" });
  function useKit(id, k3) {
    if (!isKit(k3)) return "No such thing.";
    const g2 = games[id], x2 = houses[id];
    if (!g2 && !x2) return "There's no such game.";
    if (g2 && (g2.st !== "playing" || turnOf(g2) !== g2.side)) return "Only on your turn, before you roll.";
    if (x2 && (x2.st !== "playing" || !houseMine(x2))) return "Only on your turn, before you roll.";
    if (g2 && !g2.kitOk) return "Their Deed's too old for the dice kit.";
    if (g2 ? g2.using : x2.using) return "Waitin' on the last one.";
    const mineP = g2 ? g2.pend[g2.side] : x2.pend.me, theirP = g2 ? g2.pend[other(g2.side)] : x2.pend.house, meS = g2 ? g2.side : "a";
    if (!isCut(k3) && mineP.some((m3) => !isCut(m3.k))) return "One dice-up or max roll a roll.";
    if (isCut(k3) && theirP.some((m3) => isCut(m3.k) && m3.by === meS)) return "One sabotage on their next roll's plenty.";
    const farm2 = g2 ? g2.farm : onFarm2(), u4 = secret().slice(0, 8);
    if (g2 && g2.free) {
      sendTo(g2.them, "deedDiceUsed", { g: id, mn: me(), them: g2.them, k: k3, u: u4 });
      used(g2, g2.side, k3, u4);
      return "";
    }
    if (farm2) {
      if (!onFarm2()) return "The farm girl's not here to take your ribbons.";
      if (kitCount(k3, true) <= 0) return "You've none of those in your farm dice kit.";
      if (!sendTo(BOT, "deedDiceUse", { g: id, them: g2 ? g2.them : 0, k: k3, u: u4 })) return "It didn't send.";
      if (g2) {
        g2.using = Date.now();
        clearTimeout(timers[g2.g]);
      } else {
        x2.using = Date.now();
        clearTimeout(hTimers[x2.id]);
      }
      changed();
      return "";
    }
    if (!takeOwn(k3)) return "You've none of those in your dice kit.";
    if (g2) {
      sendTo(g2.them, "deedDiceUsed", { g: id, mn: me(), them: g2.them, k: k3, u: u4 });
      used(g2, g2.side, k3, u4);
    } else hUsed(x2, k3, u4);
    return "";
  }
  function used(g2, by, k3, u4) {
    if (g2.uses.includes(u4)) return;
    g2.uses.push(u4);
    if (g2.uses.length > 60) g2.uses.shift();
    g2.pend[isCut(k3) ? other(by) : by].push({ k: k3, u: u4, by });
    const mine3 = by === g2.side, n3 = mine3 ? myName() : nameOf(g2.them), o3 = mine3 ? nameOf(g2.them) : myName();
    if (mine3) {
      g2.using = 0;
      room(kitLine(k3, n3, o3));
    }
    emit(g2, "kit", mine3 ? me() : g2.them, 0, 0, (isCut(k3) ? "\u2702 " : k3 === "max" ? "\u2B50 " : "\u{1F3B2} ") + n3 + " uses " + KIT_NAMES[k3] + "!", isCut(k3) ? o3 + "'s next roll gets cut " + (k3 === "half" ? "in half" : "to a third") : n3 + "'s next roll gets " + (k3 === "max" ? "a max roll" : "a little help"), mine3);
    changed();
    if (g2.held) {
      const hm3 = g2.held.m;
      g2.held = void 0;
      onDiceMsg(hm3);
    } else next(g2);
  }
  function rolled(g2, by, v3, late = false, extra = "") {
    const sides = g2.sides, mine3 = by === g2.side;
    g2.rolls.push({ r: g2.r, i: g2.i, by, sides, v: v3 });
    if (g2.rolls.length > 400) g2.rolls.splice(0, g2.rolls.length - 400);
    const rn = mine3 ? myName() : nameOf(g2.them), on2 = mine3 ? nameOf(g2.them) : myName(), rmn = mine3 ? me() : g2.them;
    if (v3 !== 1) {
      g2.sides = v3;
      g2.i++;
      if (mine3) room((late ? fill(LATE, { n: rn }) : "") + rollLine(rn, on2, sides, v3) + (extra ? " \xB7 " + extra + "." : ""));
      emit(g2, "roll", rmn, sides, v3, rn + " rolls " + v3 + "!", (extra ? extra + " \xB7 " : "") + on2 + "'s turn: 1d" + v3, mine3);
      changed();
      next(g2);
      return;
    }
    const r3 = g2.r, stake = (mine3 ? g2.pay[r3 - 1] : g2.take[r3 - 1]) || DEFAULT, more = r3 < g2.rounds;
    if (mine3) g2.lost++;
    else g2.won++;
    (g2.downs = g2.downs || [])[r3 - 1] = by;
    const f22 = more ? starter(r3 + 1) === g2.side ? myName() : nameOf(g2.them) : "", f2mn = more ? starter(r3 + 1) === g2.side ? me() : g2.them : 0;
    const fw = g2.free ? PRIDE : g2.hard ? stakeWords(stake) + ", if they lose the match" : stakeWords(stake);
    if (mine3) room((late ? fill(LATE, { n: rn }) : "") + (extra ? extra + ". " : "") + fill(pick(DOWN), { n: rn, w: on2, s: sides, r: r3, f: fw }) + (more ? " Round " + (r3 + 1) + ": " + f22 + " rolls first." : ""));
    emit(g2, "down", rmn, sides, 1, "\u{1F4A5} " + rn + " goes down!", (g2.free ? "Free play: nothin' owed" : g2.hard ? "Hard mode: every forfeit waits for the match's loser" : "Forfeit: " + stakeWords(stake)) + (more ? " \xB7 round " + (r3 + 1) + ", " + f22 + " rolls first" : ""), mine3, f2mn, more ? START : 0);
    if (!g2.free && !g2.hard) {
      if (mine3) pay(g2, r3);
      else collect(g2, r3);
    }
    if (!more) {
      finish2(g2);
      return;
    }
    g2.r++;
    g2.i = 0;
    g2.sides = START;
    changed();
    next(g2);
  }
  function finish2(g2) {
    g2.st = "done";
    g2.at = now();
    clearTimeout(timers[g2.g]);
    const iWon = g2.won > g2.lost, draw3 = g2.won === g2.lost, w3 = iWon ? myName() : nameOf(g2.them), l3 = iWon ? nameOf(g2.them) : myName(), x2 = Math.max(g2.won, g2.lost), y3 = Math.min(g2.won, g2.lost);
    add(g2.them, "dice", "super dice with " + nameOf(g2.them) + (g2.free ? ", free play" : g2.hard ? ", hard mode" : "") + ": you won " + g2.won + ", lost " + g2.lost, true);
    note("\u{1F3B2} Super dice over: you won " + g2.won + " round" + (g2.won === 1 ? "" : "s") + " and lost " + g2.lost + "." + (g2.free ? " Free play: nothin' owed." : ""));
    if (g2.side === "a") room(fill(pick(g2.free ? draw3 ? FREE_DRAW : FREE_WIN : draw3 ? DRAW : g2.hard ? HARD_WIN : WIN), { w: w3, l: l3, x: x2, y: y3 }));
    if (g2.hard && !g2.free) {
      for (let r3 = 1; r3 <= g2.rounds; r3++) {
        const iPay = draw3 ? (g2.downs || [])[r3 - 1] === g2.side : !iWon, theyPay = draw3 ? (g2.downs || [])[r3 - 1] === other(g2.side) : iWon;
        if (iPay) pay(g2, r3, true);
        else if (theyPay) collect(g2, r3, true);
      }
    }
    if (g2.rib && !g2.free && !draw3) {
      const a3 = g2.side === "a" ? me() : g2.them, b2 = g2.side === "a" ? g2.them : me();
      if (g2.farm) sendTo(BOT, "deedDiceResult", { g: g2.g, a: a3, b: b2, w: iWon ? me() : g2.them });
      else if (!iWon) {
        const n3 = Math.floor(money() * CUT);
        if (n3 > 0 && moneyMove(-n3)) {
          sendTo(g2.them, "deedDicePaid", { g: g2.g, n: n3 });
          note("\u{1F4B0} $" + n3 + ", a tenth of your money, goes to " + nameOf(g2.them) + ".");
          add(g2.them, "dice", "paid $" + n3 + " to " + nameOf(g2.them) + " for losin' at super dice", true);
        } else {
          sendTo(g2.them, "deedDicePaid", { g: g2.g, n: 0 });
          note("\u{1F4B0} Your purse is too light to spare " + nameOf(g2.them) + " anythin'.");
        }
      }
    }
    setTimeout(() => emit(g2, "over", 0, 0, 0, draw3 ? "A DRAW!" : "\u{1F3C6} " + w3 + " WINS!", x2 + " rounds to " + y3 + (g2.free ? ", free play" : draw3 ? "" : g2.hard ? ": " + l3 + " pays for every round" : ": " + l3 + " pays up"), g2.side === "a", 0, 0), 3500);
    changed();
  }
  function pay(g2, r3, hard = false) {
    const s3 = g2.pay[r3 - 1] || DEFAULT, by = g2.them, why = hard ? "lost a hard-mode match of super dice to " + nameOf(by) + ", round " + r3 + "'s forfeit" : "lost round " + r3 + " of super dice to " + nameOf(by);
    const got = applyStake(s3, by, why);
    note("\u{1F3B2} " + (hard ? "Hard mode, round " + r3 + "'s forfeit" : "You lost round " + r3) + ": " + (got || "you pay " + stakeWords(s3)) + ".");
    add(by, "dice", why + ": " + stakeWords(s3), true);
  }
  function collect(g2, r3, hard = false) {
    const s3 = g2.take[r3 - 1];
    note("\u{1F3B2} " + (hard ? "Hard mode, round " + r3 + "'s forfeit" : "You won round " + r3) + ": " + nameOf(g2.them) + " pays " + (s3 ? stakeWords(s3) : "a restraint") + ".");
    if (s3 && s3.k === "deed" && s3.did) {
      const w3 = offer(s3.did, g2.them);
      if (w3) note("\u{1F3B2} Your Deed didn't go to them: " + w3);
    }
  }
  var PUN_WORDS = {
    never: "that's one of your limits",
    limited: "a rule you've limited, and they haven't the say-so for those",
    nodisp: "the Dispensary isn't here",
    nodose: "the Dispensary has no dose like that",
    who: "they're not on your Dispensary's list of who can dose you",
    instant: "that dose can't drip",
    nocraft: "that craft didn't come through",
    nocode: "that outfit code didn't read",
    unknown: "this game hasn't that piece",
    empty: "there was nothin' there",
    full: "you've too many punishments already",
    heavy: "too many big outfits already"
  };
  function applyStake(s3, by, why) {
    const made = (m3) => {
      const r3 = putPun(by, m3, "");
      if (r3.why || !r3.id) return "it couldn't be put on (" + (PUN_WORDS[r3.why || ""] || r3.why || "?") + ")";
      remember("dice.made", [String(memo("dice.made") || ""), r3.id].filter((x2) => x2).join(",").slice(-2e3));
      return startPun(r3.id, why, "stack", by) || "";
    };
    switch (s3.k) {
      case "slots": {
        const P4 = W.Player, out = [];
        const free = STOCK.filter(([gname]) => {
          try {
            return !(typeof W.InventoryGet === "function" && P4 && W.InventoryGet(P4, gname));
          } catch (e3) {
            return true;
          }
        });
        for (const [group, asset, word] of free.slice(0, s3.n || 1)) {
          const w3 = made({ kind: "item", name: "\u{1F3B2} " + word, group, from: "named", asset, mins: s3.mins, off: true, lock: "ExclusivePadlock" });
          if (!/couldn't/.test(w3)) out.push(word);
        }
        return out.length ? out.join(", ") + " for " + s3.mins + " min" : "no free slots for restraints";
      }
      case "lines":
        made({ kind: "lines", name: "\u{1F3B2} lines", text: s3.text, count: s3.n, mins: 0, quiet: true });
        return "write \u201C" + s3.text + "\u201D \xD7" + s3.n;
      case "rule": {
        if (limitOf(s3.rule) === "never") return "that rule's one you never allow";
        made({ kind: "rule", name: "\u{1F3B2} " + (defOf(s3.rule) || { name: s3.rule }).name, rule: s3.rule, mins: s3.mins });
        return stakeWords(s3);
      }
      case "pun":
        return punOf(s3.pid) ? startPun(s3.pid, why, "stack", by) || stakeWords(s3) : "that punishment's gone";
      case "deed":
        expectDeed(s3.did, by);
        return "you sign their Deed \u201C" + (s3.label || "") + "\u201D when it comes";
      case "make": {
        const m3 = cleanMake2(s3.m);
        if (!m3) return "it didn't come through";
        const name = typeof m3.name === "string" && m3.name ? m3.name : KIND_NAMES[m3.kind] || "a forfeit";
        const w3 = made({ ...m3, name: "\u{1F3B2} " + oneLine(name, 36) });
        return /couldn't/.test(w3) ? w3 : makeWords2(m3);
      }
    }
  }
  var expected = {};
  function expectDeed(did, from) {
    expected[did] = from;
  }
  function diceSigns(id, from) {
    if (expected[id] !== from) return false;
    delete expected[id];
    const w3 = sign(id);
    if (w3) note("\u{1F3B2} The Deed you lost at dice couldn't be signed: " + w3);
    return !w3;
  }
  var houses = {};
  var allHouses = () => Object.values(houses).sort((a3, b2) => b2.at - a3.at);
  var hTimers = {};
  var HOUSE = "The House";
  var houseMine = (x2) => x2.i % 2 === 0 === (x2.r % 2 === 1);
  function houseStart(pid, by, name, rounds, stakes, from, hard = false) {
    const n3 = clamp(rounds, 1, MAX_ROUNDS, 1), id = "h" + pid;
    if (houses[id] && houses[id].st === "playing") return;
    const x2 = {
      id,
      pid,
      by,
      name: oneLine(name, 40) || "super dice",
      rounds: n3,
      stakes: ladder(n3, stakes, true, true),
      r: clamp(from && from.r, 1, n3, 1),
      i: 0,
      sides: START,
      won: clamp(from && from.won, 0, n3, 0),
      lost: clamp(from && from.lost, 0, n3, 0),
      rolls: [],
      auto: autoDefault(),
      st: "playing",
      at: now(),
      pend: { me: [], house: [] },
      uses: [],
      using: 0,
      hard: !!hard
    };
    houses[id] = x2;
    if (from) note("\u{1F3B2} Your dice against the house for \u201C" + x2.name + "\u201D carry on: round " + x2.r + " of " + n3 + ".");
    else room(fill(pick(HOUSE_OPEN), { n: myName(), p: x2.name, rounds: roundsWord(n3) }) + (x2.hard ? " HARD MODE: lose the match and every round's forfeit is paid." : ""));
    hEmit(x2, "start", 0, 0, 0, "ROUND " + x2.r, (x2.hard ? "Hard mode. " : "") + "Against the house, for \u201C" + x2.name + "\u201D. " + (houseMine(x2) ? "You roll first." : "The house rolls first."), !from);
    hNext(x2);
    changed();
  }
  function houseStop(pid) {
    const x2 = houses["h" + pid];
    if (!x2 || x2.st !== "playing") return;
    x2.st = "off";
    clearTimeout(hTimers[x2.id]);
    duelHide(x2.id);
    changed();
  }
  function hSides(x2) {
    const inRound = x2.rolls.filter((q2) => q2.r === x2.r);
    const dieOf = (meSide) => {
      for (let k3 = inRound.length - 1; k3 >= 0; k3--) if (inRound[k3].me !== meSide) return inRound[k3].v;
      return START;
    };
    return { a: { mn: me(), name: myName(), nerve: dieOf(true), won: x2.won }, b: { mn: 0, name: HOUSE, nerve: dieOf(false), won: x2.lost } };
  }
  function hEmit(x2, kind, by, sides, n3, banner, sub, out, nx, nxs) {
    const s3 = hSides(x2);
    if (kind === "down") {
      if (by === me()) s3.a.nerve = 0;
      else s3.b.nerve = 0;
    }
    const ev = {
      g: x2.id,
      kind,
      a: s3.a,
      b: s3.b,
      r: x2.r,
      rounds: x2.rounds,
      by,
      sides,
      n: n3,
      mode: x2.hard ? "hard" : void 0,
      next: nx !== void 0 ? nx : x2.st === "playing" ? houseMine(x2) ? me() : 0 : -1,
      nextSides: nxs !== void 0 ? nxs : x2.sides,
      banner: oneLine(banner, 120),
      sub: oneLine(sub, 160)
    };
    try {
      duelShow(ev, true);
    } catch (e3) {
    }
    if (out) sendRoom("deedDiceShow", { ev });
  }
  function hNext(x2) {
    if (x2.st !== "playing") return;
    clearTimeout(hTimers[x2.id]);
    const gap = x2.i === 0 && x2.r > 1 ? ROLL_GAP * 2 : ROLL_GAP;
    if (!houseMine(x2)) {
      hTimers[x2.id] = setTimeout(() => hRoll(x2, false, false), gap);
      return;
    }
    hTimers[x2.id] = setTimeout(() => hRoll(x2, true, !x2.auto), x2.auto ? gap : AUTO_AFTER);
    if (!x2.auto && !x2.told) {
      x2.told = true;
      note("\u{1F3B2} Your roll against the house. Roll when you're ready: the Roll button on the duel, /deed roll, or the \u{1F3B2} Dice page. Left 10 minutes, the dice roll themselves.");
    }
  }
  function hUsed(x2, k3, u4) {
    if (x2.uses.includes(u4)) return;
    x2.uses.push(u4);
    if (x2.uses.length > 60) x2.uses.shift();
    (isCut(k3) ? x2.pend.house : x2.pend.me).push({ k: k3, u: u4, by: "a" });
    x2.using = 0;
    const n3 = myName();
    room(kitLine(k3, n3, HOUSE));
    hEmit(x2, "kit", me(), 0, 0, (isCut(k3) ? "\u2702 " : k3 === "max" ? "\u2B50 " : "\u{1F3B2} ") + n3 + " uses " + KIT_NAMES[k3] + "!", isCut(k3) ? "The house's next roll gets cut " + (k3 === "half" ? "in half" : "to a third") : "Your next roll gets " + (k3 === "max" ? "a max roll" : "a little help"), true);
    changed();
    hNext(x2);
  }
  function hRoll(x2, mineRoll, late) {
    if (x2.st !== "playing" || houseMine(x2) !== mineRoll) return false;
    if (mineRoll && x2.using) {
      if (Date.now() - x2.using < USE_WAIT) {
        clearTimeout(hTimers[x2.id]);
        hTimers[x2.id] = setTimeout(() => hRoll(x2, true, late), 600);
        return false;
      }
      x2.using = 0;
      note("\u{1F3B2} The farm didn't answer, so nothin' was spent.");
    }
    clearTimeout(hTimers[x2.id]);
    const sides = x2.sides, n3 = myName(), w3 = work(1 + rnd(sides), sides, mineRoll ? x2.pend.me : x2.pend.house, (s3) => 1 + rnd(s3)), v3 = w3.v, extra = workedWords(w3, mineRoll ? HOUSE : n3);
    if (mineRoll) x2.pend.me = [];
    else x2.pend.house = [];
    x2.rolls.push({ r: x2.r, i: x2.i, me: mineRoll, sides, v: v3 });
    if (x2.rolls.length > 200) x2.rolls.splice(0, x2.rolls.length - 200);
    if (v3 !== 1) {
      x2.sides = v3;
      x2.i++;
      room((late ? fill(LATE, { n: n3 }) : "") + (mineRoll ? fill(pick(HOUSE_ME), { n: n3, s: sides, v: v3 }) : fill(pick(v3 <= 3 ? HOUSE_LOW : HOUSE_ROLL), { o: n3, s: sides, v: v3 })) + (extra ? " \xB7 " + extra + "." : ""));
      hEmit(x2, "roll", mineRoll ? me() : 0, sides, v3, (mineRoll ? n3 : HOUSE) + " rolls " + v3 + "!", (extra ? extra + " \xB7 " : "") + (mineRoll ? HOUSE + "'s" : "Your") + " turn: 1d" + v3, true);
      changed();
      hNext(x2);
      return true;
    }
    const r3 = x2.r, stake = x2.stakes[r3 - 1] || DEFAULT, more = r3 < x2.rounds;
    const firstNext = more ? (r3 + 1) % 2 === 1 ? me() : 0 : -1;
    if (mineRoll) {
      x2.lost++;
      room((late ? fill(LATE, { n: n3 }) : "") + (extra ? extra + ". " : "") + fill(pick(HOUSE_DOWN_ME), { n: n3, r: r3, f: stakeWords(stake) + (x2.hard ? ", if they lose the match" : "") }));
      hEmit(x2, "down", me(), sides, 1, "\u{1F4A5} " + n3 + " goes down!", (x2.hard ? "Hard mode: every forfeit waits for the end" : "Forfeit: " + stakeWords(stake)) + (more ? " \xB7 round " + (r3 + 1) + " next" : ""), true, firstNext, more ? START : 0);
      if (!x2.hard) {
        const why = "lost round " + r3 + " of super dice against the house (\u201C" + x2.name + "\u201D)", got = applyStake(stake, x2.by, why);
        note("\u{1F3B2} You lost round " + r3 + " to the house: " + (got || "you pay " + stakeWords(stake)) + ".");
        add(x2.by || me(), "dice", why + ": " + stakeWords(stake), true);
      }
    } else {
      x2.won++;
      room((extra ? extra + ". " : "") + fill(pick(HOUSE_DOWN_IT), { n: n3, r: r3, s: sides }));
      hEmit(x2, "down", 0, sides, 1, "\u{1F4A5} The house goes down!", n3 + " slips free of round " + r3 + (more ? " \xB7 round " + (r3 + 1) + " next" : ""), true, firstNext, more ? START : 0);
      note("\u{1F3B2} The house rolled a 1: you slip free of round " + r3 + ".");
    }
    diceProgress(x2.pid, { r: Math.min(x2.rounds, r3 + 1), won: x2.won, lost: x2.lost });
    if (!more) {
      x2.st = "done";
      x2.at = now();
      const hardLost = !!x2.hard && x2.lost >= x2.won;
      if (x2.hard) {
        room("\u{1F3B2} " + n3 + " is done with the house, hard mode: " + x2.won + " to the house's " + x2.lost + ". " + (hardLost ? "The house wins, and every one of the " + x2.rounds + " forfeits is paid." : n3 + " beats the house, and pays nothin'."));
        if (hardLost) for (let k3 = 1; k3 <= x2.rounds; k3++) {
          const s3 = x2.stakes[k3 - 1] || DEFAULT, why = "lost a hard-mode match of super dice against the house (\u201C" + x2.name + "\u201D), round " + k3 + "'s forfeit", got = applyStake(s3, x2.by, why);
          note("\u{1F3B2} Hard mode, round " + k3 + "'s forfeit: " + (got || "you pay " + stakeWords(s3)) + ".");
          add(x2.by || me(), "dice", why + ": " + stakeWords(s3), true);
        }
      } else room("\u{1F3B2} " + n3 + " is done with the house: " + x2.won + " round" + (x2.won === 1 ? "" : "s") + " slipped, " + x2.lost + " paid for.");
      setTimeout(() => hEmit(
        x2,
        "over",
        0,
        0,
        0,
        x2.hard ? hardLost ? "\u{1F3C6} THE HOUSE WINS, HARD MODE!" : "\u{1F3C6} " + n3 + " BEATS THE HOUSE!" : x2.lost ? "\u{1F3C6} THE HOUSE WINS " + x2.lost + "!" : "\u{1F3C6} " + n3 + " BEATS THE HOUSE!",
        x2.hard ? hardLost ? "every round's forfeit paid" : "nothin' paid" : x2.won + " slipped, " + x2.lost + " paid for",
        true,
        -1,
        0
      ), 3500);
      endPun(x2.pid, "over", x2.by);
      changed();
      return true;
    }
    x2.r++;
    x2.i = 0;
    x2.sides = START;
    changed();
    hNext(x2);
    return true;
  }
  function myTurn() {
    for (const g2 of allGames()) if (g2.st === "playing" && turnOf(g2) === g2.side) return { id: g2.g, sides: g2.sides, house: false };
    for (const x2 of allHouses()) if (x2.st === "playing" && houseMine(x2)) return { id: x2.id, sides: x2.sides, house: true };
    return null;
  }
  function rollTurn(id) {
    for (const g2 of allGames()) if ((!id || g2.g === id) && g2.st === "playing" && turnOf(g2) === g2.side) return rollMine(g2);
    for (const x2 of allHouses()) if ((!id || x2.id === id) && x2.st === "playing" && houseMine(x2)) return hRoll(x2, true, false);
    return false;
  }
  function diceTick() {
    const ids = String(memo("dice.made") || "").split(",").filter((x2) => x2), keep5 = [];
    const run = punRunning(), runIds = new Set(run.map((r3) => r3.id));
    for (const id of ids) {
      if (runIds.has(id) || !forgetPun(id)) {
        if (punOf(id)) keep5.push(id);
      }
    }
    if (keep5.join(",") !== ids.join(",")) remember("dice.made", keep5.join(","));
    const t3 = Date.now();
    for (const g2 of Object.values(games)) {
      if ((g2.st === "asked" || g2.st === "offered" || g2.st === "ready") && now() - g2.at > 15 * 6e4) {
        g2.st = "off";
        g2.why = "nobody answered";
        changed();
      }
      if (g2.held && t3 - g2.held.at > 8e3) {
        const hm3 = g2.held.m;
        g2.held = { m: { ...hm3, mods: [] }, at: t3 };
        onDiceMsg(g2.held.m);
      }
      const gone = g2.st === "go" ? 12e4 : AUTO_AFTER + 12e4;
      if ((g2.st === "go" || g2.st === "playing" && turnOf(g2) !== g2.side) && g2.wait && t3 - g2.wait > gone) {
        backOut(g2.g, nameOf(g2.them) + " stopped answerin'");
        note("\u{1F3B2} The dice with " + nameOf(g2.them) + " stopped: they stopped answerin'.");
      }
    }
    for (const r3 of run) if (r3.kind === "dice" && r3.dice && !(houses["h" + r3.id] && houses["h" + r3.id].st === "playing")) houseStart(r3.id, r3.by, r3.name, r3.dice.rounds, r3.dice.stakes, r3.dice, r3.dice.hard);
    for (const x2 of Object.values(houses)) if (x2.st === "playing" && !runIds.has(x2.pid)) houseStop(x2.pid);
    duelTick();
  }
  function diceSafeword() {
    let n3 = 0;
    for (const g2 of Object.values(games)) if (g2.st !== "done" && g2.st !== "off") {
      backOut(g2.g, "a safeword");
      n3++;
    }
    return n3;
  }
  function cleanSide(v3) {
    const o3 = v3 && typeof v3 === "object" ? v3 : null;
    if (!o3) return null;
    return { mn: o3.mn === 0 ? 0 : isMember(o3.mn) ? o3.mn : -1, name: oneLine(o3.name, 40) || "?", nerve: clamp(o3.nerve, 0, START, START), won: clamp(o3.won, 0, MAX_ROUNDS, 0) };
  }
  function spectate(m3) {
    const e3 = m3.ev && typeof m3.ev === "object" ? m3.ev : null;
    if (!e3 || typeof e3.g !== "string" || !/^[gh][a-z0-9]{1,17}$/.test(e3.g) || games[e3.g] || houses[e3.g]) return;
    const a3 = cleanSide(e3.a), b2 = cleanSide(e3.b), kind = ["start", "roll", "down", "over", "kit"].includes(String(e3.kind)) ? e3.kind : null;
    if (!a3 || !b2 || !kind || a3.mn !== m3.from && b2.mn !== m3.from || a3.mn === me() || b2.mn === me()) return;
    duelShow({
      g: e3.g,
      kind,
      a: a3,
      b: b2,
      r: clamp(e3.r, 1, MAX_ROUNDS, 1),
      rounds: clamp(e3.rounds, 1, MAX_ROUNDS, 1),
      by: clamp(e3.by, -1, 1e8, 0),
      sides: clamp(e3.sides, 0, START, 0),
      n: clamp(e3.n, 0, START, 0),
      next: clamp(e3.next, -1, 1e8, 0),
      nextSides: clamp(e3.nextSides, 0, START, 0),
      banner: oneLine(e3.banner, 120),
      sub: oneLine(e3.sub, 160),
      mode: e3.mode === "free" || e3.mode === "hard" ? e3.mode : void 0
    }, false);
  }
  function onDiceMsg(m3) {
    if (!m3.type.startsWith("deedDice")) return false;
    if (m3.type === "deedDiceShow") {
      try {
        spectate(m3);
      } catch (e3) {
      }
      return true;
    }
    if (m3.type === "deedDiceKit") {
      const no = takeFarmKit(m3), gid = typeof m3.g === "string" ? m3.g : "";
      if (no && gid && games[gid] && games[gid].using) {
        games[gid].using = 0;
        next(games[gid]);
      }
      if (no && gid && houses[gid] && houses[gid].using) {
        houses[gid].using = 0;
        hNext(houses[gid]);
      }
      const wu = wantUse;
      wantUse = null;
      if (wu && !no && Date.now() - wu.at < 2e4 && kitCount(wu.k, true) > 0) {
        const w3 = useKit(wu.id, wu.k);
        duelRefresh(w3);
      } else duelRefresh(no);
      return true;
    }
    if (m3.type === "deedDiceUsed") {
      const gid = typeof m3.g === "string" ? m3.g : "", k3 = m3.k, u4 = typeof m3.u === "string" ? m3.u.slice(0, 12) : "", user = m3.mn;
      if (!isKit(k3) || !u4) return true;
      const g3 = games[gid];
      if (g3 && g3.st === "playing" && g3.kitOk && (user === me() || user === g3.them)) {
        if (g3.farm && !g3.free ? m3.from !== BOT || m3.them !== (user === me() ? g3.them : me()) : m3.from !== g3.them || user !== g3.them) return true;
        used(g3, user === me() ? g3.side : other(g3.side), k3, u4);
        return true;
      }
      const x2 = houses[gid];
      if (x2 && x2.st === "playing" && m3.from === BOT && user === me()) hUsed(x2, k3, u4);
      return true;
    }
    const from = m3.from, id = typeof m3.g === "string" && /^g[a-f0-9]{10}$/.test(m3.g) ? m3.g : "";
    if (!id) return true;
    const g2 = games[id];
    switch (m3.type) {
      case "deedDiceAsk": {
        if (g2 || rankOf(from) === "blocked" || gameWith(from)) {
          sendTo(from, "deedDiceNo", { g: id, why: g2 ? "a mix-up" : rankOf(from) === "blocked" ? "not to you" : "a game's on already" });
          return true;
        }
        if (typeof m3.com !== "string" || !/^[a-f0-9]{64}$/.test(m3.com)) return true;
        const rounds = clamp(m3.rounds, 1, MAX_ROUNDS, 1);
        const free = m3.modes === 1 && m3.free === 1, hard = m3.modes === 1 && m3.hard === 1 && !free;
        games[id] = {
          g: id,
          side: "b",
          them: from,
          rounds,
          pay: free ? [] : ladder(rounds, m3.stakes, false),
          take: [],
          st: "offered",
          sec: "",
          com: "",
          tcom: m3.com,
          tsec: "",
          seed: "",
          r: 1,
          i: 0,
          sides: START,
          won: 0,
          lost: 0,
          rolls: [],
          at: now(),
          why: "",
          wait: 0,
          auto: autoDefault(),
          ...kitFresh(m3.farm === true && onFarm2(), m3.rib === true && !free),
          free,
          hard
        };
        games[id].kitOk = m3.kit === 1;
        const rw = ribWords(games[id]);
        if (free) note("\u{1F3B2} " + who(from) + " challenges you to super dice, " + rounds + " round" + (rounds === 1 ? "" : "s") + ", free play: nothin' on it but pride, and the dice kit's free. /deed dice to say yes or no.");
        else note("\u{1F3B2} " + who(from) + " challenges you to super dice, " + rounds + " round" + (rounds === 1 ? "" : "s") + (hard ? ", HARD MODE" : "") + ". " + (hard ? "Lose the match and you pay every round's forfeit, the rounds you won too: " : "Lose one and you pay: ") + games[id].pay.map((s3, i4) => (rounds > 1 ? "round " + (i4 + 1) + ", " : "") + stakeWords(s3)).join("; ") + (rw ? ". And " + rw : "") + ". /deed dice to say yes (and set what they pay) or no.");
        changed();
        return true;
      }
      case "deedDiceYes": {
        if (!g2 || g2.side !== "a" || g2.them !== from || g2.st !== "asked" || typeof m3.com !== "string" || !/^[a-f0-9]{64}$/.test(m3.com)) return true;
        if ((g2.free || g2.hard) && (m3.modes !== 1 || m3.free === 1 !== !!g2.free || m3.hard === 1 !== !!g2.hard)) {
          backOut(id, "their Deed doesn't know " + (g2.free ? "free play" : "hard mode"));
          note("\u{1F3B2} " + who(from) + "'s Deed doesn't know " + (g2.free ? "free play" : "hard mode") + " (it needs " + MODES_FROM + "): the game's off, and nothin' was rolled.");
          return true;
        }
        g2.pay = g2.free ? [] : ladder(g2.rounds, m3.stakes, false);
        g2.tcom = m3.com;
        g2.st = "ready";
        g2.at = now();
        g2.kitOk = m3.kit === 1;
        g2.farm = g2.farm && m3.farm === true;
        note("\u{1F3B2} " + who(from) + " will play. " + (g2.free ? "Free play: nothin' on it." : (g2.hard ? "Hard mode: lose the match and you pay every round: " : "Lose a round and you pay: ") + g2.pay.map((s3, i4) => (g2.rounds > 1 ? "round " + (i4 + 1) + ", " : "") + stakeWords(s3)).join("; ") + ".") + " /deed dice to cast the dice, or back out.");
        changed();
        return true;
      }
      case "deedDiceGo": {
        if (!g2 || g2.side !== "b" || g2.them !== from || g2.st !== "ready" || typeof m3.sec !== "string" || sha256(m3.sec) !== g2.tcom) return true;
        g2.tsec = m3.sec;
        sendTo(from, "deedDiceSeed", { g: id, sec: g2.sec });
        begin(g2);
        return true;
      }
      case "deedDiceSeed": {
        if (!g2 || g2.side !== "a" || g2.them !== from || g2.st !== "go" || typeof m3.sec !== "string" || sha256(m3.sec) !== g2.tcom) {
          if (g2 && g2.st === "go") backOut(id, "their dice didn't match");
          return true;
        }
        g2.tsec = m3.sec;
        begin(g2);
        return true;
      }
      case "deedDiceRoll": {
        if (!g2 || g2.them !== from || g2.st !== "playing" || turnOf(g2) === g2.side) return true;
        const side = other(g2.side), w3 = worked(g2, side);
        if (m3.r !== g2.r || m3.i !== g2.i || m3.n !== w3.v) {
          const unseen = Array.isArray(m3.mods) && m3.mods.some((u4) => typeof u4 === "string" && !g2.uses.includes(u4));
          if (unseen && m3.r === g2.r && m3.i === g2.i && !g2.held) {
            g2.held = { m: m3, at: Date.now() };
            return true;
          }
          g2.held = void 0;
          backOut(id, "their roll didn't match the dice");
          note("\u{1F3B2} " + who(from) + "'s roll didn't match the dice: the game's off.");
          return true;
        }
        g2.held = void 0;
        g2.pend[side] = [];
        rolled(g2, side, w3.v, false, workedWords(w3, myName()));
        return true;
      }
      case "deedDicePaid": {
        if (!g2 || g2.them !== from || !g2.rib || g2.farm || g2.st !== "done" || g2.won <= g2.lost || g2.paid) return true;
        g2.paid = true;
        const n3 = clamp(m3.n, 0, 1e7, 0);
        if (n3 > 0 && moneyMove(n3)) {
          note("\u{1F4B0} +$" + n3 + " from " + nameOf(from) + ", a tenth of their money, for winnin' at super dice.");
          room("\u{1F4B0} " + myName() + " pockets $" + n3 + " of " + nameOf(from) + "'s money, the winner's tenth.");
          add(from, "dice", "won $" + n3 + " off " + nameOf(from) + " at super dice", true);
        } else note("\u{1F4B0} " + nameOf(from) + "'s purse was too light to spare you anythin'.");
        changed();
        return true;
      }
      case "deedDiceNo": {
        if (!g2 || g2.them !== from || g2.st === "done" || g2.st === "off") return true;
        const cast = g2.st === "go" || g2.st === "playing";
        g2.st = "off";
        g2.why = oneLine(m3.why, 80) || "they backed out";
        clearTimeout(timers[g2.g]);
        duelHide(g2.g);
        note("\u{1F3B2} " + who(from) + (cast ? " walked away from the dice" : " said no to the dice") + (m3.why ? " (" + g2.why + ")" : "") + ".");
        if (cast) add(from, "dice", nameOf(from) + " walked away from the dice (" + g2.why + ")", true);
        changed();
        return true;
      }
    }
    return true;
  }
  var _games = games;
  var _houses = houses;
  function kitFor(id) {
    const g2 = games[id], x2 = houses[id];
    if (g2 ? !g2.kitOk : !x2) return { busy: false, list: [] };
    const free = !!(g2 && g2.free), farm2 = g2 ? g2.farm : onFarm2(), fk = farm2 ? farmKit() : null, own3 = ownKit();
    if (farm2 && !free) askKit();
    return { busy: !!(g2 ? g2.using : x2.using), free, list: KIT_KEYS.map((k3) => ({
      k: k3,
      label: KIT_SHORT[k3],
      n: free ? 0 : kitCount(k3, farm2),
      title: KIT_NAMES[k3] + ": " + KIT_ABOUT[k3],
      price: free ? "" : farm2 ? (fk ? fk.prices[k3] : RIBBON_PRICE[k3]) + " \u{1F380}" : "$" + MONEY_PRICE[k3],
      canBuy: !free && (farm2 ? onFarm2() && (!fk || fk.books && fk.ribbons >= fk.prices[k3]) : money() >= MONEY_PRICE[k3] && own3[k3] < KIT_MAX)
    })) };
  }
  var wantUse = null;
  function kitTap(id, k3, mode) {
    if (!isKit(k3)) return "No such thing.";
    const g2 = games[id], x2 = houses[id];
    if (!g2 && !x2) return "There's no such game.";
    if (g2 && g2.free) return mode === "use" ? useKit(id, k3) : "Free play: it's all free on your turn.";
    const farm2 = g2 ? g2.farm : onFarm2();
    if (mode === "use" && kitCount(k3, farm2) > 0) return useKit(id, k3);
    if (mode === "use") {
      if (g2 && (g2.st !== "playing" || turnOf(g2) !== g2.side)) return "Only on your turn, before you roll.";
      if (x2 && (x2.st !== "playing" || !houseMine(x2))) return "Only on your turn, before you roll.";
    }
    const w3 = buyKit(k3, farm2);
    if (w3) return w3;
    if (farm2) {
      if (mode === "use") wantUse = { id, k: k3, at: Date.now() };
      return mode === "use" ? "Buyin' it from the farm, then it's used..." : "Askin' the farm...";
    }
    if (mode === "buy") return "Bought: " + KIT_NAMES[k3] + ".";
    return useKit(id, k3);
  }
  initDuel((id) => {
    rollTurn(id);
  }, watchDuels, kitFor, (id, k3, mode) => kitTap(id, k3, mode));

  // deed/src/rules/punish.ts
  var KINDS3 = ["item", "rule", "lines", "dose", "krypto", "outfit", "curse", "shift", "dice"];
  function cleanDice(v3) {
    const x2 = v3 && typeof v3 === "object" ? v3 : null;
    if (!x2) return null;
    const rounds = int2(x2.rounds, 1, MAX_ROUNDS, 3);
    return { rounds, stakes: ladder(rounds, x2.stakes, true, true), ...x2.hard === true ? { hard: true } : {} };
  }
  var DRONE_KINDS = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];
  function cleanShift(v3) {
    const x2 = v3 && typeof v3 === "object" ? v3 : null;
    if (!x2) return null;
    return {
      kind: x2.kind === "hand" || x2.kind === "drone" ? x2.kind : "stock",
      dkind: DRONE_KINDS.includes(String(x2.dkind)) ? String(x2.dkind) : "labour",
      mins: int2(x2.mins, 15, 720, 60),
      dress: x2.dress !== false,
      pauses: int2(x2.pauses, 0, 5, 1),
      early: x2.early !== false
    };
  }
  var UNITS = {
    ml: [1, "mL", "mL"],
    l: [1e3, "litre", "litres"],
    oz: [29.5735, "ounce", "ounces"],
    cup: [236.588, "cup", "cups"],
    pint: [473.176, "pint", "pints"],
    gal: [3785.41, "gallon", "gallons"]
  };
  var LOAD_MAX = 2e4;
  function amountIn(ml, unit) {
    const u4 = UNITS[unit] || UNITS.ml, q2 = Math.round(ml / u4[0] * 100) / 100;
    return unit === "ml" || !UNITS[unit] ? Math.round(ml) + " mL" : String(q2) + " " + (q2 === 1 ? u4[1] : u4[2]);
  }
  var cleanHook = (v3) => v3 === true ? [] : Array.isArray(v3) ? v3.map((x2) => oneLine(x2, 160)).filter(Boolean).slice(0, 5) : void 0;
  var HOW_NAMES = { once: "given once", later: "a time-release capsule (it goes off 5 to 40 minutes on)", drip: "an IV drip (kept in the whole time)", shot: "an auto-injector" };
  var KIND_NAMES = {
    item: "gear put on you",
    rule: "a rule forced on",
    lines: "lines to write",
    dose: "a dose (the Dispensary's)",
    krypto: "their kryptonite (the farm's)",
    outfit: "an outfit put on you",
    curse: "a curse laid on you",
    shift: "a shift owed",
    dice: "super dice against the house"
  };
  var STRENGTHS = ["whole", "half", "double", "triple"];
  var LOAD_RE = /^(vulva|butt|mouth|both|every)=(\d{1,5})(,ovi=1)?$/;
  var cleanHow = (v3) => v3 === "later" || v3 === "drip" || v3 === "shot" ? v3 : "once";
  function cleanDoses(list3) {
    const out = [];
    for (const raw of list3.slice(0, 4)) {
      const o3 = raw && typeof raw === "object" ? raw : null;
      if (!o3 || typeof o3.id !== "string" || !/^[a-z]{1,30}$/.test(o3.id) || out.some((x2) => x2.id === o3.id)) continue;
      const one = { id: o3.id, name: oneLine(o3.name || o3.id, 40) || o3.id, strength: STRENGTHS.includes(o3.strength) ? o3.strength : "whole" };
      if (typeof o3.p === "string" && (/^[a-z0-9]{1,12}$/.test(o3.p) || LOAD_RE.test(o3.p))) {
        one.p = o3.p;
        one.pl = oneLine(o3.pl || o3.p, 60) || o3.p;
      }
      const len = int2(o3.len, 0, 600, 0);
      if (len) one.len = len;
      const hook = o3.id === "seed" ? cleanHook(o3.hook) : void 0;
      if (hook) one.hook = hook;
      out.push(one);
    }
    return out;
  }
  var MAX_DEFS = 30;
  var MAX_RUNNING = 20;
  var MAX_HEAVY = 10;
  var GROUP_RE = /^[A-Za-z0-9]{1,40}$/;
  var strs = (v3) => Array.isArray(v3) ? v3.filter((g2) => typeof g2 === "string" && GROUP_RE.test(g2)).slice(0, MAX_PIECES) : [];
  function cleanPieces(v3) {
    const out = [], seen2 = /* @__PURE__ */ new Set();
    let size = 0;
    for (const raw of (Array.isArray(v3) ? v3 : []).slice(0, MAX_PIECES)) {
      const x2 = raw && typeof raw === "object" ? raw : null, s3 = x2 ? cleanSpec(x2.item) : null;
      if (!x2 || !s3 || typeof x2.group !== "string" || !GROUP_RE.test(x2.group) || seen2.has(x2.group) || !["item", "cloth", "body"].includes(String(x2.kind))) continue;
      size += JSON.stringify(s3).length;
      if (size > MAX_OUTFIT) break;
      seen2.add(x2.group);
      out.push({ group: x2.group, kind: x2.kind, item: s3 });
    }
    return out;
  }
  var ID = /^p[a-z0-9]{1,12}$/;
  var int2 = (v3, lo, hi2, d3) => typeof v3 === "number" && isFinite(v3) ? Math.max(lo, Math.min(hi2, Math.round(v3))) : d3;
  var defs = () => st().pun;
  var running = () => st().running;
  var punDefs = () => Object.values(defs());
  var punRunning = () => running().slice();
  var punOf = (id) => defs()[id];
  function cleanDef(id, raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || !ID.test(id)) return null;
    const kind = KINDS3.includes(x2.kind) ? x2.kind : null;
    if (!kind) return null;
    const d3 = { id, name: oneLine(x2.name || KIND_NAMES[kind], 40) || KIND_NAMES[kind], kind, mins: int2(x2.mins, 0, 10080, 30), tell: x2.tell === true, by: isMember(x2.by) ? x2.by : 0, at: int2(x2.at, 0, 4e12, 0) };
    if (typeof x2.ct === "string" && DEAL_ID.test(x2.ct)) d3.ct = x2.ct;
    if (kind === "item") {
      const s3 = cleanSpec(x2.item);
      if (!s3 || typeof x2.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x2.group)) return null;
      d3.group = x2.group;
      d3.item = s3;
      d3.lock = LOCKS.some((l3) => l3.id === x2.lock) ? String(x2.lock) : "";
      d3.off = x2.off !== false;
    }
    if (kind === "rule") {
      if (typeof x2.rule !== "string" || !defOf(x2.rule)) return null;
      d3.rule = x2.rule;
      if (x2.rset && typeof x2.rset === "object") d3.rset = cleanSettings(x2.rule, x2.rset);
    }
    if (kind === "lines") {
      d3.text = oneLine(x2.text, 200);
      if (!d3.text) return null;
      d3.count = int2(x2.count, 1, 100, 10);
      d3.quiet = x2.quiet !== false;
    }
    if (kind === "outfit" || kind === "curse") {
      const pieces2 = cleanPieces(x2.pieces);
      if (kind === "outfit" && !pieces2.length) return null;
      if (pieces2.length) d3.pieces = pieces2;
      d3.lock = LOCKS.some((l3) => l3.id === x2.lock) ? String(x2.lock) : "";
      d3.off = x2.off !== false;
      if (kind === "curse") {
        d3.kinds = cleanKinds(x2.kinds);
        d3.empty = x2.empty === true && !pieces2.length;
        d3.strict = x2.strict !== false;
      }
    }
    if (kind === "shift") {
      const s3 = cleanShift(x2.shift);
      if (!s3) return null;
      d3.shift = s3;
    }
    if (kind === "dice") {
      const dc = cleanDice(x2.dice);
      if (!dc) return null;
      d3.dice = dc;
      d3.mins = 0;
    }
    if (kind === "krypto") d3.mins = int2(x2.mins, KRYPTO_MIN, KRYPTO_MAX, KRYPTO_MIN);
    if (kind === "dose") {
      const list3 = Array.isArray(x2.doses) ? x2.doses : typeof x2.dose === "string" ? [{ id: x2.dose, name: x2.doseName, strength: x2.strength }] : [];
      const doses = cleanDoses(list3);
      if (!doses.length) return null;
      d3.doses = doses;
      d3.how = cleanHow(x2.how);
      d3.every = int2(x2.every, 5, 240, 30);
      if (d3.how === "once" || d3.how === "later") d3.mins = 0;
      else if (!(typeof x2.mins === "number")) d3.mins = 30;
    }
    return d3;
  }
  function cleanRunning(raw) {
    const x2 = raw && typeof raw === "object" ? raw : null;
    if (!x2 || typeof x2.id !== "string" || !ID.test(x2.id)) return null;
    const kind = KINDS3.includes(x2.kind) && x2.kind !== "krypto" ? x2.kind : null;
    if (!kind) return null;
    const r3 = { id: x2.id, name: oneLine(x2.name, 40) || KIND_NAMES[kind], kind, why: typeof x2.why === "string" && defOf(x2.why) ? x2.why : "", by: isMember(x2.by) ? x2.by : 0, start: int2(x2.start, 0, 4e12, 0), until: int2(x2.until, 0, 4e12, 0) };
    if (kind === "item") {
      const s3 = cleanSpec(x2.item);
      if (!s3 || typeof x2.group !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(x2.group)) return null;
      Object.assign(r3, { group: x2.group, item: s3, lock: LOCKS.some((l3) => l3.id === x2.lock) ? String(x2.lock) : "", off: x2.off !== false, was: x2.was === true, ours: x2.ours === true });
    }
    if (kind === "rule") {
      if (typeof x2.rule !== "string" || !defOf(x2.rule)) return null;
      r3.rule = x2.rule;
      if (x2.rset && typeof x2.rset === "object") r3.rset = cleanSettings(x2.rule, x2.rset);
      const p3 = x2.prior && typeof x2.prior === "object" ? x2.prior : {};
      r3.prior = { on: p3.on === true, enforce: p3.enforce !== false, log: p3.log !== false };
      if (p3.set && typeof p3.set === "object") r3.prior.set = cleanSettings(x2.rule, p3.set);
    }
    if (kind === "lines") {
      r3.text = oneLine(x2.text, 200);
      if (!r3.text) return null;
      r3.count = int2(x2.count, 1, 100, 10);
      r3.done = int2(x2.done, 0, 100, 0);
      r3.quiet = x2.quiet !== false;
    }
    if (kind === "outfit" || kind === "curse") Object.assign(r3, { lock: LOCKS.some((l3) => l3.id === x2.lock) ? String(x2.lock) : "", off: x2.off !== false, had: strs(x2.had), locked: strs(x2.locked) });
    if (kind === "dose") {
      const doses = cleanDoses(Array.isArray(x2.doses) ? x2.doses : []), how = cleanHow(x2.how);
      if (!doses.length || how !== "drip" && how !== "shot") return null;
      Object.assign(r3, { doses, how, every: int2(x2.every, 5, 240, 30), giver: isMember(x2.giver) ? x2.giver : 0, also: isMember(x2.also) ? x2.also : 0, last: int2(x2.last, 0, 4e12, 0), drip: 0, balked: x2.balked === true });
    }
    if (kind === "dice") {
      const dc = cleanDice(x2.dice), p3 = x2.dice && typeof x2.dice === "object" ? x2.dice : {};
      if (!dc) return null;
      r3.dice = { ...dc, r: int2(p3.r, 1, dc.rounds, 1), won: int2(p3.won, 0, dc.rounds, 0), lost: int2(p3.lost, 0, dc.rounds, 0) };
    }
    return r3;
  }
  function cleanPunish() {
    const S7 = st(), d3 = {};
    for (const [k3, v3] of Object.entries(S7.pun)) {
      const c3 = cleanDef(k3, v3);
      if (c3) d3[k3] = c3;
    }
    S7.pun = d3;
    S7.running = (S7.running || []).map(cleanRunning).filter((x2) => !!x2);
  }
  var PUN_WHY = {
    nosay: "You don't have the say for that.",
    locked: "Not while you're in hardcore: your keyholders hold the say.",
    yours: "You've given that say away.",
    nosuch: "There's no such punishment.",
    full: "That's as many as there can be.",
    bad: "That doesn't make a punishment.",
    empty: "There's nothin' worn there to take.",
    unknown: "The game doesn't know that thing in that slot.",
    nodisp: "That needs the Dispensary (0.34.0 or newer).",
    nodose: "The Dispensary has no dose by that name.",
    who: "They're not on the Dispensary's list of who may dose them.",
    dosefail: "The Dispensary didn't give it: that dose is switched off, or wouldn't take.",
    instant: "That dose is all at once: it can't go on a drip.",
    nokrypto: "Only the farm's proprietors have a kryptonite.",
    contract: "A Deed brought that one: it goes when the Deed ends.",
    nocraft: SRC_WHY.nocraft,
    nocode: SRC_WHY.nocode,
    heavy: "That's as many whole outfits as a Deed keeps: drop one first.",
    never: "That rule's one of their limits: nobody puts it on them.",
    limited: "That rule's marked limited: it needs the say-so for limited rules."
  };
  function canPun(by) {
    const r3 = rankOf(by);
    if (r3 === "blocked") return "nosay";
    if (r3 === "self" && hardOn()) return "locked";
    if (r3 === "self" && handsOff()) return "yours";
    if (!may(by, "punish")) return r3 === "self" ? "yours" : "nosay";
    return null;
  }
  var newId3 = () => {
    let id = "";
    do
      id = "p" + Math.random().toString(36).slice(2, 9);
    while (defs()[id]);
    return id;
  };
  function makePun(by, m3) {
    const w3 = canPun(by);
    if (w3) return { why: w3, id: "" };
    return putPun(by, m3, "");
  }
  function putPun(by, m3, ct) {
    if (Object.keys(defs()).length >= MAX_DEFS + (ct ? 12 : 0)) return { why: "full", id: "" };
    const kind = KINDS3.includes(m3.kind) ? m3.kind : null;
    if (!kind) return { why: "bad", id: "" };
    if (kind === "krypto" && !PROPRIETORS.includes(me())) return { why: "nokrypto", id: "" };
    const raw = { kind, name: m3.name, mins: m3.mins, tell: m3.tell === true, by, at: now() };
    const src = { from: m3.from, asset: m3.asset, craft: m3.craft, ci: m3.ci, cn: m3.cn, code: m3.code };
    if (kind === "item") {
      const g2 = typeof m3.group === "string" ? m3.group : "";
      if (!GROUP_RE.test(g2)) return { why: "bad", id: "" };
      const f4 = specFrom(src, g2, by);
      if (!f4.spec) return { why: f4.why || "bad", id: "" };
      Object.assign(raw, { group: g2, item: f4.spec, lock: m3.lock, off: m3.off !== false });
    }
    if (kind === "outfit" || kind === "curse") {
      const kinds = cleanKinds(m3.kinds), g2 = typeof m3.group === "string" ? m3.group : "";
      let pieces2 = [];
      if (m3.from === "code") {
        pieces2 = onlyKinds(readOutfit(m3.code).pieces, kinds);
        if (!pieces2.length) return { why: "nocode", id: "" };
      } else if (m3.from === "worn" && kind === "outfit") {
        pieces2 = wornOutfit(kinds);
        if (!pieces2.length) return { why: "empty", id: "" };
      } else if (kind === "curse" && (m3.from === "craft" || m3.from === "theirs" || m3.from === "named") && GROUP_RE.test(g2)) {
        const f4 = specFrom(src, g2, by), k3 = kindOf(g2);
        if (!f4.spec || !k3) return { why: f4.why || "bad", id: "" };
        pieces2 = [{ group: g2, kind: k3, item: f4.spec }];
      } else if (kind === "outfit") return { why: "bad", id: "" };
      if (pieces2.length > 1 && punDefs().filter((d4) => d4.pieces && d4.pieces.length > 1).length >= MAX_HEAVY) return { why: "heavy", id: "" };
      Object.assign(raw, { pieces: pieces2, kinds: kind === "curse" ? pieces2.length ? [...new Set(pieces2.map((p3) => p3.kind))] : kinds : void 0, empty: m3.empty === true, strict: m3.strict !== false, lock: m3.lock, off: m3.off !== false });
    }
    if (kind === "rule") {
      const r3 = typeof m3.rule === "string" ? m3.rule : "";
      if (!defOf(r3)) return { why: "bad", id: "" };
      if (limitOf(r3) === "never") return { why: "never", id: "" };
      if (limitOf(r3) === "limited" && !ct && !may(by, "rules.limited")) return { why: "limited", id: "" };
      raw.rule = r3;
      if (m3.rset && typeof m3.rset === "object") raw.rset = m3.rset;
    }
    if (kind === "lines") Object.assign(raw, { text: m3.text, count: m3.count, quiet: m3.quiet !== false });
    if (kind === "shift") {
      const s3 = cleanShift(m3.shift);
      if (!s3) return { why: "bad", id: "" };
      raw.shift = s3;
    }
    if (kind === "dice") {
      const dc = cleanDice(m3.dice);
      if (!dc) return { why: "bad", id: "" };
      raw.dice = dc;
    }
    if (kind === "dose") {
      const D4 = dosing();
      if (!D4) return { why: "nodisp", id: "" };
      const book2 = D4.book(), want = Array.isArray(m3.doses) ? m3.doses.slice(0, 4) : m3.dose ? [{ id: m3.dose, strength: m3.strength }] : [];
      const list3 = [];
      for (const w3 of want) {
        const o3 = w3 && typeof w3 === "object" ? w3 : {}, q2 = String(o3.id || "").toLowerCase().trim();
        if (!q2) continue;
        const b2 = book2.find((x2) => x2.id === q2 || x2.label.toLowerCase() === q2);
        if (!b2) return { why: "nodose", id: "" };
        let c3 = (b2.choices || []).find((x2) => x2.v && x2.v === String(o3.p || ""));
        const lm = b2.load ? LOAD_RE.exec(String(o3.p || "")) : null;
        if (lm && b2.load && Number(lm[2]) >= 1 && Number(lm[2]) <= LOAD_MAX) {
          const hw = (b2.load.holes.find((x2) => x2.v === lm[1]) || { label: lm[1] }).label, aw = amountIn(Number(lm[2]), String(o3.lu || "ml"));
          c3 = { v: String(o3.p), label: aw + " in " + (lm[1] === "every" ? "" : "the ") + hw + (lm[3] ? ", an ovipositor's (eggs)" : "") };
        }
        list3.push({ id: b2.id, name: b2.label, strength: o3.strength, p: c3 ? c3.v : void 0, pl: c3 ? c3.label : void 0, len: b2.instant || b2.lscg ? 0 : o3.len, hook: b2.load ? o3.hook : void 0 });
      }
      if (!list3.length) return { why: "nodose", id: "" };
      const how = cleanHow(m3.how);
      if (how === "drip" && list3.some((x2) => (book2.find((b2) => b2.id === x2.id) || { instant: false }).instant)) return { why: "instant", id: "" };
      if (by !== me() && !D4.mayDose(by)) return { why: "who", id: "" };
      Object.assign(raw, { doses: list3, how, every: m3.every });
    }
    if (ct) raw.ct = ct;
    const id = newId3(), d3 = cleanDef(id, raw);
    if (!d3) return { why: "bad", id: "" };
    defs()[id] = d3;
    if (ct) {
      changed();
      return { why: null, id };
    }
    add(by, "pun", (by === me() ? "made" : nameOf(by) + " made") + " the punishment \u201C" + d3.name + "\u201D (" + summary(d3) + ")", true);
    if (by !== me()) note("\u2696\uFE0F " + who(by) + " made a punishment for you: \u201C" + d3.name + "\u201D (" + summary(d3) + ").");
    changed();
    return { why: null, id };
  }
  function dropPun(by, id) {
    const w3 = canPun(by);
    if (w3) return w3;
    const d3 = defs()[id];
    if (!d3) return "nosuch";
    if (dealHolds(d3.ct)) return "contract";
    if ((d3.kind === "outfit" || d3.kind === "curse" || d3.kind === "shift") && running().some((r3) => r3.id === id)) endPun(id, "lifted", by);
    delete defs()[id];
    for (const s3 of Object.values(st().rules)) if (s3.pun && s3.pun.ids.includes(id)) s3.pun.ids = s3.pun.ids.filter((x2) => x2 !== id);
    add(by, "pun", (by === me() ? "dropped" : nameOf(by) + " dropped") + " the punishment \u201C" + d3.name + "\u201D", true);
    changed();
    return null;
  }
  var mins2 = (n3) => n3 <= 0 ? "till it's lifted" : n3 < 60 ? n3 + " min" : Math.floor(n3 / 60) + " h" + (n3 % 60 ? " " + n3 % 60 + " min" : "");
  function summary(d3) {
    const len = "mins" in d3 ? d3.kind === "lines" && d3.mins <= 0 ? "" : ", " + mins2(d3.mins) : "";
    if (d3.kind === "item") return (d3.item ? d3.item.name : "gear") + " on you" + (d3.lock ? ", locked" : "") + len;
    if (d3.kind === "rule") {
      const r3 = d3.rule ? defOf(d3.rule) : void 0;
      return "\u201C" + (r3 ? r3.name : "a rule") + "\u201D forced on" + (d3.rset && Object.keys(d3.rset).length ? ", set its own way" : "") + len;
    }
    if (d3.kind === "krypto") return "their kryptonite, from the farm's books" + len;
    if (d3.kind === "shift") {
      const own3 = defs()[d3.id], sh = d3.shift || own3 && own3.shift, dm = "mins" in d3 ? d3.mins : 0;
      return "a " + (sh ? mins2(sh.mins) : "") + " shift as " + (sh ? KIND_WORD[sh.kind] + (sh.kind === "drone" ? " (" + sh.dkind + ")" : "") : "livestock") + " owed" + (sh && sh.dress && sh.kind !== "drone" ? ", dressed for it" : "") + (dm > 0 ? ", to be worked within " + mins2(dm) : ", till it's worked");
    }
    if (d3.kind === "dice") {
      const dc = d3.dice || (defs()[d3.id] || {}).dice;
      if (!dc) return "super dice against the house";
      const all = dc.stakes.map(stakeWords), same = all.every((w3) => w3 === all[0]);
      return dc.rounds + " round" + (dc.rounds === 1 ? "" : "s") + " of super dice against the house" + (dc.hard ? ", hard mode; lose the match and every round costs " : "; a round lost costs ") + (same ? all[0] : all.map((w3, i4) => "round " + (i4 + 1) + ": " + w3).join("; "));
    }
    if (d3.kind === "outfit" || d3.kind === "curse") {
      const own3 = defs()[d3.id], pd = d3.pieces || own3 && own3.pieces || [], dd = d3.kinds ? d3 : own3 || d3;
      const lk = d3.lock ? ", locked" : "";
      if (d3.kind === "outfit") return "an outfit on you (" + outfitWords(pd) + ")" + lk + len;
      if (pd.length === 1) return pd[0].item.name + " put on you and cursed" + lk + len;
      if (pd.length) return "an outfit put on you and cursed (" + outfitWords(pd) + ")" + lk + len;
      const ks = (dd.kinds || ["item"]).map((k3) => k3 === "item" ? "restraints" : k3 === "cloth" ? "clothes" : "the body's own").join(" and ");
      return "the " + ks + " you're wearin' cursed" + (dd.empty ? ", the bare slots kept bare" : "") + lk + len;
    }
    if (d3.kind === "dose") {
      const dm = "mins" in d3 ? d3.mins : -1, run = dm > 0 ? ", for " + mins2(dm) : dm === 0 ? ", till it's lifted" : "";
      const x2 = d3, list3 = (x2.doses || []).map((o3) => "a " + (o3.strength !== "whole" ? o3.strength + " " : "") + "dose of " + o3.name + (o3.pl || o3.len || o3.hook ? " (" + [o3.pl, o3.len ? mins2(o3.len) + " a dose" : "", o3.hook ? "addictive" + (o3.hook.length ? ", with " + o3.hook.length + " line" + (o3.hook.length === 1 ? "" : "s") + " of theirs" : "") : ""].filter(Boolean).join(", ") + ")" : ""));
      const words2 = list3.length > 1 ? list3.slice(0, -1).join(", ") + " and " + list3[list3.length - 1] : list3[0] || "a dose";
      return words2 + (x2.how === "later" ? ", time-release" : x2.how === "drip" ? ", on an IV drip" + run : x2.how === "shot" ? ", by an auto-injector every " + (x2.every || 30) + " min" + run : "");
    }
    return (d3.count || 0) + " lines" + (d3.quiet ? ", quiet till they're written" : "") + len;
  }
  function tellRoom(text) {
    if (!inRoom() || typeof W.ServerSend !== "function") return;
    sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
  }
  var myNick = () => {
    const P4 = W.Player;
    return P4 && (P4.Nickname || P4.Name) || "Somebody";
  };
  var forcing = (rule, but) => running().some((r3) => r3 !== but && r3.kind === "rule" && r3.rule === rule);
  function forceOn(rule, rset) {
    const d3 = defOf(rule), cur2 = state(rule);
    if (!d3 || limitOf(rule) === "never") return;
    const set = rset ? { ...cur2.set, ...rset } : cur2.set;
    if (cur2.on && (cur2.enforce || !d3.canEnforce) && (cur2.log || !d3.canLog) && JSON.stringify(set) === JSON.stringify(cur2.set)) return;
    st().rules[rule] = { ...cur2, on: true, enforce: d3.canEnforce ? true : cur2.enforce, log: d3.canLog ? true : cur2.log, set: { ...set }, cond: { ...cur2.cond }, pun: { ...cur2.pun, ids: cur2.pun.ids.slice() } };
    save();
  }
  function startPun(id, why, again, by) {
    const d3 = defs()[id];
    if (!d3) return "";
    const t3 = now(), len = d3.mins > 0 ? d3.mins * 6e4 : 0;
    if (d3.kind === "dose" && (d3.how === "once" || d3.how === "later" || !d3.how)) return giveDose(d3, why, again, by);
    if (d3.kind === "krypto") return giveKrypto(d3, why, by);
    const had = running().find((r4) => r4.id === id);
    if (had) {
      if (had.kind === "shift" && d3.shift && again !== "ignore") {
        owedLonger(id, d3.shift.mins, again === "restart");
        if (had.until && len) had.until = again === "restart" ? t3 + len : had.until + len;
        had.why = why || had.why;
        save();
        changed();
        return "\u201C" + d3.name + "\u201D " + (again === "restart" ? "owed over again: " + mins2(d3.shift.mins) : "owed longer: " + mins2(d3.shift.mins) + " more");
      }
      if (again === "ignore" || !had.until || !len || had.kind === "lines") return "";
      had.until = again === "restart" ? t3 + len : had.until + len;
      had.why = why || had.why;
      save();
      changed();
      return "\u201C" + d3.name + "\u201D " + (again === "restart" ? "started over: " + mins2(d3.mins) : "made longer by " + mins2(d3.mins));
    }
    if (running().length >= MAX_RUNNING) return "";
    const r3 = { id, name: d3.name, kind: d3.kind, why, by, start: t3, until: len ? t3 + len : 0 };
    if (d3.kind === "item") {
      if (!d3.group || !d3.item) return "";
      const it = worn2(d3.group);
      Object.assign(r3, { group: d3.group, item: JSON.parse(JSON.stringify(d3.item)), lock: d3.lock || "", off: d3.off !== false, was: !!it && it.Asset.Name === d3.item.asset, ours: false });
    }
    if (d3.kind === "rule") {
      if (!d3.rule || limitOf(d3.rule) === "never") return "";
      const other2 = running().find((x2) => x2.kind === "rule" && x2.rule === d3.rule), cur2 = state(d3.rule);
      r3.rule = d3.rule;
      if (d3.rset) r3.rset = { ...d3.rset };
      r3.prior = other2 && other2.prior ? { ...other2.prior } : { on: !!st().rules[d3.rule] && cur2.on, enforce: cur2.enforce, log: cur2.log, set: { ...cur2.set } };
      forceOn(d3.rule, r3.rset);
    }
    if (d3.kind === "lines") Object.assign(r3, { text: d3.text, count: d3.count, done: 0, quiet: d3.quiet !== false });
    if (d3.kind === "outfit") {
      if (!d3.pieces || !d3.pieces.length) return "";
      Object.assign(r3, { lock: d3.lock || "", off: d3.off !== false, had: d3.pieces.filter((p3) => {
        const it = worn2(p3.group);
        return !!it && it.Asset.Name === p3.item.asset;
      }).map((p3) => p3.group), locked: [] });
    }
    if (d3.kind === "curse") {
      const ps = d3.pieces && d3.pieces.length ? d3.pieces : null;
      Object.assign(r3, { lock: d3.lock || "", off: d3.off !== false, had: (ps || []).filter((p3) => {
        const it = worn2(p3.group);
        return !!it && it.Asset.Name === p3.item.asset;
      }).map((p3) => p3.group), locked: [] });
      const c3 = curseMany(by || d3.by || me(), d3.kinds || ["item"], { strict: d3.strict !== false, lock: d3.lock || "", end: "lift" }, ps, !!d3.empty, id);
      if (!c3.n) {
        note("\u2696\uFE0F \u201C" + d3.name + "\u201D: there was nothin' to curse.");
        return "";
      }
    }
    if (d3.kind === "shift") {
      if (!d3.shift) return "";
      const w3 = bindPlan({ pun: id }, { kind: d3.shift.kind, dkind: d3.shift.dkind, name: d3.name, mins: d3.shift.mins, pauses: d3.shift.pauses, early: d3.shift.early, dress: d3.shift.dress }, by || d3.by || me());
      if (w3) {
        note("\u2696\uFE0F \u201C" + d3.name + "\u201D: " + w3);
        return "";
      }
    }
    if (d3.kind === "dose") {
      if (!dosing()) {
        doseWhy = "nodisp";
        note("\u2696\uFE0F \u201C" + d3.name + "\u201D is a dose, and the Dispensary isn't here to give it.");
        return "";
      }
      Object.assign(r3, { doses: (d3.doses || []).map((o3) => ({ ...o3 })), how: d3.how, every: d3.every || 30, giver: by || d3.by || me(), also: why && st().rules[why] ? st().rules[why].by : 0, last: 0, drip: 0, balked: false });
      if (!doseNow(r3, true)) return "";
    }
    if (d3.kind === "dice") {
      if (!d3.dice) return "";
      r3.dice = { ...d3.dice, r: 1, won: 0, lost: 0 };
    }
    running().push(r3);
    if (d3.kind === "item") {
      enforceItem(r3, true);
      push();
    }
    if (d3.kind === "outfit") {
      holdOutfit(r3, true);
      push();
    }
    bump("pun");
    add(by || me(), "pun", "punished: \u201C" + d3.name + "\u201D (" + summary(d3) + ")" + (why ? " for breakin' \u201C" + (defOf(why) || { name: why }).name + "\u201D" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
    if (d3.tell) tellRoom(myNick() + (why ? " broke \u201C" + (defOf(why) || { name: why }).name + "\u201D and is punished: " : " is punished: ") + d3.name + " (" + (d3.kind === "lines" ? (d3.count || 0) + " lines" : d3.kind === "shift" && d3.shift ? "a " + mins2(d3.shift.mins) + " shift" : d3.kind === "dice" && d3.dice ? d3.dice.rounds + " rounds of super dice against the house" : mins2(d3.mins)) + ").");
    if (d3.kind === "dice" && r3.dice) {
      try {
        houseStart(id, by || d3.by || me(), d3.name, r3.dice.rounds, r3.dice.stakes, void 0, r3.dice.hard);
      } catch (e3) {
        console.warn("[Deed] dice:", e3);
      }
    }
    if (d3.kind === "shift" && !onShift()) note("\u{1F570}\uFE0F You owe a shift: it clocks you in by itself the next time you're on the farm (or clock in on your Shifts page).");
    changed();
    return "\u201C" + d3.name + "\u201D (" + summary(d3) + ")";
  }
  var DOSE_WHY = {
    who: "they're not on your list of who can dose you",
    off: "you've that one switched off",
    lscg: "LSCG's own wouldn't take",
    nolscg: "that one needs LSCG",
    unknown: "it has no dose by that name",
    none: "no dose was named",
    instant: "that one's all at once",
    full: "too many capsules waitin' already"
  };
  var doseWhy = "";
  function rememberDose(id) {
    const t3 = now(), kept2 = String(memo("punDoses") || "").split(",").filter((x2) => {
      const [i4, at3] = x2.split(":");
      return i4 && i4 !== id && t3 - Number(at3) < 48 * 36e5;
    });
    remember("punDoses", [...kept2, id + ":" + t3].join(","));
  }
  function giveEach(name, doses, how, giver, also, tellWhy) {
    const D4 = dosing();
    if (!D4) {
      doseWhy = "nodisp";
      if (tellWhy) note("\u2696\uFE0F \u201C" + name + "\u201D is a dose, and the Dispensary isn't here to give it.");
      return [];
    }
    const got = [], why = [];
    for (const o3 of doses) {
      const r3 = D4.dose(o3.id, o3.strength, giver, also, how, { p: o3.p, mins: how === "drip" ? 0 : o3.len || 0, hook: o3.hook });
      if (r3.ok) {
        got.push(o3.name);
        rememberDose(o3.id);
      } else {
        doseWhy = r3.why || "fail";
        why.push(o3.name + ": " + (DOSE_WHY[r3.why] || "it didn't take"));
      }
    }
    if (why.length && tellWhy) note("\u2696\uFE0F \u201C" + name + "\u201D: the Dispensary didn't give " + why.join("; ") + ".");
    return got;
  }
  function giveDose(d3, why, again, by) {
    doseWhy = "";
    const giver = by || d3.by || me(), also = why && st().rules[why] ? st().rules[why].by : 0, FD = W.FarmhandDispensary;
    const doses = (d3.doses || []).filter((o3) => !(again === "ignore" && FD && typeof FD.active === "function" && FD.active(o3.id)));
    if (!doses.length) return "";
    const got = giveEach(d3.name, doses, d3.how === "later" ? "later" : "once", giver, also, true);
    if (!got.length) return "";
    bump("pun");
    add(by || me(), "pun", "punished: \u201C" + d3.name + "\u201D (" + summary(d3) + ")" + (why ? " for breakin' \u201C" + (defOf(why) || { name: why }).name + "\u201D" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
    if (d3.tell) tellRoom(myNick() + (why ? " broke \u201C" + (defOf(why) || { name: why }).name + "\u201D and is punished: " : " is punished: ") + d3.name + ".");
    changed();
    return "\u201C" + d3.name + "\u201D (" + summary(d3) + ")";
  }
  var KRYPTO_MIN = 30;
  var KRYPTO_MAX = 240;
  var KRYPTO_KEEP = 24 * 36e5;
  var kryptoAsked = 0;
  function kryptoOwed() {
    try {
      const o3 = JSON.parse(String(memo("kryptoOwed") || "null"));
      return o3 && typeof o3 === "object" && now() - Number(o3.at) < KRYPTO_KEEP ? o3 : null;
    } catch (e3) {
      return null;
    }
  }
  function sendKrypto() {
    const o3 = kryptoOwed();
    if (!o3 || !here(BOT) || Date.now() - kryptoAsked < 6e4) return false;
    kryptoAsked = Date.now();
    remember("kryptoAt", String(now()));
    return sendTo(BOT, "deedKrypto", { id: String(o3.at).slice(-12), mins: o3.mins, by: o3.by });
  }
  function giveKrypto(d3, why, by) {
    remember("kryptoOwed", JSON.stringify({ mins: d3.mins, by: by || d3.by || me(), at: now(), name: d3.name }));
    kryptoAsked = 0;
    const sent3 = sendKrypto();
    bump("pun");
    add(by || me(), "pun", "punished: \u201C" + d3.name + "\u201D (" + summary(d3) + ")" + (why ? " for breakin' \u201C" + (defOf(why) || { name: why }).name + "\u201D" : by && by !== me() ? ", given by " + nameOf(by) : ""), true);
    if (!sent3) note("\u2696\uFE0F \u201C" + d3.name + "\u201D: your kryptonite. It finds you the next time you're with the farm girl (within a day).");
    changed();
    return "\u201C" + d3.name + "\u201D (" + summary(d3) + ")";
  }
  function onKryptoOk(m3) {
    if (m3.from !== BOT || m3.type !== "deedKryptoOk") return false;
    if (m3.ended === true) return true;
    const o3 = kryptoOwed();
    remember("kryptoOwed", void 0);
    if (m3.ok === true) note("\u{1F4A5} \u201C" + (o3 ? o3.name : "Your punishment") + "\u201D: your kryptonite's in you" + (o3 ? ", " + mins2(o3.mins) : "") + ".");
    else note("\u2696\uFE0F \u201C" + (o3 ? o3.name : "Your punishment") + "\u201D: " + (m3.why === "safe" ? "your safeword's holdin' your kryptonite off for now." : "the farm has no kryptonite of yours on its books, so nothin' happens."));
    return true;
  }
  function doseNow(r3, first) {
    const t3 = Date.now(), doses = r3.doses || [], D4 = dosing();
    if (!first && D4 && D4.safeAt && D4.safeAt() > (r3.how === "drip" ? r3.drip || 0 : r3.last || 0)) {
      endPun(r3.id, "safeword", me());
      note("\u{1F6D1} Your Dispensary's safeword: \u201C" + r3.name + "\u201D is out of you.");
      return false;
    }
    if (r3.how === "drip") {
      if (!first && t3 - (r3.drip || 0) < 6e4) return false;
      r3.drip = t3;
      const got2 = giveEach(r3.name, doses, "drip", r3.giver || me(), r3.also || 0, first || !r3.balked);
      r3.balked = !got2.length;
      return got2.length > 0;
    }
    if (!first && t3 - (r3.last || 0) < (r3.every || 30) * 6e4) return false;
    r3.last = t3;
    const got = giveEach(r3.name, doses, "once", r3.giver || me(), r3.also || 0, first || !r3.balked);
    r3.balked = !got.length;
    if (got.length && !first) {
      note("\u{1F489} The injector gives you " + got.join(" and ") + " (\u201C" + r3.name + "\u201D).");
      save();
    }
    return got.length > 0;
  }
  function endPun(id, how, by) {
    const i4 = running().findIndex((r4) => r4.id === id);
    if (i4 < 0) return false;
    const r3 = running().splice(i4, 1)[0];
    for (const k3 of Object.keys(tries2)) if (k3 === id || k3.startsWith(id + "|")) delete tries2[k3];
    for (const k3 of Object.keys(restAt2)) if (k3 === id || k3.startsWith(id + "|")) delete restAt2[k3];
    for (const k3 of Object.keys(noLock2)) if (k3 === id || k3.startsWith(id + "|")) delete noLock2[k3];
    if (r3.kind === "rule" && r3.rule && r3.prior && !forcing(r3.rule, r3) && defOf(r3.rule) && !heldByDeal(r3.rule)) {
      const cur2 = state(r3.rule);
      st().rules[r3.rule] = { ...cur2, on: r3.prior.on, enforce: r3.prior.enforce, log: r3.prior.log, set: { ...r3.prior.set || cur2.set }, cond: { ...cur2.cond }, pun: { ...cur2.pun, ids: cur2.pun.ids.slice() } };
    }
    if (r3.kind === "item" && r3.group && r3.item) {
      const it = worn2(r3.group), lk = lockedWith(r3.group), mine3 = !lk || r3.ours && lk === r3.lock;
      if (it && it.Asset.Name === r3.item.asset && mine3) {
        if (r3.off !== false && !r3.was && !running().some((x2) => x2.kind === "item" && x2.group === r3.group)) takeOff(r3.group);
        else if (lk && r3.ours) unlock2(r3.group);
        push();
      }
    }
    if (r3.kind === "outfit" || r3.kind === "curse") {
      if (r3.kind === "curse") liftPunCurses(r3.id);
      let any = false;
      for (const pc of piecesOf(r3)) {
        const g2 = pc.group, it = worn2(g2), lk = lockedWith(g2), ours = (r3.locked || []).includes(g2);
        if (!it || it.Asset.Name !== pc.item.asset || lk && !(ours && lk === r3.lock)) continue;
        if (r3.off !== false && !(r3.had || []).includes(g2) && !running().some((x2) => holds2(x2, g2))) takeOff(g2);
        else if (lk && ours) unlock2(g2);
        any = true;
      }
      if (any || r3.kind === "curse") push();
    }
    if (r3.kind === "shift" && how !== "worked") dropBound({ pun: r3.id }, by || me());
    if (r3.kind === "dice") {
      try {
        houseStop(r3.id);
      } catch (e3) {
      }
    }
    if (how === "lifted") bump("punLifted");
    const words2 = how === "lifted" ? (by && by !== me() ? who(by) + " lifted" : "You lifted") + " your punishment \u201C" + r3.name + "\u201D." : how === "written" ? "Your lines are written: \u201C" + r3.name + "\u201D is over." : how === "safeword" ? "Your safeword ended \u201C" + r3.name + "\u201D." : how === "worked" ? "Your shift's worked: \u201C" + r3.name + "\u201D is over." : how === "missed" ? "\u201C" + r3.name + "\u201D went unworked: its time ran out." : "Your punishment \u201C" + r3.name + "\u201D is over.";
    note("\u2696\uFE0F " + words2);
    add(by || me(), "pun", how === "lifted" ? (by && by !== me() ? nameOf(by) + " lifted" : "lifted") + " \u201C" + r3.name + "\u201D" : "\u201C" + r3.name + "\u201D " + (how === "written" ? "written" : how === "safeword" ? "ended by the safeword" : how === "worked" ? "worked" : how === "missed" ? "went unworked, its time ran out" : "over"), true);
    const d3 = defs()[id];
    if (d3 && d3.tell && how !== "safeword") tellRoom(how === "lifted" ? (by && by !== me() ? nameOf(by) : "Somebody") + " lifts " + myNick() + "'s punishment: " + r3.name + "." : myNick() + "'s punishment is over: " + r3.name + ".");
    save();
    changed();
    return true;
  }
  function diceProgress(id, p3) {
    const r3 = running().find((x2) => x2.id === id);
    if (r3 && r3.dice) {
      Object.assign(r3.dice, p3);
      save();
    }
  }
  function givePun(by, id) {
    const w3 = canPun(by);
    if (w3) return w3;
    if (!defs()[id]) return "nosuch";
    const s3 = startPun(id, "", "stack", by);
    if (s3 && by !== me()) note("\u2696\uFE0F " + who(by) + " punished you: " + s3 + ".");
    if (!s3 && defs()[id].kind === "dose") return doseWhy === "who" ? "who" : doseWhy === "nodisp" ? "nodisp" : doseWhy === "instant" ? "instant" : "dosefail";
    return s3 ? null : "bad";
  }
  function liftPun(by, id) {
    const w3 = canPun(by);
    if (w3) return w3;
    return endPun(id, "lifted", by) ? null : "nosuch";
  }
  function forgetPun(id) {
    if (!defs()[id] || running().some((r3) => r3.id === id)) return false;
    delete defs()[id];
    changed();
    return true;
  }
  function dropDealPuns(ct) {
    let n3 = 0;
    for (const d3 of Object.values(defs())) {
      if (d3.ct !== ct) continue;
      if (running().some((r3) => r3.id === d3.id)) endPun(d3.id, "over", 0);
      delete defs()[d3.id];
      n3++;
      for (const s3 of Object.values(st().rules)) if (s3.pun && s3.pun.ids.includes(d3.id)) s3.pun.ids = s3.pun.ids.filter((x2) => x2 !== d3.id);
    }
    if (n3) changed();
    return n3;
  }
  var WEEK = 7 * 864e5;
  function whichPuns(key, cfg, t3) {
    if (!cfg.climb || cfg.ids.length < 2) return { ids: cfg.ids, step: -1 };
    const ck = "climb." + key, was = String(memo(ck) || "").split("|"), at3 = Number(was[1]) || 0;
    const step = at3 && t3 - at3 < WEEK ? Math.min(cfg.ids.length - 1, (Number(was[0]) || 0) + 1) : 0;
    remember(ck, step + "|" + t3);
    return { ids: [cfg.ids[step]], step };
  }
  var stepWords = (step, of) => step < 0 ? "" : step === 0 ? "" : step >= of - 1 ? " (the top of the ladder: broken again inside a week)" : " (a step up: broken again inside a week)";
  function onClauseBroken(key, cfg, name, by) {
    if (!cfg.ids.length) return [];
    const t3 = now(), mk = "punAt." + key, since3 = Math.max(t3 - cfg.win * 6e4, Number(memo(mk) || 0));
    const n3 = (st().breaks[key] || []).filter((x2) => x2 > since3).length;
    if (n3 < cfg.n) return [];
    remember(mk, t3);
    const got = [], w3 = whichPuns(key, cfg, t3);
    for (const id of w3.ids) {
      const r3 = startPun(id, "", cfg.again, by);
      if (r3) got.push(r3 + stepWords(w3.step, cfg.ids.length));
    }
    if (got.length) note("\u2696\uFE0F You broke \u201C" + name + "\u201D: " + got.join("; ") + ".");
    return got;
  }
  function onBroken(rule) {
    const s3 = st().rules[rule];
    if (!s3 || !s3.pun || !s3.pun.ids.length) return;
    const t3 = now(), key = "punAt." + rule, since3 = Math.max(t3 - s3.pun.win * 6e4, Number(memo(key) || 0));
    const n3 = (st().breaks[rule] || []).filter((x2) => x2 > since3).length;
    if (n3 < s3.pun.n) return;
    remember(key, t3);
    const got = [], w3 = whichPuns(rule, s3.pun, t3);
    for (const id of w3.ids) {
      const r3 = startPun(id, rule, s3.pun.again, 0);
      if (r3) got.push(r3 + stepWords(w3.step, s3.pun.ids.length));
    }
    const d3 = defOf(rule);
    if (got.length) note("\u2696\uFE0F You broke \u201C" + (d3 ? d3.name : rule) + "\u201D: " + got.join("; ") + ".");
  }
  var tries2 = {};
  var restAt2 = {};
  var lastTry2 = {};
  var piecesOf = (r3) => {
    const d3 = defs()[r3.id];
    return d3 && d3.pieces || [];
  };
  var holds2 = (r3, g2) => r3.kind === "item" && r3.group === g2 || r3.kind === "outfit" && piecesOf(r3).some((p3) => p3.group === g2);
  var heldByPun = (group) => running().some((r3) => holds2(r3, group));
  var holder = (group) => running().filter((r3) => holds2(r3, group)).sort((a3, b2) => b2.start - a3.start)[0];
  var noLock2 = {};
  var toldAt2 = {};
  function holdOne(r3, g2, s3, key, first) {
    if (holder(g2) !== r3) return false;
    const t3 = Date.now();
    if (t3 < (restAt2[key] || 0)) return false;
    if (!first && t3 - (lastTry2[key] || 0) < 1200) return false;
    const it = worn2(g2), on2 = !!it && it.Asset.Name === s3.asset;
    const needLock = !!r3.lock && !lockedWith(g2) && !noLock2[key];
    if (on2 && !needLock) {
      tries2[key] = 0;
      return false;
    }
    lastTry2[key] = t3;
    if (!first) tries2[key] = (tries2[key] || 0) + 1;
    if (tries2[key] > 4) {
      restAt2[key] = t3 + 6e4;
      tries2[key] = 0;
      note("\u2696\uFE0F Your punishment \u201C" + r3.name + "\u201D couldn't hold" + (r3.kind === "outfit" ? " (" + s3.name + ")" : "") + ", and rests a minute.");
      return false;
    }
    const mine3 = () => {
      if (r3.kind === "item") r3.ours = true;
      else r3.locked = [.../* @__PURE__ */ new Set([...r3.locked || [], g2])];
      save();
    };
    if (on2) {
      const ok2 = lockOn(g2, r3.lock || "", r3.by || me());
      if (ok2) mine3();
      else noLock2[key] = true;
      return ok2;
    }
    delete noLock2[key];
    const ok = wear(g2, s3, "", r3.by || me());
    if (ok && r3.lock) {
      if (lockOn(g2, r3.lock, r3.by || me())) mine3();
      else noLock2[key] = true;
    }
    if (ok && !first) {
      if (r3.kind === "item") note("\u2696\uFE0F \u201C" + r3.name + "\u201D goes back on.");
      else if (t3 - (toldAt2[r3.id] || 0) > 1e4) {
        toldAt2[r3.id] = t3;
        note("\u2696\uFE0F " + s3.name + " goes back on (\u201C" + r3.name + "\u201D).");
      }
    }
    return ok;
  }
  function enforceItem(r3, first) {
    return !!r3.group && !!r3.item && holdOne(r3, r3.group, r3.item, r3.id, first);
  }
  function holdOutfit(r3, first) {
    let any = false;
    for (const pc of piecesOf(r3)) if (holdOne(r3, pc.group, pc.item, r3.id + "|" + pc.group, first)) any = true;
    return any;
  }
  function punTick() {
    const P4 = W.Player;
    if (!P4 || !P4.MemberNumber || !Array.isArray(P4.Appearance)) return;
    let dirty = false;
    const t3 = now();
    for (const r3 of running().slice()) {
      if (r3.until && t3 >= r3.until) {
        if (r3.kind === "shift") {
          const n3 = onShift(), pl2 = plans().find((x2) => x2.pun === r3.id);
          if (n3 && pl2 && n3.id === pl2.id) continue;
          endPun(r3.id, "missed", 0);
          continue;
        }
        endPun(r3.id, "over", 0);
        continue;
      }
      if ((r3.kind === "outfit" || r3.kind === "curse") && !defs()[r3.id]) {
        endPun(r3.id, "over", 0);
        continue;
      }
      if (r3.kind === "item" && enforceItem(r3)) dirty = true;
      if (r3.kind === "outfit" && holdOutfit(r3)) dirty = true;
      if (r3.kind === "rule" && r3.rule) {
        if (limitOf(r3.rule) === "never") endPun(r3.id, "lifted", me());
        else forceOn(r3.rule, r3.rset);
      }
      if (r3.kind === "dose") doseNow(r3);
    }
    if (kryptoOwed()) sendKrypto();
    if (dirty) push();
  }
  var owedLines = () => running().find((r3) => r3.kind === "lines");
  var plain2 = (t3) => t3.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  var isTheLine = (text) => {
    const r3 = owedLines();
    return !!r3 && !!r3.text && plain2(spoken(String(text || ""))) === plain2(r3.text);
  };
  function writeLine(text) {
    const r3 = owedLines();
    if (!r3 || !r3.text) return "none";
    if (plain2(text) !== plain2(r3.text)) return "wrong";
    r3.done = (r3.done || 0) + 1;
    if (r3.done >= (r3.count || 1)) {
      endPun(r3.id, "written", me());
      return "done";
    }
    save();
    changed();
    return "ok";
  }
  function initLinesHeard(mod2) {
    try {
      mod2.hookFunction("ServerSend", 8, (args, next2) => {
        try {
          const d3 = args[1];
          if (args[0] === "ChatRoomChat" && d3 && d3.Type === "Chat" && owedLines()) {
            const raw = (Array.isArray(d3.Dictionary) ? d3.Dictionary : []).find((x2) => x2 && typeof x2.Original === "string");
            const text = raw ? String(raw.Original) : String(d3.Content || "");
            if (isTheLine(text)) {
              const r3 = owedLines(), w3 = writeLine(spoken(text)), left3 = Math.max(0, (r3.count || 0) - (r3.done || 0));
              if (w3 === "ok") note("\u270D\uFE0F That's one, said out loud. " + left3 + " to go.");
            }
          }
        } catch (e3) {
        }
        return next2(args);
      });
    } catch (e3) {
    }
  }
  function punSafeword(hard, from) {
    const out = [];
    if (!hard && from === "deed" && kryptoOwed()) remember("kryptoOwed", void 0);
    if (!hard && from === "deed" && here(BOT) && now() - Number(memo("kryptoAt") || 0) < KRYPTO_MAX * 6e4) {
      sendTo(BOT, "deedKrypto", { end: true });
      remember("kryptoAt", void 0);
      out.push("your kryptonite");
    }
    if (!hard && from === "deed") {
      const D4 = dosing(), ids = String(memo("punDoses") || "").split(",").map((x2) => x2.split(":")[0]).filter((x2) => /^[a-z]{1,30}$/.test(x2));
      if (D4 && ids.length && D4.endDoses(ids) > 0) out.push("the doses it gave");
      remember("punDoses", void 0);
    }
    for (const r3 of running().slice()) {
      const talky = r3.kind === "lines" || r3.kind === "rule" && !!r3.rule && !!(defOf(r3.rule) || { talk: false }).talk;
      if (!hard || talky || from === "game" && (r3.kind === "item" || r3.kind === "outfit" || r3.kind === "curse")) {
        out.push(r3.name);
        endPun(r3.id, "safeword", me());
      }
    }
    return out;
  }
  var theirs7 = {};
  var expect4 = {};
  var expecting4 = (mn) => !!expect4[mn] && Date.now() - expect4[mn] < 6e4;
  var sentAt3 = {};
  var slow4 = (mn) => {
    const t3 = Date.now(), l3 = sentAt3[mn] = (sentAt3[mn] || []).filter((x2) => t3 - x2 < 6e4);
    if (l3.length >= 30) return true;
    l3.push(t3);
    return false;
  };
  var theirPun = (mn) => theirs7[mn] || null;
  var askPun = (mn) => {
    expect4[mn] = Date.now();
    return sendTo(mn, "deedPunAsk", {});
  };
  var askPunDo = (mn, op, data) => {
    expect4[mn] = Date.now();
    return sendTo(mn, "deedPunDo", { op, ...data });
  };
  var slimSpec = (s3) => s3 ? { asset: s3.asset, name: s3.name } : void 0;
  var slimDef = (d3) => ({ ...d3, item: slimSpec(d3.item), pieces: d3.pieces ? d3.pieces.map((p3) => ({ group: p3.group, kind: p3.kind, item: slimSpec(p3.item) })) : void 0 });
  var slimRun = (r3) => ({ ...r3, item: slimSpec(r3.item) });
  var viewFor5 = (mn) => ({
    defs: onlyTheirs(punDefs(), mn, (d3) => d3.by === mn).map(slimDef),
    running: onlyTheirs(punRunning(), mn, (r3) => r3.by === mn || !!defs()[r3.id] && defs()[r3.id].by === mn).map(slimRun),
    may: !canPun(mn),
    crafts: may(mn, "punish") || may(mn, "curses") ? myCrafts(false).slice(0, 60).map((c3) => ({ i: c3.i, name: c3.name, item: c3.item, groups: c3.groups })) : []
  });
  function cleanCrafts(v3) {
    return (Array.isArray(v3) ? v3 : []).slice(0, 60).map((x2) => x2 && typeof x2 === "object" ? x2 : null).filter((x2) => !!x2 && Number.isInteger(x2.i) && typeof x2.item === "string" && /^[A-Za-z0-9_]{1,60}$/.test(x2.item)).map((x2) => ({ i: x2.i, name: oneLine(x2.name, 40) || String(x2.item), item: String(x2.item), groups: strs(x2.groups) }));
  }
  function onPunMsg(m3) {
    const from = m3.from;
    if (onKryptoOk(m3)) return true;
    if (m3.type === "deedPunAsk") {
      if (!may(from, "view")) {
        sendTo(from, "deedPunNo", { why: "view" });
        return true;
      }
      sendTo(from, "deedPun", viewFor5(from));
      return true;
    }
    if (m3.type === "deedPunDo") {
      if (slow4(from)) {
        sendTo(from, "deedPunNo", { why: "slow" });
        return true;
      }
      const op = String(m3.op || ""), id = typeof m3.id === "string" ? m3.id : "";
      let why = "bad";
      if (op === "make") {
        const r3 = makePun(from, m3.def && typeof m3.def === "object" ? m3.def : {});
        why = r3.why;
        if (!why && typeof m3.rule === "string") pinToRule(from, m3.rule, r3.id);
      } else if (op === "drop") why = dropPun(from, id);
      else if (op === "give") why = givePun(from, id);
      else if (op === "lift") why = liftPun(from, id);
      if (why) sendTo(from, "deedPunNo", { why });
      if (may(from, "view")) sendTo(from, "deedPun", viewFor5(from));
      return true;
    }
    if (m3.type === "deedPun") {
      if (!expecting4(from)) return true;
      const dl = Array.isArray(m3.defs) ? m3.defs : [], rl = Array.isArray(m3.running) ? m3.running : [];
      const ds = dl.slice(0, MAX_DEFS).map((x2) => x2 && typeof x2 === "object" ? cleanDef(String(x2.id || ""), x2) : null).filter((x2) => !!x2);
      const rs = rl.slice(0, MAX_RUNNING).map(cleanRunning).filter((x2) => !!x2);
      theirs7[from] = { at: now(), defs: ds, running: rs, may: m3.may === true, why: theirs7[from] ? theirs7[from].why : "", crafts: cleanCrafts(m3.crafts) };
      changed();
      return true;
    }
    if (m3.type === "deedPunNo") {
      if (!expecting4(from)) return true;
      const why = typeof m3.why === "string" ? m3.why : "";
      const words2 = why === "view" ? "They haven't let you see their Deed." : why === "slow" ? "Too many changes at once: wait a minute." : PUN_WHY[why] || "Their Deed said no.";
      theirs7[from] = { ...theirs7[from] || { at: now(), defs: [], running: [], may: false, crafts: [] }, why: words2 };
      changed();
      return true;
    }
    return false;
  }
  function pinToRule(by, rule, id) {
    if (!defOf(rule) || !defs()[id]) return "nosuch";
    const cur2 = state(rule).pun;
    if (cur2.ids.includes(id)) return null;
    return setRule(by, rule, { pun: { ...cur2, ids: [...cur2.ids, id].slice(-10) } });
  }
  var _resetPun = () => {
    for (const k3 of Object.keys(sentAt3)) delete sentAt3[Number(k3)];
  };
  function initPunish() {
    whenBroken(onBroken);
    whenBound((pl2, how, by) => {
      if (!pl2.pun || !running().some((r3) => r3.id === pl2.pun)) return;
      if (how === "done") endPun(pl2.pun, "worked", me());
      else if (how === "safeword") endPun(pl2.pun, "safeword", me());
      else if (how === "let") endPun(pl2.pun, "lifted", by);
    });
    addCheck((type, msg) => {
      const r3 = owedLines();
      if (!r3 || !r3.quiet || type !== "Chat" || isTheLine(msg)) return null;
      return { id: "punish.lines", why: "you've lines to write first (" + ((r3.count || 0) - (r3.done || 0)) + " left): say the line itself, word for word, or write it in your Deed", force: true };
    });
    setInterval(punTick, 1500);
  }

  // deed/src/rulescode.ts
  var CODE_HEAD = "FDR1.";
  var CODE_MAX = 3e4;
  var LZ = () => W.LZString || null;
  function codeOf(rules) {
    const out = {};
    const ids = new Set(allDefs().map((d3) => d3.id));
    for (const [id, s3] of Object.entries(rules)) {
      if (!s3 || !s3.on || !ids.has(id)) continue;
      out[id] = { on: true, enforce: !!s3.enforce, log: !!s3.log, set: s3.set, own: !!s3.own, ...s3.own ? { cond: s3.cond } : {} };
    }
    const z3 = LZ();
    return z3 ? CODE_HEAD + z3.compressToBase64(JSON.stringify({ v: 1, rules: out })) : "";
  }
  function readCode(code) {
    const c3 = String(code || "").replace(/\s+/g, "");
    if (!c3.startsWith(CODE_HEAD) || c3.length > CODE_MAX) return null;
    try {
      const z3 = LZ(), txt = z3 && z3.decompressFromBase64(c3.slice(CODE_HEAD.length));
      const o3 = txt ? JSON.parse(txt) : null;
      if (!o3 || typeof o3 !== "object" || !o3.rules || typeof o3.rules !== "object") return null;
      const ids = new Set(allDefs().map((d3) => d3.id)), out = {};
      for (const [id, p3] of Object.entries(o3.rules).slice(0, 200)) {
        if (!ids.has(id) || !p3 || typeof p3 !== "object") continue;
        const x2 = p3;
        out[id] = {
          on: true,
          enforce: x2.enforce === true,
          log: x2.log === true,
          ...x2.set && typeof x2.set === "object" ? { set: x2.set } : {},
          own: x2.own === true,
          ...x2.own === true && x2.cond && typeof x2.cond === "object" ? { cond: x2.cond } : {}
        };
      }
      return out;
    } catch (e3) {
      return null;
    }
  }
  function putCode(by, code) {
    const r3 = readCode(code);
    if (!r3) return { done: 0, same: 0, skipped: 0, why: "That isn't a Rule book code (they start " + CODE_HEAD + ")." };
    const out = { done: 0, same: 0, skipped: 0, why: "" };
    for (const [id, p3] of Object.entries(r3)) {
      const why = setRule(by, id, p3);
      if (!why) out.done++;
      else if (why === "same") out.same++;
      else out.skipped++;
    }
    return out;
  }
  var putWords = (p3) => p3.why || (p3.done ? p3.done + " rule" + (p3.done === 1 ? "" : "s") + " put on or changed" : "Nothin' changed") + (p3.same ? ", " + p3.same + " already so" : "") + (p3.skipped ? ", " + p3.skipped + " left as they were (a limit, a Deed holds it, or no say)" : "") + ".";
  var answers = {};
  var codeAnswer = (mn) => answers[mn] && Date.now() - answers[mn].at < 12e4 ? answers[mn].p : null;
  var sendCode = (mn, code) => {
    delete answers[mn];
    return sendTo(mn, "deedRulesCode", { code: String(code).replace(/\s+/g, "").slice(0, CODE_MAX) });
  };
  function onCodeMsg(m3) {
    if (m3.type === "deedRulesCode") {
      sendTo(m3.from, "deedRulesCodeSaid", putCode(m3.from, String(m3.code || "")));
      return true;
    }
    if (m3.type === "deedRulesCodeSaid") {
      if (!isMember(m3.from)) return true;
      const n3 = (v3) => typeof v3 === "number" && v3 >= 0 && v3 < 1e3 ? Math.floor(v3) : 0;
      answers[m3.from] = { at: Date.now(), p: { done: n3(m3.done), same: n3(m3.same), skipped: n3(m3.skipped), why: oneLine(m3.why, 200) } };
      changed();
      return true;
    }
    return false;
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
    const h4 = Math.floor(m3 / 60);
    if (h4 < 24) return h4 + " hour" + (h4 === 1 ? "" : "s") + " ago";
    const d3 = Math.floor(h4 / 24);
    return d3 + " day" + (d3 === 1 ? "" : "s") + " ago";
  }

  // deed/src/ui/gearpick.tsx
  var val = (e3) => e3.currentTarget.value;
  var ticked = (e3) => e3.currentTarget.checked;
  var mine2 = () => myCrafts(true).map((c3) => ({ key: "m" + c3.i, name: c3.name + (c3.priv ? " (private)" : ""), item: c3.item, groups: c3.groups }));
  var theirs8 = (mn) => {
    const t3 = mn > 0 ? theirPun(mn) : null;
    return (t3 ? t3.crafts : []).map((c3) => ({ key: "t" + c3.i, i: c3.i, cn: c3.name, name: c3.name, item: c3.item, groups: c3.groups }));
  };
  var slotLabel = (g2) => {
    const s3 = itemGroups().find((x2) => x2.id === g2);
    return s3 ? s3.label : g2;
  };
  function OneSource(props) {
    const { mn, m: m3, put: put2, groups } = props, g2 = typeof m3.group === "string" ? m3.group : "", from = String(m3.from || (props.worn === false ? "named" : "worn"));
    const mc = mine2(), tc = mn > 0 ? theirs8(mn) : [], fits = (c3) => !g2 || c3.groups.includes(g2);
    const pickMine = (key) => {
      const c3 = mc.find((x2) => x2.key === key), raw = c3 ? (W.Player.Crafting || [])[Number(key.slice(1))] : null, cc = raw ? cleanCraft(raw, me()) : null;
      if (!c3 || !cc) return;
      put2({ from: "craft", craft: cc, cn: c3.name, group: c3.groups.includes(g2) ? g2 : c3.groups[0] });
    };
    const pickTheirs = (key) => {
      const c3 = tc.find((x2) => x2.key === key);
      if (c3) put2({ from: "theirs", ci: c3.i, cn: c3.cn, group: c3.groups.includes(g2) ? g2 : c3.groups[0] });
    };
    const chosenMine = from === "craft" ? mc.find((c3) => c3.name === m3.cn) : void 0;
    const chosenTheirs = from === "theirs" ? tc.find((c3) => c3.i === m3.ci) : void 0;
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Where" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Where", value: g2, onChange: (e3) => put2({ group: val(e3) }), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "(pick a slot)" }),
          groups.map((x2) => /* @__PURE__ */ u2("option", { value: x2.id, children: x2.label }))
        ] })
      ] }),
      props.worn !== false && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "gearfrom", checked: from === "worn", onChange: () => put2({ from: "worn" }) }),
        " What ",
        mn ? "they're" : "you're",
        " wearin' there ",
        mn === -1 ? "when they sign" : "now",
        ", just as it is"
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "gearfrom", checked: from === "craft", onChange: () => put2({ from: "craft" }) }),
        " A craft from your crafting list"
      ] }),
      mn > 0 && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "gearfrom", checked: from === "theirs", onChange: () => put2({ from: "theirs" }) }),
        " A craft from their crafting list",
        !tc.length ? " (none they've shared, or their Deed hasn't said yet)" : ""
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "gearfrom", checked: from === "named", onChange: () => put2({ from: "named" }) }),
        " A thing by its game name"
      ] }),
      from === "named" && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Its game name" }),
        /* @__PURE__ */ u2("input", { value: String(m3.asset || ""), maxLength: 60, placeholder: "e.g. BallGag", onInput: (e3) => put2({ asset: val(e3) }) })
      ] }),
      from === "craft" && (mc.length ? /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Your craft" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Your craft", value: chosenMine ? chosenMine.key : "", onChange: (e3) => pickMine(val(e3)), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "(pick one)" }),
          mc.filter(fits).map((c3) => /* @__PURE__ */ u2("option", { value: c3.key, children: [
            c3.name,
            " \xB7 ",
            c3.item
          ] }))
        ] })
      ] }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Your crafting list is empty (or nothin' in it is gear that goes on)." })),
      from === "theirs" && tc.length > 0 && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Their craft" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Their craft", value: chosenTheirs ? chosenTheirs.key : "", onChange: (e3) => pickTheirs(val(e3)), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "(pick one)" }),
          tc.filter(fits).map((c3) => /* @__PURE__ */ u2("option", { value: c3.key, children: [
            c3.name,
            " \xB7 ",
            c3.item
          ] }))
        ] })
      ] }),
      (from === "craft" || from === "theirs") && g2 && /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Crafts that go on ",
        slotLabel(g2),
        g2 ? "" : " (pick one: the slot follows it)",
        `. Its own lock's left off: this says what locks it. A craft made in LSCG with "cursed" or "enchanted" in its name starts that LSCG curse from `,
        mn ? "their" : "your",
        " own LSCG, if ",
        mn ? "they've" : "you've",
        " let its maker."
      ] })
    ] });
  }
  function OutfitSource(props) {
    const { mn, m: m3, put: put2 } = props, from = String(m3.from || "code"), kinds = Array.isArray(m3.kinds) ? m3.kinds : ["item", "cloth"];
    const [paste, setPaste] = d2(""), [kept2, setKept] = d2(""), [said3, setSaid] = d2("");
    const list3 = keptOutfits();
    const take = (r3, where) => {
      if (!r3.pieces.length) {
        setSaid(r3.why);
        put2({ code: "" });
        return;
      }
      put2({ from: "code", code: packOutfit(r3.pieces) });
      setSaid("Read " + where + ": " + outfitWords(r3.pieces) + (r3.skipped ? " (" + r3.skipped + " left out: the game doesn't know them, or there were too many)" : "") + ".");
    };
    const pieces2 = from === "code" && typeof m3.code === "string" && m3.code ? onlyKinds(readOutfit(m3.code).pieces, kinds) : [];
    const tick3 = (k3, on2) => put2({ kinds: on2 ? [.../* @__PURE__ */ new Set([...kinds, k3])] : kinds.filter((x2) => x2 !== k3) });
    return /* @__PURE__ */ u2("div", { children: [
      props.worn !== false && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "outfrom", checked: from === "worn", onChange: () => put2({ from: "worn" }) }),
        " ",
        props.wornWords || "What " + (mn ? "they're" : "you're") + " wearin' " + (mn === -1 ? "when they sign" : "now")
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "outfrom", checked: from === "code", onChange: () => put2({ from: "code" }) }),
        " An outfit: a code, or one you've kept"
      ] }),
      from === "code" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Paste an outfit code" }),
          /* @__PURE__ */ u2("textarea", { rows: 3, "aria-label": "Outfit code", value: paste, placeholder: "The game's, BCX's, LSCG's, MBS's or WCE's", onInput: (e3) => setPaste(e3.currentTarget.value) })
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", disabled: !paste.trim(), onClick: () => take(readOutfit(paste), "the code"), children: "Read it" }) }),
        list3.length > 0 && /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Or one you've kept" }),
          /* @__PURE__ */ u2("span", { class: "row", children: [
            /* @__PURE__ */ u2("select", { "aria-label": "One you've kept", value: kept2, onChange: (e3) => setKept(val(e3)), children: [
              /* @__PURE__ */ u2("option", { value: "", children: "(pick one)" }),
              /* @__PURE__ */ u2("option", { value: "worn", children: "what you've on now" }),
              list3.map((k3) => /* @__PURE__ */ u2("option", { value: k3.id, children: [
                k3.from,
                ": ",
                k3.label
              ] }))
            ] }),
            /* @__PURE__ */ u2("button", { class: "btn", disabled: !kept2, onClick: () => take(keptOutfit(kept2), kept2 === "worn" ? "what you've on" : "that outfit"), children: "Use it" })
          ] })
        ] }),
        !list3.length && /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: () => take(keptOutfit("worn"), "what you've on"), children: "Use what you've on now" }) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Which of it" }),
        /* @__PURE__ */ u2("div", { class: "row", children: ["item", "cloth", "body"].map((k3) => /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: kinds.includes(k3), onChange: (e3) => tick3(k3, ticked(e3)) }),
          " ",
          KIND_WORDS[k3]
        ] })) })
      ] }),
      said3 && /* @__PURE__ */ u2("p", { class: "muted", children: said3 }),
      pieces2.length > 0 && /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Goes on: ",
        pieces2.slice(0, 14).map((p3) => p3.item.name).join(", "),
        pieces2.length > 14 ? ", and " + (pieces2.length - 14) + " more" : "",
        "."
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Your LSCG outfit collection, MBS's wheel outfits and your wardrobe are only read, never changed." })
    ] });
  }
  var DRONES = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];
  function ShiftFields(props) {
    const s3 = props.m.shift && typeof props.m.shift === "object" ? props.m.shift : {};
    const set = (x2) => props.put({ shift: { kind: "stock", dkind: "labour", mins: 60, dress: true, pauses: 1, early: true, ...s3, ...x2 } });
    const kind = String(s3.kind || "stock");
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { children: [
          "As ",
          /* @__PURE__ */ u2("select", { "aria-label": "Shift as", value: kind, onChange: (e3) => set({ kind: val(e3) }), children: [
            /* @__PURE__ */ u2("option", { value: "stock", children: "livestock" }),
            /* @__PURE__ */ u2("option", { value: "hand", children: "a farmhand" }),
            /* @__PURE__ */ u2("option", { value: "drone", children: "a drone" })
          ] })
        ] }),
        kind === "drone" && /* @__PURE__ */ u2("select", { "aria-label": "Drone kind", value: String(s3.dkind || "labour"), onChange: (e3) => set({ dkind: val(e3) }), children: DRONES.map((d3) => /* @__PURE__ */ u2("option", { value: d3, children: d3 })) }),
        /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "number", "aria-label": "Shift minutes", min: 15, max: 720, size: 5, value: String(s3.mins || 60), onInput: (e3) => set({ mins: Number(val(e3)) }) }),
          " minutes worked"
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { children: [
          "Pauses ",
          /* @__PURE__ */ u2("input", { type: "number", "aria-label": "Pauses", min: 0, max: 5, size: 3, value: String(s3.pauses ?? 1), onInput: (e3) => set({ pauses: Number(val(e3)) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: s3.early !== false, onChange: (e3) => set({ early: ticked(e3) }) }),
          ` leavin' early breaks "Keep your shifts" (what's left is still owed)`
        ] }),
        kind !== "drone" && /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: s3.dress !== false, onChange: (e3) => set({ dress: ticked(e3) }) }),
          " the farm dresses them for it"
        ] })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "It clocks them in by itself the next time they're on the farm (or they clock in on their Shifts page). Time only counts while they're on; the safeword ends it." })
    ] });
  }
  function RuleSetFields(props) {
    const d3 = defOf(props.rule);
    if (!d3 || !d3.settings.length) return null;
    const rset = props.m.rset && typeof props.m.rset === "object" ? props.m.rset : {};
    const base = props.mn ? {} : state(props.rule).set;
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Its settings while it's forced (left as they are: ",
        props.mn ? "the rule's own" : "yours now",
        "):"
      ] }),
      d3.settings.map((x2) => /* @__PURE__ */ u2(Field, { s: x2, v: rset[x2.id] ?? base[x2.id] ?? x2.def, off: false, on: (v3) => props.put({ rset: { ...rset, [x2.id]: v3 } }) }))
    ] });
  }

  // deed/src/ui/curse.tsx
  var val2 = (e3) => e3.currentTarget.value;
  var ticked2 = (e3) => e3.currentTarget.checked;
  function viewOf(mn) {
    if (!mn) {
      const w3 = canCurse(me());
      return { mn: 0, curses: curseList(), never: st().curseNever.slice(), may: !w3, why: w3 ? CURSE_WHY[w3] : "" };
    }
    const t3 = theirCurses(mn);
    return t3 ? { mn, curses: t3.curses, never: t3.never, may: t3.may, why: t3.why } : null;
  }
  function CurseCards(props) {
    const { mn } = props, v3 = viewOf(mn), [msg, setMsg] = d2("");
    if (!v3) return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1FA84} Curses" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who may see them." }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => {
        askCurses(mn);
        setMsg("Asked: their Deed answers if it lets you.");
      }, children: "See their curses" }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
    const act = (op, g2, set) => {
      if (mn) {
        askCurseDo(mn, op, { group: g2, set });
        setMsg("Sent: their Deed answers.");
        return;
      }
      const w3 = op === "allow" ? allowWorn(me(), g2) : op === "lift" ? liftCurse(me(), g2) : setCurse(me(), g2, set || {});
      setMsg(w3 ? CURSE_WHY[w3] : op === "allow" ? "Allowed." : op === "lift" ? "Lifted." : "Saved.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1FA84} Curses" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "A cursed slot keeps what's on it: taken off, it comes back; somethin' else put there is swapped back." }),
        v3.why && /* @__PURE__ */ u2("p", { class: "muted", children: v3.why }),
        !v3.curses.length ? /* @__PURE__ */ u2("p", { class: "muted", children: "Nothin' cursed." }) : /* @__PURE__ */ u2("ul", { class: "list", children: v3.curses.map((c3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: slotName(c3.group) }),
            ": ",
            what(c3),
            ". ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              c3.on ? whenWords(c3) : "switched off",
              c3.by ? ", by " + (c3.by === (mn || me()) ? mn ? "them" : "you" : nameOf(c3.by)) : "",
              "."
            ] })
          ] }),
          v3.may && /* @__PURE__ */ u2("span", { class: "row", style: "margin:0", children: [
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => act("set", c3.group, { on: !c3.on }), children: c3.on ? "Switch off" : "Switch on" }),
            /* @__PURE__ */ u2("button", { class: "btn", title: "Allow what's on " + (mn ? "their" : "your") + " " + slotName(c3.group) + " now, too", onClick: () => act("allow", c3.group), children: "Allow what's on now" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => act("lift", c3.group), children: "Lift" })
          ] })
        ] })) }),
        msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
      ] }),
      v3.may && /* @__PURE__ */ u2(CurseMake, { mn, never: v3.never, have: v3.curses.map((c3) => c3.group) }),
      v3.may && /* @__PURE__ */ u2(CurseMany, { mn }),
      v3.may && v3.curses.length > 0 && /* @__PURE__ */ u2(AllowMore, { mn, cursed: v3.curses.filter((c3) => c3.items.length || !c3.bare).map((c3) => c3.group) }),
      !mn && /* @__PURE__ */ u2(NeverCard, {})
    ] });
  }
  function CurseMake(props) {
    const { mn } = props, [src, setSrc] = d2({ from: "worn" }), [strict, setStrict] = d2(true), [bare, setBare] = d2(false), [lock2, setLock] = d2("");
    const [when2, setWhen] = d2(false), [cond, setCond] = d2(freshCond()), [end, setEnd] = d2("off"), [msg, setMsg] = d2("");
    const g2 = typeof src.group === "string" ? src.group : "";
    const slots = curseGroups().filter((s3) => !props.never.includes(s3.id) && !props.have.includes(s3.id)), sl = slots.find((s3) => s3.id === g2);
    const has = !mn && g2 ? capture(g2) : null, worn3 = (src.from || "worn") === "worn";
    const go3 = () => {
      if (!g2) {
        setMsg("Pick a slot first.");
        return;
      }
      const set = { strict, bare: sl && sl.bare ? bare : false, lock: sl && sl.body ? "" : lock2, cond: when2 ? cond : freshCond(), end };
      if (mn) {
        askCurseDo(mn, "add", worn3 ? { group: g2, set } : { group: g2, set, src: cleanSrc(src) });
        setMsg("Sent: their Deed curses it, if it lets you.");
        return;
      }
      let put2 = null;
      if (!worn3) {
        const f4 = specFrom(cleanSrc(src), g2, me());
        if (!f4.spec) {
          setMsg(CURSE_WHY[f4.why || "bad"]);
          return;
        }
        put2 = f4.spec;
      }
      const w3 = addCurse(me(), g2, set, put2);
      setMsg(w3 ? CURSE_WHY[w3] : "Cursed.");
      if (!w3) setSrc({ from: "worn" });
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F52E} Curse a slot" }),
      /* @__PURE__ */ u2(OneSource, { mn, m: src, put: (x2) => setSrc({ ...src, ...x2 }), groups: slots }),
      g2 && worn3 && /* @__PURE__ */ u2("p", { class: "muted", children: mn ? "It keeps what's on it now (their Deed takes it down)." : has ? "It keeps what's on it now: " + has.name + "." : "Nothin's on it now: it's kept bare." }),
      g2 && !worn3 && /* @__PURE__ */ u2("p", { class: "muted", children: "That's put on first, then the slot's cursed to keep it." }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: strict, onChange: (e3) => setStrict(ticked2(e3)) }),
        " Kept just as it is (its colour and settings come back too)"
      ] }),
      (!sl || sl.bare) && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: bare, onChange: (e3) => setBare(ticked2(e3)) }),
        " It may be bare too (taken off is fine; only somethin' else there isn't)"
      ] }),
      (!sl || !sl.body) && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Locked with" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Curse lock", value: lock2, onChange: (e3) => setLock(val2(e3)), children: LOCKS.map((l3) => /* @__PURE__ */ u2("option", { value: l3.id, children: l3.label })) })
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: when2, onChange: (e3) => setWhen(ticked2(e3)) }),
        " Only at certain times or places, or till a date"
      ] }),
      when2 && /* @__PURE__ */ u2(CondEdit, { c: cond, off: false, on: setCond }),
      when2 && cond.until > 0 && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "At the end" }),
        /* @__PURE__ */ u2("select", { "aria-label": "At the end", value: end, onChange: (e3) => setEnd(val2(e3)), children: [
          /* @__PURE__ */ u2("option", { value: "off", children: "it's switched off (and can be switched on again)" }),
          /* @__PURE__ */ u2("option", { value: "lift", children: "it's lifted" })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: go3, children: "Curse it" }) }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function CurseMany(props) {
    const { mn } = props, [m3, setM] = d2({ from: "now", kinds: ["item"], empty: false }), [strict, setStrict] = d2(true), [lock2, setLock] = d2(""), [msg, setMsg] = d2("");
    const put2 = (x2) => setM({ ...m3, ...x2 }), whole = m3.from === "now", kinds = cleanKinds(m3.kinds);
    const go3 = () => {
      const set = { strict, lock: lock2 };
      if (!whole && !(typeof m3.code === "string" && m3.code)) {
        setMsg("Read an outfit first.");
        return;
      }
      if (mn) {
        askCurseDo(mn, "many", { kinds, empty: whole && m3.empty === true, set, code: whole ? "" : m3.code });
        setMsg("Sent: their Deed curses them, if it lets you.");
        return;
      }
      const r3 = curseMany(me(), kinds, set, whole ? null : onlyKinds(readOutfit(m3.code).pieces, kinds), whole && m3.empty === true);
      setMsg(r3.why ? CURSE_WHY[r3.why] : r3.n + " slot" + (r3.n === 1 ? "" : "s") + " cursed.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F52E} Curse many at once" }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "curseall", checked: whole, onChange: () => put2({ from: "now" }) }),
        " Everything ",
        mn ? "they're" : "you're",
        " wearin' of some sorts, as it is now"
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "radio", name: "curseall", checked: !whole, onChange: () => put2({ from: "code" }) }),
        " An outfit, put on and every piece of it cursed"
      ] }),
      whole ? /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("div", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Which sorts" }),
          /* @__PURE__ */ u2("div", { class: "row", children: ["item", "cloth", "body"].map((k3) => /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: kinds.includes(k3), onChange: (e3) => put2({ kinds: ticked2(e3) ? [.../* @__PURE__ */ new Set([...kinds, k3])] : kinds.filter((x2) => x2 !== k3) }) }),
            " ",
            k3 === "item" ? "restraints and toys" : k3 === "cloth" ? "clothes" : "the body's own (hair, eyes...)"
          ] })) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.empty === true, onChange: (e3) => put2({ empty: ticked2(e3) }) }),
          " The bare slots of those sorts too: they're kept bare"
        ] })
      ] }) : /* @__PURE__ */ u2(OutfitSource, { mn, m: m3, put: put2, worn: false }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: strict, onChange: (e3) => setStrict(ticked2(e3)) }),
        " Each kept just as it is (colour and settings too)"
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Locked with" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Curse-many lock", value: lock2, onChange: (e3) => setLock(val2(e3)), children: LOCKS.map((l3) => /* @__PURE__ */ u2("option", { value: l3.id, children: l3.label })) })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Each slot gets its own curse (lift or change them one by one above). Slots never cursed, and slots cursed already, are left be. The body's own is never locked or kept bare." }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: go3, children: "Curse them" }) }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function AllowMore(props) {
    const { mn } = props, [m3, setM] = d2({ from: "craft" }), [msg, setMsg] = d2("");
    const slots = curseGroups().filter((s3) => props.cursed.includes(s3.id)), g2 = typeof m3.group === "string" ? m3.group : "";
    const go3 = () => {
      if (!g2) {
        setMsg("Pick a cursed slot first.");
        return;
      }
      if (mn) {
        askCurseDo(mn, "also", { group: g2, src: cleanSrc(m3) });
        setMsg("Sent: their Deed allows it, if it lets you.");
        return;
      }
      const f4 = specFrom(cleanSrc(m3), g2, me());
      const w3 = f4.spec ? allowAlso(me(), g2, f4.spec) : f4.why || "bad";
      setMsg(w3 ? CURSE_WHY[w3] : "Allowed.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u2795 Allow another thing on a cursed slot" }),
      /* @__PURE__ */ u2(OneSource, { mn, m: m3, put: (x2) => setM({ ...m3, ...x2 }), groups: slots, worn: false }),
      /* @__PURE__ */ u2("p", { class: "muted", children: `Up to twelve things a slot. ("Allow what's on now", up in the list, takes what's worn.)` }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: go3, children: "Allow it" }) }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function NeverCard() {
    const [g2, setG] = d2(""), [msg, setMsg] = d2(""), never = st().curseNever, slots = curseGroups();
    const put2 = (id, nv) => {
      const w3 = setNever(id, nv);
      setMsg(w3 ? CURSE_WHY[w3] : "Saved.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F6A7} Never cursed" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Yours alone: slots nobody curses.",
        hardOn() ? " Frozen while you're in hardcore." : ""
      ] }),
      never.length > 0 && /* @__PURE__ */ u2("ul", { class: "list", children: never.map((id) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: slotName(id) }),
        !hardOn() && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => put2(id, false), children: "Take off" })
      ] })) }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("select", { "aria-label": "Never cursed", value: g2, disabled: hardOn(), onChange: (e3) => setG(val2(e3)), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "(pick a slot)" }),
          slots.filter((s3) => !neverCursed(s3.id)).map((s3) => /* @__PURE__ */ u2("option", { value: s3.id, children: s3.label }))
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: hardOn() || !g2, onClick: () => {
          put2(g2, true);
          setG("");
        }, children: "Never curse it" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }

  // deed/src/ui/dice.tsx
  var MINS = [5, 10, 15, 30, 60, 120, 240];
  var sel = (e3) => e3.currentTarget.value;
  var ticked3 = (e3) => e3.currentTarget.checked;
  function optsFor(mn) {
    const own3 = !mn || mn === me(), P4 = own3 ? null : theirPun(mn);
    return {
      puns: own3 ? punDefs().filter((d3) => d3.kind !== "dice").map((d3) => ({ id: d3.id, name: d3.name })) : P4 && Array.isArray(P4.defs) ? P4.defs.map((d3) => ({ id: d3.id, name: d3.name })) : [],
      drafts: dealsWrote().filter((d3) => d3.st === "draft" && d3.clauses.length).map((d3) => ({ id: d3.id, title: d3.title }))
    };
  }
  function StakeEdit(props) {
    const s3 = props.s, o3 = props.o, put2 = (p3) => props.set({ ...s3, ...p3 }), [open2, setOpen] = d2(false);
    const kind = (k3) => {
      if (k3 === "make") {
        props.set({ k: "make", m: s3.k === "make" ? s3.m : void 0, label: "" });
        setOpen(true);
        return;
      }
      setOpen(false);
      props.set(k3 === "lines" ? { k: k3, text: "I lost at dice", n: 5 } : k3 === "rule" ? { k: k3, rule: "speech.talk", mins: 30 } : k3 === "pun" && o3.puns[0] ? { k: k3, pid: o3.puns[0].id, label: o3.puns[0].name } : k3 === "deed" && o3.drafts[0] ? { k: k3, did: o3.drafts[0].id, label: o3.drafts[0].title } : { k: "slots", n: 1, mins: 15 });
    };
    return /* @__PURE__ */ u2("span", { class: "row", style: "flex-wrap:wrap", children: [
      /* @__PURE__ */ u2("select", { "aria-label": "What's at stake", value: s3.k, onChange: (e3) => kind(sel(e3)), children: [
        /* @__PURE__ */ u2("option", { value: "slots", children: "Restraints" }),
        /* @__PURE__ */ u2("option", { value: "lines", children: "Lines to write" }),
        /* @__PURE__ */ u2("option", { value: "rule", children: "A rule for a while" }),
        /* @__PURE__ */ u2("option", { value: "make", children: "Somethin' made for it (a piece, a craft, an outfit, a curse, a dose...)" }),
        o3.puns.length > 0 && /* @__PURE__ */ u2("option", { value: "pun", children: props.mn && props.mn !== me() ? "One of their punishments" : "One of your punishments" }),
        !props.house && o3.drafts.length > 0 && /* @__PURE__ */ u2("option", { value: "deed", children: "A Deed of yours" })
      ] }),
      s3.k === "slots" && /* @__PURE__ */ u2("span", { children: [
        /* @__PURE__ */ u2("select", { "aria-label": "How many", value: String(s3.n), onChange: (e3) => put2({ n: Number(sel(e3)) }), children: [1, 2, 3, 4, 5].map((n3) => /* @__PURE__ */ u2("option", { value: String(n3), children: n3 })) }),
        " for ",
        /* @__PURE__ */ u2("select", { "aria-label": "How long", value: String(s3.mins), onChange: (e3) => put2({ mins: Number(sel(e3)) }), children: MINS.map((m3) => /* @__PURE__ */ u2("option", { value: String(m3), children: [
          m3,
          " min"
        ] })) })
      ] }),
      s3.k === "lines" && /* @__PURE__ */ u2("span", { children: [
        /* @__PURE__ */ u2("input", { "aria-label": "The line", maxLength: 120, value: s3.text, onInput: (e3) => put2({ text: e3.currentTarget.value }) }),
        " \xD7",
        /* @__PURE__ */ u2("select", { "aria-label": "How many lines", value: String(s3.n), onChange: (e3) => put2({ n: Number(sel(e3)) }), children: [1, 3, 5, 10, 20, 30].map((n3) => /* @__PURE__ */ u2("option", { value: String(n3), children: n3 })) })
      ] }),
      s3.k === "rule" && /* @__PURE__ */ u2("span", { children: [
        /* @__PURE__ */ u2("select", { "aria-label": "Which rule", value: s3.rule, onChange: (e3) => put2({ rule: sel(e3) }), children: allDefs().map((d3) => /* @__PURE__ */ u2("option", { value: d3.id, children: d3.name })) }),
        " for ",
        /* @__PURE__ */ u2("select", { "aria-label": "How long", value: String(s3.mins), onChange: (e3) => put2({ mins: Number(sel(e3)) }), children: MINS.map((m3) => /* @__PURE__ */ u2("option", { value: String(m3), children: [
          m3,
          " min"
        ] })) })
      ] }),
      s3.k === "pun" && /* @__PURE__ */ u2("select", { "aria-label": "Which punishment", value: s3.pid, onChange: (e3) => {
        const p3 = o3.puns.find((x2) => x2.id === sel(e3));
        if (p3) put2({ pid: p3.id, label: p3.name });
      }, children: o3.puns.map((p3) => /* @__PURE__ */ u2("option", { value: p3.id, children: p3.name })) }),
      s3.k === "deed" && /* @__PURE__ */ u2("select", { "aria-label": "Which Deed", value: s3.did, onChange: (e3) => {
        const d3 = o3.drafts.find((x2) => x2.id === sel(e3));
        if (d3) put2({ did: d3.id, label: d3.title });
      }, children: o3.drafts.map((d3) => /* @__PURE__ */ u2("option", { value: d3.id, children: d3.title })) }),
      s3.k === "make" && /* @__PURE__ */ u2("span", { children: [
        s3.m ? /* @__PURE__ */ u2("b", { children: stakeWords(s3) }) : /* @__PURE__ */ u2("span", { class: "muted", children: "Not made yet: till it is, it's a restraint." }),
        " ",
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setOpen(!open2), children: open2 ? "Never mind" : s3.m ? "Change it" : "Make it" })
      ] }),
      s3.k === "make" && open2 && /* @__PURE__ */ u2("div", { style: "flex-basis:100%", children: /* @__PURE__ */ u2(
        MakeCard,
        {
          mn: props.mn,
          title: "\u{1F528} The forfeit",
          hide: ["dice", "krypto"],
          start: s3.m,
          go: "Use this",
          onMake: (m3) => {
            const c3 = cleanMake2(m3);
            if (!c3) return "That's too big to send (an outfit code?), or it's not finished.";
            props.set({ k: "make", m: c3, label: String(c3.name || "") });
            setOpen(false);
            return "";
          }
        }
      ) })
    ] });
  }
  function Ladder(props) {
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("ul", { class: "list", children: props.list.map((s3, i4) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: /* @__PURE__ */ u2("b", { children: props.list.length > 1 ? "Round " + (i4 + 1) : props.house ? "A round lost" : "If they lose" }) }),
        /* @__PURE__ */ u2(StakeEdit, { s: s3, o: props.o, mn: props.mn, house: props.house, set: (x2) => props.set(props.list.map((y3, j3) => j3 === i4 ? x2 : y3)) })
      ] })) }),
      props.list.length > 1 && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => props.set(props.list.map(() => ({ ...props.list[0] }))), children: "The same every round" }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => props.set(ladder(props.list.length, [], true, props.house)), children: "Climbin' restraints (one more each round)" })
      ] })
    ] });
  }
  var payWords = (l3) => l3.map((s3, i4) => (l3.length > 1 ? "round " + (i4 + 1) + ": " : "") + stakeWords(s3)).join("; ");
  function AutoTick(props) {
    return /* @__PURE__ */ u2("label", { class: "tick", children: [
      /* @__PURE__ */ u2("input", { type: "checkbox", checked: props.on, onChange: (e3) => props.set(ticked3(e3)) }),
      " Roll for me (my dice roll themselves, a couple of seconds apart)"
    ] });
  }
  function RollRow(props) {
    const t3 = myTurn(), [said3, setSaid] = d2("");
    if (!t3 || t3.id !== props.id) return null;
    const kit = kitFor(props.id);
    return /* @__PURE__ */ u2("div", { children: [
      kit.list.length > 0 && /* @__PURE__ */ u2("div", { class: "row", style: "flex-wrap:wrap", children: kit.list.map((x2) => {
        const use = kit.free || x2.n > 0;
        return /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            title: x2.title + (use ? "" : " You hold none: this buys one and uses it."),
            disabled: kit.busy || !use && !x2.canBuy,
            onClick: () => setSaid(kitTap(props.id, x2.k, "use") || "Used: " + KIT_NAMES[x2.k] + "."),
            children: [
              x2.label,
              " ",
              kit.free ? "\xB7 free" : use ? "\xD7" + x2.n : "\xB7 " + x2.price
            ]
          }
        );
      }) }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("button", { class: "btn", disabled: kit.busy, onClick: () => rollTurn(props.id), children: kit.busy ? "\u23F3 Waitin' on the farm..." : "\u{1F3B2} Roll 1d" + t3.sides }),
        /* @__PURE__ */ u2("span", { class: "muted", children: "Your roll, whenever you're ready. Left 10 minutes, it rolls itself." })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function KitCard() {
    const [said3, setSaid] = d2(""), farm2 = onFarm2(), fk = farmKit(), own3 = ownKit();
    if (farm2) askKit();
    const ownAny = KIT_KEYS.some((k3) => own3[k3] > 0);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F3B2}",
        " Dice kit"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Used on your turn in super dice, before you roll. Your sabotage cuts their roll first, then your dice-up adds (never past the die), and a max roll beats the lot." }),
      farm2 && !fk && /* @__PURE__ */ u2("p", { class: "muted", children: "Askin' the farm what's in your kit..." }),
      farm2 && fk && !fk.books && /* @__PURE__ */ u2("p", { class: "muted", children: "On the farm, the kit's bought with ribbons, and the farm store's for folks on its books." }),
      farm2 && fk && fk.books && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("p", { children: [
          "\u{1F380}",
          " ",
          /* @__PURE__ */ u2("b", { children: fk.ribbons }),
          " ribbons in your purse. On the farm your kit's kept in the farm's books."
        ] }),
        /* @__PURE__ */ u2("ul", { class: "list", children: KIT_KEYS.map((k3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: KIT_SHORT[k3] }),
            " ",
            "\xB7",
            " ",
            KIT_ABOUT[k3],
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "You hold ",
              fk.kit[k3],
              "."
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: fk.ribbons < fk.prices[k3], onClick: () => setSaid(buyKit(k3) || "Askin' the farm..."), children: [
            "Buy, ",
            fk.prices[k3],
            " ",
            "\u{1F380}"
          ] })
        ] })) })
      ] }),
      !farm2 && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("p", { children: [
          "\u{1F4B0}",
          " ",
          /* @__PURE__ */ u2("b", { children: [
            "$",
            money()
          ] }),
          " to spend. Off the farm your kit's kept in your Deed."
        ] }),
        /* @__PURE__ */ u2("ul", { class: "list", children: KIT_KEYS.map((k3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: KIT_SHORT[k3] }),
            " ",
            "\xB7",
            " ",
            KIT_ABOUT[k3],
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "You hold ",
              own3[k3],
              "."
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: money() < MONEY_PRICE[k3], onClick: () => setSaid(buyKit(k3) || "Bought: " + KIT_NAMES[k3] + "."), children: [
            "Buy, $",
            MONEY_PRICE[k3]
          ] })
        ] })) })
      ] }),
      farm2 && ownAny && /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Off the farm you also hold: ",
        KIT_KEYS.filter((k3) => own3[k3] > 0).map((k3) => own3[k3] + "\xD7 " + KIT_SHORT[k3]).join(", "),
        "."
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function GameView(props) {
    const g2 = props.g, [take, setTake] = d2(() => ladder(g2.rounds, [], false)), [said3, setSaid] = d2(""), [auto, setAutoUi] = d2(autoDefault());
    const o3 = optsFor(g2.them), mine3 = g2.rolls.filter((r3) => r3.by === g2.side).length;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F3B2}",
        " Super dice with ",
        who(g2.them),
        g2.free ? " \xB7 free play" : g2.hard ? " \xB7 hard mode" : ""
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        g2.rounds,
        " round",
        g2.rounds === 1 ? "" : "s",
        ", each startin' at 1d100; a 1 loses the round.",
        g2.free ? " Free play: nothin' on it but pride, and the dice kit's free." : g2.hard ? " Hard mode: no round costs as it's lost; whoever loses the match pays every round's forfeit, the ones they won too (a draw: each pays the rounds they lost)." : ""
      ] }),
      g2.pay.length > 0 && /* @__PURE__ */ u2("p", { children: [
        "If you lose: ",
        /* @__PURE__ */ u2("b", { children: payWords(g2.pay) })
      ] }),
      g2.take.length > 0 && /* @__PURE__ */ u2("p", { children: [
        "If they lose: ",
        /* @__PURE__ */ u2("b", { children: payWords(g2.take) })
      ] }),
      g2.rib && /* @__PURE__ */ u2("p", { children: [
        g2.farm ? "\u{1F380}" : "\u{1F4B0}",
        " And ",
        /* @__PURE__ */ u2("b", { children: ribWords(g2) }),
        "."
      ] }),
      g2.st === "asked" && /* @__PURE__ */ u2("p", { class: "muted", children: "Asked: waitin' on them to say yes, and set what you'd pay." }),
      g2.st === "offered" && /* @__PURE__ */ u2("div", { children: [
        g2.free ? /* @__PURE__ */ u2("p", { children: "Free play: nothin' on it either way. Say yes and roll for the fun of it." }) : /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("p", { children: [
            "Set what ",
            /* @__PURE__ */ u2("b", { children: "they" }),
            " pay for each round ",
            g2.hard ? "(all of it, if they lose the match)" : "they lose",
            " (nothin' changed: a restraint a round). Sayin' yes is your say-so for what you'd pay above: your limits still hold, and your safeword stops it all."
          ] }),
          /* @__PURE__ */ u2(Ladder, { list: take, set: setTake, o: o3, mn: g2.them }),
          o3.puns.length === 0 && here(g2.them) && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => askPun(g2.them), children: "Look at their punishments too" })
        ] }),
        /* @__PURE__ */ u2(AutoTick, { on: auto, set: setAutoUi }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSaid(accept(g2.g, take, false, auto) || "Said yes: they see what they'd pay, and cast the dice (or back out)."), children: "Say yes" }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            backOut(g2.g, "no thank you");
            setSaid("Said no.");
          }, children: "Say no" })
        ] })
      ] }),
      g2.st === "ready" && g2.side === "a" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("p", { children: "They said yes. That's what you'd pay. Cast the dice, and there's no backin' out." }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSaid(go2(g2.g) || "The dice are cast."), children: "Cast the dice" }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            backOut(g2.g, "changed their mind");
            setSaid("Backed out.");
          }, children: "Back out" })
        ] })
      ] }),
      g2.st === "ready" && g2.side === "b" && /* @__PURE__ */ u2("p", { class: "muted", children: "Waitin' on them to cast the dice, or back out." }),
      (g2.st === "go" || g2.st === "playing" || g2.st === "done") && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("p", { children: [
          "Round ",
          Math.min(g2.r, g2.rounds),
          " of ",
          g2.rounds,
          ". You've won ",
          g2.won,
          ", lost ",
          g2.lost,
          ".",
          g2.st === "done" ? " Over." : ""
        ] }),
        /* @__PURE__ */ u2(RollRow, { id: g2.g }),
        /* @__PURE__ */ u2("ul", { class: "list", children: g2.rolls.slice(-12).map((r3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            "Round ",
            r3.r,
            ": ",
            r3.by === g2.side ? "you" : nameOf(g2.them),
            " rolled 1d",
            r3.sides
          ] }),
          /* @__PURE__ */ u2("b", { children: r3.v })
        ] })) }),
        g2.st !== "done" && /* @__PURE__ */ u2(AutoTick, { on: g2.auto, set: (on2) => setAuto(on2, g2.g) }),
        /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: () => reshow(g2.g), children: "Show the duel" }) }),
        g2.st !== "done" && /* @__PURE__ */ u2("p", { class: "muted", children: [
          mine3 ? "" : "Tease them all you like before you roll. ",
          "Your safeword stops it."
        ] })
      ] }),
      g2.st === "off" && /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Off: ",
        g2.why,
        "."
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function HouseView(props) {
    const x2 = props.x;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F3B2}",
        " Super dice against the house: ",
        "\u201C",
        x2.name,
        "\u201D"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        x2.rounds,
        " round",
        x2.rounds === 1 ? "" : "s",
        ", each startin' at 1d100; a 1 loses the round. ",
        x2.hard ? "Hard mode: lose the match (the house takes a draw) and every round's forfeit is paid; win it and nothin' is." : "Every round you lose costs you; every one the house loses, you slip free."
      ] }),
      /* @__PURE__ */ u2("p", { children: [
        "A round lost: ",
        /* @__PURE__ */ u2("b", { children: payWords(x2.stakes) })
      ] }),
      /* @__PURE__ */ u2("p", { children: [
        "Round ",
        Math.min(x2.r, x2.rounds),
        " of ",
        x2.rounds,
        ". Slipped ",
        x2.won,
        ", paid for ",
        x2.lost,
        ".",
        x2.st === "done" ? " Over." : x2.st === "off" ? " Stopped." : ""
      ] }),
      /* @__PURE__ */ u2(RollRow, { id: x2.id }),
      /* @__PURE__ */ u2("ul", { class: "list", children: x2.rolls.slice(-12).map((r3) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          "Round ",
          r3.r,
          ": ",
          r3.me ? "you" : HOUSE,
          " rolled 1d",
          r3.sides
        ] }),
        /* @__PURE__ */ u2("b", { children: r3.v })
      ] })) }),
      x2.st === "playing" && /* @__PURE__ */ u2(AutoTick, { on: x2.auto, set: (on2) => setAuto(on2, x2.id) }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: () => reshow(x2.id), children: "Show the duel" }) })
    ] });
  }
  function TheirDiceCard(props) {
    const mn = props.mn, g2 = gameWith(mn), [rounds, setRounds] = d2(1), [take, setTake] = d2(() => ladder(1, [], false)), [said3, setSaid] = d2(""), [auto, setAutoUi] = d2(autoDefault()), [rib, setRib] = d2(false);
    const [mode, setMode] = d2("normal");
    if (g2) return /* @__PURE__ */ u2(GameView, { g: g2 });
    const can = here(mn) && !!props.ver && runsDeed(mn), o3 = optsFor(mn), modesOk = verAtLeast(props.ver, MODES_FROM), md = modesOk ? mode : "normal";
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F3B2}",
        " Super dice"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Roll against them: 1d100, then each rolls as many sides as the last came up, till a 1 loses. So many rounds, and you set what they pay for each one they lose; they set yours. Both see it all before the first roll. Each of you rolls when you're ready, and the room watches." }),
      !can && /* @__PURE__ */ u2("p", { class: "muted", children: "In the same room, and they need the Deed." }),
      can && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("label", { children: [
            "Rounds ",
            /* @__PURE__ */ u2("select", { "aria-label": "Rounds", value: String(rounds), onChange: (e3) => {
              const n3 = Number(sel(e3));
              setRounds(n3);
              setTake(ladder(n3, take, false));
            }, children: Array.from({ length: MAX_ROUNDS }, (_2, i4) => /* @__PURE__ */ u2("option", { value: String(i4 + 1), children: i4 + 1 })) })
          ] }),
          /* @__PURE__ */ u2("label", { children: [
            "Mode ",
            /* @__PURE__ */ u2("select", { "aria-label": "Mode", value: md, disabled: !modesOk, onChange: (e3) => setMode(sel(e3)), children: [
              /* @__PURE__ */ u2("option", { value: "normal", children: "Normal: each round lost is paid" }),
              /* @__PURE__ */ u2("option", { value: "free", children: "Free play: nothin' on it, the kit's free" }),
              /* @__PURE__ */ u2("option", { value: "hard", children: "Hard mode: the match's loser pays every round" })
            ] })
          ] }),
          o3.puns.length === 0 && md !== "free" && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => askPun(mn), children: "Look at their punishments too" })
        ] }),
        !modesOk && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Free play and hard mode need their Deed at ",
          MODES_FROM,
          " or newer."
        ] }),
        md === "free" ? /* @__PURE__ */ u2("p", { class: "muted", children: "Free play: no forfeits, no ribbons or money on it, and the dice kit costs nothin' for either of you. Just the dice, and the braggin'." }) : /* @__PURE__ */ u2("div", { children: [
          md === "hard" && /* @__PURE__ */ u2("p", { class: "muted", children: "Hard mode: no round costs as it's lost. Whoever loses the match pays every round's forfeit below, the rounds they won too (a draw: each pays the rounds they lost)." }),
          /* @__PURE__ */ u2(Ladder, { list: take, set: setTake, o: o3, mn }),
          /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: rib, onChange: (e3) => setRib(ticked3(e3)) }),
            " ",
            onFarm2() ? "\u{1F380} Ribbons on it: the winner takes a tenth of the loser's ribbons" : "\u{1F4B0} Money on it: the winner takes a tenth of the loser's money"
          ] })
        ] }),
        /* @__PURE__ */ u2(AutoTick, { on: auto, set: setAutoUi }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSaid(challenge(mn, rounds, take, false, auto, rib, md === "free", md === "hard") || (md === "free" ? "Asked, for free play." : "Asked: they see what they'd pay, and set yours.")), children: "Challenge them" })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function ChallengePick(props) {
    const [mn, setMn] = d2(props.pick || 0);
    const folk2 = diceFolk(), picked = folk2.find((p3) => p3.mn === mn);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F3B2}",
          " Challenge somebody"
        ] }),
        folk2.length ? /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("select", { "aria-label": "Who to challenge", value: String(picked ? mn : 0), onChange: (e3) => setMn(Number(sel(e3))), children: [
          /* @__PURE__ */ u2("option", { value: "0", children: "Pick somebody in your room\u2026" }),
          folk2.map((p3) => /* @__PURE__ */ u2("option", { value: String(p3.mn), children: (p3.deed ? "\u2705 " : "") + nameOf(p3.mn, p3.name) + " #" + p3.mn + (p3.deed ? "" : " (their Deed hasn't answered)") }))
        ] }) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody else is in your room just now." }),
        folk2.length > 0 && !folk2.some((p3) => p3.deed) && /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody's Deed has answered yet: give it a few seconds (they need the Deed to play)." })
      ] }),
      picked ? /* @__PURE__ */ u2(TheirDiceCard, { mn, ver: deedVer(mn) }) : null
    ] });
  }
  function DiceScreen(props = {}) {
    const [spec, setSpec] = d2("1d20"), [said3, setSaid] = d2(""), [watch, setW] = d2(watchDuels());
    const list3 = allGames().filter((g2) => g2.st !== "off" || Date.now() - g2.at < 6e5).slice(0, 6), hs = allHouses().filter((x2) => x2.st === "playing" || Date.now() - x2.at < 6e5).slice(0, 3);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F3B2}",
          " Roll"
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Rolled out loud to the room. 1d20, 2d6+3, d100: up to 20 dice of up to 1000 sides. Or /deed roll 2d6 (and /deed roll on its own rolls your turn in super dice)." }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { "aria-label": "Dice", value: spec, onInput: (e3) => setSpec(e3.currentTarget.value), style: "width:8em" }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            const r3 = rollDice(spec);
            setSaid(r3 ? "You rolled " + r3.total + "." : "Dice like 1d20 or 2d6+3.");
          }, children: "Roll" })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: watch, onChange: (e3) => {
            setWatch(ticked3(e3));
            setW(ticked3(e3));
          } }),
          " Show other people's super dice duels on my screen"
        ] }),
        said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
      ] }),
      /* @__PURE__ */ u2(ChallengePick, { pick: props.pick || 0 }),
      /* @__PURE__ */ u2(KitCard, {}),
      hs.map((x2) => /* @__PURE__ */ u2(HouseView, { x: x2 })),
      list3.length ? list3.map((g2) => /* @__PURE__ */ u2(GameView, { g: g2 })) : !hs.length ? /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: "No super dice yet. Pick somebody above, or challenge them from their page (their profile's Deed button)." }) }) : null
    ] });
  }

  // deed/src/ui/punish.tsx
  var val3 = (e3) => e3.currentTarget.value;
  var ticked4 = (e3) => e3.currentTarget.checked;
  var left2 = (r3) => {
    if (r3.kind === "lines") return (r3.count || 0) - (r3.done || 0) + " of " + (r3.count || 0) + " lines left" + (r3.until ? ", or " + mins2(Math.max(1, Math.ceil((r3.until - now()) / 6e4))) : "");
    return r3.until ? mins2(Math.max(1, Math.ceil((r3.until - now()) / 6e4))) + " left" : "till it's lifted";
  };
  function viewOf2(mn) {
    if (!mn || mn === me()) return { mn: 0, defs: punDefs(), running: punRunning(), may: !canPun(me()), why: canPun(me()) ? PUN_WHY[canPun(me())] : "" };
    const t3 = theirPun(mn);
    return t3 ? { mn, defs: t3.defs, running: t3.running, may: t3.may, why: t3.why } : null;
  }
  function PunishScreen(props) {
    const mn = props.mn && props.mn !== me() ? props.mn : 0, v3 = viewOf2(mn), [msg, setMsg] = d2("");
    if (!v3) {
      return /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u2696\uFE0F ",
          nameOf(mn),
          "'s punishments"
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who may see them." }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => {
          askPun(mn);
          askCurses(mn);
          setMsg("Asked: their Deed answers if it lets you.");
        }, children: "Ask to see them" }),
        msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
      ] });
    }
    const act = (op, id) => {
      if (mn) {
        askPunDo(mn, op, { id });
        setMsg("Sent: their Deed answers.");
        return;
      }
      const w3 = op === "give" ? givePun(me(), id) : op === "drop" ? dropPun(me(), id) : liftPun(me(), id);
      setMsg(w3 ? PUN_WHY[w3] : op === "give" ? "Given." : op === "drop" ? "Dropped." : "Lifted.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      v3.why && /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: v3.why }) }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u26D3\uFE0F Runnin' now" }),
        !v3.running.length ? /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Nothin'. ",
          mn ? "They're" : "You're",
          " clear."
        ] }) : /* @__PURE__ */ u2("ul", { class: "list", children: v3.running.map((r3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: r3.name }),
            ": ",
            summary(r3),
            ". ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              left2(r3),
              r3.why ? ", for breakin' \u201C" + (defOf(r3.why) || { name: r3.why }).name + "\u201D" : r3.by && r3.by !== (mn || me()) ? ", given by " + who(r3.by) : "",
              "."
            ] })
          ] }),
          v3.may && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => act("lift", r3.id), children: "Lift" })
        ] })) })
      ] }),
      !mn && /* @__PURE__ */ u2(Lines, {}),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4CB} Punishments made" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Made once, then given by hand or brought by a broken rule (on the rule's own page)." }),
        !v3.defs.length ? /* @__PURE__ */ u2("p", { class: "muted", children: "None yet." }) : /* @__PURE__ */ u2("ul", { class: "list", children: v3.defs.map((d3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: d3.name }),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "(",
              KIND_NAMES[d3.kind],
              ": ",
              summary(d3),
              d3.tell ? ", told to the room" : "",
              ")"
            ] })
          ] }),
          v3.may && /* @__PURE__ */ u2("span", { class: "row", style: "margin:0", children: [
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => act("give", d3.id), children: "Give it now" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => act("drop", d3.id), children: "Drop" })
          ] })
        ] })) })
      ] }),
      v3.may && /* @__PURE__ */ u2(MakeCard, { mn }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg }),
      /* @__PURE__ */ u2(CurseCards, { mn }),
      /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: [
        "The safeword ends punishments: outside hardcore every one; in hardcore the lines and those that keep ",
        mn ? "them" : "you",
        " from talkin', and the game's own safeword the gear ones too. It switches curses off outside hardcore, and the game's own safeword always does. Bein' offline is never an offence: time still runs, but nothin' new comes of it."
      ] }) })
    ] });
  }
  function Lines() {
    const r3 = owedLines(), [txt, setTxt] = d2(""), [msg, setMsg] = d2("");
    if (!r3) return null;
    const send = () => {
      const w3 = writeLine(txt);
      setMsg(w3 === "wrong" ? "That's not the line. Write it out, word for word." : w3 === "done" ? "Written: that's all of them." : w3 === "ok" ? "That's one." : "");
      if (w3 !== "wrong") setTxt("");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u270D\uFE0F Your lines" }),
      /* @__PURE__ */ u2("p", { children: [
        "Write it out, ",
        r3.count,
        " times: ",
        /* @__PURE__ */ u2("b", { children: r3.text })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        r3.done || 0,
        " written, ",
        (r3.count || 0) - (r3.done || 0),
        " to go. Write it here, or say it out loud in the room's chat, word for word: each one counts.",
        r3.quiet ? " Nothin' else you say out loud goes through till they're done (whispers, talk in brackets, and the safeword still do)." : ""
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2(
          "input",
          {
            "aria-label": "Your line",
            value: txt,
            maxLength: 220,
            onInput: (e3) => setTxt(val3(e3)),
            onPaste: (e3) => e3.preventDefault(),
            onDrop: (e3) => e3.preventDefault(),
            onKeyDown: (e3) => {
              if (e3.key === "Enter") send();
            }
          }
        ),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: send, children: "Write it" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function MakeCard(props) {
    const { mn } = props, [m3, setM] = d2(() => ({ kind: "item", mins: 30, from: "worn", lock: "", off: true, tell: false, count: 10, quiet: true, kinds: ["item", "cloth"], strict: true, ...props.start || {} })), [msg, setMsg] = d2("");
    const show = (k3) => !(props.hide || []).includes(k3);
    const [ch, setCh] = d2("worn");
    const put2 = (x2) => setM({ ...m3, ...x2 });
    const groups = itemGroups(), rules = allDefs().filter((d3) => d3.id.indexOf("settings.") !== 0);
    const out = () => {
      if (m3.kind !== "curse") return m3;
      if (ch === "worn") return { ...m3, from: "now", code: void 0, craft: void 0, group: void 0 };
      if (ch === "outfit") return { ...m3, from: "code", empty: false, group: void 0 };
      return { ...m3, empty: false, kinds: void 0 };
    };
    const make = () => {
      const x2 = out();
      if (props.onMake) {
        setMsg(props.onMake(x2));
        return;
      }
      if (mn) {
        askPunDo(mn, "make", props.rule ? { def: x2, rule: props.rule } : { def: x2 });
        if (props.rule) askRules(mn);
        setMsg("Sent: their Deed makes it, if it lets you.");
        return;
      }
      const r3 = makePun(me(), x2);
      if (r3.why) {
        setMsg(PUN_WHY[r3.why]);
        return;
      }
      const pw = props.rule ? pinToRule(me(), props.rule, r3.id) : null;
      setMsg(props.rule ? pw ? "Made, but it couldn't be pinned to this rule." : "Made: breakin' this rule brings it now." : "Made.");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: props.title || "\u{1F528} Make one" }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "What it is" }),
        /* @__PURE__ */ u2("select", { "aria-label": "What it is", value: String(m3.kind), onChange: (e3) => put2({ kind: val3(e3), from: val3(e3) === "item" ? "worn" : val3(e3) === "outfit" ? "code" : m3.from }), children: [
          /* @__PURE__ */ u2("option", { value: "item", children: KIND_NAMES.item }),
          /* @__PURE__ */ u2("option", { value: "outfit", children: KIND_NAMES.outfit }),
          /* @__PURE__ */ u2("option", { value: "curse", children: KIND_NAMES.curse }),
          /* @__PURE__ */ u2("option", { value: "rule", children: KIND_NAMES.rule }),
          /* @__PURE__ */ u2("option", { value: "lines", children: KIND_NAMES.lines }),
          /* @__PURE__ */ u2("option", { value: "shift", children: KIND_NAMES.shift }),
          /* @__PURE__ */ u2("option", { value: "dose", children: KIND_NAMES.dose }),
          show("dice") && /* @__PURE__ */ u2("option", { value: "dice", children: [
            "\u{1F3B2} ",
            KIND_NAMES.dice
          ] }),
          show("krypto") && PROPRIETORS.includes(mn || me()) && /* @__PURE__ */ u2("option", { value: "krypto", children: KIND_NAMES.krypto })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Its name" }),
        /* @__PURE__ */ u2("input", { value: String(m3.name || ""), maxLength: 40, placeholder: KIND_NAMES[m3.kind || "item"], onInput: (e3) => put2({ name: val3(e3) }) })
      ] }),
      m3.kind === "item" && /* @__PURE__ */ u2(OneSource, { mn, m: m3, put: put2, groups }),
      m3.kind === "outfit" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2(OutfitSource, { mn, m: m3, put: put2, wornWords: "What " + (mn ? "they're" : "you're") + " wearin' " + (mn === -1 ? "when they sign" : "now") + " (of the sorts ticked below)" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Each piece goes on in place of what's there, and back on if it comes off." })
      ] }),
      m3.kind === "curse" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "radio", name: "cursehow", checked: ch === "worn", onChange: () => setCh("worn") }),
          " Everything ",
          mn ? "they're" : "you're",
          ` wearin' of some sorts, when it starts (BCX's "curse all")`
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "radio", name: "cursehow", checked: ch === "outfit", onChange: () => setCh("outfit") }),
          " An outfit put on, and every piece of it cursed"
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "radio", name: "cursehow", checked: ch === "one", onChange: () => setCh("one") }),
          " One thing put on one slot, and cursed"
        ] }),
        ch === "worn" && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("div", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: "Which sorts" }),
            /* @__PURE__ */ u2("div", { class: "row", children: ["item", "cloth", "body"].map((k3) => {
              const ks = Array.isArray(m3.kinds) ? m3.kinds : [];
              return /* @__PURE__ */ u2("label", { class: "tick", children: [
                /* @__PURE__ */ u2("input", { type: "checkbox", checked: ks.includes(k3), onChange: (e3) => put2({ kinds: ticked4(e3) ? [.../* @__PURE__ */ new Set([...ks, k3])] : ks.filter((x2) => x2 !== k3) }) }),
                " ",
                k3 === "item" ? "restraints and toys" : k3 === "cloth" ? "clothes" : "the body's own (hair, eyes...)"
              ] });
            }) })
          ] }),
          /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.empty === true, onChange: (e3) => put2({ empty: ticked4(e3) }) }),
            " The bare slots of those sorts too: they're kept bare"
          ] })
        ] }),
        ch === "outfit" && /* @__PURE__ */ u2(OutfitSource, { mn, m: m3, put: put2, worn: false }),
        ch === "one" && /* @__PURE__ */ u2(OneSource, { mn, m: m3, put: put2, groups: curseGroups().filter((s3) => !s3.body), worn: false }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.strict !== false, onChange: (e3) => put2({ strict: ticked4(e3) }) }),
          " Kept just as it is (its colour and settings come back too)"
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Its curses lift when it ends. Slots ",
          mn ? "they've" : "you've",
          " marked never cursed, and slots cursed already, are left be."
        ] })
      ] }),
      (m3.kind === "item" || m3.kind === "outfit" || m3.kind === "curse") && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Locked with" }),
          /* @__PURE__ */ u2("select", { "aria-label": "Locked with", value: String(m3.lock || ""), onChange: (e3) => put2({ lock: val3(e3) }), children: LOCKS.map((l3) => /* @__PURE__ */ u2("option", { value: l3.id, children: l3.label })) })
        ] }),
        (m3.kind !== "curse" || ch !== "worn") && /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.off !== false, onChange: (e3) => put2({ off: ticked4(e3) }) }),
          " It comes off when it's over (unless it was on already)"
        ] })
      ] }),
      m3.kind === "rule" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "The rule" }),
          /* @__PURE__ */ u2("select", { "aria-label": "The rule", value: String(m3.rule || ""), onChange: (e3) => put2({ rule: val3(e3), rset: void 0 }), children: [
            /* @__PURE__ */ u2("option", { value: "", children: "(pick a rule)" }),
            rules.map((d3) => /* @__PURE__ */ u2("option", { value: d3.id, children: d3.name }))
          ] })
        ] }),
        typeof m3.rule === "string" && m3.rule && /* @__PURE__ */ u2(RuleSetFields, { rule: m3.rule, mn, m: m3, put: put2 })
      ] }),
      m3.kind === "shift" && /* @__PURE__ */ u2(ShiftFields, { m: m3, put: put2 }),
      m3.kind === "lines" && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "The line" }),
          /* @__PURE__ */ u2("input", { value: String(m3.text || ""), maxLength: 200, placeholder: "I will mind my manners on the farm.", onInput: (e3) => put2({ text: val3(e3) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "How many times" }),
          /* @__PURE__ */ u2("input", { type: "number", min: 1, max: 100, value: String(m3.count), size: 6, onInput: (e3) => put2({ count: Number(val3(e3)) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.quiet !== false, onChange: (e3) => put2({ quiet: ticked4(e3) }) }),
          " No talkin' out loud till they're written"
        ] })
      ] }),
      m3.kind === "dose" && /* @__PURE__ */ u2(DoseFields, { m: m3, mn, put: put2 }),
      m3.kind === "dice" && /* @__PURE__ */ u2(DiceFields, { m: m3, mn, put: put2 }),
      m3.kind === "krypto" && /* @__PURE__ */ u2("p", { class: "muted", children: [
        mn ? "Their" : "Your",
        " kryptonite, from the farm's books: for that long ",
        mn ? "they're" : "you're",
        " livestock on ",
        mn ? "their" : "your",
        " own farm (the traps can catch ",
        mn ? "them" : "you",
        ", every shot hits double, ",
        mn ? "their" : "your",
        " staff panels lock). The farm girl keeps the word: nobody sees it, the Deed included. Not with her when it's given, and it waits till ",
        mn ? "they are" : "you are",
        " (a day at most). ",
        mn ? "Their" : "Your",
        " safeword ends it."
      ] }),
      m3.kind !== "dose" && m3.kind !== "dice" && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: m3.kind === "lines" ? "And it ends anyway after (minutes, 0 = only once written)" : m3.kind === "krypto" ? "For how long (minutes, 30 to 240)" : m3.kind === "shift" ? "To be worked within (minutes, 0 = owed till it's worked)" : "For how long (minutes, 0 = till it's lifted)" }),
        /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 10080, value: String(m3.mins), size: 6, onInput: (e3) => put2({ mins: Number(val3(e3)) }) })
      ] }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: m3.tell === true, onChange: (e3) => put2({ tell: ticked4(e3) }) }),
        " Tell the room when it starts and ends"
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: make, children: props.go || "Make it" }) }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function DiceFields(props) {
    const { m: m3, mn, put: put2 } = props, dc = m3.dice && typeof m3.dice === "object" ? m3.dice : {};
    const rounds = Math.max(1, Math.min(MAX_ROUNDS, Number(dc.rounds) || 3)), stakes = ladder(rounds, dc.stakes, true, true);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("p", { class: "muted", children: "They play super dice against the house (their own Deed rolls for it, so nobody else need be there): 1d100, then each die as big as the last roll, till a 1. Every round they lose costs them what's set below, as from you; every round the house loses, they slip free. Over when the last round's played. They roll their own die when they're ready, and the room watches." }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Rounds" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Rounds", value: String(rounds), onChange: (e3) => {
          const n3 = Number(val3(e3));
          put2({ dice: { rounds: n3, stakes: ladder(n3, stakes, true, true), hard: dc.hard } });
        }, children: Array.from({ length: MAX_ROUNDS }, (_2, i4) => /* @__PURE__ */ u2("option", { value: String(i4 + 1), children: i4 + 1 })) })
      ] }),
      /* @__PURE__ */ u2(Ladder, { list: stakes, set: (l3) => put2({ dice: { rounds, stakes: l3, hard: dc.hard } }), o: optsFor(mn), mn, house: true }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: !!dc.hard, onChange: (e3) => put2({ dice: { rounds, stakes, hard: e3.currentTarget.checked } }) }),
        " Hard mode: no round costs as it's lost; lose the match (the house takes a draw) and they pay every round's forfeit, win it and they pay nothin'"
      ] })
    ] });
  }
  function DoseFields(props) {
    const { m: m3, mn, put: put2 } = props, D4 = dosing(), book2 = D4 ? D4.book() : [];
    const rows = Array.isArray(m3.doses) && m3.doses.length ? m3.doses : [{ id: "", strength: "whole" }];
    const set = (i4, x2) => put2({ doses: rows.map((r3, j3) => j3 === i4 ? { ...r3, ...x2 } : r3) });
    const how = String(m3.how || "once");
    return /* @__PURE__ */ u2("div", { children: [
      rows.map((r3, i4) => {
        const b2 = book2.find((x2) => x2.id === r3.id), ch = b2 && !b2.lscg ? b2.choices || [] : [];
        return /* @__PURE__ */ u2("div", { class: "dose", children: [
          /* @__PURE__ */ u2("div", { class: "row", children: [
            book2.length ? /* @__PURE__ */ u2("select", { "aria-label": "Dose " + (i4 + 1), value: r3.id, onChange: (e3) => {
              const nb = book2.find((x2) => x2.id === val3(e3));
              set(i4, { id: val3(e3), p: nb && nb.load ? "vulva=50" : void 0, len: void 0 });
            }, children: [
              /* @__PURE__ */ u2("option", { value: "", children: "(pick a dose)" }),
              book2.filter((x2) => how !== "drip" || !x2.instant).map((x2) => /* @__PURE__ */ u2("option", { value: x2.id, children: (x2.icon ? x2.icon + " " : "") + x2.label }))
            ] }) : /* @__PURE__ */ u2("input", { "aria-label": "Dose " + (i4 + 1), value: r3.id, maxLength: 40, placeholder: "Denial Serum", onInput: (e3) => set(i4, { id: val3(e3) }) }),
            /* @__PURE__ */ u2("select", { "aria-label": "How strong " + (i4 + 1), value: r3.strength, onChange: (e3) => set(i4, { strength: val3(e3) }), children: [
              /* @__PURE__ */ u2("option", { value: "half", children: "half" }),
              /* @__PURE__ */ u2("option", { value: "whole", children: "whole" }),
              /* @__PURE__ */ u2("option", { value: "double", children: "double" }),
              /* @__PURE__ */ u2("option", { value: "triple", children: "triple" })
            ] }),
            rows.length > 1 && /* @__PURE__ */ u2("button", { class: "btn", "aria-label": "Take dose " + (i4 + 1) + " off", onClick: () => put2({ doses: rows.filter((_2, j3) => j3 !== i4) }), children: "\u2715" })
          ] }),
          ch.length > 0 && /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: CHOICE_WORD[r3.id] || "Which" }),
            /* @__PURE__ */ u2("select", { "aria-label": (CHOICE_WORD[r3.id] || "Which") + " " + (i4 + 1), value: r3.p || "", onChange: (e3) => set(i4, { p: val3(e3) || void 0 }), children: [
              !ch.some((c3) => c3.v === "") && /* @__PURE__ */ u2("option", { value: "", children: "(as it comes)" }),
              ch.map((c3) => /* @__PURE__ */ u2("option", { value: c3.v, children: c3.label }))
            ] })
          ] }),
          b2 && b2.load && /* @__PURE__ */ u2(LoadFields, { load: b2.load, r: r3, put: (x2) => set(i4, x2), n: i4 + 1 }),
          b2 && !b2.instant && !b2.lscg && how !== "drip" && /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: [
              "Each lasts (minutes, blank = its own ",
              b2.mins,
              " min)"
            ] }),
            /* @__PURE__ */ u2("input", { type: "number", "aria-label": "Lasts " + (i4 + 1), min: 1, max: 600, size: 5, value: r3.len ? String(r3.len) : "", onInput: (e3) => set(i4, { len: Number(val3(e3)) || void 0 }) })
          ] }),
          b2 && b2.lscg && /* @__PURE__ */ u2("p", { class: "muted", children: "LSCG gives this one its own way: only how strong is ours to say." })
        ] });
      }),
      rows.length < 4 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => put2({ doses: [...rows, { id: "", strength: "whole" }] }), children: "Another dose with it" }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "How it's given" }),
        /* @__PURE__ */ u2("select", { "aria-label": "How it's given", value: how, onChange: (e3) => put2({ how: val3(e3) }), children: Object.keys(HOW_NAMES).map((k3) => /* @__PURE__ */ u2("option", { value: k3, children: HOW_NAMES[k3] })) })
      ] }),
      how === "shot" && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "A fresh dose every (minutes)" }),
        /* @__PURE__ */ u2("input", { type: "number", min: 5, max: 240, value: String(m3.every || 30), size: 5, onInput: (e3) => put2({ every: Number(val3(e3)) }) })
      ] }),
      (how === "drip" || how === "shot") && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "For how long (minutes, 0 = till it's lifted)" }),
        /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 10080, value: String(m3.mins), size: 6, onInput: (e3) => put2({ mins: Number(val3(e3)) }) })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        how === "drip" ? "Kept in the whole time it runs, and it wears off soon after. " : how === "shot" ? "The first goes in at once, then one every so often while it runs. " : how === "later" ? "It goes off on its own a while after. " : "",
        "Given only if ",
        mn ? "you're" : "the one givin' it is",
        " on ",
        mn ? "their" : "your",
        " Dispensary's list of who may dose ",
        mn ? "them" : "you",
        ", and never a dose that's switched off there. The Dispensary's safeword lifts it."
      ] })
    ] });
  }
  function LoadFields(props) {
    const { load: load2, r: r3, put: put2, n: n3 } = props, m3 = LOAD_RE.exec(r3.p || "") || ["", "vulva", "50", ""];
    const h4 = m3[1], ml = Number(m3[2]), ovi = !!m3[3], lu = r3.lu && UNITS[r3.lu] ? r3.lu : "ml";
    const lq = r3.lq ?? String(Math.round(ml / UNITS[lu][0] * 100) / 100);
    const enc = (x2) => (x2.h ?? h4) + "=" + Math.max(1, Math.min(LOAD_MAX, Math.round(x2.ml ?? ml))) + (x2.ovi ?? ovi ? ",ovi=1" : "");
    const want = Number(lq) * UNITS[lu][0], over = want > LOAD_MAX;
    const amount = (q2, u4) => {
      const v3 = Number(q2) * UNITS[u4][0];
      put2({ lq: q2, lu: u4, p: v3 > 0 ? enc({ ml: v3 }) : r3.p });
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Where" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Where " + n3, value: h4, onChange: (e3) => put2({ p: enc({ h: val3(e3) }) }), children: load2.holes.map((x2) => /* @__PURE__ */ u2("option", { value: x2.v, children: x2.label })) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "How much" }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "number", "aria-label": "How much " + n3, min: 0, step: "any", size: 7, value: lq, onInput: (e3) => amount(val3(e3), lu) }),
          /* @__PURE__ */ u2("select", { "aria-label": "Measured in " + n3, value: lu, onChange: (e3) => amount(lq, val3(e3)), children: Object.keys(UNITS).map((k3) => /* @__PURE__ */ u2("option", { value: k3, children: UNITS[k3][2] })) })
        ] })
      ] }),
      over && /* @__PURE__ */ u2("p", { class: "muted", children: [
        "That's more than one hole takes: ",
        amountIn(LOAD_MAX, lu),
        " is the most, so that's what goes in."
      ] }),
      !(want > 0) && /* @__PURE__ */ u2("p", { class: "muted", children: "Put in how much." }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", "aria-label": "Ovipositor " + n3, checked: ovi, onChange: (e3) => put2({ p: enc({ ovi: ticked4(e3) }) }) }),
        " An ovipositor's: it pumps a clutch of eggs in with it"
      ] }),
      ovi && /* @__PURE__ */ u2("p", { class: "muted", children: "Eggs only go in a pussy or an ass, and only for somebody who's said ?eggs on at the farm. The farm girl books the clutch the next time they're in her room, and they lay it a couple of days on." }),
      /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", "aria-label": "Addictive " + n3, checked: !!r3.hook, onChange: (e3) => put2({ hook: ticked4(e3) ? [] : void 0 }) }),
        " Addictive: they'll keep thinkin' about whose seed it was"
      ] }),
      r3.hook && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Lines they'll think, one a line (up to 5; leave it empty for the farm's own)" }),
        /* @__PURE__ */ u2(
          "textarea",
          {
            "aria-label": "Addiction lines " + n3,
            rows: 4,
            maxLength: 900,
            value: r3.hook.join("\n"),
            placeholder: "I can still taste it.\nI need to be filled again.",
            onInput: (e3) => put2({ hook: e3.target.value.split("\n").slice(0, 5).map((x2) => x2.slice(0, 160)) })
          }
        )
      ] }),
      r3.hook && /* @__PURE__ */ u2("p", { class: "muted", children: "Every so often their mind drifts back to you and your seed, harder and oftener the more loads they take, in your lines or the farm's. Only they see their thoughts. Half a day a load, a week at most; their safeword clears it, and they can switch it off in their Dispensary." })
    ] });
  }
  var CHOICE_WORD = {
    fillout: "Where it fills out",
    reducing: "What it shrinks",
    statue: "What they turn to",
    tongue: "Which animal",
    tender: "Which spot",
    gape: "Which hole",
    balm: "Where it tightens",
    capacity: "How much more they hold",
    stretch: "How much more they hold"
  };
  function BrokenCard(props) {
    const { mn, id } = props, v3 = viewOf2(mn), [d3, setD] = d2(null), [mk, setMk] = d2(false);
    const c3 = d3 || props.cfg || freshPun(), put2 = (x2) => setD({ ...c3, ...x2 });
    if (!v3) return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F When it's broken" }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => askPun(mn), children: "See their punishments" })
    ] });
    const off = !v3.may, r3 = defOf(id);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F When it's broken" }),
      !v3.defs.length ? /* @__PURE__ */ u2("p", { class: "muted", children: "No punishments made yet: make one just for this rule, below, or on the Punishments page." }) : /* @__PURE__ */ u2("div", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "What it brings" }),
        /* @__PURE__ */ u2("div", { class: "row", children: v3.defs.map((p3) => /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: c3.ids.includes(p3.id), disabled: off, onChange: (e3) => put2({ ids: ticked4(e3) ? [...c3.ids, p3.id].slice(0, 10) : c3.ids.filter((x2) => x2 !== p3.id) }) }),
          " ",
          p3.name
        ] })) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "After how many breaks" }),
          /* @__PURE__ */ u2("input", { type: "number", min: 1, max: 50, value: String(c3.n), size: 4, disabled: off, onInput: (e3) => put2({ n: Number(val3(e3)) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "In how many minutes" }),
          /* @__PURE__ */ u2("input", { type: "number", min: 1, max: 1440, value: String(c3.win), size: 5, disabled: off, onInput: (e3) => put2({ win: Number(val3(e3)) }) })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Broken again while it's runnin'" }),
        /* @__PURE__ */ u2("select", { "aria-label": "Broken again", value: c3.again, disabled: off, onChange: (e3) => put2({ again: val3(e3) }), children: [
          /* @__PURE__ */ u2("option", { value: "stack", children: "it gets longer" }),
          /* @__PURE__ */ u2("option", { value: "restart", children: "it starts over" }),
          /* @__PURE__ */ u2("option", { value: "ignore", children: "nothin' more" })
        ] })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Every break counts",
        r3 && r3.canLog ? ", logged or not" : "",
        ". Only while ",
        mn ? "they're" : "you're",
        " on: bein' offline is never an offence."
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !d3 || off, onClick: () => {
          if (d3) {
            props.save(d3);
            setD(null);
          }
        }, children: "Save" }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !d3, onClick: () => setD(null), children: "Undo" }),
        !off && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setMk(!mk), children: mk ? "Never mind" : "\u2795 Make one just for this rule" })
      ] }),
      mk && !off && /* @__PURE__ */ u2(MakeCard, { mn, rule: id, title: "\u{1F528} A punishment for \u201C" + (r3 ? r3.name : id) + "\u201D" })
    ] });
  }

  // deed/src/ui/rules.tsx
  function bookOf(mn) {
    if (!mn || mn === me()) return { mn: 0, rules: st().rules, limits: st().limits, book: bookCond(), may: may(me(), "rules"), limited: may(me(), "rules.limited"), hard: hardOn(), status: {} };
    const t3 = theirRules(mn);
    return t3 && !t3.no ? { mn, rules: t3.rules, limits: t3.limits, book: t3.book, may: t3.may, limited: t3.limited, hard: t3.hard, status: t3.status || {} } : null;
  }
  var stateIn = (b2, id) => b2.mn ? b2.rules[id] || { ...state(id), on: false, by: 0, at: 0, pun: freshPun() } : state(id);
  var limitIn = (b2, id) => b2.mn ? b2.limits[id] || "open" : limitOf(id);
  function chips(b2, d3) {
    const s3 = stateIn(b2, d3.id), lim = limitIn(b2, d3.id);
    return /* @__PURE__ */ u2("span", { children: [
      lim === "never" ? /* @__PURE__ */ u2("span", { class: "chip", children: "never" }) : !s3.on ? /* @__PURE__ */ u2("span", { class: "chip", children: "off" }) : /* @__PURE__ */ u2("span", { class: "chip " + (!b2.mn && !holds(d3.id) ? "" : "bad"), children: !b2.mn && !holds(d3.id) ? "on, not just now" : "on" }),
      s3.on && s3.enforce && /* @__PURE__ */ u2("span", { class: "chip", children: "enforced" }),
      s3.on && s3.log && /* @__PURE__ */ u2("span", { class: "chip", children: "logged" }),
      lim === "limited" && /* @__PURE__ */ u2("span", { class: "chip warn", children: "limited" })
    ] });
  }
  function RuleBookScreen(props) {
    const mn = props.mn || 0, b2 = bookOf(mn), [open2, setOpen] = d2("speech");
    if (!b2) return /* @__PURE__ */ u2(TheirBookAsk, { mn });
    const on2 = allDefs().filter((d3) => stateIn(b2, d3.id).on).length;
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F4CF} ",
          b2.mn ? nameOf(mn) + "'s Rule book" : "Your Rule book"
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          on2 ? on2 + " rule" + (on2 === 1 ? "" : "s") + " on." : "No rules on.",
          " The Rule book holds ",
          /* @__PURE__ */ u2("b", { children: condWords(b2.book, !!b2.mn) }),
          ', unless a rule has its own "when".',
          " ",
          "Your safeword is never the Rule book's to take: outside hardcore it lifts every rule, and in hardcore the ones that keep you from talkin'. Your owner, keyholders and the farm can always be reached."
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "rulewhen", title: "When the Rule book holds", arg: mn || void 0 }), children: "When it holds" }),
          !b2.mn && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "ties", title: "Ties" }), children: "Who may set your rules: Ties" }),
          b2.mn > 0 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => askRules(mn), children: "Read it again" })
        ] }),
        b2.mn > 0 && !b2.may && /* @__PURE__ */ u2("div", { class: "say", children: "You may look, not change: their Deed hasn't given you the say." }),
        !b2.mn && b2.hard && /* @__PURE__ */ u2("div", { class: "say", children: "Hardcore: your keyholders hold your Rule book. Your limits stay as they were." })
      ] }),
      GROUPS.map((g2) => {
        const defs3 = allDefs().filter((d3) => d3.group === g2.id);
        if (!defs3.length) return null;
        const n3 = defs3.filter((d3) => stateIn(b2, d3.id).on).length;
        return /* @__PURE__ */ u2("div", { class: "card", children: [
          /* @__PURE__ */ u2("h2", { style: "cursor:pointer", onClick: () => setOpen(open2 === g2.id ? "" : g2.id), children: [
            open2 === g2.id ? "\u25BE" : "\u25B8",
            " ",
            g2.icon,
            " ",
            g2.name,
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: n3 ? n3 + " on" : "" })
          ] }),
          open2 === g2.id && /* @__PURE__ */ u2("ul", { class: "list", children: defs3.map((d3) => /* @__PURE__ */ u2("li", { style: "cursor:pointer", onClick: () => go({ id: "rule", title: d3.name, arg: (mn ? mn + ":" : "") + d3.id }), children: [
            /* @__PURE__ */ u2("span", { class: "grow", children: [
              /* @__PURE__ */ u2("b", { children: d3.name }),
              /* @__PURE__ */ u2("br", {}),
              /* @__PURE__ */ u2("small", { class: "muted", children: d3.about })
            ] }),
            chips(b2, d3)
          ] })) }),
          open2 !== g2.id && /* @__PURE__ */ u2("p", { class: "muted", children: g2.about })
        ] });
      }),
      /* @__PURE__ */ u2(CodeCard, { b: b2 })
    ] });
  }
  function CodeCard(props) {
    const b2 = props.b, [code, setCode] = d2(""), [paste, setPaste] = d2(""), [said3, setSaid] = d2("");
    const A2 = b2.mn ? codeAnswer(b2.mn) : null;
    const copy = () => {
      const c3 = codeOf(b2.mn ? b2.rules : st().rules);
      setCode(c3);
      try {
        const nav = W.navigator;
        if (nav && nav.clipboard) void nav.clipboard.writeText(c3).then(() => setSaid("Copied."), () => {
        });
      } catch (e3) {
      }
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F501}",
        " As a code"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "The rules that are on, how each is set and when it holds, in a line of text: keep it, or pass it to somebody. Put on from a code, a rule you may not set stays as it is (a limit, a Deed holdin' it, or no say). Punishments aren't in it." }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("button", { class: "btn", onClick: copy, children: b2.mn ? "Copy theirs as a code" : "Copy yours as a code" }) }),
      code && /* @__PURE__ */ u2("textarea", { "aria-label": "The code", rows: 3, readOnly: true, value: code }),
      (b2.mn ? b2.may : true) && /* @__PURE__ */ u2("div", { class: "pad", children: [
        /* @__PURE__ */ u2("textarea", { "aria-label": "Paste a code", rows: 3, placeholder: "Paste a code (it starts " + CODE_HEAD + ")", value: paste, onInput: (e3) => setPaste(e3.currentTarget.value) }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !paste.trim(), onClick: () => {
          if (b2.mn) {
            setSaid(sendCode(b2.mn, paste) ? "Sent: their Deed answers." : "It didn't go.");
            setTimeout(() => askRules(b2.mn), 1500);
          } else setSaid(putWords(putCode(me(), paste)));
        }, children: b2.mn ? "Put these on them" : "Put these on" })
      ] }),
      A2 && /* @__PURE__ */ u2("div", { class: "say", children: putWords(A2) }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function TheirBookAsk(props) {
    const t3 = theirRules(props.mn), [asked5, setAsked] = d2(false);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F4CF} ",
        nameOf(props.mn),
        "'s Rule book"
      ] }),
      t3 && t3.no ? /* @__PURE__ */ u2("p", { children: t3.why }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who may see it." }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(props.mn), onClick: () => setAsked(askRules(props.mn)), children: "Ask to see it" }),
      asked5 && !t3 && /* @__PURE__ */ u2("div", { class: "say", children: "Asked: their Deed answers if it lets you." })
    ] });
  }
  var lines = (v3) => Array.isArray(v3) ? v3.join("\n") : "";
  var pairLines = (v3) => Array.isArray(v3) ? v3.map((p3) => Array.isArray(p3) ? p3[0] + " = " + p3[1] : "").join("\n") : "";
  function Field(props) {
    const { s: s3, v: v3, on: on2, off } = props, val5 = (e3) => e3.currentTarget.value;
    let f4;
    switch (s3.kind) {
      case "toggle":
        return /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: v3 === true, disabled: off, onChange: (e3) => on2(e3.currentTarget.checked) }),
          " ",
          s3.label
        ] });
      case "number":
        f4 = /* @__PURE__ */ u2("input", { type: "number", min: s3.min, max: s3.max, step: s3.dec ? Math.pow(10, -s3.dec) : 1, value: String(v3), disabled: off, size: 6, onInput: (e3) => on2(Number(val5(e3))) });
        break;
      case "picks":
        return /* @__PURE__ */ u2("div", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: s3.label }),
          /* @__PURE__ */ u2("div", { class: "row", children: (s3.options || []).map((o3) => {
            const l3 = Array.isArray(v3) ? v3 : [];
            return /* @__PURE__ */ u2("label", { class: "tick", children: [
              /* @__PURE__ */ u2("input", { type: "checkbox", checked: l3.includes(o3.id), disabled: off, onChange: (e3) => on2(e3.currentTarget.checked ? [...l3, o3.id] : l3.filter((x2) => x2 !== o3.id)) }),
              " ",
              o3.label
            ] });
          }) })
        ] });
      case "choice":
        f4 = /* @__PURE__ */ u2("select", { value: String(v3), disabled: off, onChange: (e3) => on2(e3.currentTarget.value), children: (s3.options || []).map((o3) => /* @__PURE__ */ u2("option", { value: o3.id, children: o3.label })) });
        break;
      case "rank":
        f4 = /* @__PURE__ */ u2("select", { value: String(v3), disabled: off, onChange: (e3) => on2(e3.currentTarget.value), children: ["owner", "key", "lover", "mistress", "white", "friend", "public"].map((r3) => /* @__PURE__ */ u2("option", { value: r3, children: RANK_WORDS[r3] || r3 })) });
        break;
      case "text":
        f4 = (s3.maxLen || 0) > 300 ? /* @__PURE__ */ u2("textarea", { rows: 5, value: String(v3 || ""), maxLength: s3.maxLen, disabled: off, onInput: (e3) => on2(val5(e3)) }) : /* @__PURE__ */ u2("input", { value: String(v3 || ""), maxLength: s3.maxLen, disabled: off, onInput: (e3) => on2(val5(e3)) });
        break;
      case "members":
        f4 = /* @__PURE__ */ u2(
          "input",
          {
            value: Array.isArray(v3) ? v3.join(", ") : "",
            placeholder: "Member numbers, with commas",
            disabled: off,
            onInput: (e3) => on2(val5(e3).split(/[\s,]+/).map(Number).filter(isMember))
          }
        );
        break;
      case "words":
        f4 = /* @__PURE__ */ u2("textarea", { rows: 3, value: lines(v3), placeholder: "One a line", disabled: off, onInput: (e3) => on2(val5(e3).split("\n").map((x2) => x2.trim()).filter((x2) => x2)) });
        break;
      case "pairs":
        f4 = /* @__PURE__ */ u2(
          "textarea",
          {
            rows: 3,
            value: pairLines(v3),
            placeholder: s3.hint ? s3.hint.replace("\u2192", "=") : "this = that, one a line",
            disabled: off,
            onInput: (e3) => on2(val5(e3).split("\n").map((x2) => x2.split(/\s*(?:=|→|->)\s*/)).filter((p3) => p3.length >= 2 && p3[0].trim()).map((p3) => [p3[0].trim(), p3.slice(1).join(" ").trim()]))
          }
        );
        break;
    }
    return /* @__PURE__ */ u2("label", { class: "field", children: [
      /* @__PURE__ */ u2("span", { children: s3.label }),
      f4
    ] });
  }
  var hhmm2 = (m3) => m3 < 0 ? "" : String(Math.floor(m3 / 60)).padStart(2, "0") + ":" + String(m3 % 60).padStart(2, "0");
  var mins3 = (t3) => {
    const m3 = /^(\d\d):(\d\d)$/.exec(t3);
    return m3 ? Number(m3[1]) * 60 + Number(m3[2]) : -1;
  };
  var local3 = (t3) => {
    if (!t3) return "";
    const d3 = new Date(t3 - new Date(t3).getTimezoneOffset() * 6e4);
    return d3.toISOString().slice(0, 16);
  };
  function CondEdit(props) {
    const { c: c3, on: on2, off, them } = props, set = (p3) => on2({ ...c3, ...p3 });
    const sv = (e3) => e3.currentTarget.value;
    const num3 = (e3, d3) => {
      const v3 = e3.currentTarget.value.trim();
      return v3 === "" ? d3 : Math.round(Number(v3));
    };
    const more = c3.days.length > 0 || Object.keys(c3.state).length > 0 || c3.arMin > 0 || c3.arMax < 100 || c3.pMin > 0 || c3.pMax >= 0 || !!c3.farm || !!c3.map;
    const setState = (k3, v3) => {
      const st2 = { ...c3.state };
      if (v3 === "yes") st2[k3] = true;
      else if (v3 === "no") st2[k3] = false;
      else delete st2[k3];
      set({ state: st2 });
    };
    return /* @__PURE__ */ u2("div", { class: "cond", children: [
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "It holds" }),
        /* @__PURE__ */ u2("select", { disabled: off, value: c3.any ? "any" : "all", onChange: (e3) => set({ any: sv(e3) === "any" }), children: [
          /* @__PURE__ */ u2("option", { value: "all", children: "when all of these are so" }),
          /* @__PURE__ */ u2("option", { value: "any", children: "when any one of these is so" })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Rooms" }),
        /* @__PURE__ */ u2("select", { disabled: off, value: c3.rooms, onChange: (e3) => set({ rooms: sv(e3) }), children: [
          /* @__PURE__ */ u2("option", { value: "any", children: "any room" }),
          /* @__PURE__ */ u2("option", { value: "public", children: "public rooms only" }),
          /* @__PURE__ */ u2("option", { value: "private", children: "private rooms only" })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Room names" }),
        /* @__PURE__ */ u2("span", { class: "row", children: [
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.namesIn ? "in" : "out", onChange: (e3) => set({ namesIn: sv(e3) === "in" }), children: [
            /* @__PURE__ */ u2("option", { value: "in", children: "only in rooms named" }),
            /* @__PURE__ */ u2("option", { value: "out", children: "never in rooms named" })
          ] }),
          /* @__PURE__ */ u2("input", { disabled: off, value: c3.names.join(", "), placeholder: "bits of names, with commas", onChange: (e3) => set({ names: e3.currentTarget.value.split(",").map((x2) => x2.trim().toLowerCase()).filter((x2) => x2) }) })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Somebody there" }),
        /* @__PURE__ */ u2("span", { class: "row", children: [
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.whoHere ? "here" : "gone", onChange: (e3) => set({ whoHere: sv(e3) === "here" }), children: [
            /* @__PURE__ */ u2("option", { value: "here", children: "while in the room:" }),
            /* @__PURE__ */ u2("option", { value: "gone", children: "while not in the room:" })
          ] }),
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.who, onChange: (e3) => set({ who: sv(e3) }), children: [
            /* @__PURE__ */ u2("option", { value: "", children: "(anybody, no matter)" }),
            ["owner", "key", "lover", "mistress", "white", "friend"].map((r3) => /* @__PURE__ */ u2("option", { value: r3, children: [
              RANK_WORDS[r3] || r3,
              " or higher"
            ] }))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "These people" }),
        /* @__PURE__ */ u2("span", { class: "row", children: [
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.membersHere ? "here" : "gone", onChange: (e3) => set({ membersHere: sv(e3) === "here" }), children: [
            /* @__PURE__ */ u2("option", { value: "here", children: "while one's there" }),
            /* @__PURE__ */ u2("option", { value: "gone", children: "while none's there" })
          ] }),
          /* @__PURE__ */ u2("input", { disabled: off, value: c3.members.join(", "), placeholder: "member numbers", onChange: (e3) => set({ members: e3.currentTarget.value.split(/[\s,]+/).map(Number).filter(isMember) }) })
        ] })
      ] }),
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Time of day" }),
        /* @__PURE__ */ u2("span", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "time", disabled: off, value: hhmm2(c3.from), onInput: (e3) => {
            const v3 = mins3(e3.currentTarget.value);
            set({ from: v3, to: v3 < 0 ? -1 : c3.to < 0 ? v3 : c3.to });
          } }),
          " to",
          /* @__PURE__ */ u2("input", { type: "time", disabled: off, value: hhmm2(c3.to), onInput: (e3) => {
            const v3 = mins3(e3.currentTarget.value);
            set({ to: v3, from: v3 < 0 ? -1 : c3.from < 0 ? v3 : c3.from });
          } }),
          /* @__PURE__ */ u2("small", { class: "muted", children: [
            them ? "their" : "your",
            " clock; blank: any time"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u2("details", { open: more, children: [
        /* @__PURE__ */ u2("summary", { children: [
          "More: days, how many are there, the farm's room, ",
          them ? "their" : "your",
          " state, ",
          them ? "their" : "your",
          " arousal"
        ] }),
        /* @__PURE__ */ u2("div", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Days" }),
          /* @__PURE__ */ u2("div", { class: "row", children: [
            DAY_NAMES.map((n3, i4) => /* @__PURE__ */ u2("label", { class: "tick", children: [
              /* @__PURE__ */ u2(
                "input",
                {
                  type: "checkbox",
                  disabled: off,
                  checked: c3.days.includes(i4),
                  onChange: (e3) => set({ days: e3.currentTarget.checked ? [...c3.days, i4].sort() : c3.days.filter((x2) => x2 !== i4) })
                }
              ),
              " ",
              n3
            ] })),
            /* @__PURE__ */ u2("small", { class: "muted", children: "none ticked: every day" })
          ] })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "How many others are there" }),
          /* @__PURE__ */ u2("span", { class: "row", children: [
            "at least ",
            /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 50, disabled: off, style: "width:5em", value: c3.pMin > 0 ? String(c3.pMin) : "", placeholder: "0", onInput: (e3) => set({ pMin: Math.max(0, num3(e3, 0)) }) }),
            "at most ",
            /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 50, disabled: off, style: "width:5em", value: c3.pMax >= 0 ? String(c3.pMax) : "", placeholder: "any", onInput: (e3) => set({ pMax: num3(e3, -1) }) }),
            /* @__PURE__ */ u2("small", { class: "muted", children: [
              "at most 0: only while ",
              them ? "they're" : "you're",
              " alone (the farm's bot doesn't count)"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "The farm's room" }),
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.farm, onChange: (e3) => set({ farm: sv(e3) }), children: [
            /* @__PURE__ */ u2("option", { value: "", children: "no matter" }),
            /* @__PURE__ */ u2("option", { value: "in", children: "only in the farm's room (its bot is there)" }),
            /* @__PURE__ */ u2("option", { value: "out", children: "anywhere but the farm's room" })
          ] })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Map rooms" }),
          /* @__PURE__ */ u2("select", { disabled: off, value: c3.map, onChange: (e3) => set({ map: sv(e3) }), children: [
            /* @__PURE__ */ u2("option", { value: "", children: "no matter" }),
            /* @__PURE__ */ u2("option", { value: "map", children: "only in map rooms" }),
            /* @__PURE__ */ u2("option", { value: "flat", children: "only in rooms without a map" })
          ] })
        ] }),
        /* @__PURE__ */ u2("div", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: [
            "While ",
            them ? "they're" : "you're",
            "..."
          ] }),
          /* @__PURE__ */ u2("div", { class: "states", children: STATES.map((x2) => /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: x2.label }),
            /* @__PURE__ */ u2("select", { disabled: off, value: c3.state[x2.id] === true ? "yes" : c3.state[x2.id] === false ? "no" : "", onChange: (e3) => setState(x2.id, sv(e3)), children: [
              /* @__PURE__ */ u2("option", { value: "", children: "no matter" }),
              /* @__PURE__ */ u2("option", { value: "yes", children: them ? "while they are" : "while you are" }),
              /* @__PURE__ */ u2("option", { value: "no", children: them ? "while they're not" : "while you're not" })
            ] })
          ] })) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: [
            them ? "Their" : "Your",
            " arousal"
          ] }),
          /* @__PURE__ */ u2("span", { class: "row", children: [
            "from ",
            /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 100, disabled: off, style: "width:5em", value: c3.arMin > 0 ? String(c3.arMin) : "", placeholder: "0", onInput: (e3) => set({ arMin: Math.max(0, Math.min(100, num3(e3, 0))) }) }),
            "to ",
            /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 100, disabled: off, style: "width:5em", value: c3.arMax < 100 ? String(c3.arMax) : "", placeholder: "100", onInput: (e3) => set({ arMax: Math.max(0, Math.min(100, num3(e3, 100))) }) }),
            /* @__PURE__ */ u2("small", { class: "muted", children: "the game's meter, 0 to 100" })
          ] })
        ] })
      ] }),
      !props.noEnd && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Ends" }),
        /* @__PURE__ */ u2("span", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "datetime-local", disabled: off, value: local3(c3.until), onInput: (e3) => {
            const t3 = new Date(e3.currentTarget.value).getTime();
            set({ until: isFinite(t3) && t3 > 0 ? t3 : 0 });
          } }),
          /* @__PURE__ */ u2("small", { class: "muted", children: "blank: no end. When it ends, it comes off." })
        ] })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Now: ",
        /* @__PURE__ */ u2("b", { children: condWords(cleanCond(c3), them) })
      ] })
    ] });
  }
  function RuleWhenScreen(props) {
    const mn = props.mn || 0, b2 = bookOf(mn), [c3, setC] = d2(null), [msg, setMsg] = d2(""), [bad, setBad] = d2(false);
    if (!b2) return /* @__PURE__ */ u2(TheirBookAsk, { mn });
    const cur2 = c3 || b2.book, off = !b2.may || !b2.mn && b2.hard;
    const save2 = () => {
      if (b2.mn) {
        askBookSet(mn, cur2);
        setMsg("Sent: their Deed answers.");
        setBad(false);
        return;
      }
      const why = setBookCond(me(), cur2);
      setBad(!!why);
      setMsg(why ? RULE_WHY[why] : "Saved.");
      if (!why) setC(null);
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F570}\uFE0F When ",
        b2.mn ? nameOf(mn) + "'s" : "your",
        " Rule book holds"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Every rule follows this, unless it's given its own. Now: ",
        /* @__PURE__ */ u2("b", { children: condWords(b2.book, !!b2.mn) }),
        "."
      ] }),
      /* @__PURE__ */ u2(CondEdit, { c: cur2, on: setC, off, them: !!b2.mn }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !c3, onClick: save2, children: "Save" }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: off, onClick: () => setC(freshCond()), children: "Always" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say" + (bad ? " bad" : ""), children: msg })
    ] });
  }
  function RuleScreen(props) {
    const m3 = /^(?:(\d+):)?(.+)$/.exec(props.arg) || [], mn = Number(m3[1]) || 0, id = m3[2] || "", d3 = defOf(id), b2 = bookOf(mn);
    const [draft, setDraft] = d2(null), [msg, setMsg] = d2(""), [bad, setBad] = d2(false);
    if (!d3) return /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { children: "There's no such rule." }) });
    if (!b2) return /* @__PURE__ */ u2(TheirBookAsk, { mn });
    const s3 = stateIn(b2, id), lim = limitIn(b2, id), p3 = draft || {};
    const on2 = p3.on ?? s3.on, enforce = p3.enforce ?? s3.enforce, log = p3.log ?? s3.log, own3 = p3.own ?? s3.own, set = { ...s3.set, ...p3.set || {} }, cond = p3.cond || s3.cond;
    const why = b2.mn ? !b2.may ? "nosay" : lim === "limited" && !b2.limited ? "limited" : lim === "never" ? "never" : null : canRule(me(), id, !s3.on);
    const off = !!why && why !== "never" ? true : lim === "never";
    const put2 = (x2) => setDraft({ ...p3, ...x2 });
    const save2 = () => {
      if (!draft) return;
      if (b2.mn) {
        askRuleSet(mn, id, draft);
        setMsg("Sent: their Deed answers.");
        setBad(false);
        setDraft(null);
        return;
      }
      const w3 = setRule(me(), id, draft);
      setBad(!!w3 && w3 !== "same");
      setMsg(w3 ? RULE_WHY[w3] : "Saved.");
      if (!w3 || w3 === "same") setDraft(null);
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          d3.name,
          " ",
          chips(b2, d3)
        ] }),
        /* @__PURE__ */ u2("p", { children: d3.about }),
        (b2.mn ? b2.status[id] : ruleStatus(id)) && /* @__PURE__ */ u2("p", { children: /* @__PURE__ */ u2("b", { children: b2.mn ? b2.status[id] : ruleStatus(id) }) }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          d3.from === "both" ? "BCX and BC+ both have it; this is the two together." : d3.from ? "From " + d3.from + "." : "",
          s3.by ? " Last changed by " + (s3.by === (b2.mn || me()) ? b2.mn ? "them" : "you" : who(s3.by)) + ", " + when(s3.at) + "." : ""
        ] }),
        why && /* @__PURE__ */ u2("div", { class: "say bad", children: RULE_WHY[why] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: on2, disabled: off, onChange: (e3) => put2({ on: e3.currentTarget.checked }) }),
            " ",
            /* @__PURE__ */ u2("b", { children: "On" })
          ] }),
          d3.canEnforce && /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: enforce, disabled: off, onChange: (e3) => put2({ enforce: e3.currentTarget.checked }) }),
            " Enforced (it stops you)"
          ] }),
          d3.canLog && /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: log, disabled: off, onChange: (e3) => put2({ log: e3.currentTarget.checked }) }),
            " Logged (breaks go in the Ledger)"
          ] })
        ] }),
        d3.settings.map((x2) => /* @__PURE__ */ u2(Field, { s: x2, v: set[x2.id], off, on: (v3) => put2({ set: { ...p3.set || {}, [x2.id]: v3 } }) }))
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F570}\uFE0F When it holds" }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: !own3, disabled: off, onChange: (e3) => put2({ own: !e3.currentTarget.checked, cond }) }),
          " Follow the Rule book (",
          condWords(b2.book, !!b2.mn),
          ")"
        ] }),
        own3 && /* @__PURE__ */ u2(CondEdit, { c: cond, off, them: !!b2.mn, on: (c3) => put2({ cond: c3 }) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !draft || off, onClick: save2, children: "Save" }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !draft, onClick: () => {
          setDraft(null);
          setMsg("");
        }, children: "Undo" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say" + (bad ? " bad" : ""), children: msg }),
      /* @__PURE__ */ u2(BrokenCard, { mn: b2.mn, id, cfg: s3.pun, save: (pun) => {
        if (b2.mn) {
          askRuleSet(mn, id, { pun });
          setMsg("Sent: their Deed answers.");
          setBad(false);
          return;
        }
        const w3 = setRule(me(), id, { pun });
        setBad(!!w3 && w3 !== "same");
        setMsg(w3 ? RULE_WHY[w3] : "Saved.");
        draw();
      } }),
      !b2.mn && /* @__PURE__ */ u2(LimitCard, { id }),
      b2.mn > 0 && lim !== "open" && /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Their limit on this one: ",
        /* @__PURE__ */ u2("b", { children: lim }),
        "."
      ] }) })
    ] });
  }
  function LimitCard(props) {
    const lim = limitOf(props.id), [msg, setMsg] = d2("");
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F6A7} Your limit" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Yours alone. ",
        /* @__PURE__ */ u2("b", { children: "Open" }),
        ": whoever may set your rules. ",
        /* @__PURE__ */ u2("b", { children: "Limited" }),
        ": only those with the say-so for limited rules. ",
        /* @__PURE__ */ u2("b", { children: "Never" }),
        ": nobody puts it on you.",
        hardOn() ? " Frozen while you're in hardcore." : ""
      ] }),
      /* @__PURE__ */ u2("select", { "aria-label": "Your limit", value: lim, disabled: hardOn(), onChange: (e3) => {
        const w3 = setLimit(props.id, e3.currentTarget.value);
        setMsg(w3 ? RULE_WHY[w3] : "Saved.");
        draw();
      }, children: [
        /* @__PURE__ */ u2("option", { value: "open", children: "open" }),
        /* @__PURE__ */ u2("option", { value: "limited", children: "limited" }),
        /* @__PURE__ */ u2("option", { value: "never", children: "never" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }

  // deed/src/ui/shifts.tsx
  var toMin = (s3) => {
    const m3 = /^(\d{1,2}):(\d{2})$/.exec(s3.trim());
    return m3 ? Math.min(1440, Number(m3[1]) * 60 + Number(m3[2])) : -1;
  };
  var hm2 = (m3) => String(Math.floor(m3 / 60) % 24).padStart(2, "0") + ":" + String(m3 % 60).padStart(2, "0");
  var DRONES2 = ["labour", "pony", "kennel", "sex", "breeding", "milking", "nugget"];
  function PlanForm(props) {
    const [kind, setKind] = d2("stock"), [dkind, setDkind] = d2("labour"), [mode, setMode] = d2("days"), [days2, setDays] = d2([1, 2, 3, 4, 5]);
    const [from, setFrom] = d2("09:00"), [to, setTo] = d2("10:00"), [mins5, setMins] = d2(60), [hours, setHours] = d2(5), [name, setName2] = d2("");
    const [auto, setAuto2] = d2(true), [pauses, setPauses] = d2(3), [early, setEarly] = d2(true), [dress, setDress] = d2(true), [said3, setSaid] = d2("");
    const add2 = () => {
      setSaid(props.onSet({ kind, dkind, name, mode, days: days2, from: toMin(from), to: toMin(to), mins: mins5, hours, auto, pauses, early, dress }));
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: props.title }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { children: [
          "As ",
          /* @__PURE__ */ u2("select", { "aria-label": "As", value: kind, onChange: (e3) => setKind(e3.currentTarget.value), children: [
            /* @__PURE__ */ u2("option", { value: "stock", children: "livestock" }),
            /* @__PURE__ */ u2("option", { value: "hand", children: "a farmhand" }),
            /* @__PURE__ */ u2("option", { value: "drone", children: "a drone" })
          ] })
        ] }),
        kind === "drone" && /* @__PURE__ */ u2("select", { "aria-label": "Drone kind", value: dkind, onChange: (e3) => setDkind(e3.currentTarget.value), children: DRONES2.map((d3) => /* @__PURE__ */ u2("option", { value: d3, children: d3 })) }),
        /* @__PURE__ */ u2("input", { type: "text", maxLength: 40, placeholder: "Its name (optional)", value: name, onInput: (e3) => setName2(e3.currentTarget.value) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("label", { children: [
        "When ",
        /* @__PURE__ */ u2("select", { "aria-label": "When", value: mode, onChange: (e3) => setMode(e3.currentTarget.value), children: [
          /* @__PURE__ */ u2("option", { value: "days", children: "set days and hours" }),
          /* @__PURE__ */ u2("option", { value: "len", children: "a set length" }),
          /* @__PURE__ */ u2("option", { value: "week", children: "hours a week" })
        ] })
      ] }) }),
      mode === "days" && /* @__PURE__ */ u2("div", { class: "row", children: [
        DAY_WORDS.map((d3, i4) => /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: days2.includes(i4), onChange: (e3) => setDays(e3.currentTarget.checked ? [...days2, i4] : days2.filter((x2) => x2 !== i4)) }),
          " ",
          d3
        ] })),
        /* @__PURE__ */ u2("input", { type: "text", "aria-label": "From", size: 5, value: from, onInput: (e3) => setFrom(e3.currentTarget.value) }),
        " to",
        /* @__PURE__ */ u2("input", { type: "text", "aria-label": "To", size: 5, value: to, onInput: (e3) => setTo(e3.currentTarget.value) }),
        /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: auto, onChange: (e3) => setAuto2(e3.currentTarget.checked) }),
          " clocks in by itself"
        ] })
      ] }),
      mode === "len" && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("input", { type: "number", "aria-label": "Minutes", min: 15, max: 720, value: mins5, onInput: (e3) => setMins(Number(e3.currentTarget.value)) }),
        " minutes from clockin' in"
      ] }),
      mode === "week" && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("input", { type: "number", "aria-label": "Hours a week", min: 1, max: 60, value: hours, onInput: (e3) => setHours(Number(e3.currentTarget.value)) }),
        " hours a week"
      ] }),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { children: [
          "Pauses ",
          /* @__PURE__ */ u2("input", { type: "number", min: 0, max: 5, value: pauses, onInput: (e3) => setPauses(Number(e3.currentTarget.value)) })
        ] }),
        mode !== "week" && /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: early, onChange: (e3) => setEarly(e3.currentTarget.checked) }),
          " leavin' early breaks it"
        ] }),
        kind !== "drone" && /* @__PURE__ */ u2("label", { title: "Your stock outfit, or the farmhand uniform, for the shift; your own clothes back after", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: dress, onChange: (e3) => setDress(e3.currentTarget.checked) }),
          " the farm dresses you for it"
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn acc", onClick: add2, children: props.btn || "Set it" })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  var extras2 = (p3) => (p3.mode === "days" && p3.auto ? " \xB7 clocks in by itself" : "") + (p3.early && p3.mode !== "week" ? " \xB7 leavin' early breaks it" : "") + " \xB7 " + p3.pauses + " pauses" + (p3.dress && p3.kind !== "drone" ? " \xB7 dressed for it" : "");
  function ShiftsScreen() {
    const n3 = onShift(), list3 = plans(), mine3 = may(me(), "shifts"), F = farmSaid();
    const [said3, setSaid] = d2(""), [sure, setSure] = d2(false);
    const left3 = n3 ? n3.mode === "days" ? Math.max(0, n3.until - now()) : Math.max(0, n3.need - n3.worked) : 0;
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: "A shift is time you belong to the farm as somethin': livestock, a farmhand, or a drone. On set days and hours (it clocks in by itself while you're on), for a set length, or so many hours a week. The farm girl switches your farm role for it and back after, and dresses you for it if you like: your stock outfit or the farmhand uniform, your own clothes back after." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: `Time only counts while you're on: bein' offline is never an offence. A pause is 15 minutes. Leavin' early while you're on (clockin' out, or leavin' the farm) breaks "Keep your shifts" if it's on you, unless a keyholder lets you off; the safeword ends a shift and breaks nothin'. Whoever holds your "Set your shifts" say-so can set them from their own Deed. /deed shift clocks you in or out.` })
      ] }),
      n3 && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F570}\uFE0F On shift: ",
          KIND_WORD[n3.kind],
          n3.name ? ", " + n3.name : ""
        ] }),
        /* @__PURE__ */ u2("p", { children: [
          span(n3.worked),
          " worked",
          left3 ? ", " + span(left3) + " to go" : "",
          ".",
          n3.paused ? " Paused till " + hm2(new Date(n3.paused).getHours() * 60 + new Date(n3.paused).getMinutes()) + "." : "",
          " Pauses left: ",
          n3.pausesLeft,
          "."
        ] }),
        F && F.said && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "The farm girl: ",
          F.said
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn", disabled: !n3.paused && n3.pausesLeft <= 0, onClick: () => {
            setSaid(pause());
            draw();
          }, children: n3.paused ? "I'm back" : "Pause 15 minutes" }),
          sure ? /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
            setSaid(clockOut());
            setSure(false);
          }, children: left3 && n3.mode !== "week" ? "Yes, leave early" : "Yes, clock out" }) : /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(true), children: "Clock out\u2026" })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Your shifts" }),
        list3.length ? /* @__PURE__ */ u2("ul", { class: "list", children: list3.map((p3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: p3.name || KIND_WORD[p3.kind] }),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "\xB7 ",
              planWords(p3),
              extras2(p3),
              boundWords(p3) ? " \xB7 " + boundWords(p3) : ""
            ] })
          ] }),
          !n3 && /* @__PURE__ */ u2("button", { class: "btn acc", onClick: () => {
            setSaid(clockIn(p3.id, "button"));
            draw();
          }, children: "Clock in" }),
          mine3 && !p3.pun && !p3.ct && /* @__PURE__ */ u2("button", { class: "btn", disabled: !!n3 && n3.id === p3.id, onClick: () => setSaid(dropPlan(me(), p3.id) || "Taken off."), children: "Take off" })
        ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "No shifts yet." }),
        said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
      ] }),
      mine3 && list3.filter((p3) => !p3.pun && !p3.ct).length < MAX_PLANS && /* @__PURE__ */ u2(PlanForm, { title: "A new shift", onSet: (p3) => setPlan(me(), "", p3) || "Set." }),
      !mine3 && /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: `Your shifts aren't yours to change just now (your Ties: "Set your shifts").` }) })
    ] });
  }
  function TheirShiftsCard(props) {
    const mn = props.mn, T4 = theirShifts(mn), A2 = shiftSaid(), [off, setOff] = d2(false);
    h2(() => {
      if (props.ver && here(mn)) askShifts(mn);
    }, [mn, props.ver]);
    if (!props.ver) return null;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F570}\uFE0F Their shifts" }),
      !T4 && /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who sees them: their owner and keyholders, and whoever they've let set them." }),
      T4 && T4.no && /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed doesn't show you their shifts." }),
      T4 && !T4.no && T4.now && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          "On shift now: ",
          /* @__PURE__ */ u2("b", { children: [
            KIND_WORD[T4.now.kind],
            T4.now.name ? ", " + T4.now.name : ""
          ] }),
          ", ",
          span(T4.now.worked),
          " worked",
          T4.now.left ? ", " + span(T4.now.left) + " to go" : "",
          T4.now.paused ? " (paused)" : "",
          "."
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => {
          letOff(mn);
          setOff(true);
        }, children: "Let them off it" })
      ] }),
      off && /* @__PURE__ */ u2("div", { class: "say", children: "Sent: their shift's over, and nothin' breaks." }),
      T4 && !T4.no && (T4.plans.length ? /* @__PURE__ */ u2("ul", { class: "list", children: T4.plans.map((p3) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          /* @__PURE__ */ u2("b", { children: p3.name || KIND_WORD[p3.kind] }),
          " ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            "\xB7 ",
            planWords(p3),
            extras2(p3)
          ] })
        ] }),
        T4.set && /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => sendShiftDrop(mn, p3.id), children: "Take off" })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "No shifts set." })),
      A2 && A2.from === mn && !A2.ok && /* @__PURE__ */ u2("div", { class: "say bad", children: A2.why }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => askShifts(mn), children: T4 ? "Look again" : "Ask to see them" }),
      T4 && !T4.no && T4.set && T4.plans.length < MAX_PLANS && /* @__PURE__ */ u2(PlanForm, { title: "Set them a shift", onSet: (p3) => sendShiftSet(mn, "", p3) ? "Sent: their Deed sets it, and tells them." : "They need to be in the room." })
    ] });
  }

  // deed/src/ui/deeds.tsx
  var val4 = (e3) => e3.currentTarget.value;
  var ticked5 = (e3) => e3.currentTarget.checked;
  var STATE = { draft: "draft", offered: "offered", signed: "signed", ended: "over", declined: "turned down" };
  var leftOf = (c3) => c3.st !== "signed" ? STATE[c3.st] : !c3.until ? "till it's released" : mins((c3.until - now()) / 6e4) + " left";
  var punName = (p3) => typeof p3.name === "string" && p3.name ? p3.name : KIND_NAMES[p3.kind] || String(p3.kind);
  function waitNote(c3, k3) {
    const h4 = waitsBehind(c3, k3);
    if (!h4) return "";
    const r3 = k3.k === "rule" ? k3.rule : "";
    return (c3.st === "offered" ? "Signed, this one waits its turn" : "Waitin' its turn") + ": \u201C" + h4.title + "\u201D (" + who(h4.writer) + "'s) holds this rule first, and this takes over when that lets go." + (adds(r3) ? " Meanwhile its list adds to that one's." : "");
  }
  function Row(props) {
    const c3 = props.c;
    return /* @__PURE__ */ u2("li", { style: "cursor:pointer", onClick: () => go({ id: "deed", title: c3.title, arg: c3.id }), children: [
      /* @__PURE__ */ u2("span", { class: "grow", children: [
        /* @__PURE__ */ u2("b", { children: c3.title }),
        /* @__PURE__ */ u2("br", {}),
        /* @__PURE__ */ u2("small", { class: "muted", children: [
          props.mineSide ? "from " + who(c3.writer) : c3.signer ? "for " + who(c3.signer) : "not offered yet",
          " \xB7 ",
          c3.clauses.length,
          " clause",
          c3.clauses.length === 1 ? "" : "s",
          " \xB7 ",
          lengthWords(c3)
        ] })
      ] }),
      /* @__PURE__ */ u2("span", { class: "chip" + (live(c3) ? " acc" : ""), children: leftOf(c3) })
    ] });
  }
  function DeedsScreen(props) {
    if (props.mn) return /* @__PURE__ */ u2(TheirDeeds, { mn: props.mn });
    const M = dealsMine(), Wr = dealsWrote(), [old, setOld] = d2(false), [oldW, setOldW] = d2(false);
    const hold = Wr.filter((c3) => live(c3)), desk = Wr.filter((c3) => c3.st === "draft" || c3.st === "offered"), pastW = Wr.filter((c3) => !live(c3) && c3.st !== "draft" && c3.st !== "offered");
    const binding = M.filter((c3) => c3.st === "signed"), offers = M.filter((c3) => c3.st === "offered"), past = M.filter((c3) => c3.st === "ended" || c3.st === "declined");
    return /* @__PURE__ */ u2("div", { children: [
      offers.length > 0 && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u2709\uFE0F Offered to you" }),
        /* @__PURE__ */ u2("ul", { class: "list", children: offers.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: true })) }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Read one in full before you sign. Signin' is yours alone." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4DC} Bindin' you" }),
        binding.length ? /* @__PURE__ */ u2("ul", { class: "list", children: binding.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: true })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "No Deed holds you just now." }),
        past.length > 0 && /* @__PURE__ */ u2("p", { children: /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setOld(!old), children: [
          old ? "Hide" : "Show",
          " the ones that are over (",
          past.length,
          ")"
        ] }) }),
        old && /* @__PURE__ */ u2("ul", { class: "list", children: past.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: true })) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F517} You hold ",
          /* @__PURE__ */ u2("span", { class: "muted", children: hold.length })
        ] }),
        hold.length ? /* @__PURE__ */ u2("ul", { class: "list", children: hold.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: false })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Your Deeds hold nobody just now." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Open one to read it or end it. Somebody's own page (their profile's Deed button) shows the ones on them, and, for the farm's staff, the farm's." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u270D\uFE0F You wrote" }),
        desk.length ? /* @__PURE__ */ u2("ul", { class: "list", children: desk.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: false })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "No drafts or offers waitin'." }),
        pastW.length > 0 && /* @__PURE__ */ u2("p", { children: /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setOldW(!oldW), children: [
          oldW ? "Hide" : "Show",
          " the ones that are over (",
          pastW.length,
          ")"
        ] }) }),
        oldW && /* @__PURE__ */ u2("ul", { class: "list", children: pastW.map((c3) => /* @__PURE__ */ u2(Row, { c: c3, mineSide: false })) }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          const c3 = newDraft();
          go({ id: "deed", title: c3.title, arg: c3.id });
        }, children: "Write a new Deed" })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "How a Deed holds" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "A Deed is a list of clauses: one of the Rule book's rules, or the writer's own words. Each carries its own punishment. It runs on the game server's clock, so many minutes (up to 30 days) or till it's released. While it holds, its rules and punishments are locked. Both sides keep a copy: a wiped Deed gets it back next time you share a room with the writer, with the time already served." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "You can always ask to be let out. Your safeword ends a Deed, unless it holds you in hardcore (then your safeword asks your keyholders). Your limits hold: a rule you've marked never can't be in a Deed you sign. The game's own safeword always frees your body." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "With a real need, you can ask the farm to free you, from anybody's Deed or from hardcore. You tell it why, and only its proprietors read that. If they agree, you're freed the next time you're on the farm. The writer's told it ended, never why." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "The farm's own contracts come as Deeds too. Only the farm ends one early (unless it says either side may), and if 30 days pass without a proprietor in your room, you're offered your freedom." })
      ] })
    ] });
  }
  function Plea(props) {
    const [open2, setOpen] = d2(false), [why, setWhy] = d2(""), [msg, setMsg] = d2("");
    if (!open2) return /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setOpen(true), children: "Ask the farm to free you\u2026" });
    return /* @__PURE__ */ u2("div", { class: "plea", children: [
      /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Why you need out (only the farm's proprietors read this)" }),
        /* @__PURE__ */ u2("textarea", { rows: 3, maxLength: 600, value: why, onInput: (e3) => setWhy(e3.target.value) })
      ] }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: why.trim().length < 3, onClick: () => {
        const w3 = plea(props.id, why);
        setMsg(w3 || "Sent. The proprietors will decide, and you'll hear.");
        if (!w3) {
          setWhy("");
          setOpen(false);
        }
      }, children: "Send my plea" }),
      /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setOpen(false), children: "Not now" }),
      msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
    ] });
  }
  function TheirDeeds(props) {
    const mn = props.mn, T4 = theirDeeds(mn), [asked5, setAsked] = d2(false);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F4DC} The Deeds bindin' ",
        who(mn)
      ] }),
      !T4 && /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who may see them: whoever may look at their Deed, and each writer their own." }),
      T4 && T4.no && /* @__PURE__ */ u2("p", { class: "muted", children: T4.why }),
      T4 && !T4.no && (T4.list.length ? /* @__PURE__ */ u2("ul", { class: "list", children: T4.list.map((c3) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          /* @__PURE__ */ u2("b", { children: c3.title }),
          /* @__PURE__ */ u2("br", {}),
          /* @__PURE__ */ u2("small", { class: "muted", children: [
            "from ",
            who(c3.writer),
            " \xB7 ",
            c3.clauses.map((k3) => clauseWords(c3, k3)).join(", "),
            " \xB7 ends: ",
            END_WORDS[c3.end]
          ] })
        ] }),
        /* @__PURE__ */ u2("span", { class: "chip" + (live(c3) ? " acc" : ""), children: leftOf(c3) })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nothin' they've let you see." })),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn) || !runsDeed(mn), onClick: () => setAsked(askDeeds(mn)), children: T4 ? "Look again" : "Ask to see them" }),
      asked5 && !T4 && /* @__PURE__ */ u2("div", { class: "say", children: "Asked: their Deed answers if it lets you." })
    ] });
  }
  function DeedScreen(props) {
    const c3 = dealOf(props.id);
    if (!c3) return /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { children: "That Deed isn't here any more." }) });
    if (c3.writer === me() && c3.st === "draft") return /* @__PURE__ */ u2(Desk, { c: c3 });
    return /* @__PURE__ */ u2(Read, { c: c3 });
  }
  function Read(props) {
    const c3 = props.c, mineSide = c3.signer === me() && c3.writer !== me(), [msg, setMsg] = d2(""), [sure, setSure] = d2(false);
    const bad = mineSide && c3.st === "offered" ? signCheck(c3) : null;
    const say2 = (s3) => {
      setMsg(s3);
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card" + (c3.signedAt ? " sealed" : ""), children: [
        c3.signedAt > 0 && /* @__PURE__ */ u2("div", { class: "stamp", title: "Signed " + new Date(c3.signedAt).toLocaleString(), children: [
          c3.writer === BOT ? "B&B FARM" : "SIGNED",
          /* @__PURE__ */ u2("small", { children: [
            c3.writer === BOT ? "signed \xB7 stamped" : "and sealed",
            /* @__PURE__ */ u2("br", {}),
            new Date(c3.signedAt).toLocaleDateString()
          ] })
        ] }),
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F4DC} ",
          c3.title,
          " ",
          /* @__PURE__ */ u2("span", { class: "chip" + (live(c3) ? " acc" : ""), children: leftOf(c3) })
        ] }),
        /* @__PURE__ */ u2("p", { children: [
          mineSide ? "Written by " + who(c3.writer) : "Written by you" + (c3.signer ? ", for " + who(c3.signer) : ""),
          ".",
          " ",
          "It holds ",
          lengthWords(c3),
          c3.st === "signed" && c3.until ? " (" + mins((c3.until - now()) / 6e4) + " left)" : "",
          ". Who may end it early: ",
          END_WORDS[c3.end],
          " (the writer can always let ",
          mineSide ? "you" : "them",
          " go).",
          c3.hard ? " It needs hardcore: signin' it puts " + (mineSide ? "you" : "them") + " in hardcore for its length, with the writer holdin' a key." : ""
        ] }),
        !always(c3.cond) && /* @__PURE__ */ u2("p", { children: [
          "\u23F0 ",
          "Its rules hold only ",
          /* @__PURE__ */ u2("b", { children: condWords(c3.cond, !mineSide) }),
          ".",
          " ",
          /* @__PURE__ */ u2("small", { class: "muted", children: "(The rest of the time they're there, but sleepin'. Clauses in words and shifts hold all the time.)" })
        ] }),
        c3.note && /* @__PURE__ */ u2("p", { class: "say", children: c3.note }),
        c3.st === "ended" && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Over: ",
          HOW_WORDS[c3.how] || c3.how,
          "."
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "The clauses" }),
        /* @__PURE__ */ u2("ul", { class: "list", children: c3.clauses.map((k3, n3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: [
              n3 + 1,
              ". ",
              clauseWords(c3, k3)
            ] }),
            k3.k === "rule" && /* @__PURE__ */ u2("small", { class: "muted", children: " (a rule: it notices a break itself)" }),
            k3.k === "shift" && /* @__PURE__ */ u2("small", { class: "muted", children: " (a shift: on their Shifts page while it binds; leavin' it early breaks it)" }),
            k3.k === "rule" && setWords(k3.rule, k3.set) && /* @__PURE__ */ u2("span", { children: [
              /* @__PURE__ */ u2("br", {}),
              /* @__PURE__ */ u2("small", { children: setWords(k3.rule, k3.set) })
            ] }),
            k3.k === "rule" && !always(k3.cond) && /* @__PURE__ */ u2("span", { children: [
              /* @__PURE__ */ u2("br", {}),
              /* @__PURE__ */ u2("small", { children: [
                "\u23F0 ",
                "This one holds only ",
                condWords(k3.cond, !mineSide)
              ] })
            ] }),
            mineSide && c3.st !== "ended" && waitNote(c3, k3) && /* @__PURE__ */ u2("span", { children: [
              /* @__PURE__ */ u2("br", {}),
              /* @__PURE__ */ u2("small", { class: "muted", children: [
                "\u23F3 ",
                waitNote(c3, k3)
              ] })
            ] }),
            /* @__PURE__ */ u2("br", {}),
            /* @__PURE__ */ u2("small", { class: "muted", children: [
              "Breakin' it brings: ",
              brings(c3, k3)
            ] })
          ] }),
          !mineSide && c3.st === "signed" && k3.k === "text" && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => say2(markBroken(c3.id, n3) || "Marked: their Deed counts it."), children: "Mark it broken" })
        ] })) }),
        c3.puns.length > 0 && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("h2", { children: "Its punishments" }),
          /* @__PURE__ */ u2("ul", { class: "list", children: c3.puns.map((p3, i4) => /* @__PURE__ */ u2("li", { children: /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: punName(p3) }),
            ": ",
            mineSide && c3.st === "signed" ? pmapName(c3, i4).replace(/^.*? \(/, "").replace(/\)$/, "") : makeWords(p3)
          ] }) })) })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        mineSide && c3.st === "offered" && /* @__PURE__ */ u2("div", { children: [
          bad && /* @__PURE__ */ u2("div", { class: "say", children: [
            SIGN_WHY[bad.why],
            bad.what ? " (" + bad.what + ")" : ""
          ] }),
          /* @__PURE__ */ u2("p", { class: "muted", children: [
            "Signin' is yours alone, and it binds: while it holds, its rules and punishments are locked, and a wiped Deed gets it back. You can always ask to be let out. Your safeword ends it",
            c3.hard ? ", except in hardcore, where it asks your keyholders" : "",
            "."
          ] }),
          !sure ? /* @__PURE__ */ u2("button", { class: "btn", disabled: !!bad, onClick: () => setSure(true), children: "Sign it\u2026" }) : /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            const w3 = sign(c3.id);
            say2(w3 || "Signed.");
          }, children: [
            "Yes, sign \u201C",
            c3.title,
            "\u201D"
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            decline(c3.id);
            back();
          }, children: "Turn it down" })
        ] }),
        mineSide && c3.st === "signed" && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            const n3 = askLetOut(c3.id);
            say2(n3 > 0 ? "Asked: " + n3 + " told." : n3 < 0 ? "You asked a moment ago: give them a few minutes." : "Nobody to ask just now.");
          }, children: "Ask to be let out" }),
          mayEnd(c3, me()) && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => say2(endIt(c3.id) || "Ended."), children: "End it (either of you may)" }),
          freedomDue(c3) && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            takeFreedom(c3.id);
            say2("You're free of it.");
          }, children: [
            "Take my freedom (no word from ",
            c3.writer === BOT ? "a proprietor" : "the writer",
            " in 30 days)"
          ] }),
          /* @__PURE__ */ u2(Plea, { id: c3.id })
        ] }),
        !mineSide && c3.st === "offered" && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          withdraw(c3.id);
          say2("Taken back: it's a draft again.");
        }, children: "Take the offer back" }),
        !mineSide && c3.st === "signed" && /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(c3.signer), title: here(c3.signer) ? "" : "They need to be in the room", onClick: () => say2(endIt(c3.id) || "Sent: their Deed lets them go."), children: "Let them go" }),
        (c3.st === "ended" || c3.st === "declined") && !mineSide && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          dropDraft(c3.id);
          back();
        }, children: "Take it off your list" }),
        msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
      ] })
    ] });
  }
  var UNIT_MINS = { min: 1, h: 60, d: 1440 };
  var RULE_DEFS = () => allDefs().map((d3) => ({ id: d3.id, name: d3.name, group: d3.group }));
  function Desk(props) {
    const c3 = props.c, [pick3, setPick] = d2(""), [words2, setWords2] = d2(""), [to, setTo] = d2(0), [msg, setMsg] = d2("");
    const [unit, setUnit] = d2(c3.mins % 1440 === 0 ? "d" : c3.mins % 60 === 0 ? "h" : "min");
    const put2 = (patch) => {
      const w3 = putDraft(c3.id, patch);
      setMsg(w3);
      draw();
    };
    const putClause = (n3, patch) => put2({ clauses: c3.clauses.map((k3, i4) => i4 === n3 ? { ...k3, ...patch } : k3) });
    const room2 = (W.ChatRoomCharacter || []).map((x2) => Number(x2.MemberNumber)).filter((m3) => m3 && m3 !== me() && runsDeed(m3));
    const used2 = c3.clauses.filter((k3) => k3.k === "rule").map((k3) => k3.rule);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u270D\uFE0F ",
          c3.title
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Its name" }),
          /* @__PURE__ */ u2("input", { value: c3.title, maxLength: 60, onInput: (e3) => put2({ title: val4(e3) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "A word from you (they read it first)" }),
          /* @__PURE__ */ u2("textarea", { rows: 3, maxLength: 300, value: c3.note, onInput: (e3) => put2({ note: val4(e3) }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: c3.mins === 0, onChange: (e3) => put2({ mins: ticked5(e3) ? 0 : 1440 }) }),
          " Till it's released"
        ] }),
        c3.mins > 0 && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: "For how long (up to 30 days)" }),
            /* @__PURE__ */ u2("input", { type: "number", min: 1, step: "any", value: String(Math.round(c3.mins / UNIT_MINS[unit] * 100) / 100), onInput: (e3) => put2({ mins: Math.min(MAX_MINS, Math.max(5, Math.round((Number(val4(e3)) || 0) * UNIT_MINS[unit]))) }) })
          ] }),
          /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: "In" }),
            /* @__PURE__ */ u2("select", { value: unit, onChange: (e3) => setUnit(val4(e3)), children: [
              /* @__PURE__ */ u2("option", { value: "min", children: "minutes" }),
              /* @__PURE__ */ u2("option", { value: "h", children: "hours" }),
              /* @__PURE__ */ u2("option", { value: "d", children: "days" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Who may end it early (you always can let them go)" }),
          /* @__PURE__ */ u2("select", { value: c3.end, onChange: (e3) => put2({ end: val4(e3) }), children: Object.keys(END_WORDS).map((k3) => /* @__PURE__ */ u2("option", { value: k3, children: END_WORDS[k3] })) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: c3.hard, onChange: (e3) => put2({ hard: ticked5(e3) }) }),
          " It needs hardcore: signin' puts them in it for its length, with you holdin' a key (then their safeword asks their keyholders, instead of endin' it)"
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u23F0 ",
          "When its rules hold"
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Always, unless you say. Pick rooms, people, times and days, or their state (bound, gagged, kneelin', in a trance, denied...), and its rules only bite then: the rest of the time they sleep. A rule clause can have its own instead (on the clause). It needs their Deed at ",
          WHEN_FROM,
          " or newer."
        ] }),
        /* @__PURE__ */ u2(CondEdit, { c: c3.cond, off: false, noEnd: true, them: true, on: (x2) => put2({ cond: x2 }) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "The clauses ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            c3.clauses.length,
            " of ",
            MAX_CLAUSES
          ] })
        ] }),
        c3.clauses.map((k3, n3) => /* @__PURE__ */ u2(ClauseEdit, { c: c3, k: k3, n: n3, put: (p3) => putClause(n3, p3), drop: () => put2({ clauses: c3.clauses.filter((_2, i4) => i4 !== n3) }) })),
        c3.clauses.length < MAX_CLAUSES && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: "Add a rule" }),
            /* @__PURE__ */ u2("select", { value: pick3, onChange: (e3) => setPick(val4(e3)), children: [
              /* @__PURE__ */ u2("option", { value: "", children: "(pick one)" }),
              GROUPS.map((g2) => {
                const ds = RULE_DEFS().filter((d3) => d3.group === g2.id && !used2.includes(d3.id));
                return ds.length ? /* @__PURE__ */ u2("optgroup", { label: g2.name, children: ds.map((d3) => /* @__PURE__ */ u2("option", { value: d3.id, children: d3.name })) }) : null;
              })
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: !pick3, onClick: () => {
            put2({ clauses: [...c3.clauses, { k: "rule", rule: pick3, set: {}, text: "", pi: [], n: 1, win: 60, again: "stack" }] });
            setPick("");
          }, children: "Add the rule" }),
          /* @__PURE__ */ u2("label", { class: "field", children: [
            /* @__PURE__ */ u2("span", { children: "Or a clause in your own words" }),
            /* @__PURE__ */ u2("input", { value: words2, maxLength: 300, placeholder: "e.g. Greet me on your knees", onInput: (e3) => setWords2(val4(e3)) })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: !words2.trim(), onClick: () => {
            put2({ clauses: [...c3.clauses, { k: "text", rule: "", set: {}, text: words2.trim(), pi: [], n: 1, win: 60, again: "stack" }] });
            setWords2("");
          }, children: "Add it" }),
          /* @__PURE__ */ u2("p", { class: "muted", children: "A rule notices a break by itself. A clause in your own words is broken when you, one of their keyholders, or (a farm Deed) the farm marks it broken. A shift's theirs for as long as the Deed binds (it shows on their Shifts page), and leavin' it early breaks it." }),
          /* @__PURE__ */ u2(PlanForm, { title: "Or a shift they're held to", btn: "Add the shift", onSet: (sp) => {
            const w3 = planSetWords(sp);
            if (!w3.ok) return w3.words;
            put2({ clauses: [...c3.clauses, { k: "shift", rule: "", set: {}, text: w3.words, sp, pi: [], n: 1, win: 60, again: "stack" }] });
            return "Added: " + w3.words + ".";
          } })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "Its punishments ",
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            c3.puns.length,
            " of ",
            MAX_PUNS
          ] })
        ] }),
        c3.puns.length ? /* @__PURE__ */ u2("ul", { class: "list", children: c3.puns.map((p3, i4) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            punName(p3),
            " ",
            /* @__PURE__ */ u2("small", { class: "muted", children: [
              "(",
              makeWords(p3),
              ")"
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => put2({ puns: c3.puns.filter((_2, j3) => j3 !== i4), clauses: c3.clauses.map((k3) => ({ ...k3, pi: k3.pi.filter((x2) => x2 !== i4).map((x2) => x2 > i4 ? x2 - 1 : x2) })) }), children: "Drop" })
        ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "None yet: make one below, then tick it on the clauses it's for." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "They're made on their Deed when they sign. A dose needs you on their Dispensary's list of who may dose them." })
      ] }),
      c3.puns.length < MAX_PUNS && /* @__PURE__ */ u2(MakeCard, { mn: -1, title: "\u{1F528} Make a punishment for it", onMake: (m3) => {
        put2({ puns: [...c3.puns, m3] });
        return "Added to this Deed.";
      } }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Offer it" }),
        room2.length ? /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "To" }),
          /* @__PURE__ */ u2("select", { value: String(to), onChange: (e3) => setTo(Number(val4(e3))), children: [
            /* @__PURE__ */ u2("option", { value: "0", children: "(somebody in the room with the Deed)" }),
            room2.map((m3) => /* @__PURE__ */ u2("option", { value: String(m3), children: who(m3) }))
          ] })
        ] }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody in the room runs the Deed just now." }),
        hasWhen(c3) && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "\u23F0 ",
          "It has a ",
          "\u201C",
          "when",
          "\u201D",
          ", so it goes only to a Deed at ",
          WHEN_FROM,
          " or newer (an older one would hold its rules all the time)."
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !to || !c3.clauses.length, onClick: () => {
          const w3 = offer(c3.id, to);
          setMsg(w3 || "Offered: they read it, and sign it or turn it down.");
          draw();
        }, children: "Offer it" }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          dropDraft(c3.id);
          back();
        }, children: "Throw this draft away" }),
        msg && /* @__PURE__ */ u2("div", { class: "say", children: msg })
      ] })
    ] });
  }
  function ClauseEdit(props) {
    const { c: c3, k: k3, n: n3, put: put2 } = props, d3 = k3.k === "rule" ? defOf(k3.rule) : void 0;
    return /* @__PURE__ */ u2("div", { class: "dose", children: [
      /* @__PURE__ */ u2("p", { children: [
        /* @__PURE__ */ u2("b", { children: [
          n3 + 1,
          ". ",
          k3.k === "rule" ? d3 ? d3.name : k3.rule : k3.k === "shift" ? "A shift: " + k3.text : "In your own words"
        ] }),
        " ",
        /* @__PURE__ */ u2("button", { class: "btn", onClick: props.drop, children: "Take it out" })
      ] }),
      k3.k === "shift" && /* @__PURE__ */ u2("small", { class: "muted", children: "Theirs for as long as the Deed binds; leavin' it early breaks this clause. (To change it, take it out and add it again.)" }),
      k3.k === "rule" && d3 && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("small", { class: "muted", children: d3.about }),
        d3.settings.map((s3) => /* @__PURE__ */ u2(Field, { s: s3, v: s3.id in k3.set ? k3.set[s3.id] : s3.def, off: false, on: (v3) => put2({ set: { ...k3.set, [s3.id]: v3 } }) }))
      ] }),
      k3.k === "rule" && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: !!k3.cond, onChange: (e3) => put2({ cond: ticked5(e3) ? { ...always(c3.cond) ? freshCond() : c3.cond } : void 0 }) }),
        " This rule has its own ",
        "\u201C",
        "when",
        "\u201D",
        " (instead of the Deed's)"
      ] }),
      k3.k === "rule" && k3.cond && /* @__PURE__ */ u2(CondEdit, { c: k3.cond, off: false, noEnd: true, them: true, on: (x2) => put2({ cond: x2 }) }),
      k3.k === "text" && /* @__PURE__ */ u2("label", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "The clause" }),
        /* @__PURE__ */ u2("input", { value: k3.text, maxLength: 300, onInput: (e3) => put2({ text: val4(e3) }) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "field", children: [
        /* @__PURE__ */ u2("span", { children: "Breakin' it brings" }),
        /* @__PURE__ */ u2("div", { class: "row", children: c3.puns.length ? c3.puns.map((p3, i4) => /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: k3.pi.includes(i4), onChange: (e3) => put2({ pi: ticked5(e3) ? [...k3.pi, i4] : k3.pi.filter((x2) => x2 !== i4) }) }),
          " ",
          punName(p3)
        ] })) : /* @__PURE__ */ u2("small", { class: "muted", children: "(no punishments made yet: a break's only written in their Ledger)" }) })
      ] }),
      k3.pi.length > 0 && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "After this many breaks" }),
          /* @__PURE__ */ u2("input", { type: "number", min: 1, max: 50, value: String(k3.n), onInput: (e3) => put2({ n: Number(val4(e3)) || 1 }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "In how many minutes" }),
          /* @__PURE__ */ u2("input", { type: "number", min: 1, max: 1440, value: String(k3.win), onInput: (e3) => put2({ win: Number(val4(e3)) || 60 }) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Broken again while it's on" }),
          /* @__PURE__ */ u2("select", { value: k3.again, onChange: (e3) => put2({ again: val4(e3) }), children: [
            /* @__PURE__ */ u2("option", { value: "stack", children: "it's made longer" }),
            /* @__PURE__ */ u2("option", { value: "restart", children: "it starts over" }),
            /* @__PURE__ */ u2("option", { value: "ignore", children: "nothin' more" })
          ] })
        ] })
      ] }),
      k3.pi.length > 1 && /* @__PURE__ */ u2("label", { class: "tick", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", checked: !!k3.climb, onChange: (e3) => put2({ climb: ticked5(e3) }) }),
        " Climb a step each time: one punishment at a time, in the order ticked, the next one up if it's broken again inside a week (a clean week starts it over)"
      ] })
    ] });
  }

  // deed/src/ui/keys.tsx
  var WHY = {
    number: "That isn't a member number.",
    self: "You can't hold your own key.",
    already: "They already hold your key.",
    full: "That's " + MAX_KEYS + " keyholders: take one off first.",
    locked: "Not while you're locked in: who holds your key is locked in with you.",
    none: "They aren't one of yours.",
    yours: "You've given that say away: somebody with the say gives it back, or your safeword does.",
    nosay: "You don't have the say for that.",
    above: "Nobody can put somebody higher than their own place.",
    bad: "There's no such place."
  };
  var DAY_CHOICES = Array.from({ length: MAX_DAYS + 1 }, (_2, i4) => i4);
  var dayWord = (n3) => n3 ? n3 + " day" + (n3 === 1 ? "" : "s") : "No end date";
  function Keyholders() {
    const [num3, setNum] = d2(""), [say2, setSay2] = d2(""), [bad, setBad] = d2(false);
    const keys = keyholders(), locked = hardOn(), added = st().keys, mine3 = say("roles").self;
    const why = (mn) => mn === ownerOf() ? "your owner" : rankOf(mn) === "farm" ? "the farm's proprietor" : "added by you";
    const doAdd = () => {
      const r3 = addKey(num3.trim());
      setBad(!r3.ok);
      setSay2(r3.ok ? "Added. They hold a key to you now." : WHY[r3.why || "number"]);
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
        added.includes(mn) && !locked && mine3 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          removeKey(mn);
          setSay2("");
        }, children: "Take off" })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody holds a key to you yet. Your owner always does; the farm's proprietors do if you're farm stock; or add somebody by member number." }),
      !locked && !mine3 && /* @__PURE__ */ u2("p", { class: "muted", children: "You've given away your say over who holds your key: somebody with the say changes it (Ties), or your safeword gives it back." }),
      !locked && mine3 && /* @__PURE__ */ u2("div", { class: "row", children: [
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
      say2 && /* @__PURE__ */ u2("div", { class: "say" + (bad ? " bad" : ""), children: say2 }),
      locked && /* @__PURE__ */ u2("p", { class: "muted", children: "You're locked in, so who holds your key is locked in with you." })
    ] });
  }
  function Hardcore() {
    const [days2, setDays] = d2(0), [sure, setSure] = d2(false), [say2, setSay2] = d2("");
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
          const n3 = askOut();
          setSay2(n3 ? "Asked." : "");
          draw();
        }, children: "Ask to be let out" }),
        /* @__PURE__ */ u2(Plea, { id: "hard" }),
        say2 && /* @__PURE__ */ u2("div", { class: "say", children: say2 })
      ] });
    }
    const go22 = () => {
      const r3 = lock(days2);
      setSay2(r3.ok ? "" : r3.why === "nokey" ? "You need a keyholder first." : "");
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
      /* @__PURE__ */ u2("button", { class: "btn acc", disabled: !sure || !keys.length, onClick: go22, children: "Lock me in" }),
      say2 && /* @__PURE__ */ u2("div", { class: "say bad", children: say2 })
    ] });
  }
  function KeysYouHold() {
    const [say2, setSay2] = d2({}), [ext, setExt] = d2({}), [sure, setSure] = d2("");
    const list3 = Object.entries(wards()).filter(([k3]) => Number(k3) !== me());
    const tell = (mn, r3, what2) => setSay2(Object.assign({}, say2, { [mn]: r3 === "room" ? what2 + ": sent." : r3 === "beep" ? what2 + ": sent by beep." : "They can't be reached just now (not here, and not your friend for a beep)." }));
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F5DD}\uFE0F Keys you hold" }),
      !list3.length && /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody's named you a keyholder yet. You'll see them here once you've shared a room with somebody in hardcore who holds you as one." }),
      /* @__PURE__ */ u2("ul", { class: "list", children: list3.map(([k3, w3]) => {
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
            /* @__PURE__ */ u2("select", { "aria-label": "New end date", value: String(d3), onChange: (e3) => setExt(Object.assign({}, ext, { [k3]: Number(e3.currentTarget.value) })), children: DAY_CHOICES.map((n3) => /* @__PURE__ */ u2("option", { value: String(n3), children: n3 ? "End in " + dayWord(n3) : "No end date" })) }),
            /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), title: here(mn) ? "" : "In the same room only", onClick: () => tell(k3, keyDo(mn, "extend", { days: d3 }), "End date set"), children: "Set" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "theirs", title: nameOf(mn, w3.name), arg: mn }), children: "Their Deed" }),
            /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), title: here(mn) ? "" : "In the same room only", onClick: () => go({ id: "sets", title: nameOf(mn, w3.name) + "'s settings", arg: mn }), children: "Their settings" })
          ] }),
          say2[k3] && /* @__PURE__ */ u2("div", { class: "say", style: { width: "100%" }, children: say2[k3] })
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

  // deed/src/notes.ts
  var NOTE_MAX = 4e3;
  var NOTES_KEPT = 60;
  var NOTES_ALL = 8e4;
  var PIECE = 950;
  var NOTE_WORDS = { praise: "praise", scold: "a scoldin'", note: "a note" };
  var NOTE_ICON = { praise: "\u{1F31F}", scold: "\u{1F4A2}", note: "\u{1F4DD}" };
  var KINDS4 = ["praise", "scold", "note"];
  var NOTES_KEY = "FarmhandDeedNotes";
  var list2 = null;
  var localKey2 = () => "fdeed-notes-" + me();
  function clean2(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map((x2) => x2 && typeof x2 === "object" ? x2 : null).filter((x2) => !!x2).map((o3) => ({
      id: typeof o3.id === "string" && /^[a-z0-9]{4,16}$/.test(o3.id) ? o3.id : Math.random().toString(36).slice(2, 10),
      t: typeof o3.t === "number" && isFinite(o3.t) ? o3.t : 0,
      by: isMember(o3.by) ? o3.by : 0,
      k: KINDS4.includes(o3.k) ? o3.k : "note",
      text: clip(o3.text, NOTE_MAX),
      read: typeof o3.read === "number" && o3.read > 0 ? Math.floor(o3.read) : 0
    })).filter((n3) => n3.text).slice(-NOTES_KEPT);
  }
  function loadNotes() {
    try {
      const raw = W.Player && W.Player.ExtensionSettings && W.Player.ExtensionSettings[NOTES_KEY];
      if (typeof raw === "string" && raw && W.LZString) {
        const txt = W.LZString.decompressFromBase64(raw);
        if (txt) return clean2(JSON.parse(txt));
      }
    } catch (e3) {
    }
    try {
      return clean2(JSON.parse(String(W.localStorage.getItem(localKey2()))));
    } catch (e3) {
      return [];
    }
  }
  var notes = () => list2 = list2 || loadNotes();
  function saveNotes() {
    const l3 = notes();
    while (l3.length > NOTES_KEPT || l3.length > 1 && l3.reduce((s3, n3) => s3 + n3.text.length, 0) > NOTES_ALL) l3.shift();
    try {
      W.localStorage.setItem(localKey2(), JSON.stringify(l3));
    } catch (e3) {
    }
    try {
      if (W.Player && W.Player.ExtensionSettings && W.LZString && typeof W.ServerPlayerExtensionSettingsSync === "function") {
        W.Player.ExtensionSettings[NOTES_KEY] = W.LZString.compressToBase64(JSON.stringify(l3));
        W.ServerPlayerExtensionSettingsSync(NOTES_KEY);
      }
    } catch (e3) {
      console.warn("[Deed] couldn't save your notebook:", e3);
    }
    changed();
  }
  function resetNotes() {
    list2 = null;
  }
  var short = (t3, n3 = 80) => {
    const o3 = oneLine(t3, 4e3);
    return o3.length > n3 ? o3.slice(0, n3 - 1) + "\u2026" : o3;
  };
  function write(by, k3, text) {
    const body = String(text || "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, NOTE_MAX);
    if (!KINDS4.includes(k3)) return "Praise, a scoldin', or a note.";
    if (body.length < 2) return "Write somethin' first.";
    if (by !== me() && !may(by, "notes")) return "Their Deed doesn't let you write in their notebook.";
    if (by === me() && !may(by, "notes")) return "You've given away your say over your notebook.";
    const n3 = { id: Math.random().toString(36).slice(2, 10), t: now(), by, k: k3, text: body, read: 0 };
    notes().push(n3);
    saveNotes();
    add(by, "note", (by === me() ? "wrote " : "") + NOTE_WORDS[k3] + ": \u201C" + short(body) + "\u201D", true);
    if (by !== me()) note(NOTE_ICON[k3] + " " + who(by) + " wrote you " + NOTE_WORDS[k3] + ":\n" + short(body, 600) + (body.length > 600 ? " (the rest's in your Ledger's notebook)" : ""));
    return "";
  }
  function drop(by, id) {
    const l3 = notes(), i4 = l3.findIndex((n4) => n4.id === id);
    if (i4 < 0) return "There's no such note.";
    const n3 = l3[i4];
    if (by !== n3.by && !may(by, "notes")) return "Only whoever wrote it, or somebody with the say over the notebook, takes it out.";
    l3.splice(i4, 1);
    saveNotes();
    add(by, "note", "took out " + NOTE_WORDS[n3.k] + (n3.by !== by ? " " + nameOf(n3.by) + " wrote" : "") + ": \u201C" + short(n3.text, 40) + "\u201D", true);
    if (by !== me()) note("\u{1F4D3} " + who(by) + " took " + NOTE_WORDS[n3.k] + " out of your notebook.");
    return "";
  }
  function pieces(text, max = PIECE) {
    const out = [];
    let rest = text.replace(/\s*\n+\s*/g, " ").replace(/\s{2,}/g, " ").trim();
    while (rest.length > max) {
      const head = rest.slice(0, max);
      let cut = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
      cut = cut > max * 0.4 ? cut + 1 : head.lastIndexOf(" ");
      if (cut < max * 0.4) cut = max;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out;
  }
  var reading = [];
  var readingNow = () => reading.length > 0;
  function readOut(by, which) {
    const l3 = notes();
    const n3 = typeof which === "number" ? l3[l3.length - Math.max(1, Math.floor(which))] : l3.find((x2) => x2.id === which);
    if (!n3) return typeof which === "number" ? "There's no note that far back." : "There's no such note.";
    if (by !== me() && by !== n3.by && !may(by, "readout")) return "Their Deed doesn't let you make them read notes out.";
    if (!W.ChatRoomData || typeof W.ServerSend !== "function") return "They're not in a room.";
    if (reading.length) return "They're readin' one out already.";
    const send = (o3) => sayAsDeed(() => W.ServerSend("ChatRoomChat", o3));
    const intro = myName() + " reads out " + NOTE_WORDS[n3.k] + " " + (n3.by === me() ? "they wrote themself" : nameOf(n3.by) + " wrote for them") + ":";
    send({ Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: intro }] });
    const ps = pieces(n3.text);
    ps.forEach((p3, i4) => {
      reading.push(setTimeout(() => {
        send({ Content: p3, Type: "Chat" });
        if (i4 === ps.length - 1) reading = [];
      }, 1200 + i4 * 2200));
    });
    n3.read++;
    saveNotes();
    add(by, "note", (by === me() ? "read out " : "had you read out ") + NOTE_WORDS[n3.k] + ": \u201C" + short(n3.text, 40) + "\u201D", true);
    if (by !== me()) note("\u{1F4E3} " + who(by) + " has you read out " + NOTE_WORDS[n3.k] + " " + (n3.by === by ? "they" : nameOf(n3.by)) + " wrote.");
    return "";
  }
  function notesSafeword() {
    if (!reading.length || hardOn()) return false;
    for (const t3 of reading) clearTimeout(t3);
    reading = [];
    return true;
  }
  var theirs9 = {};
  var askedAt5 = {};
  var theirNotes = (mn) => theirs9[mn] || null;
  var askNotes = (mn) => {
    askedAt5[mn] = Date.now();
    return sendTo(mn, "deedNotesAsk", {});
  };
  var answers2 = {};
  var noteAnswer = (mn) => answers2[mn] || null;
  var sendNote = (mn, k3, text) => {
    askedAt5[mn] = Date.now();
    delete answers2[mn];
    return sendTo(mn, "deedNote", { k: k3, text: String(text).slice(0, NOTE_MAX) });
  };
  var sendReadOut = (mn, id) => {
    askedAt5[mn] = Date.now();
    delete answers2[mn];
    return sendTo(mn, "deedNoteRead", { id });
  };
  var sendDrop = (mn, id) => {
    askedAt5[mn] = Date.now();
    delete answers2[mn];
    return sendTo(mn, "deedNoteDrop", { id });
  };
  function onNoteMsg(m3) {
    const from = m3.from;
    const reply = (why, list3) => {
      sendTo(from, "deedNoteSaid", { ok: !why, why });
      if (list3 && may(from, "ledger")) sendList(from);
    };
    switch (m3.type) {
      case "deedNote":
        reply(write(from, m3.k, String(m3.text || "")), true);
        return true;
      case "deedNoteRead":
        reply(readOut(from, String(m3.id || "")));
        return true;
      case "deedNoteDrop":
        reply(drop(from, String(m3.id || "")), true);
        return true;
      case "deedNotesAsk":
        if (!may(from, "ledger")) {
          sendTo(from, "deedNotesNo", {});
          return true;
        }
        sendList(from);
        return true;
      case "deedNotes": {
        if (!askedAt5[from] || Date.now() - askedAt5[from] > 6e4) return true;
        theirs9[from] = { at: now(), no: false, list: clean2(m3.list) };
        changed();
        return true;
      }
      case "deedNotesNo":
        if (askedAt5[from]) {
          theirs9[from] = { at: now(), no: true, list: [] };
          changed();
        }
        return true;
      case "deedNoteSaid":
        if (askedAt5[from]) {
          answers2[from] = { at: Date.now(), ok: m3.ok === true, why: oneLine(m3.why, 200) };
          changed();
        }
        return true;
    }
    return false;
  }
  function sendList(mn) {
    sendTo(mn, "deedNotes", { list: onlyTheirs(notes(), mn, (n3) => n3.by === mn).slice(-30) });
  }
  function readNoteWhisper(from, text) {
    const m3 = /^\s*!(praise|scold|note|readout)\b\s*([\s\S]*)$/i.exec(text || "");
    if (!m3) return null;
    const k3 = m3[1].toLowerCase(), rest = m3[2].trim();
    if (k3 === "readout") {
      const n3 = /^\d{1,2}$/.test(rest) ? Number(rest) : 1;
      return readOut(from, n3) || "\u{1F4E3} Readin' it out.";
    }
    return write(from, k3, rest) || NOTE_ICON[k3] + " Written in their notebook.";
  }

  // deed/src/ui/ledger.tsx
  var KIND_WORDS2 = { hard: "hardcore", key: "keys", ask: "askin' out", safe: "safeword", move: "brought over", read: "read", set: "settings", perm: "say-so", rule: "rules", broke: "broken", pun: "punishments", deed: "Deeds", curse: "curses", order: "orders", shift: "shifts", brand: "brands", note: "notebook", dice: "dice" };
  var byWord = (mn, owner) => mn === owner ? owner === me() ? "you" : "them" : mn === BOT ? "the farm" : mn ? nameOf(mn) : "the Deed";
  function LedgerList(props) {
    const [kind, setKind] = d2("");
    const list3 = props.list.filter((e3) => !kind || e3.k === kind).slice().reverse();
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("select", { "aria-label": "Show", value: kind, onChange: (e3) => setKind(e3.currentTarget.value), children: [
          /* @__PURE__ */ u2("option", { value: "", children: "Everything" }),
          Object.keys(KIND_WORDS2).map((k3) => /* @__PURE__ */ u2("option", { value: k3, children: KIND_WORDS2[k3] }))
        ] }),
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          list3.length,
          " entr",
          list3.length === 1 ? "y" : "ies"
        ] })
      ] }),
      list3.length ? /* @__PURE__ */ u2("ul", { class: "list ledger", children: list3.map((e3) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "when", children: when(e3.t) }),
        /* @__PURE__ */ u2("span", { class: "chip", children: KIND_WORDS2[e3.k] || e3.k }),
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
  function NoteWrite(props) {
    const [k3, setK] = d2("praise"), [text, setText] = d2(""), [said3, setSaid] = d2("");
    return /* @__PURE__ */ u2("div", { class: "pad", children: [
      /* @__PURE__ */ u2("div", { class: "row", children: ["praise", "scold", "note"].map((x2) => /* @__PURE__ */ u2("button", { class: "btn" + (k3 === x2 ? " on" : ""), onClick: () => setK(x2), children: [
        NOTE_ICON[x2],
        " ",
        x2 === "praise" ? "Praise" : x2 === "scold" ? "Scold" : "Note"
      ] })) }),
      /* @__PURE__ */ u2(
        "textarea",
        {
          "aria-label": "The note",
          rows: 5,
          maxLength: NOTE_MAX,
          value: text,
          placeholder: "Write " + NOTE_WORDS[k3] + " for " + props.who + "\u2026",
          onInput: (e3) => setText(e3.currentTarget.value)
        }
      ),
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          text.length,
          " / ",
          NOTE_MAX
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: text.trim().length < 2, onClick: () => {
          const r3 = props.send(k3, text);
          if (r3 === "" || r3 === true) {
            setText("");
            setSaid(r3 === true ? "Sent: their Deed answers." : "Written.");
          } else setSaid(String(r3 || "It didn't go."));
        }, children: "Write it" })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function NoteList(props) {
    const list3 = props.list.slice().reverse();
    if (!list3.length) return /* @__PURE__ */ u2("p", { class: "muted", children: "Nothin' in the notebook yet." });
    return /* @__PURE__ */ u2("ul", { class: "list notes", children: list3.map((n3) => /* @__PURE__ */ u2("li", { children: [
      /* @__PURE__ */ u2("span", { class: "grow", children: [
        /* @__PURE__ */ u2("b", { children: [
          NOTE_ICON[n3.k],
          " ",
          n3.k === "praise" ? "Praise" : n3.k === "scold" ? "A scoldin'" : "A note"
        ] }),
        " ",
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          "\xB7 ",
          byWord(n3.by, props.owner),
          " \xB7 ",
          when(n3.t),
          n3.read ? " \xB7 read out " + (n3.read === 1 ? "once" : n3.read + " times") : ""
        ] }),
        /* @__PURE__ */ u2("div", { class: "notetext", children: n3.text })
      ] }),
      props.read && /* @__PURE__ */ u2("button", { class: "btn", title: "Their Deed says it to the room, who wrote it first", onClick: () => props.read(n3.id), children: [
        "\u{1F4E3}",
        " Read it out"
      ] }),
      props.drop && props.mayDrop(n3) && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => props.drop(n3), children: "Take it out" })
    ] })) });
  }
  function MyNotebook() {
    const [said3, setSaid] = d2("");
    const mine3 = say("notes").self;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F4D3}",
        " Your notebook"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Praise, scoldin's and notes written for you, up to 4,000 letters each, the newest 60 kept. Who may write in it, and who may have you read one out to the room: ",
        /* @__PURE__ */ u2("a", { href: "#", onClick: (e3) => {
          e3.preventDefault();
          go({ id: "ties", title: "Ties" });
        }, children: "your Ties" }),
        "."
      ] }),
      mine3 && /* @__PURE__ */ u2(NoteWrite, { who: "yourself", send: (k3, t3) => write(me(), k3, t3) }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 }),
      /* @__PURE__ */ u2(NoteList, { list: notes(), owner: me(), read: (id) => setSaid(readOut(me(), id) || "Readin' it out."), drop: (n3) => {
        setSaid(drop(me(), n3.id) || "Taken out.");
      }, mayDrop: (n3) => n3.by === me() || mine3 })
    ] });
  }
  function LedgerScreen() {
    const min = say("ledger").min;
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: "Everything your Deed does is written here: hardcore, your keyholders, askin' out, your safeword, and who's read it." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Who can read it: you, your owner",
          st().stock ? ", the farm and its proprietors" : "",
          min === "owner" || min === "farm" || min === "self" ? "" : "; " + UP_FROM[min].toLowerCase(),
          ".",
          " ",
          /* @__PURE__ */ u2("a", { href: "#", onClick: (e3) => {
            e3.preventDefault();
            go({ id: "ties", title: "Ties" });
          }, children: "Change it" })
        ] })
      ] }),
      /* @__PURE__ */ u2(MyNotebook, {}),
      /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2(LedgerList, { list: entries(), owner: me() }) })
    ] });
  }

  // deed/src/ui/settings.tsx
  function SettingsScreen() {
    const S7 = st();
    const flip = (k3) => {
      S7[k3] = !S7[k3];
      save();
      draw();
    };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F Who may do what" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Your preset: ",
          presetName(),
          ". Readin' your Ledger: ",
          UP_FROM[say("ledger").min].toLowerCase(),
          " (your owner",
          S7.stock ? " and the farm" : "",
          " always)."
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "ties", title: "Ties" }), children: "Open Ties" })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F3A8} The window" }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: S7.light, onChange: () => flip("light") }),
          /* @__PURE__ */ u2("span", { children: "The light version of the farm's colours" })
        ] }),
        /* @__PURE__ */ u2("label", { class: "tick", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: S7.themed, onChange: () => flip("themed") }),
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
          S7.moved ? " Your keys and hardcore came over from the Dispensary " + when(S7.moved) + "." : ""
        ] })
      ] })
    ] });
  }

  // deed/src/names.ts
  var NAMES_MAX = 200;
  var NAME_LEN = 20;
  var book = () => st().names;
  var nameFor = (mn) => book()[String(mn)] || null;
  var allNames = () => Object.entries(book()).map(([k3, v3]) => [Number(k3), v3]).sort((a3, b2) => a3[1].n.localeCompare(b2[1].n));
  function goodName(n3) {
    const rx = W.ServerCharacterNicknameRegex;
    return n3.trim() === n3 && n3.length > 0 && n3.length <= NAME_LEN && (rx instanceof RegExp ? rx.test(n3) : /^[\p{L}\p{N} '-]+$/u.test(n3));
  }
  function setName(by, mn, name, must) {
    if (!isMember(mn) || mn === me()) return "Somebody else, by their member number.";
    if (by !== me() && !may(by, "names")) return "Their Deed doesn't let you name the people they know.";
    if (by === me() && !may(by, "names")) return "You've given away your say over what you call people.";
    const had = nameFor(mn), n3 = oneLine(name, 40).trim();
    if (!n3) {
      if (!had) return "";
      delete book()[String(mn)];
      save(true);
      add(by, "set", (by === me() ? "" : nameOf(by) + " ") + "took off the name for " + nameOf(mn, had.n) + " (\u201C" + had.n + "\u201D)", true);
      if (by !== me()) note("\u{1F465} " + who(by) + " took off what you call " + nameOf(mn) + ": you see their own name again.");
      return "";
    }
    if (!goodName(n3)) return "Up to 20 letters, the kind a name in the game can have.";
    if (!had && Object.keys(book()).length >= NAMES_MAX) return "That's as many names as your Deed keeps.";
    book()[String(mn)] = { n: n3, must: !!must, by, t: now() };
    save(true);
    const what2 = nameOf(mn) + " is \u201C" + n3 + "\u201D" + (must ? ", and it's the only name you may use" : "");
    add(by, "set", (by === me() ? "named " : nameOf(by) + " named ") + what2.replace(/ is /, ": "), true);
    if (by !== me()) note("\u{1F465} " + who(by) + " says: " + what2 + ".");
    return "";
  }
  function namesSafeword() {
    if (hardOn()) return 0;
    let n3 = 0;
    for (const x2 of Object.values(book())) if (x2.must && x2.by !== me()) {
      x2.must = false;
      n3++;
    }
    if (n3) save(true);
    return n3;
  }
  function nameBreak(said3) {
    const text = spoken(said3);
    if (!text) return null;
    const B5 = book(), customs = Object.values(B5).map((x2) => x2.n);
    for (const c3 of Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []) {
      const mn = c3 && c3.MemberNumber;
      if (!isMember(mn) || mn === me()) continue;
      const e3 = B5[String(mn)];
      if (!e3 || !e3.must) continue;
      for (const real of [c3.Name, c3.Nickname]) {
        if (typeof real !== "string" || !real || real.toLowerCase() === e3.n.toLowerCase() || !hasWord(text, real)) continue;
        if (customs.some((x2) => hasWord(x2, real) && hasWord(text, x2))) continue;
        return "you call them \u201C" + e3.n + "\u201D: \u201C" + real + "\u201D isn't yours to use";
      }
    }
    return null;
  }
  var swap = 0;
  function initNames(mod2) {
    addCheck((type, msg) => type === "Chat" || type === "Whisper" || type === "Emote" ? (() => {
      const why = nameBreak(msg);
      return why ? { id: "names", why, force: true } : null;
    })() : null);
    const hook = (fn, prio, f4) => {
      try {
        mod2.hookFunction(fn, prio, f4);
      } catch (e3) {
      }
    };
    hook("CharacterNickname", 4, (args, next2) => {
      const c3 = args[0];
      if (swap && c3 && isMember(c3.MemberNumber) && c3.MemberNumber !== me()) {
        const e3 = nameFor(c3.MemberNumber);
        if (e3) return e3.n;
      }
      return next2(args);
    });
    const scoped = (fn, when2) => hook(fn, 0, (args, next2) => {
      const on2 = when2(args);
      if (on2) swap++;
      try {
        return next2(args);
      } finally {
        if (on2) swap--;
      }
    });
    scoped("ChatRoomRun", () => true);
    scoped("ChatRoomMessage", (args) => {
      const d3 = args[0];
      return !!d3 && ["Action", "Chat", "Whisper", "Emote", "Activity", "ServerMessage"].includes(String(d3.Type));
    });
    scoped("CommandParse", () => typeof W.ChatRoomTargetMemberNumber === "number" && W.ChatRoomTargetMemberNumber >= 0);
  }
  var theirs10 = {};
  var askedAt6 = {};
  var answers3 = {};
  var theirNames = (mn) => theirs10[mn] || null;
  var nameAnswer = (mn) => answers3[mn] || null;
  var askNames = (mn) => {
    askedAt6[mn] = Date.now();
    return sendTo(mn, "deedNamesAsk", {});
  };
  var sendName = (mn, about, name, must) => {
    askedAt6[mn] = Date.now();
    delete answers3[mn];
    return sendTo(mn, "deedNameSet", { about, name, must });
  };
  var listFor = (mn) => onlyTheirs(allNames(), mn, ([, x2]) => x2.by === mn).slice(0, 60);
  function onNameMsg(m3) {
    const from = m3.from;
    switch (m3.type) {
      case "deedNameSet": {
        const why = setName(from, Number(m3.about), String(m3.name || ""), m3.must === true);
        sendTo(from, "deedNameSaid", { ok: !why, why });
        if (may(from, "view")) sendTo(from, "deedNames", { list: listFor(from) });
        return true;
      }
      case "deedNamesAsk":
        if (!may(from, "view")) {
          sendTo(from, "deedNamesNo", {});
          return true;
        }
        sendTo(from, "deedNames", { list: listFor(from) });
        return true;
      case "deedNames": {
        if (!askedAt6[from] || Date.now() - askedAt6[from] > 6e4) return true;
        const list3 = (Array.isArray(m3.list) ? m3.list : []).slice(0, 60).map((p3) => {
          const a3 = Array.isArray(p3) ? p3 : [], x2 = a3[1] && typeof a3[1] === "object" ? a3[1] : {};
          return [Number(a3[0]), { n: oneLine(x2.n, NAME_LEN), must: x2.must === true, by: isMember(x2.by) ? x2.by : 0, t: typeof x2.t === "number" ? x2.t : 0 }];
        }).filter(([k3, x2]) => isMember(k3) && x2.n);
        theirs10[from] = { at: now(), no: false, list: list3 };
        changed();
        return true;
      }
      case "deedNamesNo":
        if (askedAt6[from]) {
          theirs10[from] = { at: now(), no: true, list: [] };
          changed();
        }
        return true;
      case "deedNameSaid":
        if (askedAt6[from]) {
          answers3[from] = { ok: m3.ok === true, why: oneLine(m3.why, 200) };
          changed();
        }
        return true;
    }
    return false;
  }
  function readNameWhisper(from, text) {
    const m3 = /^\s*!callme\b\s*(.*)$/i.exec(text || "");
    if (!m3) return null;
    const rest = m3[1].trim();
    if (!rest) return "Say what you're to be called: !callme Mistress (or !callme off).";
    if (from !== me() && !may(from, "names")) return "Their Deed doesn't let you name the people they know.";
    const off = /^(off|none|stop)$/i.test(rest);
    return setName(from, from, off ? "" : rest, true) || (off ? "They see your own name again." : "\u{1F465} They call you \u201C" + rest + "\u201D now, and nothin' else.");
  }

  // deed/src/ui/ties.tsx
  var names = (l3) => l3.map((m3) => who(m3)).join(", ");
  var count2 = (l3) => Array.isArray(l3) ? l3.length : 0;
  function Belong() {
    const S7 = st(), P4 = W.Player || {}, [num3, setNum] = d2(""), [msg, setMsg] = d2(""), [bad, setBad] = d2(false);
    const own3 = ownerOf(), added = S7.keys, lovers = loversOf(), mine3 = !hardOn() && say("roles").self;
    const addM = () => {
      const why = setRole(me(), "mistress", num3.trim(), true);
      setBad(!!why);
      setMsg(why ? ROLE_WHY[why] : "Added.");
      if (!why) setNum("");
    };
    const rows = [];
    if (S7.stock) rows.push(["\u{1F33E} The farm", "The farm girl (" + BOT + ") and the proprietors, " + names(PROPRIETORS.filter((p3) => p3 !== me())) + ": you're farm stock, so the farm sits above your owner."]);
    rows.push(["\u{1F451} Your owner", own3 ? who(own3) : "Nobody just now (your owner in the game)."]);
    rows.push(["\u{1F511} Keyholders", added.length ? names(added) + " (your co-owners, on your Key ring)" : "Nobody added (on your Key ring)."]);
    if (S7.stock) rows.push(["\u{1F9D1}\u200D\u{1F33E} Farm staff", S7.staff.length ? S7.staff.length + " farmhands and herdmasters, as the farm girl lists them" : "The farm girl hasn't listed them yet."]);
    rows.push(["\u{1F495} Lovers", lovers.length ? names(lovers) : "Nobody (your lovers in the game)."]);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F49E} Who you belong to" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Highest first. Somebody's place decides what they may do (below). Your blacklist and ghostlist never get anythin'." }),
      /* @__PURE__ */ u2("ul", { class: "list", children: [
        rows.map(([a3, b2]) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { style: "min-width:9em", children: /* @__PURE__ */ u2("b", { children: a3 }) }),
          /* @__PURE__ */ u2("span", { class: "grow", children: b2 })
        ] })),
        /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { style: "min-width:9em", children: /* @__PURE__ */ u2("b", { children: "\u{1F380} Mistresses" }) }),
          /* @__PURE__ */ u2("span", { class: "grow", children: S7.mistresses.length ? S7.mistresses.map((mn) => /* @__PURE__ */ u2("span", { class: "tag", children: [
            nameOf(mn),
            " ",
            nameOf(mn) !== "#" + mn && /* @__PURE__ */ u2("span", { class: "muted", children: [
              "#",
              mn
            ] }),
            mine3 && /* @__PURE__ */ u2(
              "button",
              {
                class: "x",
                "aria-label": "Take " + nameOf(mn) + " off your mistresses",
                title: "Take off",
                onClick: () => {
                  const why = setRole(me(), "mistress", mn, false);
                  setBad(!!why);
                  setMsg(why ? ROLE_WHY[why] : "");
                },
                children: "\u2715"
              }
            )
          ] })) : "Nobody added." })
        ] }),
        /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { style: "min-width:9em", children: /* @__PURE__ */ u2("b", { children: "\u{1F4CB} The rest" }) }),
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            "Your whitelist (",
            count2(P4.WhiteList),
            "), then your friends (",
            count2(P4.FriendList),
            "), then everybody else."
          ] })
        ] })
      ] }),
      mine3 && S7.mistresses.length < MAX_MISTRESSES && /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2(
          "input",
          {
            "aria-label": "Mistress's member number",
            inputMode: "numeric",
            placeholder: "Member number",
            value: num3,
            size: 12,
            onInput: (e3) => setNum(e3.currentTarget.value),
            onKeyDown: (e3) => {
              if (e3.key === "Enter") addM();
            }
          }
        ),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: addM, children: "Add a mistress" }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "keys", title: "Key ring" }), children: "Keyholders: Key ring" })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say" + (bad ? " bad" : ""), children: msg })
    ] });
  }
  function Presets() {
    const [sure, setSure] = d2(""), why = canPreset(), cur2 = st().preset;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F4DC} Presets" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "Every say-so at once. You're on: ",
        /* @__PURE__ */ u2("b", { children: presetName() }),
        "."
      ] }),
      why && /* @__PURE__ */ u2("p", { class: "muted", children: why === "locked" ? "In hardcore your keyholders hold the say." : SAY_WHY.yours }),
      /* @__PURE__ */ u2("ul", { class: "list", children: PRESETS.map((p3) => {
        const lock2 = Object.values(p3.set).some((s3) => !s3.self);
        return /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: p3.name }),
            cur2 === p3.id && /* @__PURE__ */ u2("span", { class: "chip acc", style: "margin-left:6px", children: "on" }),
            /* @__PURE__ */ u2("br", {}),
            /* @__PURE__ */ u2("span", { class: "muted", children: p3.about }),
            lock2 && sure === p3.id && /* @__PURE__ */ u2("label", { class: "tick", children: [
              /* @__PURE__ */ u2("input", { type: "checkbox", onChange: (e3) => {
                if (e3.currentTarget.checked) {
                  putPreset(p3.id);
                  setSure("");
                  draw();
                }
              } }),
              /* @__PURE__ */ u2("span", { children: "I understand: I can't take it off myself. Somebody with the say, or my safeword, gives it back." })
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn" + (lock2 ? " bad" : ""), disabled: !!why || cur2 === p3.id, onClick: () => {
            if (lock2) setSure(p3.id);
            else {
              putPreset(p3.id);
              draw();
            }
          }, children: "Put on" })
        ] });
      }) })
    ] });
  }
  function SayRow(props) {
    const p3 = props;
    return /* @__PURE__ */ u2("li", { children: [
      /* @__PURE__ */ u2("span", { class: "grow", style: "min-width:14em", children: [
        /* @__PURE__ */ u2("b", { children: p3.label }),
        /* @__PURE__ */ u2("br", {}),
        /* @__PURE__ */ u2("span", { class: "muted", children: p3.about })
      ] }),
      /* @__PURE__ */ u2("span", { class: "saycol", children: [
        /* @__PURE__ */ u2("select", { "aria-label": "Who may: " + p3.label, disabled: !p3.can, value: p3.min, onChange: (e3) => p3.onMin(e3.currentTarget.value), children: (p3.places.includes(p3.min) ? p3.places : [p3.min, ...p3.places]).map((r3) => /* @__PURE__ */ u2("option", { value: r3, children: p3.them ? UP_FROM[r3].replace(/\byour\b/g, "their").replace(/\bYour\b/g, "Their").replace("Only you", "Only them") : UP_FROM[r3] })) }),
        p3.hasSelf && /* @__PURE__ */ u2("label", { class: "tick", style: "margin-top:4px", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: p3.self, disabled: !p3.selfCan, onChange: (e3) => p3.onSelf(e3.currentTarget.checked) }),
          /* @__PURE__ */ u2("span", { children: p3.them ? "They have it over themselves" : "You have it over yourself" })
        ] })
      ] })
    ] });
  }
  function SaySo() {
    const [msg, setMsg] = d2(""), [sure, setSure] = d2("");
    const locked = hardOn(), mine3 = !locked && say("perms").self;
    const set = (id, min, self) => {
      const why = setSay(me(), id, min, self);
      setMsg(why ? SAY_WHY[why] : "");
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F Who may do what" }),
      /* @__PURE__ */ u2("p", { class: "muted", children: locked ? "\u{1F512} You're in hardcore: your keyholders (" + keyholders().map((m3) => nameOf(m3)).join(", ") + ") hold the say over all of this till it's over." : mine3 ? "Each say-so goes to a place on the ladder and everybody above it. Nobody can give one a place higher than their own." : SAY_WHY.yours }),
      /* @__PURE__ */ u2("ul", { class: "list", children: PERMS.map((P4) => {
        const s3 = say(P4.id);
        return /* @__PURE__ */ u2(
          SayRow,
          {
            label: P4.label,
            about: P4.about,
            min: s3.min,
            self: s3.self,
            hasSelf: P4.hasSelf,
            places: placesFor(me(), P4.id),
            can: mine3,
            selfCan: mine3 && s3.self,
            onMin: (r3) => set(P4.id, r3),
            onSelf: (v3) => {
              if (!v3) setSure(P4.id);
            }
          }
        );
      }) }),
      sure && /* @__PURE__ */ u2("div", { class: "card warn", children: [
        /* @__PURE__ */ u2("p", { children: [
          "Give away your own say over \u201C",
          (PERMS.find((x2) => x2.id === sure) || { label: "" }).label,
          "\u201D? You can't give it yourself back: somebody with the say does, or your safeword does."
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
            const id = sure;
            setSure("");
            if (!canSet(me(), id, say(id).min, false)) set(id, say(id).min, false);
          }, children: "Give it away" }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(""), children: "Keep it" })
        ] })
      ] }),
      msg && /* @__PURE__ */ u2("div", { class: "say bad", children: msg }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "The farm sits above your owner only if you're farm stock, and farm staff count only then. Every change somebody else makes is shown to you and kept in your Ledger." })
    ] });
  }
  function TiesScreen() {
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2(Belong, {}),
      /* @__PURE__ */ u2(Presets, {}),
      /* @__PURE__ */ u2(SaySo, {}),
      /* @__PURE__ */ u2(NamesCard, {})
    ] });
  }
  function NameForm(props) {
    const room2 = (Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []).map((c3) => c3.MemberNumber).filter((m3) => typeof m3 === "number" && m3 !== me());
    const [mn, setMn] = d2(""), [name, setName2] = d2(""), [must, setMust] = d2(false), [said3, setSaid] = d2("");
    return /* @__PURE__ */ u2("div", { class: "pad", children: [
      /* @__PURE__ */ u2("div", { class: "row", children: [
        /* @__PURE__ */ u2("input", { "aria-label": "Member number", list: "fd-names-room", placeholder: "Member number", value: mn, onInput: (e3) => setMn(e3.currentTarget.value.replace(/[^0-9]/g, "")), style: "width:9em" }),
        /* @__PURE__ */ u2("datalist", { id: "fd-names-room", children: room2.map((m3) => /* @__PURE__ */ u2("option", { value: String(m3), children: nameOf(m3) })) }),
        /* @__PURE__ */ u2("input", { "aria-label": "Their name", placeholder: "What they're called", maxLength: 20, value: name, onInput: (e3) => setName2(e3.currentTarget.value) }),
        /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: must, onChange: (e3) => setMust(e3.currentTarget.checked) }),
          " the only name"
        ] }),
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !mn, onClick: () => {
          const r3 = props.send(Number(mn), name.trim(), must);
          if (r3 === "" || r3 === true) {
            setSaid(r3 === true ? "Sent: their Deed answers." : name.trim() ? "Named." : "Taken off.");
            setName2("");
          } else setSaid(String(r3 || "It didn't go."));
        }, children: name.trim() ? "Name them" : "Take it off" })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
    ] });
  }
  function NameList(props) {
    if (!props.list.length) return /* @__PURE__ */ u2("p", { class: "muted", children: "Nobody named yet." });
    return /* @__PURE__ */ u2("ul", { class: "list", children: props.list.map(([mn, x2]) => /* @__PURE__ */ u2("li", { children: [
      /* @__PURE__ */ u2("span", { class: "grow", children: [
        /* @__PURE__ */ u2("b", { children: x2.n }),
        " ",
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          "for ",
          nameOf(mn),
          " #",
          mn,
          x2.must ? " \xB7 the only name" : "",
          x2.by && x2.by !== me() ? " \xB7 set by " + nameOf(x2.by) : ""
        ] })
      ] }),
      props.drop && props.mayDrop(x2) && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => props.drop(mn), children: "Take it off" })
    ] })) });
  }
  function NamesCard() {
    const mine3 = say("names").self, [said3, setSaid] = d2("");
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F465}",
        " What you call people"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: [
        "A name you see in place of theirs, in the room and its chat. Marked the only name, their own doesn't go when you say it (a name with it in, like \\u201cMistress Lana\\u201d, does). Whoever has \\u201cName the people you know\\u201d sets them too; somebody without the Deed whispers you ",
        /* @__PURE__ */ u2("b", { children: "!callme Mistress" }),
        "."
      ] }),
      mine3 && /* @__PURE__ */ u2(NameForm, { send: (mn, n3, m3) => setName(me(), mn, n3, m3) }),
      said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 }),
      /* @__PURE__ */ u2(NameList, { list: allNames(), mayDrop: (x2) => mine3 && (x2.by === me() || !x2.must || !hardOn()), drop: (mn) => setSaid(setName(me(), mn, "", false) || "Taken off.") })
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

  // deed/src/farm.ts
  var sig = "";
  var at = 0;
  var onWelcome = () => {
  };
  function whenWelcome(f4) {
    onWelcome = f4;
  }
  function hello(force) {
    if (!here(BOT)) return false;
    const s3 = JSON.stringify([hardOn(), hardOn() ? Math.floor(dueAt() / 36e5) : 0, hardOn() ? keyholders() : []]);
    if (!force && s3 === sig && Date.now() - at < 30 * 6e4) return false;
    sig = s3;
    at = Date.now();
    return sendTo(BOT, "deedHello", { ver: VERSION, hard: hardOn(), due: hardOn() ? dueAt() : 0, keys: hardOn() ? keyholders() : [] });
  }
  var farmLists = {};
  var farmContracts = (mn) => farmLists[mn];
  var askFarmContracts = (mn) => here(BOT) && isMember(mn) && sendTo(BOT, "deedFarmAsk", { mn });
  var releaseFarmContract = (mn, key) => here(BOT) && isMember(mn) && sendTo(BOT, "deedFarmRelease", { mn, key: String(key).slice(0, 40) });
  function onFarmList(m3) {
    const mn = Number(m3.mn);
    if (!isMember(mn)) return true;
    const list3 = (Array.isArray(m3.list) ? m3.list : []).slice(0, 12).filter((x2) => x2 && typeof x2 === "object").map((x2) => ({
      key: String(x2.key || "").slice(0, 40),
      title: String(x2.title || "").slice(0, 80),
      st: String(x2.st || "").slice(0, 12),
      deed: x2.deed === true,
      until: Number(x2.until) || 0,
      signedAt: Number(x2.signedAt) || 0
    }));
    farmLists[mn] = { list: list3, say: String(m3.say || "").slice(0, 200), no: String(m3.no || "").slice(0, 200), at: Date.now() };
    changed();
    return true;
  }
  function onFarmMsg(m3) {
    if (m3.from === BOT && m3.type === "deedFarmList") return onFarmList(m3);
    if (m3.from !== BOT || m3.type !== "deedWelcome") return false;
    const S7 = st(), stock = m3.stock === true;
    S7.stockAt = now();
    S7.staff = stock && Array.isArray(m3.staff) ? [...new Set(m3.staff.filter(isMember))].filter((x2) => x2 !== BOT).slice(0, MAX_STAFF) : [];
    if (stock !== S7.stock) {
      S7.stock = stock;
      add(BOT, "set", stock ? "the farm has you on its books: the proprietors hold a key to you" : "you're off the farm's books: the proprietors don't hold your key any more", true);
      note(stock ? "\u{1F33E} You're on the farm's books, so the farm's proprietors hold a key to you too." : "\u{1F33E} You're off the farm's books: the proprietors don't hold a key to you any more.");
      announce();
    } else save();
    try {
      onWelcome(m3);
    } catch (e3) {
    }
    return true;
  }

  // deed/src/ui/tally.tsx
  var n2 = (t3, k3) => Math.round(t3[k3] || 0);
  function Row2(props) {
    return /* @__PURE__ */ u2("li", { children: [
      /* @__PURE__ */ u2("span", { class: "what", children: [
        props.label,
        props.hint ? /* @__PURE__ */ u2("span", { class: "muted", children: [
          " \xB7 ",
          props.hint
        ] }) : null
      ] }),
      /* @__PURE__ */ u2("b", { class: "num", children: props.v })
    ] });
  }
  function TallyView(props) {
    const t3 = props.t, x2 = props.extra, L2 = props.lists;
    const time = (k3) => n2(t3, k3) ? span(n2(t3, k3)) : "none yet";
    const hardMs = n2(t3, "hardMs") + (x2 ? x2.hardNow : 0);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4DC} Deeds" }),
        /* @__PURE__ */ u2("ul", { class: "list tally", children: [
          /* @__PURE__ */ u2(Row2, { label: "Signed", v: n2(t3, "signed") }),
          x2 && /* @__PURE__ */ u2(Row2, { label: "Holdin' you now", v: x2.held }),
          /* @__PURE__ */ u2(Row2, { label: "Kept to the very end", v: n2(t3, "kept") }),
          /* @__PURE__ */ u2(Row2, { label: "Let out early", v: n2(t3, "early"), hint: "released, asked out, or set free" }),
          /* @__PURE__ */ u2(Row2, { label: "Ended by the safeword", v: n2(t3, "safeworded") }),
          /* @__PURE__ */ u2(Row2, { label: "Clauses marked broken", v: n2(t3, "clause") })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4CF} Rules and punishments" }),
        /* @__PURE__ */ u2("ul", { class: "list tally", children: [
          /* @__PURE__ */ u2(Row2, { label: "Rules broken", v: n2(t3, "broke"), hint: "every time, written in the Ledger or not" }),
          /* @__PURE__ */ u2(Row2, { label: "Punishments", v: n2(t3, "pun") }),
          /* @__PURE__ */ u2(Row2, { label: "...lifted early", v: n2(t3, "punLifted") }),
          /* @__PURE__ */ u2(Row2, { label: "Cursed gear put back", v: n2(t3, "curseBack") })
        ] }),
        x2 && x2.top.length > 0 && /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Broken most lately: ",
          x2.top.map((r3) => r3.name + " (" + r3.n + ")").join(", ")
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F512} Hardcore" }),
        /* @__PURE__ */ u2("ul", { class: "list tally", children: [
          /* @__PURE__ */ u2(Row2, { label: "Times locked in", v: n2(t3, "hard") }),
          /* @__PURE__ */ u2(Row2, { label: "Time spent locked in", v: hardMs ? span(hardMs) : "none yet", hint: x2 && x2.hardNow ? "and countin'" : void 0 })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F33E} On the farm" }),
        /* @__PURE__ */ u2("ul", { class: "list tally", children: [
          /* @__PURE__ */ u2(Row2, { label: "Shifts worked", v: n2(t3, "shifts"), hint: n2(t3, "shiftMs") ? span(n2(t3, "shiftMs")) + " on shift" : void 0 }),
          /* @__PURE__ */ u2(Row2, { label: "Shifts left early", v: n2(t3, "shiftEarly") }),
          /* @__PURE__ */ u2(Row2, { label: "Orders obeyed", v: n2(t3, "orders") }),
          /* @__PURE__ */ u2(Row2, { label: "Orders missed", v: n2(t3, "ordersMissed") }),
          /* @__PURE__ */ u2(Row2, { label: "Brands taken", v: n2(t3, "brands") })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u26D3\uFE0F",
          " Time spent"
        ] }),
        /* @__PURE__ */ u2("ul", { class: "list tally", children: [
          /* @__PURE__ */ u2(Row2, { label: "Bound", v: time("boundMs"), hint: "arms or legs held" }),
          /* @__PURE__ */ u2(Row2, { label: "Gagged", v: time("gaggedMs") }),
          /* @__PURE__ */ u2(Row2, { label: "Blindfolded", v: time("blindMs") }),
          /* @__PURE__ */ u2(Row2, { label: "Deafened", v: time("deafMs") }),
          /* @__PURE__ */ u2(Row2, { label: "Chaste", v: time("chasteMs") }),
          /* @__PURE__ */ u2(Row2, { label: "Plugged or filled", v: time("pluggedMs") }),
          /* @__PURE__ */ u2(Row2, { label: "Kneelin'", v: time("kneelMs") }),
          /* @__PURE__ */ u2(Row2, { label: "On the edge", v: time("edgeMs"), hint: "90 or more on the meter" })
        ] }),
        L2 && L2.wear.length > 0 && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("h3", { children: "Worn longest" }),
          /* @__PURE__ */ u2("ul", { class: "list tally", children: L2.wear.map(([k3, v3]) => /* @__PURE__ */ u2(Row2, { label: k3, v: span(v3) })) })
        ] }),
        L2 && L2.rules.length > 0 && /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("h3", { children: "Rules broken most, all told" }),
          /* @__PURE__ */ u2("ul", { class: "list tally", children: L2.rules.map(([k3, v3]) => /* @__PURE__ */ u2(Row2, { label: (defOf(k3) || { name: k3 }).name, v: v3 })) })
        ] })
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: n2(t3, "since") ? "Countin' since " + when(n2(t3, "since")) + "." : "Nothin' counted yet: it starts with the first thing that happens." })
    ] });
  }
  function TallyScreen() {
    const S7 = st();
    const top = Object.entries(S7.breaks).filter(([k3]) => !k3.startsWith("deal.")).map(([k3, v3]) => ({ name: (defOf(k3) || { name: k3 }).name, n: v3.length })).filter((r3) => r3.n > 0).sort((a3, b2) => b2.n - a3.n).slice(0, 3);
    const extra = { held: dealsMine().filter(live).length, hardNow: hardOn() && S7.hard.since ? Math.max(0, now() - S7.hard.since) : 0, top };
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { children: "What you've kept, broken and served, counted as it happens. The Ledger shows the last things that happened; the Tally never forgets a number." }) }),
      /* @__PURE__ */ u2(TallyView, { t: tallyAll(), extra, lists: statLists() })
    ] });
  }

  // deed/src/rules/rooms.ts
  var RANKS2 = [
    { id: "owner", label: "your owner" },
    { id: "key", label: "keyholders and up" },
    { id: "lover", label: "lovers and up" },
    { id: "mistress", label: "mistresses and up" },
    { id: "white", label: "your whitelist and up" },
    { id: "friend", label: "friends and up" }
  ];
  var R2 = (d3) => ({ group: "rooms", from: "both", ...d3 });
  var ROOMS = [
    R2({ id: "rooms.make", name: "No makin' rooms", about: "You can't make a room of your own.", canEnforce: true, canLog: true, settings: [] }),
    R2({
      id: "rooms.only",
      name: "Only these rooms",
      about: "You may go into these rooms and no others. With nothin' on the list, it isn't in force.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "names", kind: "words", label: "Room names (whole names)", def: [], maxLen: 60, maxItems: 30 }]
    }),
    R2({
      id: "rooms.stay",
      name: "No leavin'",
      about: "You can't leave the room. Bein' moved still works, and closin' the tab always does.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "while", kind: "choice", label: "When", def: "always", options: [{ id: "always", label: "at all" }, ...RANKS2.map((r3) => ({ id: r3.id, label: "while " + r3.label + " is in the room" }))] }]
    }),
    R2({
      id: "rooms.summon",
      name: "Come when called",
      about: "A beep with the words, and their room attached, and you're taken there after a little while.",
      canEnforce: false,
      canLog: false,
      settings: [
        { id: "rank", kind: "choice", label: "Who may call you", def: "owner", options: [{ id: "", label: "only those named" }, ...RANKS2] },
        { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
        { id: "words", kind: "text", label: "The words (or just \u201Csummon\u201D)", def: "Come to me", maxLen: 80 },
        { id: "secs", kind: "number", label: "Seconds before you're taken", def: 15, min: 5, max: 300 }
      ]
    }),
    R2({
      id: "rooms.adminScreen",
      name: "The room admin screen",
      about: "It shows the room's background and who its admins are: not for you.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "when", kind: "choice", label: "Closed to you", def: "blind", options: [{ id: "blind", label: "while you're blind" }, { id: "always", label: "always" }] }]
    }),
    R2({ id: "rooms.bound", name: "Admin while bound", about: "Restrained, you may still kick and ban, but nothin' else an admin does.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
    R2({
      id: "rooms.handover",
      name: "Hand over admin",
      about: "When you're admin, those of a place and up are given admin too.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "rank", kind: "choice", label: "Given to", def: "owner", options: RANKS2 }, { id: "drop", kind: "toggle", label: "And you give yours up after", def: false }]
    }),
    R2({ id: "rooms.suitcase", name: "Always carry a suitcase", about: "The kidnappers' league's delivery job: when your suitcase slot's empty, you're given another.", canEnforce: false, canLog: false, from: "BCX", settings: [] })
  ];
  register(...ROOMS);
  var atLeast = (mn, min) => {
    const r3 = rankOf(mn);
    return r3 !== "blocked" && r3 !== "self" && ix(r3) <= ix(min);
  };
  var roomFolk = () => (W.ChatRoomCharacter || []).map((c3) => c3 && c3.MemberNumber).filter((m3) => isMember(m3) && m3 !== me());
  function mayLeave() {
    if (!enforced("rooms.stay")) return true;
    const w3 = setting("rooms.stay", "while");
    return w3 !== "always" && !roomFolk().some((m3) => atLeast(m3, w3));
  }
  function mayEnter(name) {
    if (!holds("rooms.only")) return true;
    const l3 = (setting("rooms.only", "names") || []).map((x2) => x2.toLowerCase().trim()).filter((x2) => x2);
    return !l3.length || l3.includes(String(name || "").toLowerCase().trim());
  }
  function mayCall(mn) {
    if (!holds("rooms.summon") || !isMember(mn) || mn === me()) return false;
    if ((setting("rooms.summon", "members") || []).includes(mn)) return true;
    const r3 = setting("rooms.summon", "rank");
    return !!r3 && atLeast(mn, r3);
  }
  var sleep = (ms) => new Promise((r3) => setTimeout(r3, ms));
  var moving = false;
  async function moveTo(room2, space) {
    if (moving) return;
    moving = true;
    try {
      if (inRoom() && W.ChatRoomData && W.ChatRoomData.Name === room2) return;
      try {
        if (typeof W.ServerPlayerIsInChatRoom === "function" && W.ServerPlayerIsInChatRoom() && typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true);
      } catch (e3) {
      }
      if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(space || "X", ["Room", "MainHall"], { Background: "Introduction" });
      for (let i4 = 0; i4 < 20 && W.CurrentScreen !== "ChatSearch"; i4++) await sleep(500);
      if (typeof W.ServerRoomJoin === "function") await W.ServerRoomJoin(room2);
      else if (typeof W.ServerSend === "function") W.ServerSend("ChatRoomJoin", { Name: room2 });
    } catch (e3) {
    } finally {
      moving = false;
    }
  }
  var promoted = /* @__PURE__ */ new Set();
  function roomTick() {
    try {
      if (!inRoom() || !W.ChatRoomData || !W.Player) return;
      if (holds("rooms.handover") && typeof W.ChatRoomPlayerIsAdmin === "function" && W.ChatRoomPlayerIsAdmin()) {
        const admins = Array.isArray(W.ChatRoomData.Admin) ? W.ChatRoomData.Admin : [];
        let some = false;
        for (const m3 of roomFolk()) if (atLeast(m3, setting("rooms.handover", "rank"))) {
          if (admins.includes(m3)) some = true;
          else if (!promoted.has(m3)) {
            promoted.add(m3);
            W.ServerSend("ChatRoomAdmin", { MemberNumber: m3, Action: "Promote" });
          }
        }
        if (some && setting("rooms.handover", "drop") && typeof W.ChatRoomGetSettings === "function") {
          const room2 = W.ChatRoomGetSettings(W.ChatRoomData);
          room2.Admin = admins.filter((m3) => m3 !== me());
          room2.Limit = String(room2.Limit);
          W.ServerSend("ChatRoomAdmin", { MemberNumber: me(), Action: "Update", Room: room2 });
        }
      }
      if (holds("rooms.suitcase") && typeof W.InventoryGet === "function" && !W.InventoryGet(W.Player, "ItemMisc") && typeof W.KidnapLeagueOnlineBountyStart === "function" && typeof W.ReputationGet === "function" && W.ReputationGet("Kidnap") > 0 && typeof W.Player.CanTalk === "function" && W.Player.CanTalk()) W.KidnapLeagueOnlineBountyStart();
    } catch (e3) {
    }
  }
  function initRooms(mod2) {
    const p3 = (name, prio, f4) => {
      try {
        mod2.hookFunction(name, prio, f4);
      } catch (e3) {
      }
    };
    p3("CommonSetScreen", 5, (args, next2) => {
      if (args[0] === "Online" && args[1] === "ChatAdmin" && W.ChatAdminMode === "create" && holds("rooms.make")) {
        if (enforced("rooms.make")) {
          breach("rooms.make", "Your Rule book: you can't make a room of your own.", true);
          return Promise.resolve();
        }
        if (logged("rooms.make")) breach("rooms.make", "made a room", false);
      }
      return next2(args);
    });
    p3("ChatSearchJoin", 5, (args, next2) => {
      const name = String(args[0] || "");
      if (!mayEnter(name)) {
        if (enforced("rooms.only")) {
          breach("rooms.only", "Your Rule book: not that room.", true);
          return true;
        }
        if (logged("rooms.only")) breach("rooms.only", "went into " + name, false);
      }
      return next2(args);
    });
    p3("ChatRoomCanLeave", 6, (args, next2) => mayLeave() ? next2(args) : false);
    p3("ChatRoomAttemptLeave", 5, (args, next2) => {
      if (holds("rooms.stay") && !mayLeave()) {
        breach("rooms.stay", "Your Rule book: you stay in this room.", true);
        return;
      }
      if (logged("rooms.stay") && !enforced("rooms.stay")) {
        const w3 = setting("rooms.stay", "while");
        if (w3 === "always" || roomFolk().some((m3) => atLeast(m3, w3))) breach("rooms.stay", "left the room", false);
      }
      return next2(args);
    });
    p3("ServerAccountBeep", 7, (args, next2) => {
      const d3 = args[0], r3 = next2(args);
      try {
        if (d3 && !d3.BeepType && mayCall(d3.MemberNumber) && typeof d3.Message === "string" && typeof d3.ChatRoomName === "string" && d3.ChatRoomSpace != null) {
          const words2 = String(setting("rooms.summon", "words") || "").trim().toLowerCase(), msg = d3.Message.trim().toLowerCase();
          if (msg === "summon" || words2 && msg.startsWith(words2)) {
            const secs = setting("rooms.summon", "secs"), room2 = d3.ChatRoomName, space = d3.ChatRoomSpace, who3 = nameOf(d3.MemberNumber, d3.MemberName);
            note("\u{1F4CF} " + who3 + " calls you to \u201C" + room2 + "\u201D: you're taken there in " + secs + " seconds.");
            setTimeout(() => {
              if (holds("rooms.summon")) void moveTo(room2, space);
            }, secs * 1e3);
          }
        }
      } catch (e3) {
      }
      return r3;
    });
    p3("ChatRoomMenuButtonVisualState", 6, (args, next2) => {
      const r3 = next2(args);
      try {
        if (args[0] === "RoomAdmin" && holds("rooms.adminScreen") && r3 && typeof r3 === "object") {
          const blind = W.Player && typeof W.Player.IsBlind === "function" && W.Player.IsBlind();
          if (setting("rooms.adminScreen", "when") === "always" || blind) r3.state = "Blocked";
        }
      } catch (e3) {
      }
      return r3;
    });
    const bound = () => holds("rooms.bound") && !!W.Player && typeof W.Player.IsRestrained === "function" && W.Player.IsRestrained();
    p3("ChatAdminCanEdit", 0, (args, next2) => bound() ? false : next2(args));
    p3("ChatRoomAdminAction", 5, (args, next2) => {
      if (bound() && args[0] !== "Kick" && args[0] !== "Ban") {
        note("\u{1F4CF} Your Rule book: bound, you may only kick and ban.");
        return;
      }
      return next2(args);
    });
    p3("ChatRoomClearAllElements", 3, (args, next2) => {
      promoted.clear();
      return next2(args);
    });
    setInterval(roomTick, 5e3);
  }

  // deed/src/rules/body.ts
  var UPPER = [
    { id: "", label: "any" },
    { id: "BaseUpper", label: "free" },
    { id: "BackBoxTie", label: "hands behind your back" },
    { id: "BackElbowTouch", label: "elbows behind your back" },
    { id: "BackCuffs", label: "wrists behind your back" },
    { id: "Yoked", label: "yoked" },
    { id: "OverTheHead", label: "arms overhead" }
  ];
  var LOWER = [
    { id: "", label: "any" },
    { id: "BaseLower", label: "standin'" },
    { id: "LegsClosed", label: "legs closed" },
    { id: "Spread", label: "legs spread" },
    { id: "Kneel", label: "kneelin'" },
    { id: "KneelingSpread", label: "kneelin', spread" }
  ];
  var FULL = [{ id: "", label: "none" }, { id: "Hogtied", label: "hogtied" }, { id: "AllFours", label: "on all fours" }];
  var POSES = ["BaseUpper", "BackBoxTie", "BackElbowTouch", "BackCuffs", "Yoked", "OverTheHead", "BaseLower", "LegsClosed", "Spread", "Kneel", "KneelingSpread", "Hogtied", "AllFours"];
  var poseLabel = (id) => ([...UPPER, ...LOWER, ...FULL].find((o3) => o3.id === id) || { label: id }).label;
  var STANDING = ["BaseLower", "LegsClosed", "Spread"];
  var B3 = (d3) => ({ group: "body", from: "both", ...d3 });
  var BODY = [
    B3({ id: "body.kneel", name: "Kneel", about: "You stay on your knees: you can't stand up by yourself, and you're put back down if you do.", canEnforce: true, canLog: true, from: "BC+", settings: [] }),
    B3({
      id: "body.hold",
      name: "Held in a position",
      about: "Your arms, your legs, or all of you held just so, and put back when you move.",
      canEnforce: true,
      canLog: true,
      from: "BC+",
      settings: [
        { id: "full", kind: "choice", label: "All of you", def: "", options: FULL },
        { id: "upper", kind: "choice", label: "Arms", def: "", options: UPPER },
        { id: "lower", kind: "choice", label: "Legs", def: "Kneel", options: LOWER }
      ]
    }),
    B3({
      id: "body.poses",
      name: "Forbidden poses",
      about: "No changin' your pose by yourself, or not into these. Others can still pose you.",
      canEnforce: true,
      canLog: true,
      settings: [
        { id: "all", kind: "toggle", label: "No changin' your pose at all", def: false },
        { id: "poses", kind: "picks", label: "Not into these", def: [], options: POSES.map((p3) => ({ id: p3, label: poseLabel(p3) })) }
      ]
    }),
    B3({
      id: "body.slow",
      name: "Leave slowly",
      about: "You always leave a room slowly, whatever you wear, and it takes as long as it's set to.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "always", kind: "toggle", label: "Always slow, even with nothin' on", def: true }, { id: "secs", kind: "number", label: "Seconds it takes to leave", def: 10, min: 1, max: 600 }]
    }),
    B3({
      id: "body.orgasm",
      name: "Your orgasms",
      about: "What happens when you peak, whatever you're wearin'.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "mode", kind: "choice", label: "When you peak", def: "edge", options: [{ id: "edge", label: "edged: it never quite comes" }, { id: "ruin", label: "ruined" }, { id: "noresist", label: "you can't resist it" }] }]
    }),
    B3({ id: "body.secret", name: "Secret arousal", about: "You don't see your own arousal meter: it comes as a surprise.", canEnforce: false, canLog: false, settings: [] }),
    B3({
      id: "body.idle",
      name: "When you're idle",
      about: "Go quiet in a room too long and it shows. Bein' offline is never a break, only idle while you're here.",
      canEnforce: false,
      canLog: true,
      settings: [
        { id: "mins", kind: "number", label: "Minutes till you're idle", def: 5, min: 1, max: 120 },
        { id: "afk", kind: "toggle", label: "The AFK face", def: true },
        { id: "eyes", kind: "toggle", label: "Close your eyes", def: false },
        { id: "kneel", kind: "toggle", label: "Kneel down", def: false },
        { id: "reply", kind: "text", label: "Reply to whispers (blank: none)", def: "", maxLen: 150 }
      ]
    })
  ];
  register(...BODY);
  var override = 0;
  var unaided = (pose) => {
    override++;
    try {
      return typeof W.PoseCanChangeUnaided === "function" && !!W.PoseCanChangeUnaided(W.Player, pose);
    } catch (e3) {
      return false;
    } finally {
      override--;
    }
  };
  function put(pose) {
    if (!W.Player || !unaided(pose)) return false;
    try {
      W.PoseSetActive(W.Player, pose, true);
      if (typeof W.ChatRoomCharacterUpdate === "function" && W.CurrentScreen === "ChatRoom") W.ChatRoomCharacterUpdate(W.Player);
      return true;
    } catch (e3) {
      return false;
    }
  }
  var active = () => W.Player && Array.isArray(W.Player.ActivePose) ? W.Player.ActivePose : [];
  function poseBlocked(pose) {
    if (holds("body.kneel") && STANDING.includes(pose)) return "body.kneel";
    if (holds("body.poses") && (setting("body.poses", "all") || (setting("body.poses", "poses") || []).includes(pose))) return "body.poses";
    if (holds("body.hold")) {
      const f4 = setting("body.hold", "full"), u4 = setting("body.hold", "upper"), l3 = setting("body.hold", "lower");
      if (f4 && pose !== f4) return "body.hold";
      if (u4 && UPPER.some((o3) => o3.id === pose) && pose !== u4) return "body.hold";
      if (l3 && LOWER.some((o3) => o3.id === pose) && pose !== l3) return "body.hold";
    }
    return null;
  }
  var lastMove = Date.now();
  var idle = false;
  var saved = {};
  var replied = {};
  var moved = () => {
    lastMove = Date.now();
    if (idle) wake();
  };
  function wake() {
    idle = false;
    try {
      if ("emo" in saved) W.CharacterSetFacialExpression(W.Player, "Emoticon", saved.emo || null);
      if ("eyes" in saved) W.CharacterSetFacialExpression(W.Player, "Eyes", saved.eyes || null);
    } catch (e3) {
    }
    saved = {};
    replied = {};
  }
  function idleTick() {
    if (!holds("body.idle") || W.CurrentScreen !== "ChatRoom") {
      if (idle) wake();
      return;
    }
    if (!idle && Date.now() - lastMove > setting("body.idle", "mins") * 6e4) {
      idle = true;
      const ex2 = (typeof W.WardrobeGetExpression === "function" ? W.WardrobeGetExpression(W.Player) : {}) || {};
      if (setting("body.idle", "afk")) saved.emo = ex2.Emoticon;
      if (setting("body.idle", "eyes")) saved.eyes = ex2.Eyes;
      breach("body.idle", "", false);
    }
    if (!idle) return;
    const ex = (typeof W.WardrobeGetExpression === "function" ? W.WardrobeGetExpression(W.Player) : {}) || {};
    try {
      if ("emo" in saved && ex.Emoticon !== "Afk") W.CharacterSetFacialExpression(W.Player, "Emoticon", "Afk");
      if ("eyes" in saved && ex.Eyes !== "Closed") W.CharacterSetFacialExpression(W.Player, "Eyes", "Closed");
    } catch (e3) {
    }
    if (setting("body.idle", "kneel") && W.Player && typeof W.Player.IsKneeling === "function" && !W.Player.IsKneeling()) put("Kneel");
  }
  function bodyTick() {
    try {
      if (!W.Player || W.CurrentScreen !== "ChatRoom") return;
      if (enforced("body.kneel") && typeof W.Player.IsKneeling === "function" && !W.Player.IsKneeling() && put("Kneel")) breach("body.kneel", "Your Rule book puts you back on your knees.", true);
      if (enforced("body.hold")) {
        const want = [setting("body.hold", "full"), setting("body.hold", "upper"), setting("body.hold", "lower")].filter((x2) => x2);
        const missing2 = want.filter((p3) => !active().includes(p3));
        if (missing2.length && missing2.every((p3) => put(p3))) breach("body.hold", "Your Rule book puts you back how you're held.", true);
      }
      idleTick();
    } catch (e3) {
    }
  }
  var _idleFor = (ms) => {
    lastMove = Date.now() - ms;
  };
  function initBody(mod2) {
    const enforcedFn = enforced;
    try {
      mod2.hookFunction("PoseCanChangeUnaidedStatus", 0, (args, next2) => {
        const st2 = next2(args), [C4, pose] = args;
        if (override || !C4 || typeof C4.IsPlayer !== "function" || !C4.IsPlayer()) return st2;
        const id = poseBlocked(pose);
        return id && enforcedFn(id) ? Math.min(st2, 1) : st2;
      });
    } catch (e3) {
    }
    setInterval(bodyTick, 4e3);
    try {
      mod2.hookFunction("Player.IsSlow", 2, (args, next2) => holds("body.slow") && setting("body.slow", "always") ? true : next2(args));
    } catch (e3) {
    }
    try {
      mod2.hookFunction("ChatRoomMenuPerformAction", 2, (args, next2) => {
        if (!holds("body.slow") || args[0] !== "Exit") return next2(args);
        const before2 = Number(W.ChatRoomSlowtimer) || 0, r3 = next2(args);
        if (before2 === 0 && Number(W.ChatRoomSlowtimer) > 0) W.ChatRoomSlowtimer = (Number(W.CurrentTime) || Date.now()) + setting("body.slow", "secs") * 1e3;
        return r3;
      });
    } catch (e3) {
    }
    mod2.hookFunction("ServerSend", 1, (args, next2) => {
      const d3 = args[1];
      if (args[0] === "ChatRoomChat" && d3 && d3.Type === "Activity" && typeof d3.Content === "string" && holds("body.orgasm")) {
        if (d3.Content.startsWith("OrgasmFailPassive")) d3.Content = "OrgasmFailPassive0";
        else if (d3.Content.startsWith("OrgasmFailTimeout")) d3.Content = "OrgasmFailTimeout2";
        else if (d3.Content.startsWith("OrgasmFailResist")) d3.Content = "OrgasmFailResist2";
        else if (d3.Content.startsWith("OrgasmFailSurrender")) d3.Content = "OrgasmFailSurrender2";
      }
      return next2(args);
    });
    try {
      mod2.hookFunction("ActivityOrgasmPrepare", 5, (args, next2) => {
        const C4 = args[0];
        if (!C4 || typeof C4.IsPlayer !== "function" || !C4.IsPlayer() || !holds("body.orgasm")) return next2(args);
        const mode = setting("body.orgasm", "mode");
        if (mode === "edge") {
          if (C4.ArousalSettings) C4.ArousalSettings.Progress = 95;
          return;
        }
        if (mode === "ruin") {
          const keep5 = W.Player.Effect;
          W.Player.Effect = (keep5 || []).concat("DenialMode", "RuinOrgasms");
          try {
            return next2(args);
          } finally {
            W.Player.Effect = keep5;
          }
        }
        if (mode === "noresist") W.ActivityOrgasmGameResistCount = 496.5;
        return next2(args);
      });
    } catch (e3) {
    }
    try {
      mod2.hookFunction("DrawArousalMeter", 5, (args, next2) => args[0] && args[0].ID === 0 && holds("body.secret") ? void 0 : next2(args));
    } catch (e3) {
    }
    try {
      mod2.hookFunction("ChatRoomCharacterViewClickCharacter", 5, (args, next2) => {
        const [C4, x2, y3, z3] = args;
        if (C4 && C4.ID === 0 && holds("body.secret") && typeof W.MouseIn === "function") {
          if (!C4.ArousalZoom && W.MouseIn(x2 + 60 * z3, y3 + 400 * z3, 80 * z3, 100 * z3)) return;
          if (C4.ArousalZoom && W.MouseIn(x2 + 50 * z3, y3 + 200 * z3, 100 * z3, 500 * z3)) return;
        }
        return next2(args);
      });
    } catch (e3) {
    }
    for (const e3 of ["mousedown", "mousemove", "keypress", "touchstart"]) W.document.addEventListener(e3, moved, true);
    mod2.hookFunction("ChatRoomMessage", 8, (args, next2) => {
      const r3 = next2(args), d3 = args[0];
      try {
        const txt = idle && holds("body.idle") ? oneLine(setting("body.idle", "reply") || "", 150) : "";
        if (txt && d3 && d3.Type === "Whisper" && isMember(d3.Sender) && d3.Sender !== me() && Date.now() - (replied[d3.Sender] || 0) > 3e5 && typeof W.ChatRoomSendWhisper === "function") {
          replied[d3.Sender] = Date.now();
          sayAsDeed(() => W.ChatRoomSendWhisper(d3.Sender, "(" + txt + ")"));
        }
      } catch (e3) {
      }
      return r3;
    });
  }

  // deed/src/denial.ts
  var FARM_MAX = 240;
  var MAX_MINS2 = 7 * 24 * 60;
  var OFF = { on: false, by: 0, at: 0, until: 0, how: "edge", why: "" };
  function denial() {
    let d3 = {};
    try {
      d3 = JSON.parse(String(st().memo.deny || "{}")) || {};
    } catch (e3) {
      d3 = {};
    }
    if (!d3.on) return { ...OFF };
    return { on: true, by: Number(d3.by) || 0, at: Number(d3.at) || 0, until: Number(d3.until) || 0, how: d3.how === "ruin" ? "ruin" : "edge", why: oneLine(d3.why || "", 60) };
  }
  var keep = (d3) => {
    if (d3.on) st().memo.deny = JSON.stringify(d3);
    else delete st().memo.deny;
    save();
    changed();
  };
  var denied = () => {
    const d3 = denial();
    return d3.on && (!d3.until || now() < d3.until);
  };
  var farmMay = () => st().memo.denyFarm !== false;
  function setFarmMay(on2) {
    if (on2) delete st().memo.denyFarm;
    else st().memo.denyFarm = false;
    save();
    changed();
  }
  var span2 = (mins5) => mins5 >= 1440 && mins5 % 1440 === 0 ? mins5 / 1440 + " day" + (mins5 === 1440 ? "" : "s") : mins5 >= 60 && mins5 % 60 === 0 ? mins5 / 60 + " hour" + (mins5 === 60 ? "" : "s") : mins5 + " minute" + (mins5 === 1 ? "" : "s");
  var leftWords = (d3) => !d3.until ? "till it's switched off" : "for " + span2(Math.max(1, Math.ceil((d3.until - now()) / 6e4))) + " more";
  function denyOn(by, mins5, how, why, quiet2) {
    const m3 = Math.max(0, Math.min(MAX_MINS2, Math.round(Number(mins5) || 0)));
    const cur2 = denial(), t3 = now();
    const d3 = { on: true, by, at: t3, until: m3 ? t3 + m3 * 6e4 : 0, how, why: oneLine(why, 60) };
    if (by === BOT && cur2.on && (!cur2.until || cur2.until >= d3.until)) return "";
    keep(d3);
    const words2 = (how === "ruin" ? "ruined, every one" : "held on the edge") + ", " + leftWords(d3);
    if (quiet2) return "switches your denial on: no comin'. You're " + words2 + ".";
    note("\u{1F512} " + (by === BOT ? "The farm" : who(by)) + " switches your denial on" + (d3.why ? " (" + d3.why + ")" : "") + ": no comin'. You're " + words2 + ".");
    add(by, "order", (by === BOT ? "the farm" : nameOf(by)) + " switched denial on" + (d3.why ? " (" + d3.why + ")" : "") + ", " + leftWords(d3));
    return "switches your denial on: " + words2 + ".";
  }
  function denyOff(by, why, quiet2) {
    const cur2 = denial();
    if (!cur2.on) return false;
    keep({ ...OFF });
    if (quiet2) return true;
    note("\u{1F513} " + (by === me() ? "Your denial's over" : (by === BOT ? "The farm" : who(by)) + " switches your denial off") + (why ? " (" + why + ")" : "") + ". You may come again.");
    add(by, "order", (by === me() ? "denial ran out" : (by === BOT ? "the farm" : nameOf(by)) + " switched denial off") + (why ? " (" + why + ")" : ""));
    return true;
  }
  var letOnce = 0;
  function allowOne() {
    letOnce = Date.now();
  }
  function onDenyMsg(m3, mayFarm) {
    if (m3.type !== "deedDeny") return false;
    if (m3.from !== BOT || !farmMay() || !mayFarm() || m3.on !== true) return true;
    const mins5 = Math.max(5, Math.min(FARM_MAX, Math.round(Number(m3.mins) || 30)));
    denyOn(BOT, mins5, m3.how === "ruin" ? "ruin" : "edge", oneLine(m3.why, 60) || "the farm's conditioning");
    return true;
  }
  function denySafeword() {
    const d3 = denial();
    if (!d3.on || hardOn() && d3.by !== BOT) return false;
    keep({ ...OFF });
    add(me(), "order", "denial off: the safeword");
    return true;
  }
  function tick2() {
    const d3 = denial();
    if (d3.on && d3.until && now() >= d3.until) denyOff(me());
  }
  function initDenial(mod2) {
    try {
      mod2.hookFunction("ActivityOrgasmPrepare", 6, (args, next2) => {
        const C4 = args[0];
        if (!C4 || typeof C4.IsPlayer !== "function" || !C4.IsPlayer() || !denied()) return next2(args);
        if (letOnce && Date.now() - letOnce < 5e3) {
          letOnce = 0;
          return next2(args);
        }
        if (denial().how === "ruin") {
          const was = W.Player.Effect;
          W.Player.Effect = (was || []).concat("DenialMode", "RuinOrgasms");
          try {
            return next2(args);
          } finally {
            W.Player.Effect = was;
          }
        }
        if (C4.ArousalSettings) C4.ArousalSettings.Progress = 95;
        return void 0;
      });
    } catch (e3) {
    }
    setInterval(() => {
      try {
        tick2();
      } catch (e3) {
      }
    }, 5e3);
  }

  // deed/src/orders.ts
  var EYES = [["open", "Open", null], ["close", "Closed", "Closed"], ["up", "Look up", "Lewd"], ["down", "Look down", "Shy"]];
  var MOUTH = [["close", "Closed", null], ["open", "Open", "HalfOpen"], ["wide", "Open wide", "Moan"], ["tongue", "Tongue out", "Ahegao"], ["smile", "Smile", "Smirk"]];
  var EMOTICONS = [
    ["none", "None", null],
    ["afk", "AFK", "Afk"],
    ["whisper", "Whisper", "Whisper"],
    ["sleep", "Asleep", "Sleep"],
    ["hearts", "Hearts", "Hearts"],
    ["sweat", "Sweat drop", "Tear"],
    ["ear", "Listening", "Hearing"],
    ["question", "Question", "Confusion"],
    ["exclamation", "Exclamation", "Exclamation"],
    ["angry", "Annoyed", "Annoyed"],
    ["book", "Reading", "Read"],
    ["hand", "Hand up", "RaisedHand"],
    ["eye", "Watching", "Spectator"],
    ["thumbsdown", "Thumbs down", "ThumbsDown"],
    ["thumbsup", "Thumbs up", "ThumbsUp"],
    ["rope", "Love rope", "LoveRope"],
    ["gag", "Love gag", "LoveGag"],
    ["lock", "Love lock", "LoveLock"],
    ["wardrobe", "Wardrobe", "Wardrobe"],
    ["game", "Gaming", "Gaming"]
  ];
  var FARM_ROOM = "B&B Farm";
  var MAX_LINES = 30;
  var CELL_MAX = 60;
  var AWAY_MAX = 7 * 24 * 60;
  var ORDERS = [
    { id: "kneel", label: "Kneel", words: ["kneel", "kneel down", "knees"], pose: "Kneel", def: "lover", about: "Down on your knees." },
    { id: "stand", label: "Stand", words: ["stand", "stand up", "up"], pose: "BaseLower", def: "lover", about: "On your feet." },
    { id: "spread", label: "Kneel spread", words: ["spread", "kneel spread", "spread knees"], pose: "KneelingSpread", def: "key", about: "Knees apart." },
    { id: "fours", label: "All fours", words: ["fours", "allfours", "all fours", "crawl"], pose: "AllFours", def: "key", about: "Hands and knees." },
    { id: "back", label: "Hands behind your back", words: ["back", "hands back", "hands behind", "hands behind back"], pose: "BackBoxTie", def: "key", about: "Wrists together behind you." },
    { id: "up", label: "Hands up", words: ["hands up", "handsup", "arms up"], pose: "OverTheHead", def: "key", about: "Hands over your head." },
    { id: "come", label: "Come here", words: ["come", "come here", "heel"], def: "key", about: "On a map: get next to them within 90 seconds." },
    { id: "say", label: "Say a line", words: ["say"], def: "key", about: "Type out the line they give you and send it: nothin' else you say goes till you have (OOC does), and after 5 minutes your Deed says it for you." },
    { id: "beg", label: "Beg", words: ["beg"], def: "key", about: `Beg them (say or do somethin' with "please" in it), within 90 seconds.` },
    { id: "thank", label: "Thank them", words: ["thank", "thank me", "thanks"], def: "lover", about: 'Say "thank you", within 90 seconds.' },
    { id: "armsdown", label: "Arms down", words: ["arms down", "armsdown", "relax"], pose: "BaseUpper", def: "lover", about: "Arms relaxed at your sides." },
    { id: "yoked", label: "Arms spread", words: ["arms spread", "yoked", "spread arms"], pose: "Yoked", def: "key", about: "Hands out to the sides." },
    { id: "elbows", label: "Elbows behind", words: ["elbows", "arms elbows"], pose: "BackElbowTouch", def: "key", about: "Elbows together behind your back." },
    { id: "wrists", label: "Wrists behind", words: ["wrists", "arms wrists"], pose: "BackCuffs", def: "key", about: "Wrists together behind your back." },
    { id: "legsclosed", label: "Legs together", words: ["legs together", "legs close", "legsclosed", "legs closed"], pose: "LegsClosed", def: "key", about: "Standin' with your legs pressed together." },
    { id: "eyes", label: "Eyes", words: ["eyes"], def: "lover", group: "face", about: "Open, closed, lookin' up or down. You can move them again yourself." },
    { id: "mouth", label: "Mouth", words: ["mouth"], def: "lover", group: "face", about: "Closed, open, wide, tongue out, or a smile. You can change it again yourself." },
    { id: "emoticon", label: "Emoticon", words: ["emoticon"], def: "key", group: "face", about: "The little picture over your head." },
    { id: "saynow", label: "Say it now", words: ["saynow", "forcesay", "say now"], def: "key", group: "speech", about: "The line they give you is said out loud, right now, by your Deed." },
    { id: "lines", label: "Write lines", words: ["lines"], def: "key", group: "speech", about: "Type their sentence so many times (up to " + MAX_LINES + "): nothin' else you say goes till you're done (OOC does). A minute a line, then it's missed." },
    { id: "edge", label: "Edge", words: ["edge"], def: "key", group: "arousal", about: "Your arousal right up to the edge." },
    { id: "climax", label: "Make them come", words: ["climax", "cum", "orgasm forced", "orgasm"], def: "key", group: "arousal", about: "An orgasm you can't hold back." },
    { id: "ruin", label: "Ruin it", words: ["ruin", "orgasm ruined", "ruined"], def: "key", group: "arousal", about: "Right to the edge, and ruined." },
    { id: "calm", label: "Calm down", words: ["calm", "calm down", "orgasm stop"], def: "key", group: "arousal", about: "Your arousal back to nothin'." },
    { id: "arousal", label: "Set arousal", words: ["arousal"], def: "key", group: "arousal", about: "Your meter set where they say (100 is an orgasm)." },
    // (Jan 2, 2027) the denial switch (denial.ts): the farm's conditioning may switch it on too, if the farm may give it
    { id: "deny", label: "Denial on", words: ["deny", "denial on", "deny on"], def: "key", group: "arousal", about: "No comin': held on the edge (or ruined) till it's switched off, or for so long." },
    { id: "undeny", label: "Denial off", words: ["undeny", "denial off", "deny off"], def: "key", group: "arousal", about: "Your denial switched off: you may come again." },
    { id: "goto", label: "Go to a room", words: ["goto", "go to", "goandwait"], def: "owner", group: "rooms", about: "Off to the room they name, and wait there. If it isn't there, it's made: private, with you and them as its admins." },
    { id: "cell", label: "The cell", words: ["cell"], def: "off", group: "timeout", about: "The club's isolation cell, up to an hour. Nothin' gets you out before the time's up, not even your safeword: it's the game's own." },
    { id: "asylum", label: "The asylum", words: ["asylum"], def: "off", group: "timeout", about: "Locked in the asylum, up to a week (its chat rooms still work, and so does your safeword there)." },
    { id: "keys", label: "Keys away", words: ["keys", "keydeposit", "keys away"], def: "owner", group: "timeout", about: "Every key you have locked away, up to a week: you can't unlock a thing." },
    { id: "timeleft", label: "Time left", words: ["timeleft", "time left"], def: "key", group: "timeout", about: "How long's left in the asylum, on your keys, and of GGTS." },
    { id: "drinks", label: "Serve drinks", words: ["drinks", "servedrinks", "serve drinks"], def: "off", group: "timeout", about: "Off to the maids' quarters to serve drinks (you need to be a maid, and able to walk and talk)." }
  ];
  var byId2 = (id) => ORDERS.find((o3) => o3.id === id);
  var WAIT_MS = 9e4;
  var SAY_MS = 3e5;
  var GAP_MS = 1e4;
  var GIVE_FROM = ["farm", "owner", "key", "staff", "lover", "mistress", "white", "friend", "public", "off"];
  var minOf = (id) => st().orders[id] || (byId2(id) || { def: "owner" }).def;
  var groupOf = (d3) => d3.group || (d3.pose ? "body" : d3.id === "say" || d3.id === "beg" || d3.id === "thank" ? "speech" : "body");
  var ORDER_RULE = {
    id: "social.orders",
    group: "social",
    from: "BCX",
    name: "Obey orders",
    canEnforce: false,
    canLog: true,
    settings: [],
    about: "A whispered order you miss (somethin' you were to do within 90 seconds and didn't) counts as breakin' this. Who may give which is on your Orders page."
  };
  register(ORDER_RULE);
  function mayOrder(mn, id) {
    const m3 = minOf(id), r3 = rankOf(mn);
    if (m3 === "off" || r3 === "blocked" || r3 === "self" || mn === me()) return false;
    return ix(r3) <= ix(m3);
  }
  var pend = null;
  var last = {};
  var pending = () => pend;
  function answer2(to, deed, o3, ok, why, tell) {
    if (deed) {
      sendTo(to, "deedOrderSaid", { o: o3, ok, why });
      return;
    }
    if (ok && !tell || !here(to) || typeof W.ChatRoomSendWhisper !== "function") return;
    try {
      sayAsDeed(() => {
        W.ChatRoomSendWhisper(to, "(" + why + ")");
      });
    } catch (e3) {
    }
  }
  var label = (o3) => (byId2(o3) || { label: o3 }).label.toLowerCase();
  function give(from, o3, text, deed, n3) {
    const d3 = byId2(o3);
    if (!d3) return "nosuch";
    const id = d3.id, t3 = now();
    if (!isMember(from) || !here(from)) return "away";
    if (!mayOrder(from, id)) {
      answer2(from, deed, id, false, myNick2() + "'s Deed: you may not give her that order.");
      return "may";
    }
    if (Date.now() - (last[from] || 0) < GAP_MS) {
      answer2(from, deed, id, false, myNick2() + "'s Deed: one order at a time, a few seconds apart.");
      return "soon";
    }
    last[from] = Date.now();
    const line = oneLine(text, 150);
    if (id === "say" && !line) {
      answer2(from, deed, id, false, myNick2() + `'s Deed: say what? "!say" and the line.`);
      return "noline";
    }
    if (d3.pose) {
      const rule = poseBlocked(d3.pose);
      if (rule) {
        answer2(from, deed, id, false, myNick2() + "'s Rule book won't let her: " + label(id) + ".");
        return "rule";
      }
      if (!put(d3.pose)) {
        answer2(from, deed, id, false, myNick2() + " can't, the way she's tied: " + label(id) + ".");
        return "cant";
      }
      note("\u{1F42E} " + who(from) + " orders you: " + d3.label.toLowerCase() + ". Done.");
      add(from, "order", nameOf(from) + " ordered: " + label(id) + " (done)");
      bump("orders");
      answer2(from, deed, id, true, "");
      return "";
    }
    const q2 = doNow(d3, from, text, n3);
    if (q2) {
      if (!q2.ok) {
        answer2(from, deed, id, false, myNick2() + q2.why);
        return q2.key;
      }
      note("\u{1F42E} " + who(from) + " " + q2.said);
      add(from, "order", nameOf(from) + " ordered: " + q2.log + " (done)");
      bump("orders");
      answer2(from, deed, id, true, q2.reply || "", !!q2.reply);
      if (q2.then) setTimeout(q2.then, 600);
      changed();
      return "";
    }
    if (id === "come" && !onMap()) {
      answer2(from, deed, id, false, myNick2() + `'s Deed: "come here" is for map rooms.`);
      return "nomap";
    }
    if (pend && pend.until > t3) {
      answer2(from, deed, id, false, myNick2() + " has an order waitin' already (" + label(pend.o) + ").");
      return "busy";
    }
    if (id === "lines") {
      const k3 = Math.round(Number(n3) || 0), s3 = oneLine(text, 120);
      if (!s3 || k3 < 1 || k3 > MAX_LINES) {
        answer2(from, deed, id, false, myNick2() + "'s Deed: lines take a sentence and how many times (1 to " + MAX_LINES + '): "!lines 10 I obey".');
        return "noline";
      }
      pend = { o: id, by: from, text: s3, until: t3 + k3 * 6e4, deed, n: k3, of: k3 };
      note("\u{1F42E} " + who(from) + " sets you lines: \u201C" + s3 + "\u201D, " + k3 + " time" + (k3 === 1 ? "" : "s") + ". Type it out and send it, once a line: nothin' else you say goes till you're done (OOC in brackets does). You've " + k3 + " minute" + (k3 === 1 ? "" : "s") + ".");
      answer2(from, deed, id, true, "");
      changed();
      return "";
    }
    pend = { o: id, by: from, text: line, until: t3 + (id === "say" ? SAY_MS : WAIT_MS), deed };
    note("\u{1F42E} " + who(from) + " orders you: " + (id === "say" ? "say \u201C" + line + "\u201D. Type it out and send it: nothin' else you say goes till you have (OOC in brackets does). In 5 minutes your Deed says it for you." : (id === "come" ? "come here, to them" : id === "beg" ? "beg" : "thank them") + ". You've 90 seconds."));
    answer2(from, deed, id, true, "");
    changed();
    return "";
  }
  var G2 = () => W;
  var pick2 = (list3, word) => {
    const w3 = String(word || "").toLowerCase().trim();
    return list3.find((x2) => x2[0] === w3 || x2[1].toLowerCase() === w3 || (x2[2] || "").toLowerCase() === w3);
  };
  function face(group, expr) {
    if (!W.Player || typeof W.CharacterSetFacialExpression !== "function") return false;
    try {
      W.CharacterSetFacialExpression(W.Player, group, expr);
      return true;
    } catch (e3) {
      return false;
    }
  }
  var ar = () => W.Player && W.Player.ArousalSettings || null;
  var meterOn = () => {
    const a3 = ar();
    return !!a3 && ["Manual", "Hybrid", "Automatic"].includes(String(a3.Active));
  };
  function setMeter(v3) {
    if (typeof G2().ActivitySetArousal === "function") G2().ActivitySetArousal(W.Player, v3);
    else ar().Progress = v3;
  }
  function comeNow(ruined) {
    setMeter(99);
    if (typeof G2().ActivityOrgasmPrepare !== "function") return;
    if (!ruined) {
      W.ActivityOrgasmGameResistCount = 496.5;
      G2().ActivityOrgasmPrepare(W.Player);
      return;
    }
    const P4 = W.Player, keep5 = P4.Effect;
    P4.Effect = (keep5 || []).concat("DenialMode", "RuinOrgasms");
    try {
      G2().ActivityOrgasmPrepare(W.Player, true);
    } finally {
      P4.Effect = keep5;
    }
  }
  function minutesIn(text, n3) {
    if (Number(n3) > 0) return Math.round(Number(n3));
    const s3 = String(text || "").toLowerCase().replace(/\s+/g, "");
    if (/^\d+$/.test(s3)) return parseInt(s3, 10);
    let m3 = 0, any = false;
    for (const [, v3, u4] of s3.matchAll(/(\d+)(d|h|m)/g)) {
      any = true;
      m3 += parseInt(v3, 10) * (u4 === "d" ? 1440 : u4 === "h" ? 60 : 1);
    }
    return any ? m3 : 0;
  }
  var span3 = (mins5) => mins5 === 60 ? "an hour" : mins5 === 1440 ? "a day" : mins5 === 10080 ? "a week" : mins5 >= 1440 && mins5 % 1440 === 0 ? mins5 / 1440 + " day" + (mins5 === 1440 ? "" : "s") : mins5 >= 60 && mins5 % 60 === 0 ? mins5 / 60 + " hour" + (mins5 === 60 ? "" : "s") : mins5 + " minute" + (mins5 === 1 ? "" : "s");
  var clockNow = () => Number(W.CurrentTime) || Date.now();
  var logV = (name, group) => {
    try {
      return Number(G2().LogValue(name, group)) || 0;
    } catch (e3) {
      return 0;
    }
  };
  function tellRoom2(text) {
    if (!W.ChatRoomData || typeof W.ServerSend !== "function") return;
    sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
  }
  function outOfRoom() {
    try {
      if (typeof W.ChatRoomLeave === "function") W.ChatRoomLeave(true);
    } catch (e3) {
    }
    try {
      if (typeof G2().CharacterDeleteAllOnline === "function") G2().CharacterDeleteAllOnline();
    } catch (e3) {
    }
  }
  function keepLock(k3, until) {
    let o3 = {};
    try {
      o3 = JSON.parse(String(st().memo.olocks || "{}")) || {};
    } catch (e3) {
      o3 = {};
    }
    o3[k3] = until;
    st().memo.olocks = JSON.stringify(o3);
    save();
  }
  var MAKE_OK = /^[A-Za-z0-9 '&.-]{1,20}$/;
  async function goRoom(room2, space, make, admin) {
    const bg = String(W.ChatRoomData && W.ChatRoomData.Background || "MainHall"), lang = String(W.ChatRoomData && W.ChatRoomData.Language || "EN");
    outOfRoom();
    try {
      if (typeof W.ChatSearchStart === "function") await W.ChatSearchStart(space, ["Room", "MainHall"], { Background: "Introduction" });
    } catch (e3) {
    }
    let res = null;
    try {
      if (typeof W.ServerRoomJoin === "function") res = await W.ServerRoomJoin(room2);
      else W.ServerSend("ChatRoomJoin", { Name: room2 });
    } catch (e3) {
      res = null;
    }
    const err = res && res.error ? String(res.error.message || res.error) : "";
    if (err && make && /cannotfind|notfound|not found|exist/i.test(err) && MAKE_OK.test(room2) && typeof W.ServerSend === "function") {
      W.ServerSend("ChatRoomCreate", { Name: room2, Description: "", Background: bg, Visibility: ["Admin"], Access: ["All"], Space: space, Game: "", Admin: [me(), admin], Ban: [], Limit: 10, BlockCategory: [], Language: lang });
      W.ServerSend("ChatRoomJoin", { Name: room2 });
    }
  }
  function doNow(d3, from, text, n3) {
    const id = d3.id, arg = oneLine(text, 150), no = (key, why) => ({ ok: false, key, why });
    const P4 = W.Player;
    if (id === "eyes" || id === "mouth" || id === "emoticon") {
      const list3 = id === "eyes" ? EYES : id === "mouth" ? MOUTH : EMOTICONS, x2 = pick2(list3, arg);
      if (!x2) return no("noarg", "'s Deed: " + id + " takes one of " + list3.map((y3) => y3[0]).join(", ") + ".");
      if (!face(id === "eyes" ? "Eyes" : id === "mouth" ? "Mouth" : "Emoticon", x2[2])) return no("cant", " can't, just now: " + id + ".");
      const words2 = id === "eyes" ? x2[0] === "open" ? "opens your eyes" : x2[0] === "close" ? "closes your eyes" : "has you " + x2[1].toLowerCase() : id === "mouth" ? x2[0] === "close" ? "closes your mouth" : x2[0] === "smile" ? "makes you smile" : "has your mouth " + x2[1].toLowerCase() : "sets your emoticon: " + x2[1].toLowerCase();
      return { ok: true, said: words2 + ".", log: id + " " + x2[1].toLowerCase() };
    }
    if (id === "saynow") {
      if (!arg) return no("noline", `'s Deed: say what? "!saynow" and the line.`);
      if (!W.ChatRoomData || typeof W.ServerSend !== "function") return no("cant", " isn't in a room to say it.");
      return { ok: true, said: "has you say \u201C" + arg + "\u201D, out loud.", log: "say it now \u201C" + arg + "\u201D", then: () => {
        sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: arg, Type: "Chat" }));
      } };
    }
    if (id === "undeny") return denyOff(from, "", true) ? { ok: true, said: "switches your denial off. You may come again.", log: "denial off" } : no("none", "'s denial isn't on.");
    if (id === "deny") {
      const ruin = /\bruin(ed|s)?\b/i.test(arg), mins5 = minutesIn(arg.replace(/\b(ruin(ed|s)?|edge|on)\b/gi, "").trim(), n3);
      if (mins5 > MAX_MINS2) return no("noarg", "'s Deed: denial's a week at most with a time on it (no time: till it's switched off).");
      return { ok: true, said: denyOn(from, mins5, ruin ? "ruin" : "edge", "", true), log: "denial on" + (ruin ? ", ruined" : "") + (mins5 ? " for " + span3(mins5) : " till switched off") };
    }
    if (d3.group === "arousal") {
      if (!meterOn()) return no("nometer", "'s arousal meter isn't on.");
      if ((id === "climax" || id === "ruin" || id === "arousal" && Number(n3) >= 100) && denied()) {
        if (!mayOrder(from, "undeny")) return no("denied", "'s denial is on, and liftin' it isn't yours.");
        allowOne();
      }
      if ((id === "climax" || id === "ruin" || id === "arousal" && Number(n3) >= 100) && holds("body.orgasm") && setting("body.orgasm", "mode") === "edge") return no("rule", "'s Rule book keeps her on the edge.");
      if (id !== "calm" && ar().OrgasmTimer) return no("busy", " is already comin'.");
      if (id === "edge") {
        setMeter(95);
        return { ok: true, said: "takes you right to the edge.", log: "edge" };
      }
      if (id === "climax") {
        comeNow(false);
        return { ok: true, said: "makes you come.", log: "make them come" };
      }
      if (id === "ruin") {
        comeNow(true);
        return { ok: true, said: "ruins your orgasm.", log: "ruin it" };
      }
      if (id === "calm") {
        if (ar().OrgasmTimer) G2().ActivityOrgasmRuined = true;
        else setMeter(0);
        return { ok: true, said: "calms you right down.", log: "calm down" };
      }
      const v3 = Math.round(Number(n3) >= 0 && String(n3) !== "" && n3 != null ? Number(n3) : parseFloat(arg));
      if (!(v3 >= 0 && v3 <= 100)) return no("noarg", "'s Deed: arousal takes a number, 0 to 100.");
      if (v3 >= 100) {
        comeNow(false);
        return { ok: true, said: "makes you come.", log: "arousal 100" };
      }
      setMeter(v3);
      return { ok: true, said: "sets your arousal at " + v3 + ".", log: "arousal " + v3 };
    }
    if (id === "goto") {
      const room2 = oneLine(arg.replace(/^\+\s*/, ""), 30), make = Number(n3) === 1 || /^\+/.test(arg);
      if (!room2) return no("noroom", `'s Deed: which room? "!goto" and its name.`);
      if (W.ChatRoomData && String(W.ChatRoomData.Name || "").toLowerCase() === room2.toLowerCase()) return no("there", " is in that room already.");
      if (!mayEnter(room2)) return no("rule", "'s Rule book won't let her into that room.");
      const space = room2.toLowerCase() === FARM_ROOM.toLowerCase() ? "X" : String((W.ChatRoomData && W.ChatRoomData.Space) ?? "X");
      tellRoom2(myNick2() + " is sent off to \u201C" + room2 + "\u201D by " + nameOf(from) + ".");
      return { ok: true, said: "sends you to \u201C" + room2 + "\u201D" + (make ? " (made, private, if it isn't there)" : "") + ". Off you go.", log: "go to \u201C" + room2 + "\u201D", then: () => {
        void goRoom(room2, space, make, from);
      } };
    }
    if (id === "cell" || id === "asylum" || id === "keys") {
      const game = id === "cell" ? "CellLock" : "LogAdd";
      if (typeof G2()[game] !== "function" || typeof G2().LogAdd !== "function") return no("cant", "'s game can't do that.");
      if (/^(cancel|out|back|free|stop)$/i.test(arg) && id !== "cell") {
        try {
          G2().LogDelete(id === "asylum" ? "Committed" : "KeyDeposit", id === "asylum" ? "Asylum" : "Cell", true);
        } catch (e3) {
        }
        return { ok: true, said: id === "asylum" ? "lets you out of the asylum." : "gives your keys back.", log: id === "asylum" ? "out of the asylum" : "keys back" };
      }
      const max = id === "cell" ? CELL_MAX : AWAY_MAX, mins5 = minutesIn(arg, n3);
      if (!(mins5 >= 1 && mins5 <= max)) return no("noarg", "'s Deed: how long? 1 minute to " + span3(max) + ".");
      const until = clockNow() + mins5 * 6e4;
      if (id === "keys") {
        G2().LogAdd("KeyDeposit", "Cell", until, true);
        keepLock("keys", until);
        tellRoom2("A nurse takes every key " + myNick2() + " has, for " + span3(mins5) + ", on " + nameOf(from) + "'s word.");
        return { ok: true, said: "has every key you hold locked away, for " + span3(mins5) + ".", log: "keys away for " + span3(mins5) };
      }
      if (!W.ChatRoomData) return no("cant", " isn't in a room just now.");
      if (id === "cell") {
        keepLock("cell", until);
        tellRoom2("Two maids grab " + myNick2() + " and lock her in a timer cell for " + span3(mins5) + ", on " + nameOf(from) + "'s word.");
        return { ok: true, said: "has the maids lock you in the cell, for " + span3(mins5) + ".", log: "the cell for " + span3(mins5), then: () => {
          outOfRoom();
          try {
            G2().CellLock(mins5);
          } catch (e3) {
          }
        } };
      }
      keepLock("asylum", until);
      tellRoom2("Two nurses take " + myNick2() + " away to the asylum for " + span3(mins5) + ", on " + nameOf(from) + "'s word.");
      return {
        ok: true,
        said: "has the nurses lock you in the asylum, for " + span3(mins5) + ".",
        log: "the asylum for " + span3(mins5),
        then: () => {
          G2().LogAdd("Committed", "Asylum", until, true);
          outOfRoom();
          try {
            G2().CommonSetScreen("Room", "AsylumEntrance");
          } catch (e3) {
          }
        }
      };
    }
    if (id === "timeleft") {
      const t0 = clockNow(), bits = [];
      const a3 = logV("Committed", "Asylum"), k3 = logV("KeyDeposit", "Cell"), g2 = logV("ForceGGTS", "Asylum");
      if (a3 > t0) bits.push("the asylum: " + span3(Math.ceil((a3 - t0) / 6e4)));
      if (k3 > t0) bits.push("keys back in " + span3(Math.ceil((k3 - t0) / 6e4)));
      if (g2 > 0) bits.push("GGTS still to do: " + span3(Math.ceil(g2 / 6e4)));
      const say2 = myNick2() + ": " + (bits.length ? bits.join("; ") : "nothin' left on any of it") + ".";
      return { ok: true, said: "asks how long's left. They're told.", log: "time left", reply: say2 };
    }
    if (id === "drinks") {
      if (typeof G2().ReputationGet !== "function" || G2().ReputationGet("Maid") < 1) return no("cant", " isn't one of the maids.");
      if (!P4 || typeof P4.CanWalk === "function" && !P4.CanWalk() || typeof P4.CanTalk === "function" && !P4.CanTalk()) return no("cant", " can't walk and talk just now.");
      if (!W.ChatRoomData) return no("cant", " isn't in a room just now.");
      tellRoom2("Two maids take " + myNick2() + " off to their quarters to serve drinks, on " + nameOf(from) + "'s word.");
      return { ok: true, said: "sends you to serve drinks for the maids.", log: "serve drinks", then: () => {
        try {
          if (typeof W.PoseSetActive === "function") W.PoseSetActive(W.Player, null);
          outOfRoom();
          G2().CommonSetScreen("Room", "MaidQuarters");
          const M = G2().MaidQuartersMaid;
          if (M) {
            G2().CharacterSetCurrent(M);
            M.CurrentDialog = "(Two maids grab you and escort you to their quarters. Another maid addresses you.) " + nameOf(from) + " sent you here to work.";
            M.Stage = "205";
            G2().MaidQuartersOnlineDrinkFromOwner = true;
          }
        } catch (e3) {
        }
      } };
    }
    return null;
  }
  function locksSafeword() {
    let o3 = {};
    try {
      o3 = JSON.parse(String(st().memo.olocks || "{}")) || {};
    } catch (e3) {
      o3 = {};
    }
    let n3 = 0;
    const off = (k3, name, group) => {
      if (!o3[k3]) return;
      if (logV(name, group) === o3[k3]) {
        try {
          G2().LogDelete(name, group, true);
          n3++;
        } catch (e3) {
        }
      }
    };
    off("asylum", "Committed", "Asylum");
    off("keys", "KeyDeposit", "Cell");
    off("cell", "Locked", "Cell");
    if (st().memo.olocks) {
      delete st().memo.olocks;
      save();
    }
    return n3;
  }
  function done() {
    if (!pend) return;
    const p3 = pend;
    pend = null;
    note("\u{1F42E} Order done: " + label(p3.o) + ".");
    add(p3.by, "order", nameOf(p3.by) + " ordered: " + label(p3.o) + (p3.o === "say" || p3.o === "lines" ? " \u201C" + p3.text + "\u201D" + (p3.o === "lines" ? " \xD7" + p3.of : "") : "") + " (done)");
    bump("orders");
    if (p3.deed) sendTo(p3.by, "deedOrderDone", { o: p3.o, ok: true });
    changed();
  }
  function missed2() {
    if (!pend) return;
    const p3 = pend;
    pend = null;
    const forced = p3.o === "say" && sayFor(p3.text);
    note("\u{1F42E} " + (forced ? "Five minutes, and not said: your Deed said it for you, out loud. It counts as missed (" + nameOf(p3.by) + ")." : p3.o === "lines" ? "Time's up on your lines from " + nameOf(p3.by) + ": " + p3.n + " of " + p3.of + " still to write. It counts as missed." : "You missed your order from " + nameOf(p3.by) + ": " + label(p3.o) + "."));
    add(p3.by, "order", nameOf(p3.by) + " ordered: " + label(p3.o) + (p3.o === "say" || p3.o === "lines" ? " \u201C" + p3.text + "\u201D" + (p3.o === "lines" ? " \xD7" + p3.of : "") : "") + (forced ? " (missed: said for her)" : p3.o === "lines" ? " (missed: " + p3.n + " left)" : " (missed)"));
    bump("ordersMissed");
    if (holds(ORDER_RULE.id)) breach(ORDER_RULE.id, "missed an order from " + nameOf(p3.by) + ": " + label(p3.o), false);
    if (p3.deed) sendTo(p3.by, "deedOrderDone", { o: p3.o, ok: false });
    else answer2(p3.by, false, p3.o, false, myNick2() + " missed your order: " + label(p3.o) + ".");
    changed();
  }
  function sayFor(line) {
    if (!line || typeof W.ServerSend !== "function" || !W.ChatRoomData) return false;
    try {
      sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: line, Type: "Chat" }));
      return true;
    } catch (e3) {
      return false;
    }
  }
  function sayHold(type, msg, target) {
    const p3 = pend;
    if (!p3 || p3.o !== "say" && p3.o !== "lines" || p3.until < now()) return null;
    if (type === "Whisper" && reachable(target)) return null;
    const said3 = spoken(msg);
    if (/^\s*\?/.test(said3)) return null;
    if ((type !== "Whisper" || target === p3.by) && squash(said3).includes(squash(p3.text))) return null;
    return p3.o === "lines" ? "your lines first: \u201C" + p3.text + "\u201D, " + p3.n + " more (OOC in brackets still goes)" : "say your order first: \u201C" + p3.text + "\u201D (OOC in brackets still goes)";
  }
  var squash = (s3) => String(s3 || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  function heard2(type, msg, target) {
    if (!pend || pend.o === "come" || pend.until < now()) return;
    if (type === "Whisper" && target !== pend.by) return;
    const s3 = squash(msg);
    if (pend.o === "lines") {
      if (s3 !== squash(pend.text)) return;
      pend.n = (pend.n || 1) - 1;
      if (pend.n <= 0) {
        done();
        return;
      }
      note("\u270D\uFE0F " + (pend.of - pend.n) + " of " + pend.of + ".");
      changed();
      return;
    }
    if (pend.o === "say" ? s3.includes(squash(pend.text)) : pend.o === "beg" ? /\bplease\b/.test(s3) : /\bthank(s| you|ing)?\b/.test(s3)) done();
  }
  var posOf = (c3) => {
    const m3 = c3 ? c3.MapData : void 0, p3 = m3 && m3.Pos;
    return p3 && typeof p3.X === "number" && typeof p3.Y === "number" ? { X: p3.X, Y: p3.Y } : null;
  };
  function onMap() {
    const m3 = W.ChatRoomData && W.ChatRoomData.MapData;
    return !!m3 && typeof m3.Type === "string" && m3.Type !== "Never";
  }
  function orderTick() {
    if (!pend) return;
    if (!here(pend.by)) {
      note("\u{1F42E} " + nameOf(pend.by) + " left: your order's dropped.");
      pend = null;
      changed();
      return;
    }
    if (pend.o === "come") {
      const a3 = posOf(W.Player), b2 = posOf(roomChar(pend.by));
      if (a3 && b2 && Math.max(Math.abs(a3.X - b2.X), Math.abs(a3.Y - b2.Y)) <= 1) {
        done();
        return;
      }
    }
    if (now() > pend.until) missed2();
  }
  function resetGaps() {
    for (const k3 of Object.keys(last)) delete last[Number(k3)];
  }
  function ordersSafeword() {
    if (!pend) return false;
    pend = null;
    changed();
    return true;
  }
  var myNick2 = () => {
    const P4 = W.Player || {};
    return String(P4.Nickname || P4.Name || "She").slice(0, 30);
  };
  function setOrder(by, o3, min) {
    const d3 = byId2(o3);
    if (!d3) return "There's no such order.";
    if (min !== "off" && (!isRank(min) || min === "self" || min === "blocked")) return "That isn't a place.";
    if (!may(by, "orders")) return "That isn't yours to change.";
    if (by !== me() && min !== "off" && ix(min) < ix(rankOf(by))) return "Nobody sets an order higher than their own place.";
    st().orders[d3.id] = min;
    add(by, "order", (by === me() ? "" : nameOf(by) + " says ") + label(d3.id) + (min === "off" ? ": nobody may give it" : ": " + UP_FROM[min].toLowerCase()));
    if (by !== me()) note("\u{1F42E} " + who(by) + " changed who may order you to " + label(d3.id) + (min === "off" ? ": nobody now." : ": " + UP_FROM[min].toLowerCase() + "."));
    save();
    changed();
    return "";
  }
  function ordersFor(mn) {
    const out = { list: orderList(mn).filter((x2) => x2.may || may(mn, "orders")), set: may(mn, "orders") };
    if (mayOrder(mn, "deny") || mayOrder(mn, "undeny")) {
      const d3 = denial();
      out.deny = { on: denied(), until: d3.on ? d3.until : 0, how: d3.how, by: d3.on ? d3.by : 0 };
    }
    return out;
  }
  function orderList(mn) {
    return ORDERS.map((d3) => ({ id: d3.id, label: d3.label, min: minOf(d3.id), may: mayOrder(mn, d3.id) }));
  }
  var theirs11 = {};
  var asked3 = {};
  var theirOrders = (mn) => theirs11[mn] || null;
  function askOrders(mn) {
    asked3[mn] = Date.now();
    return sendTo(mn, "deedOrdersAsk", {});
  }
  function sendOrder(mn, o3, text, n3) {
    return sendTo(mn, "deedOrder", { o: o3, text: oneLine(text || "", 150), ...typeof n3 === "number" ? { n: n3 } : {} });
  }
  function sendOrderSet(mn, o3, min) {
    return sendTo(mn, "deedOrderSet", { o: o3, min });
  }
  var heardBack = null;
  var lastAnswer = () => heardBack;
  function onOrderMsg(m3) {
    if (m3.type === "deedOrder") {
      give(m3.from, String(m3.o || ""), String(m3.text || ""), true, typeof m3.n === "number" && isFinite(m3.n) ? m3.n : void 0);
      return true;
    }
    if (m3.type === "deedOrdersAsk") {
      if (rankOf(m3.from) === "blocked") return true;
      sendTo(m3.from, "deedOrders", ordersFor(m3.from));
      return true;
    }
    if (m3.type === "deedOrderSet") {
      const w3 = setOrder(m3.from, String(m3.o || ""), String(m3.min || ""));
      sendTo(m3.from, "deedOrderSaid", { o: String(m3.o || ""), ok: !w3, why: w3 });
      if (!w3) sendTo(m3.from, "deedOrders", ordersFor(m3.from));
      return true;
    }
    if (m3.type === "deedOrders") {
      if (!asked3[m3.from] || Date.now() - asked3[m3.from] > 12e4) return true;
      const list3 = (Array.isArray(m3.list) ? m3.list : []).slice(0, 60).map((x2) => {
        const o3 = x2 && typeof x2 === "object" ? x2 : {};
        return { id: oneLine(o3.id, 10), label: oneLine(o3.label, 40), may: o3.may === true, min: oneLine(o3.min, 10) };
      }).filter((x2) => byId2(x2.id));
      const dn = m3.deny && typeof m3.deny === "object" ? m3.deny : null;
      theirs11[m3.from] = { at: Date.now(), list: list3, set: m3.set === true, ...dn ? { deny: { on: dn.on === true, until: Number(dn.until) || 0, how: dn.how === "ruin" ? "ruin" : "edge", by: Number(dn.by) || 0 } } : {} };
      changed();
      return true;
    }
    if (m3.type === "deedOrderSaid" || m3.type === "deedOrderDone") {
      heardBack = { from: m3.from, o: oneLine(m3.o, 10), ok: m3.ok === true, why: oneLine(m3.why, 200), done: m3.type === "deedOrderDone" };
      changed();
      return true;
    }
    return false;
  }
  var ARMS = { down: "armsdown", relax: "armsdown", spread: "yoked", up: "up", back: "back", elbows: "elbows", wrists: "wrists" };
  var LEGS = { normal: "stand", stand: "stand", up: "stand", kneel: "kneel", kneelspread: "spread", spread: "spread", close: "legsclosed", closed: "legsclosed", together: "legsclosed", fours: "fours", allfours: "fours" };
  function readWhisper(text) {
    const t3 = String(text || "").trim();
    if (t3[0] !== "!") return null;
    const body = t3.slice(1).trim(), low = body.toLowerCase().replace(/\s+/g, " ").replace(/[!.]+$/, "");
    const head = low.split(" ")[0], rest = body.slice(body.toLowerCase().indexOf(head) + head.length).trim(), restLow = rest.toLowerCase();
    if (head === "say") return { o: "say", text: rest };
    if (head === "saynow" || head === "forcesay") return { o: "saynow", text: rest };
    if (head === "lines") {
      const m3 = /^(\d+)\s+([\s\S]+)$/.exec(rest);
      return { o: "lines", text: m3 ? m3[2] : rest, n: m3 ? parseInt(m3[1], 10) : 0 };
    }
    if (head === "eyes" || head === "mouth" || head === "emoticon") return { o: head, text: rest };
    if (head === "arms" && ARMS[restLow]) return { o: ARMS[restLow], text: "" };
    if (head === "legs" && LEGS[restLow]) return { o: LEGS[restLow], text: "" };
    if (head === "orgasm" && rest) {
      if (/^(forced?|now|come)$/.test(restLow)) return { o: "climax", text: "" };
      if (/^ruin(ed)?$/.test(restLow)) return { o: "ruin", text: "" };
      if (restLow === "stop") return { o: "calm", text: "" };
      if (/^\d+$/.test(restLow)) return { o: "arousal", text: "", n: parseInt(restLow, 10) };
    }
    if (head === "deny" || head === "denial") return /^(off|stop|over|lift(ed)?)$/.test(restLow) ? { o: "undeny", text: "" } : { o: "deny", text: rest };
    if (head === "arousal") return { o: "arousal", text: "", n: /^\d+$/.test(restLow) ? parseInt(restLow, 10) : -1 };
    if (head === "goto" || head === "goandwait") return { o: "goto", text: rest, n: head === "goandwait" ? 1 : 0 };
    if (head === "cell" || head === "asylum" || head === "keys" || head === "keydeposit") return { o: head === "keydeposit" ? "keys" : head, text: rest };
    for (const d3 of ORDERS) if (d3.id !== "say" && d3.words.some((w3) => low === w3)) return { o: d3.id, text: "" };
    return null;
  }
  function initOrders(mod2) {
    addCheck((type, msg, target) => {
      const why = sayHold(type, msg, target);
      return why ? { id: ORDER_RULE.id, why, force: true } : null;
    });
    try {
      mod2.hookFunction("ChatRoomMessage", 11, (args, next2) => {
        const d3 = args[0];
        try {
          if (d3 && d3.Type === "Whisper" && isMember(d3.Sender) && d3.Sender !== me() && typeof d3.Content === "string") {
            const o3 = readWhisper(d3.Content);
            if (o3) give(d3.Sender, o3.o, o3.text, false, o3.n);
            else {
              const r3 = readNoteWhisper(d3.Sender, d3.Content) || readNameWhisper(d3.Sender, d3.Content);
              if (r3 && typeof W.ChatRoomSendWhisper === "function") {
                const s3 = d3.Sender;
                sayAsDeed(() => {
                  W.ChatRoomSendWhisper(s3, "(" + r3 + ")");
                });
              }
            }
          }
        } catch (e3) {
        }
        return next2(args);
      });
    } catch (e3) {
    }
    try {
      mod2.hookFunction("ServerSend", 9, (args, next2) => {
        try {
          if (pend && args[0] === "ChatRoomChat" && args[1] && (args[1].Type === "Chat" || args[1].Type === "Emote" || args[1].Type === "Whisper")) {
            const dd = args[1], raw = (Array.isArray(dd.Dictionary) ? dd.Dictionary : []).find((x2) => x2 && typeof x2.Original === "string");
            heard2(dd.Type, raw ? String(raw.Original) : String(dd.Content || ""), Number(dd.Target) || 0);
          }
        } catch (e3) {
        }
        return next2(args);
      });
    } catch (e3) {
    }
    setInterval(orderTick, 2e3);
  }

  // deed/src/ui/orders.tsx
  var placeWord = (r3) => r3 === "off" ? "Nobody" : UP_FROM[r3] || r3;
  var nameOfOrder = (o3) => (ORDERS.find((d3) => d3.id === o3) || { label: o3 }).label.toLowerCase();
  var GROUPS2 = { body: "\u{1F9CD} Body", face: "\u{1F642} Face", speech: "\u{1F4AC} Speech", arousal: "\u{1F497} Arousal", rooms: "\u{1F6AA} Rooms", timeout: "\u23F3 Time-outs" };
  var HOW = {
    say: " <the line>",
    saynow: " <the line>",
    lines: " <how many> <the sentence>",
    eyes: " open|close|up|down",
    mouth: " close|open|wide|tongue|smile",
    emoticon: " hearts|sleep|\u2026",
    arousal: " <0 to 100>",
    deny: " [ruin] [time] (no time: till it's switched off)",
    goto: " <room> (or !goandwait: made if it isn't there)",
    cell: " <minutes>",
    asylum: " <time>|cancel",
    keys: " <time>|cancel"
  };
  var TIMES = [["5 minutes", 5], ["15 minutes", 15], ["30 minutes", 30], ["an hour", 60], ["3 hours", 180], ["12 hours", 720], ["a day", 1440], ["3 days", 4320], ["a week", 10080]];
  function OrdersScreen() {
    const [said3, setSaid] = d2(""), mine3 = may(me(), "orders"), p3 = pending();
    const lately = entries().filter((e3) => e3.k === "order").slice(-12).reverse();
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: [
          "Orders somebody can whisper you, like ",
          /* @__PURE__ */ u2("b", { children: "!kneel" }),
          ", ",
          /* @__PURE__ */ u2("b", { children: "!eyes close" }),
          " or ",
          /* @__PURE__ */ u2("b", { children: "!lines 10 I obey" }),
          ", or give from their Deed's page for you (a pad of buttons, everything they may give). A pose is done for you, if you could take it yourself and your Rule book allows it. Come here, beg and thank are yours to do within 90 seconds. Told to say a line, nothin' else you say goes till you've typed it out and sent it (OOC in brackets does, and whispers to your owner, keyholders and the farm); after 5 minutes your Deed says it for you, and it counts as missed."
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: `A missed order counts in your Tally, and as breakin' "Obey orders" if that rule's on you. Your safeword clears an order that's waitin'. Bein' offline never misses one.` })
      ] }),
      p3 && p3.until > now() && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Waitin' on you" }),
        /* @__PURE__ */ u2("p", { children: [
          nameOf(p3.by),
          ": ",
          p3.o === "say" ? "say \u201C" + p3.text + "\u201D" : p3.o === "come" ? "come here, next to them" : p3.o === "beg" ? "beg (with a please)" : "thank them",
          ". ",
          Math.max(0, Math.ceil((p3.until - now()) / 1e3)),
          " seconds left",
          p3.o === "say" ? ": till then, nothin' else you say goes (OOC does), and then your Deed says it for you" : "",
          "."
        ] })
      ] }),
      /* @__PURE__ */ u2(DenialCard, { mine: mine3 }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Who may give which" }),
        !mine3 && /* @__PURE__ */ u2("p", { class: "muted", children: `That isn't yours to change just now (your Ties say who may: "Say who may give which order").` }),
        /* @__PURE__ */ u2("ul", { class: "list", children: ORDERS.map((d3, i4) => [i4 === 0 || groupOf(ORDERS[i4 - 1]) !== groupOf(d3) ? /* @__PURE__ */ u2("li", { children: /* @__PURE__ */ u2("b", { children: GROUPS2[groupOf(d3)] }) }) : null, /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: d3.label }),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "\xB7 !",
              d3.words[0],
              HOW[d3.id] || "",
              " \xB7 ",
              d3.about
            ] })
          ] }),
          /* @__PURE__ */ u2(
            "select",
            {
              "aria-label": "Who may order: " + d3.label,
              disabled: !mine3,
              value: minOf(d3.id),
              onChange: (e3) => {
                const w3 = setOrder(me(), d3.id, e3.currentTarget.value);
                setSaid(w3);
                draw();
              },
              children: GIVE_FROM.map((r3) => /* @__PURE__ */ u2("option", { value: r3, children: placeWord(r3) }))
            }
          )
        ] })]) }),
        said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Lately" }),
        lately.length ? /* @__PURE__ */ u2("ul", { class: "list ledger", children: lately.map((e3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "when", children: when(e3.t) }),
          /* @__PURE__ */ u2("span", { class: "what", children: e3.what })
        ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "No orders yet." })
      ] })
    ] });
  }
  function Pad(props) {
    const { mn, may: can, line, setLine, deny } = props, off = !here(mn);
    const [count3, setCount] = d2(5), [level2, setLevel] = d2(50), [room2, setRoom] = d2(""), [make, setMake] = d2(true), [mins5, setMins] = d2(15), [emo, setEmo] = d2("hearts");
    const [dmins, setDmins] = d2(0), [druin, setDruin] = d2(false);
    const flip = (id, text, n3) => {
      sendOrder(mn, id, text, n3);
      setTimeout(() => askOrders(mn), 1500);
      draw();
    };
    const dOn = !!deny && deny.on && (!deny.until || deny.until > now());
    const go3 = (id, text, n3) => {
      sendOrder(mn, id, text, n3);
      draw();
    };
    const any = (ids) => ids.some(can);
    const B5 = (id, label2, text, n3, cls) => can(id) ? /* @__PURE__ */ u2("button", { class: "btn" + (cls ? " " + cls : ""), disabled: off, onClick: () => go3(id, text, n3), children: label2 }) : null;
    const poses = ORDERS.filter((d3) => d3.pose && can(d3.id));
    return /* @__PURE__ */ u2("div", { children: [
      (poses.length > 0 || can("come")) && /* @__PURE__ */ u2("details", { class: "pad", open: true, children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.body }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          poses.map((d3) => /* @__PURE__ */ u2("button", { class: "btn pose", disabled: off, title: d3.about, onClick: () => go3(d3.id), children: [
            /* @__PURE__ */ u2("img", { src: "Icons/Poses/" + d3.pose + ".png", alt: "", onError: (e3) => {
              e3.currentTarget.style.display = "none";
            } }),
            d3.label
          ] })),
          can("come") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !onMap(), title: onMap() ? "" : "Map rooms only", onClick: () => go3("come"), children: "Come here" })
        ] })
      ] }),
      any(["eyes", "mouth", "emoticon"]) && /* @__PURE__ */ u2("details", { class: "pad", open: true, children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.face }),
        can("eyes") && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("span", { class: "muted", children: "Eyes" }),
          EYES.map((x2) => B5("eyes", x2[1], x2[0]))
        ] }),
        can("mouth") && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("span", { class: "muted", children: "Mouth" }),
          MOUTH.map((x2) => B5("mouth", x2[1], x2[0]))
        ] }),
        can("emoticon") && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("span", { class: "muted", children: "Emoticon" }),
          /* @__PURE__ */ u2("select", { "aria-label": "Their emoticon", value: emo, onChange: (e3) => setEmo(e3.currentTarget.value), children: EMOTICONS.map((x2) => /* @__PURE__ */ u2("option", { value: x2[0], children: x2[1] })) }),
          B5("emoticon", "Set it", emo)
        ] })
      ] }),
      any(["say", "saynow", "lines", "beg", "thank"]) && /* @__PURE__ */ u2("details", { class: "pad", open: true, children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.speech }),
        any(["say", "saynow", "lines"]) && /* @__PURE__ */ u2("div", { class: "row", children: /* @__PURE__ */ u2("input", { type: "text", maxLength: 150, placeholder: "A line, or the sentence for their lines", "aria-label": "The line", value: line, onInput: (e3) => setLine(e3.currentTarget.value) }) }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          can("say") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !line.trim(), title: "They type it out themselves: nothin' else goes till they have, and in 5 minutes it's said for them", onClick: () => {
            go3("say", line.trim());
            setLine("");
          }, children: "Make them say it" }),
          can("saynow") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !line.trim(), title: "Said out loud by their Deed, right now", onClick: () => {
            go3("saynow", line.trim());
            setLine("");
          }, children: "Say it now" }),
          can("lines") && /* @__PURE__ */ u2("span", { class: "row", children: [
            /* @__PURE__ */ u2("select", { "aria-label": "How many lines", value: String(count3), onChange: (e3) => setCount(parseInt(e3.currentTarget.value, 10)), children: [1, 3, 5, 10, 15, 20, 25, MAX_LINES].map((k3) => /* @__PURE__ */ u2("option", { value: String(k3), children: [
              k3,
              " time",
              k3 === 1 ? "" : "s"
            ] })) }),
            /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !line.trim(), title: "They type the sentence that many times, a minute a line", onClick: () => {
              go3("lines", line.trim(), count3);
              setLine("");
            }, children: "Write lines" })
          ] }),
          B5("beg", "Beg"),
          B5("thank", "Thank me")
        ] })
      ] }),
      any(["edge", "climax", "ruin", "calm", "arousal", "deny", "undeny"]) && /* @__PURE__ */ u2("details", { class: "pad", open: dOn || void 0, children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.arousal }),
        any(["deny", "undeny"]) && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("span", { class: "muted", children: "\u{1F512} Denial: " + (!deny ? "ask again to see it" : dOn ? "on, " + (deny.how === "ruin" ? "ruined" : "on the edge") + ", " + (deny.until ? Math.max(1, Math.ceil((deny.until - now()) / 6e4)) + " min left" : "till it's switched off") + (deny.by === BOT ? " (the farm)" : deny.by === me() ? " (yours)" : deny.by ? " (" + nameOf(deny.by) + ")" : "") : "off") }),
          can("deny") && /* @__PURE__ */ u2("select", { "aria-label": "Denial for how long", value: String(dmins), onChange: (e3) => setDmins(parseInt(e3.currentTarget.value, 10)), children: [
            /* @__PURE__ */ u2("option", { value: "0", children: "till I switch it off" }),
            TIMES.map(([w3, m3]) => /* @__PURE__ */ u2("option", { value: String(m3), children: w3 }))
          ] }),
          can("deny") && /* @__PURE__ */ u2("label", { class: "row", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: druin, onChange: (e3) => setDruin(e3.currentTarget.checked) }),
            " ruin them (not just the edge)"
          ] }),
          can("deny") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off, title: "They can't come till it's switched off (or the time runs out)", onClick: () => flip("deny", druin ? "ruin" : "", dmins), children: dOn ? "Switch it on again" : "Switch denial on" }),
          can("undeny") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !!deny && !dOn, onClick: () => flip("undeny"), children: "Switch it off" })
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          B5("edge", "Edge"),
          B5("climax", "Make them come"),
          B5("ruin", "Ruin it"),
          B5("calm", "Calm down")
        ] }),
        can("arousal") && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "range", min: 0, max: 100, step: 5, "aria-label": "Their arousal", value: level2, onInput: (e3) => setLevel(parseInt(e3.currentTarget.value, 10)) }),
          /* @__PURE__ */ u2("span", { class: "num", children: level2 }),
          B5("arousal", "Set it", "", level2)
        ] })
      ] }),
      can("goto") && /* @__PURE__ */ u2("details", { class: "pad", children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.rooms }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "text", maxLength: 30, placeholder: "Room name", "aria-label": "Room to send them to", value: room2, onInput: (e3) => setRoom(e3.currentTarget.value) }),
          /* @__PURE__ */ u2("label", { class: "row", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: make, onChange: (e3) => setMake(e3.currentTarget.checked) }),
            " make it (private) if it isn't there"
          ] })
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn", disabled: off || !room2.trim(), onClick: () => go3("goto", room2.trim(), make ? 1 : 0), children: "Send them there" }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: off, onClick: () => go3("goto", FARM_ROOM, 0), children: "Back to the farm" })
        ] })
      ] }),
      any(["cell", "asylum", "keys", "timeleft", "drinks"]) && /* @__PURE__ */ u2("details", { class: "pad", children: [
        /* @__PURE__ */ u2("summary", { children: GROUPS2.timeout }),
        any(["cell", "asylum", "keys"]) && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("select", { "aria-label": "For how long", value: String(mins5), onChange: (e3) => setMins(parseInt(e3.currentTarget.value, 10)), children: TIMES.map(([w3, m3]) => /* @__PURE__ */ u2("option", { value: String(m3), children: w3 })) }),
          can("cell") && /* @__PURE__ */ u2("button", { class: "btn", disabled: off || mins5 > CELL_MAX, title: mins5 > CELL_MAX ? "The cell's an hour at most" : "Nothin' gets them out before the time's up", onClick: () => go3("cell", "", mins5), children: "The cell" }),
          B5("asylum", "The asylum", "", mins5),
          B5("keys", "Keys away", "", mins5)
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          B5("asylum", "Let them out of the asylum", "cancel"),
          B5("keys", "Keys back", "cancel"),
          B5("timeleft", "How long's left?"),
          B5("drinks", "Serve drinks")
        ] })
      ] })
    ] });
  }
  function GiveOrders(props) {
    const mn = props.mn, T4 = theirOrders(mn), [line, setLine] = d2(""), A2 = lastAnswer();
    const ok = here(mn) && !!props.ver;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F42E} Orders" }),
      !T4 && /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed says which orders you may give them. Without the Deed, whisper them: !kneel, !stand, !say and the line\u2026" }),
      T4 && !T4.list.some((x2) => x2.may) && /* @__PURE__ */ u2("p", { class: "muted", children: "They take no orders from you." }),
      T4 && T4.list.some((x2) => x2.may) && /* @__PURE__ */ u2(Pad, { mn, may: (id) => T4.list.some((x2) => x2.may && x2.id === id), line, setLine, deny: T4.deny }),
      T4 && T4.set && /* @__PURE__ */ u2("details", { children: [
        /* @__PURE__ */ u2("summary", { children: "Who may give which (you may change it, up to your own place)" }),
        /* @__PURE__ */ u2("ul", { class: "list", children: T4.list.map((x2) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: x2.label }),
          /* @__PURE__ */ u2("select", { "aria-label": "Who may order: " + x2.label, value: x2.min, onChange: (e3) => sendOrderSet(mn, x2.id, e3.currentTarget.value), children: GIVE_FROM.map((r3) => /* @__PURE__ */ u2("option", { value: r3, children: placeWord(r3) })) })
        ] })) })
      ] }),
      A2 && A2.from === mn && /* @__PURE__ */ u2("div", { class: "say", children: A2.done ? (A2.ok ? "Done: " : "Missed: ") + nameOfOrder(A2.o) : A2.ok ? A2.why || "Order given: " + nameOfOrder(A2.o) + "." : A2.why || "Not taken." }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !ok, title: ok ? "" : "In the same room, and they need the Deed", onClick: () => askOrders(mn), children: T4 ? "Ask again" : "See what orders they take" })
    ] });
  }
  function DenialCard(props) {
    const d3 = denial(), on2 = denied();
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F512} Denial" }),
      /* @__PURE__ */ u2("p", { children: on2 ? "On: " + (d3.how === "ruin" ? "every orgasm ruined" : "held on the edge") + ", " + leftWords(d3) + (d3.by === BOT ? " (the farm" + (d3.why ? ": " + d3.why : "") + ")" : d3.by ? " (" + nameOf(d3.by) + ")" : "") + "." : "Off: you may come." }),
      /* @__PURE__ */ u2("p", { class: "muted", children: `A switch in the hands of whoever may give "Denial on" and "Denial off" below (your keyholders, to start with): from their Deed's page for you, or whispered, "!deny 2h", "!deny ruin", "!undeny". Their "Make them come" still works. Your safeword switches it off (in hardcore, only the farm's).` }),
      /* @__PURE__ */ u2("label", { class: "row", children: [
        /* @__PURE__ */ u2("input", { type: "checkbox", disabled: !props.mine, checked: farmMay(), onChange: (e3) => {
          setFarmMay(e3.currentTarget.checked);
          draw();
        } }),
        ` The farm's conditioning may switch it on for a while (a deep session, a trigger that lands: four hours at most, and only while the farm may give you "Denial on": farm stock, to start with; `,
        mayOrder(BOT, "deny") ? "it may just now" : "it may not just now",
        ")"
      ] })
    ] });
  }

  // deed/src/brand.ts
  var B4 = () => st().brand;
  var newId4 = () => "b" + Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  var brandOn = () => B4().on;
  var brandOffer = () => B4().offer;
  var brandsGiven = () => B4().given;
  function mayBrand(mn) {
    if (!isMember(mn) || mn === me()) return "self";
    if (rankOf(mn) === "farm") return "";
    if (!hardOn()) return "nohard";
    return isKey(mn) ? "" : "nokey";
  }
  var BRAND_WHY = {
    self: "Nobody brands themselves.",
    nohard: "A brand is hardcore's: they're not in hardcore.",
    nokey: "Only a keyholder of theirs (or the farm) may brand them.",
    had: "They bear a brand already.",
    words: "A brand needs its words.",
    away: "You both need to be in the room.",
    nosuch: "There's no such brand."
  };
  var tellRoom3 = (text) => {
    if (!inRoom() || typeof W.ServerSend !== "function") return;
    sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
  };
  function offered(from, m3) {
    const id = typeof m3.id === "string" && /^b[a-z0-9]{6,12}$/.test(m3.id) ? m3.id : "", words2 = oneLine(m3.words, 100);
    const why = !id ? "nosuch" : B4().on ? "had" : !words2 ? "words" : mayBrand(from);
    if (why) {
      sendTo(from, "deedBrandSaid", { id, ok: false, why: BRAND_WHY[why] || why });
      return;
    }
    const slots = (Array.isArray(m3.slots) ? m3.slots : []).filter((g2) => typeof g2 === "string" && /^[A-Za-z0-9]{1,40}$/.test(g2)).slice(0, 12);
    B4().offer = { id, by: from, byName: oneLine(m3.name, 40) || nameOf(from), words: words2, slots, at: now(), witness: 0, wName: "", st: "offered", asked: 0 };
    note("\u{1F525} " + who(from) + " offers you their brand: \u201C" + words2 + "\u201D" + (slots.length ? ", weldin' on your " + slots.map(slotName).join(", ") : "") + ". /deed brand to take it or not.");
    sendTo(from, "deedBrandSaid", { id, ok: true, why: "" });
    save();
    changed();
  }
  function takeBrand() {
    const o3 = B4().offer;
    if (!o3 || o3.st !== "offered") return BRAND_WHY.nosuch;
    if (!here(o3.by)) return BRAND_WHY.away;
    const w3 = mayBrand(o3.by);
    if (w3) return BRAND_WHY[w3];
    o3.st = "taken";
    sendTo(o3.by, "deedBrandSaid", { id: o3.id, ok: true, why: "taken" });
    save();
    changed();
    return "";
  }
  function refuseBrand() {
    const o3 = B4().offer;
    if (!o3) return false;
    sendTo(o3.by, "deedBrandSaid", { id: o3.id, ok: false, why: myName() + " didn't take your brand." });
    B4().offer = null;
    save();
    changed();
    return true;
  }
  function askWitness(mn) {
    const o3 = B4().offer;
    if (!o3 || o3.st !== "taken") return "Take the brand first.";
    if (!isMember(mn) || mn === me() || mn === o3.by) return "The witness is somebody else: not you, not the brander.";
    if (!here(mn)) return BRAND_WHY.away;
    o3.asked = mn;
    sendTo(mn, "deedBrandWitnessAsk", { id: o3.id, words: o3.words, byName: o3.byName, name: myName() });
    save();
    changed();
    return "";
  }
  function sealed2(witness2, wName) {
    const o3 = B4().offer;
    if (!o3) return;
    const welded = [], not = [];
    for (const g2 of o3.slots) {
      const w3 = addCurse(o3.by, g2, { strict: true });
      if (!w3 || w3 === "had") welded.push(g2);
      else not.push(g2);
    }
    B4().on = { ...o3, st: "sealed", at: now(), witness: witness2, wName: wName || nameOf(witness2), slots: welded };
    B4().offer = null;
    bump("brands");
    add(o3.by, "brand", "took " + nameOf(o3.by) + "'s brand \u201C" + o3.words + "\u201D, witnessed by " + nameOf(witness2) + (welded.length ? "; welded on: " + welded.map(slotName).join(", ") : ""), true);
    note("\u{1F525} Sealed: you bear " + who(o3.by) + "'s brand, \u201C" + o3.words + "\u201D. " + who(witness2) + " witnessed it." + (not.length ? " Not welded (your limits, or nothin' there): " + not.map(slotName).join(", ") + "." : ""));
    tellRoom3("\u{1F525} " + myName() + " bears " + nameOf(o3.by) + "'s brand: \u201C" + o3.words + "\u201D. Witnessed by " + nameOf(witness2) + ".");
    const msg = { id: o3.id, words: o3.words, at: now(), wName: nameOf(witness2), name: myName() };
    sendTo(o3.by, "deedBrandSealed", msg);
    sendTo(witness2, "deedBrandSealed", { ...msg, witnessed: true });
    save(true);
    changed();
  }
  function unbrand(by, why) {
    const b2 = B4().on;
    if (!b2) return false;
    for (const g2 of b2.slots) unweld(g2, b2.by);
    B4().on = null;
    add(by, "brand", nameOf(b2.by) + "'s brand \u201C" + b2.words + "\u201D taken off (" + why + ")", true);
    note("\u{1F525} " + nameOf(b2.by) + "'s brand is off you (" + why + ").");
    sendTo(b2.by, "deedBrandSaid", { id: b2.id, ok: true, why: "off" });
    save(true);
    changed();
    return true;
  }
  function brandSafeword(hard) {
    if (hard) return false;
    const had = !!B4().offer;
    if (had) {
      B4().offer = null;
      save();
      changed();
    }
    return unbrand(me(), "your safeword") || had;
  }
  var sent2 = {};
  var asks = {};
  var witnessAsks = () => Object.entries(asks).filter(([, a3]) => here(a3.from) && Date.now() - a3.at < 36e5);
  var said2 = null;
  var brandSaid = () => said2;
  var seen = {};
  var theirBrand = (mn) => seen[mn] || null;
  function offerBrand(mn, words2, slots) {
    const w3 = oneLine(words2, 100);
    if (!w3) return BRAND_WHY.words;
    if (!here(mn)) return BRAND_WHY.away;
    const id = newId4();
    sent2[mn] = id;
    sendTo(mn, "deedBrandOffer", { id, words: w3, slots: slots.slice(0, 12), name: myName() });
    return "";
  }
  function witness(id) {
    const a3 = asks[id];
    if (!a3 || !here(a3.from)) return false;
    sendTo(a3.from, "deedBrandWitness", { id });
    delete asks[id];
    changed();
    return true;
  }
  function takeOff2(mn, id) {
    return sendTo(mn, "deedUnbrand", { id });
  }
  function askBrand(mn) {
    return sendTo(mn, "deedBrandAsk", {});
  }
  function onBrandMsg(m3) {
    switch (m3.type) {
      case "deedBrandOffer":
        offered(m3.from, m3);
        return true;
      case "deedBrandWitness": {
        const o3 = B4().offer;
        if (o3 && o3.st === "taken" && o3.id === m3.id && o3.asked === m3.from && here(o3.by)) sealed2(m3.from, nameOf(m3.from));
        return true;
      }
      case "deedUnbrand": {
        const b2 = B4().on;
        if (b2 && b2.id === m3.id && (m3.from === b2.by || rankOf(m3.from) === "farm")) unbrand(m3.from, m3.from === b2.by ? "the brander took it off" : "the farm took it off");
        return true;
      }
      case "deedBrandAsk": {
        const b2 = B4().on;
        if (rankOf(m3.from) === "blocked") return true;
        sendTo(m3.from, "deedBrandIs", { on: b2 && (!privateMe() || m3.from === b2.by) ? { byName: b2.byName, words: b2.words, at: b2.at, wName: b2.wName } : null });
        return true;
      }
      // (the brander's and the witness's Deeds)
      case "deedBrandWitnessAsk":
        if (typeof m3.id === "string" && /^b[a-z0-9]{6,12}$/.test(m3.id)) {
          asks[m3.id] = { from: m3.from, words: oneLine(m3.words, 100), byName: oneLine(m3.byName, 40), name: oneLine(m3.name, 40) || nameOf(m3.from), at: Date.now() };
          note("\u{1F525} " + who(m3.from) + " asks you to witness " + (asks[m3.id].byName || "somebody") + "'s brand on them: \u201C" + asks[m3.id].words + "\u201D. /deed brand to witness it.");
          changed();
        }
        return true;
      case "deedBrandSealed":
        if (m3.witnessed) {
          note("\u{1F525} You witnessed it: " + nameOf(m3.from) + " bears the brand \u201C" + oneLine(m3.words, 100) + "\u201D.");
          return true;
        }
        if (sent2[m3.from] === m3.id) {
          delete sent2[m3.from];
          B4().given = [...B4().given.filter((g2) => g2.to !== m3.from), { id: String(m3.id), to: m3.from, name: oneLine(m3.name, 40) || nameOf(m3.from), words: oneLine(m3.words, 100), at: now(), wName: oneLine(m3.wName, 40) }].slice(-30);
          note("\u{1F525} Sealed: " + who(m3.from) + " bears your brand, \u201C" + oneLine(m3.words, 100) + "\u201D, witnessed by " + oneLine(m3.wName, 40) + ".");
          save();
          changed();
        }
        return true;
      case "deedBrandSaid":
        said2 = { from: m3.from, ok: m3.ok === true, why: oneLine(m3.why, 200) };
        if (m3.why === "off") {
          B4().given = B4().given.filter((g2) => !(g2.to === m3.from && g2.id === m3.id));
          save();
        }
        changed();
        return true;
      case "deedBrandIs": {
        const o3 = m3.on && typeof m3.on === "object" ? m3.on : null;
        seen[m3.from] = { at: Date.now(), on: o3 ? { byName: oneLine(o3.byName, 40), words: oneLine(o3.words, 100), at: typeof o3.at === "number" ? o3.at : 0, wName: oneLine(o3.wName, 40) } : null };
        changed();
        return true;
      }
    }
    return false;
  }

  // deed/src/ui/brand.tsx
  var folk = () => (W.ChatRoomCharacter || []).map((c3) => c3 && c3.MemberNumber).filter((m3) => isMember(m3) && m3 !== me()).map((mn) => ({ mn, name: nameOf(mn) }));
  function BrandScreen() {
    const on2 = brandOn(), o3 = brandOffer(), asks2 = witnessAsks(), given = brandsGiven(), [said3, setSaid] = d2(""), [wit, setWit] = d2(0);
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: "The brand is hardcore's own ceremony, with three people: the brander (a keyholder of yours while you're in hardcore, or the farm), you, and a witness. Sealed, it's on your Deed and theirs, the room's told, and any gear it welds on stays on: take it off and it comes back." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "It's yours till the brander (or the farm) takes it off. Your limits still hold, the game's safeword still switches its welds off for now, and outside hardcore your safeword lifts it." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F525} Your brand" }),
        on2 ? /* @__PURE__ */ u2("p", { children: [
          /* @__PURE__ */ u2("b", { children: [
            "\u201C",
            on2.words,
            "\u201D"
          ] }),
          /* @__PURE__ */ u2("br", {}),
          /* @__PURE__ */ u2("span", { class: "muted", children: [
            on2.byName || nameOf(on2.by),
            "'s brand, witnessed by ",
            on2.wName,
            ", ",
            when(on2.at),
            ".",
            on2.slots.length ? " Welded on: " + on2.slots.map(slotName).join(", ") + "." : ""
          ] })
        ] }) : /* @__PURE__ */ u2("p", { class: "muted", children: [
          "You bear no brand.",
          hardOn() ? "" : " (A keyholder may offer one while you're in hardcore; the farm any time.)"
        ] })
      ] }),
      o3 && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Offered you" }),
        /* @__PURE__ */ u2("p", { children: [
          o3.byName || nameOf(o3.by),
          " offers you their brand: ",
          /* @__PURE__ */ u2("b", { children: [
            "\u201C",
            o3.words,
            "\u201D"
          ] }),
          o3.slots.length ? ", weldin' on your " + o3.slots.map(slotName).join(", ") : "",
          "."
        ] }),
        o3.st === "offered" ? /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("button", { class: "btn acc", disabled: !here(o3.by), onClick: () => {
            setSaid(takeBrand());
            draw();
          }, children: "Take the brand" }),
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            refuseBrand();
            setSaid("");
          }, children: "Don't" })
        ] }) : /* @__PURE__ */ u2("div", { children: [
          /* @__PURE__ */ u2("p", { children: "Who witnesses it? Somebody else in the room with the Deed." }),
          /* @__PURE__ */ u2("div", { class: "row", children: [
            /* @__PURE__ */ u2("select", { "aria-label": "Witness", value: String(wit), onChange: (e3) => setWit(Number(e3.currentTarget.value)), children: [
              /* @__PURE__ */ u2("option", { value: "0", children: "Pick a witness" }),
              folk().filter((f4) => f4.mn !== o3.by).map((f4) => /* @__PURE__ */ u2("option", { value: String(f4.mn), children: [
                f4.name,
                " (",
                f4.mn,
                ")"
              ] }))
            ] }),
            /* @__PURE__ */ u2("button", { class: "btn acc", disabled: !wit, onClick: () => {
              const w3 = askWitness(wit);
              setSaid(w3 || "Asked: it's sealed when they say so.");
            }, children: "Ask them" })
          ] }),
          o3.asked ? /* @__PURE__ */ u2("p", { class: "muted", children: [
            "Waitin' on ",
            nameOf(o3.asked),
            " to witness it."
          ] }) : null
        ] }),
        said3 && /* @__PURE__ */ u2("div", { class: "say", children: said3 })
      ] }),
      asks2.length > 0 && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Asked to witness" }),
        /* @__PURE__ */ u2("ul", { class: "list", children: asks2.map(([id, a3]) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            a3.name,
            " takes ",
            a3.byName,
            "'s brand: ",
            /* @__PURE__ */ u2("b", { children: [
              "\u201C",
              a3.words,
              "\u201D"
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn acc", onClick: () => witness(id), children: "I witness it" })
        ] })) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Brands you've given" }),
        given.length ? /* @__PURE__ */ u2("ul", { class: "list", children: given.slice().reverse().map((g2) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            /* @__PURE__ */ u2("b", { children: g2.name }),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "\xB7 \u201C",
              g2.words,
              "\u201D \xB7 witnessed by ",
              g2.wName,
              " \xB7 ",
              when(g2.at)
            ] })
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(g2.to), title: here(g2.to) ? "" : "They need to be in the room", onClick: () => takeOff2(g2.to, g2.id), children: "Take it off" })
        ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "None." })
      ] })
    ] });
  }
  function TheirBrand(props) {
    const mn = props.mn, T4 = theirBrand(mn), S7 = brandSaid(), [words2, setWords2] = d2(""), [slots, setSlots] = d2([]), [why, setWhy] = d2("");
    const ok = here(mn) && !!props.ver;
    const C4 = roomChar(mn);
    const worn3 = [...new Set((C4 && Array.isArray(C4.Appearance) ? C4.Appearance : []).map((a3) => a3 && a3.Asset && a3.Asset.Group && a3.Asset.Group.Name).filter((g2) => !!g2 && /^Item/.test(g2)))];
    const mine3 = brandsGiven().find((g2) => g2.to === mn);
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F525} Brand" }),
      T4 && (T4.on ? /* @__PURE__ */ u2("p", { children: [
        "They bear ",
        T4.on.byName,
        "'s brand: ",
        /* @__PURE__ */ u2("b", { children: [
          "\u201C",
          T4.on.words,
          "\u201D"
        ] }),
        " ",
        /* @__PURE__ */ u2("span", { class: "muted", children: [
          "(witnessed by ",
          T4.on.wName,
          ", ",
          when(T4.on.at),
          ")"
        ] })
      ] }) : /* @__PURE__ */ u2("p", { class: "muted", children: "They bear no brand." })),
      mine3 && /* @__PURE__ */ u2("p", { children: [
        "You branded them: \u201C",
        mine3.words,
        "\u201D. ",
        /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(mn), onClick: () => takeOff2(mn, mine3.id), children: "Take it off" })
      ] }),
      props.holder && !mine3 && /* @__PURE__ */ u2("details", { children: [
        /* @__PURE__ */ u2("summary", { children: "Offer them your brand" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "They take it, a witness seals it. While they're in hardcore with your key." }),
        /* @__PURE__ */ u2("input", { type: "text", maxLength: 100, placeholder: "Its words, like: Property of B&B Farm", value: words2, onInput: (e3) => setWords2(e3.currentTarget.value) }),
        worn3.length > 0 && /* @__PURE__ */ u2("p", { class: "muted", children: "Weld on (it stays on them):" }),
        /* @__PURE__ */ u2("div", { class: "row", children: worn3.map((g2) => /* @__PURE__ */ u2("label", { children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: slots.includes(g2), onChange: (e3) => setSlots(e3.currentTarget.checked ? [...slots, g2] : slots.filter((x2) => x2 !== g2)) }),
          " ",
          slotName(g2)
        ] })) }),
        /* @__PURE__ */ u2("button", { class: "btn acc", disabled: !ok || !words2.trim(), onClick: () => setWhy(offerBrand(mn, words2, slots) || "Offered: it's theirs to take."), children: "Offer your brand" })
      ] }),
      why && /* @__PURE__ */ u2("div", { class: "say", children: why }),
      S7 && S7.from === mn && S7.why && S7.why !== "taken" && S7.why !== "off" && /* @__PURE__ */ u2("div", { class: "say", children: S7.why }),
      S7 && S7.from === mn && S7.why === "taken" && /* @__PURE__ */ u2("div", { class: "say", children: "They took it: it's sealed when their witness says so." }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !ok, title: ok ? "" : "In the same room, and they need the Deed", onClick: () => askBrand(mn), children: T4 ? "Look again" : "Whose brand do they bear?" })
    ] });
  }

  // deed/src/ui/theirs.tsx
  function TheirSays(props) {
    const mn = props.mn, D4 = theirDeed(mn), [asked5, setAsked] = d2(false), [num3, setNum] = d2("");
    const can = here(mn) && !!deedVer(mn);
    const preset = D4 ? (PRESETS.find((p3) => p3.id === D4.preset) || { name: "their own" }).name : "";
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F Who they belong to, who may do what" }),
      !D4 && /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed decides who may see it: always their owner, and the farm if they're farm stock, then whoever they let in. In hardcore, their keyholders always." }),
      D4 && D4.no && /* @__PURE__ */ u2("p", { class: "muted", children: D4.why || "They haven't let you see their Deed." }),
      D4 && !D4.no && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("p", { children: [
          "You're ",
          /* @__PURE__ */ u2("b", { children: THEIR_WORDS[D4.you] || "nobody special to them" }),
          ". ",
          D4.hard ? "\u{1F512} They're in hardcore: their keyholders hold the say." : "Their preset: " + preset + "."
        ] }),
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Owner: ",
          D4.owner ? who(D4.owner) : "none",
          ". Keyholders: ",
          D4.keys.length ? D4.keys.map((m3) => who(m3)).join(", ") : "none added",
          ".",
          D4.stock ? " They're farm stock." : ""
        ] }),
        /* @__PURE__ */ u2("ul", { class: "list", children: D4.perms.map((x2) => {
          const P4 = PERMS.find((p3) => p3.id === x2.id);
          if (!P4) return null;
          return /* @__PURE__ */ u2(
            SayRow,
            {
              them: true,
              label: P4.label,
              about: P4.about,
              min: x2.min,
              self: x2.self,
              hasSelf: P4.hasSelf,
              places: x2.places,
              can: x2.may,
              selfCan: x2.may,
              onMin: (r3) => askSet(mn, x2.id, r3),
              onSelf: (v3) => askSet(mn, x2.id, x2.min, v3)
            }
          );
        }) }),
        /* @__PURE__ */ u2("h3", { children: "\u{1F380} Their mistresses" }),
        /* @__PURE__ */ u2("ul", { class: "list", children: D4.mistresses.length ? D4.mistresses.map((m3) => /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("span", { class: "grow", children: [
            nameOf(m3),
            " ",
            /* @__PURE__ */ u2("span", { class: "muted", children: [
              "#",
              m3
            ] })
          ] }),
          D4.roles.mistress && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => askRole(mn, "mistress", m3, false), children: "Take off" })
        ] })) : /* @__PURE__ */ u2("li", { class: "muted", children: "None added." }) }),
        (D4.roles.mistress || D4.roles.key) && D4.mistresses.length < MAX_MISTRESSES && /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { "aria-label": "Member number", inputMode: "numeric", placeholder: "Member number", value: num3, size: 12, onInput: (e3) => setNum(e3.currentTarget.value) }),
          D4.roles.mistress && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            askRole(mn, "mistress", Number(num3.trim()), true);
            setNum("");
          }, children: "Add a mistress" }),
          D4.roles.key && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
            askRole(mn, "key", Number(num3.trim()), true);
            setNum("");
          }, children: "Add a keyholder" })
        ] }),
        D4.why && /* @__PURE__ */ u2("div", { class: "say bad", children: D4.why }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Every change you make is shown to them and kept in their Ledger." })
      ] }),
      /* @__PURE__ */ u2(
        "button",
        {
          class: "btn",
          disabled: !can,
          title: can ? "" : "In the same room, and they need the Deed",
          onClick: () => setAsked(askDeed(mn)),
          children: D4 && !D4.no ? "Look again" : "Ask to see it"
        }
      ),
      asked5 && !D4 && /* @__PURE__ */ u2("div", { class: "say", children: "Asked: their Deed answers if it lets you." })
    ] });
  }
  function YouHold(props) {
    const mn = props.mn, list3 = dealsWrote().filter((c3) => c3.signer === mn && (c3.st === "signed" || c3.st === "offered"));
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F517} Your Deeds on them" }),
      list3.length ? /* @__PURE__ */ u2("ul", { class: "list", children: list3.map((c3) => /* @__PURE__ */ u2("li", { style: "cursor:pointer", onClick: () => go({ id: "deed", title: c3.title, arg: c3.id }), children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          /* @__PURE__ */ u2("b", { children: c3.title }),
          /* @__PURE__ */ u2("br", {}),
          /* @__PURE__ */ u2("small", { class: "muted", children: [
            c3.clauses.length,
            " clause",
            c3.clauses.length === 1 ? "" : "s"
          ] })
        ] }),
        /* @__PURE__ */ u2("span", { class: "chip" + (live(c3) ? " acc" : ""), children: c3.st === "offered" ? "offered, not signed" : !c3.until ? "till you release it" : mins((c3.until - now()) / 6e4) + " left" })
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "You hold no Deed on them." }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "Open one to read it, or to end it." })
    ] });
  }
  var FARM_ST = { prepared: "ready to offer", offered: "offered, not signed", signed: "signed", releasing: "bein' released" };
  function FarmHolds(props) {
    const mn = props.mn, F = farmContracts(mn), [sure, setSure] = d2("");
    if (!here(BOT) && !F) return null;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: "\u{1F33E} The farm's contracts on them" }),
      !F && /* @__PURE__ */ u2("p", { class: "muted", children: "For the farm's staff: the farm girl tells you what it holds on them (a private one only to whoever made it)." }),
      F && F.no && /* @__PURE__ */ u2("p", { class: "muted", children: F.no }),
      F && !F.no && (F.list.length ? /* @__PURE__ */ u2("ul", { class: "list", children: F.list.map((x2) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("span", { class: "grow", children: [
          /* @__PURE__ */ u2("b", { children: x2.title }),
          /* @__PURE__ */ u2("br", {}),
          /* @__PURE__ */ u2("small", { class: "muted", children: [
            x2.deed ? "a Deed" : "BC+",
            " \xB7 ",
            FARM_ST[x2.st] || x2.st,
            x2.st === "signed" ? " \xB7 " + (x2.until ? mins((x2.until - now()) / 6e4) + " left" : "till it's released") : ""
          ] })
        ] }),
        x2.st === "signed" && (sure === x2.key ? /* @__PURE__ */ u2("span", { children: [
          /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
            releaseFarmContract(mn, x2.key);
            setSure("");
          }, children: "Release it" }),
          " ",
          /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(""), children: "Keep it" })
        ] }) : /* @__PURE__ */ u2("button", { class: "btn", title: "Herdmasters and proprietors", onClick: () => setSure(x2.key), children: "Release\u2026" }))
      ] })) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "The farm holds no contract on them." })),
      F && F.say && /* @__PURE__ */ u2("div", { class: "say", children: F.say }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !here(BOT), title: here(BOT) ? "" : "The farm girl has to be in your room", onClick: () => askFarmContracts(mn), children: F ? "Ask again" : "Ask the farm" })
    ] });
  }
  function TheirNotebook(props) {
    const mn = props.mn, N2 = theirNotes(mn), A2 = noteAnswer(mn), can = here(mn) && !!props.ver;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F4D3}",
        " Their notebook"
      ] }),
      !can && /* @__PURE__ */ u2("p", { class: "muted", children: "In the same room, and they need the Deed." }),
      can && /* @__PURE__ */ u2(NoteWrite, { who: props.name, send: (k3, t3) => sendNote(mn, k3, t3) }),
      A2 && !A2.ok && /* @__PURE__ */ u2("div", { class: "say", children: A2.why }),
      N2 && N2.no && /* @__PURE__ */ u2("p", { class: "muted", children: "They haven't let you read it (their Ledger's say-so)." }),
      N2 && !N2.no && /* @__PURE__ */ u2(NoteList, { list: N2.list, owner: mn, read: (id) => sendReadOut(mn, id), drop: (n3) => {
        sendDrop(mn, n3.id);
      }, mayDrop: (n3) => n3.by === me() }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !can, onClick: () => askNotes(mn), children: N2 ? "Look again" : "Read their notebook" })
    ] });
  }
  function TheirNames(props) {
    const mn = props.mn, N2 = theirNames(mn), A2 = nameAnswer(mn), can = here(mn) && !!props.ver;
    return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("h2", { children: [
        "\u{1F465}",
        " What they call people"
      ] }),
      /* @__PURE__ */ u2("p", { class: "muted", children: "The names they see in place of others', and whether it's the only one they may use. Their Deed decides who may set them (their owner, to start with)." }),
      can && /* @__PURE__ */ u2(NameForm, { send: (about, n3, m3) => sendName(mn, about, n3, m3) }),
      A2 && !A2.ok && /* @__PURE__ */ u2("div", { class: "say", children: A2.why }),
      N2 && N2.no && /* @__PURE__ */ u2("p", { class: "muted", children: "They haven't let you see their Deed." }),
      N2 && !N2.no && /* @__PURE__ */ u2(NameList, { list: N2.list, mayDrop: (x2) => x2.by === me(), drop: (about) => sendName(mn, about, "", false) }),
      /* @__PURE__ */ u2("button", { class: "btn", disabled: !can, onClick: () => askNames(mn), children: N2 ? "Look again" : "See what they call people" })
    ] });
  }
  function TheirsScreen(props) {
    const mn = props.mn, w3 = wards()[mn], L2 = theirLedger(mn), [asked5, setAsked] = d2(false);
    const ver = deedVer(mn), name = nameOf(mn, w3 ? w3.name : ""), [checking, setChecking] = d2(false);
    const check3 = () => {
      if (here(mn) && ping(mn, true)) {
        setChecking(true);
        setTimeout(() => setChecking(false), 5e3);
      }
    };
    h2(() => {
      if (!deedVer(mn)) check3();
    }, [mn]);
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
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          here(mn) ? ver ? "Runs the Deed v" + ver + "." : checking ? "Askin' their Deed\u2026" : "Their Deed didn't answer: they may not run it (or it's still loadin')." : "Not in your room just now.",
          here(mn) && !ver && !checking && /* @__PURE__ */ u2("span", { children: [
            " ",
            /* @__PURE__ */ u2("button", { class: "btn", onClick: check3, children: "Ask again" })
          ] })
        ] }),
        w3 && /* @__PURE__ */ u2("p", { children: [
          "You hold a key to them. ",
          w3.until ? "Their hardcore ends " + inDays(w3.until) + "." : "Their hardcore lets go " + inDays(w3.due) + " without a check-in.",
          " Last seen ",
          ago(w3.seen),
          "."
        ] }),
        w3 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "keys", title: "Key ring" }), children: "Their key, on your Key ring" })
      ] }),
      /* @__PURE__ */ u2(YouHold, { mn }),
      /* @__PURE__ */ u2(FarmHolds, { mn }),
      /* @__PURE__ */ u2(TheirSays, { mn }),
      /* @__PURE__ */ u2(GiveOrders, { mn, ver: ver || "" }),
      /* @__PURE__ */ u2(TheirBrand, { mn, ver: ver || "", holder: !!w3 }),
      /* @__PURE__ */ u2(TheirShiftsCard, { mn, ver: ver || "" }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F527} Their settings" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Their Farmhand Companion's switches and their Dispensary's, for whoever their Deed lets (their owner and keyholders, unless they've said otherwise). They're told every change." }),
        /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            disabled: !here(mn) || !ver,
            title: here(mn) && ver ? "" : "In the same room, and they need the Deed",
            onClick: () => go({ id: "sets", title: name + "'s settings", arg: mn }),
            children: "Open their settings"
          }
        )
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4CF} Their Rule book" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Their rules, and who may set them, are their Deed's to say." }),
        /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            disabled: !here(mn) || !ver,
            title: here(mn) && ver ? "" : "In the same room, and they need the Deed",
            onClick: () => {
              askRules(mn);
              go({ id: "rules", title: name + "'s Rule book", arg: mn });
            },
            children: "Open their Rule book"
          }
        ),
        /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            disabled: !here(mn) || !ver,
            title: here(mn) && ver ? "" : "In the same room, and they need the Deed",
            onClick: () => {
              askPun(mn);
              askCurses(mn);
              go({ id: "punish", title: name + "'s punishments & curses", arg: mn });
            },
            children: "Their punishments & curses"
          }
        ),
        /* @__PURE__ */ u2(
          "button",
          {
            class: "btn",
            disabled: !here(mn) || !ver,
            title: here(mn) && ver ? "" : "In the same room, and they need the Deed",
            onClick: () => {
              askDeeds(mn);
              go({ id: "deeds", title: name + "'s Deeds", arg: mn });
            },
            children: "The Deeds bindin' them"
          }
        )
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
        asked5 && !L2 && /* @__PURE__ */ u2("div", { class: "say", children: "Asked: their Deed answers if it lets you." })
      ] }),
      /* @__PURE__ */ u2(TheirNotebook, { mn, ver: ver || "", name }),
      /* @__PURE__ */ u2(TheirNames, { mn, ver: ver || "" }),
      /* @__PURE__ */ u2(TheirDiceCard, { mn, ver: ver || "" }),
      L2 && !L2.no && L2.tally && /* @__PURE__ */ u2("div", { children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F4CA} Their Tally" }),
        /* @__PURE__ */ u2(TallyView, { t: L2.tally, lists: L2.lists })
      ] })
    ] });
  }

  // deed/src/addonsets.ts
  var maySet = (by) => isMember(by) && by !== me() && may(by, "settings");
  function compView() {
    try {
      const C4 = companion();
      if (!C4) return null;
      if (typeof C4.remotePrefs === "function") return C4.remotePrefs();
      const h4 = C4.hardPrefs();
      return [{ id: "farm", name: "What the farm may do to them", items: Object.entries(h4 || {}).filter(([id]) => id !== "off").map(([id, x2]) => ({ id, label: String(x2.label), on: !!x2.on })) }];
    } catch (e3) {
      return null;
    }
  }
  function dispView() {
    try {
      const D4 = disp();
      if (!D4) return null;
      const s3 = D4.keyState(), off = s3.off && typeof s3.off === "object" ? s3.off : {};
      const ladder2 = typeof D4.ladder === "function" ? D4.ladder() : [], book2 = typeof D4.book === "function" ? D4.book() : [];
      const whoNow = String(s3.who || "");
      return {
        who: whoNow,
        whoOpts: ladder2.length ? ladder2 : whoNow ? [{ id: whoNow, label: whoNow }] : [],
        clock: String(s3.clock || "online"),
        doses: book2.map((b2) => ({ id: b2.id, label: (b2.icon ? b2.icon + " " : "") + b2.label, on: !off[b2.id] }))
      };
    } catch (e3) {
      return null;
    }
  }
  var setsView = (by) => maySet(by) ? { may: true, comp: compView(), disp: dispView(), hard: hardOn() } : { may: false, comp: null, disp: null, hard: hardOn() };
  var KEY2 = "kset";
  function before() {
    try {
      const v3 = st().memo[KEY2];
      if (typeof v3 === "string") {
        const o3 = JSON.parse(v3);
        if (o3 && typeof o3 === "object") return { comp: o3.comp || {}, disp: { ...o3.disp || {}, off: o3.disp && o3.disp.off || {} }, set: o3.set || {} };
      }
    } catch (e3) {
    }
    return { comp: {}, disp: { off: {} }, set: {} };
  }
  var keep2 = (b2) => {
    const s3 = JSON.stringify(b2);
    if (s3.length < 2e4) st().memo[KEY2] = s3;
  };
  function remember2(comp, dw) {
    if (hardOn()) return;
    const b2 = before(), cv = compView(), dv = dispView();
    const nowOf = (id) => {
      for (const g2 of cv || []) for (const it of g2.items) if (it.id === id) return it.on;
      return void 0;
    };
    for (const [id, v3] of Object.entries(comp)) {
      const was = nowOf(id);
      if (was !== void 0 && was !== v3 && !(id in b2.comp)) b2.comp[id] = was;
    }
    if (dv) {
      if (typeof dw.who === "string" && dw.who !== dv.who && b2.disp.who === void 0) b2.disp.who = dv.who;
      if (typeof dw.clock === "string" && dw.clock !== dv.clock && b2.disp.clock === void 0) b2.disp.clock = dv.clock;
      for (const [id, v3] of Object.entries(dw.off || {})) {
        const d3 = dv.doses.find((x2) => x2.id === id);
        if (d3 && !d3.on !== v3 && !(id in b2.disp.off)) b2.disp.off[id] = !d3.on;
      }
    }
    for (const [id, v3] of Object.entries(comp)) b2.set["c:" + id] = v3;
    if (typeof dw.who === "string") b2.set["d:who"] = dw.who;
    if (typeof dw.clock === "string") b2.set["d:clock"] = dw.clock;
    for (const [id, v3] of Object.entries(dw.off || {})) b2.set["d:off:" + id] = v3;
    keep2(b2);
  }
  function cleanComp(v3) {
    const out = {}, o3 = v3 && typeof v3 === "object" ? v3 : {};
    for (const [k3, x2] of Object.entries(o3).slice(0, 60)) if (/^(sw:)?[a-zA-Z]{2,20}$/.test(k3) && k3 !== "off" && typeof x2 === "boolean") out[k3] = x2;
    return out;
  }
  function cleanDisp(v3) {
    const o3 = v3 && typeof v3 === "object" ? v3 : {}, out = {};
    if (typeof o3.who === "string" && /^[a-z]{1,12}$/.test(o3.who)) out.who = o3.who;
    if (o3.clock === "real" || o3.clock === "online") out.clock = o3.clock;
    if (o3.off && typeof o3.off === "object") {
      const f4 = {};
      for (const [k3, x2] of Object.entries(o3.off).slice(0, 60)) if (/^[a-zA-Z0-9_]{1,30}$/.test(k3) && typeof x2 === "boolean") f4[k3] = x2;
      out.off = f4;
    }
    return out;
  }
  function applySets(by, compW, dispW) {
    if (!maySet(by)) return null;
    const comp = cleanComp(compW), dw = cleanDisp(dispW), said3 = [];
    remember2(comp, dw);
    try {
      const C4 = companion();
      if (C4 && Object.keys(comp).length) said3.push(...typeof C4.setRemotePrefs === "function" ? C4.setRemotePrefs(comp) : C4.setHardPrefs(comp));
    } catch (e3) {
    }
    try {
      const D4 = disp();
      if (D4 && (dw.who || dw.clock || dw.off)) said3.push(...D4.keySet(by, dw));
    } catch (e3) {
    }
    if (said3.length) {
      add(by, "set", "changed your add-on settings: " + said3.join(", "), true);
      note("\u{1F527} " + who(by) + " changed your settings: " + said3.join("; ") + "." + (hardOn() ? "" : " Your safeword puts them back."));
      changed();
    }
    return said3;
  }
  function setsSafeword() {
    if (hardOn()) return [];
    const b2 = before(), v3 = st().memo[KEY2];
    if (typeof v3 !== "string") return [];
    delete st().memo[KEY2];
    save();
    const cv = compView(), dv = dispView(), said3 = [];
    const nowOf = (id) => {
      for (const g2 of cv || []) for (const it of g2.items) if (it.id === id) return it.on;
      return void 0;
    };
    const comp = {};
    for (const [id, was] of Object.entries(b2.comp)) if (nowOf(id) === b2.set["c:" + id]) comp[id] = was;
    const dw = {};
    if (dv) {
      if (b2.disp.who !== void 0 && dv.who === b2.set["d:who"]) dw.who = b2.disp.who;
      if (b2.disp.clock !== void 0 && dv.clock === b2.set["d:clock"]) dw.clock = b2.disp.clock;
      const off = {};
      for (const [id, wasOff] of Object.entries(b2.disp.off)) {
        const d3 = dv.doses.find((x2) => x2.id === id);
        if (d3 && !d3.on === b2.set["d:off:" + id]) off[id] = wasOff;
      }
      if (Object.keys(off).length) dw.off = off;
    }
    try {
      const C4 = companion();
      if (C4 && Object.keys(comp).length) said3.push(...typeof C4.setRemotePrefs === "function" ? C4.setRemotePrefs(comp) : C4.setHardPrefs(comp));
    } catch (e3) {
    }
    try {
      const D4 = disp();
      if (D4 && (dw.who || dw.clock || dw.off)) said3.push(...D4.keySet(me(), dw));
    } catch (e3) {
    }
    if (said3.length) add(me(), "safe", "the safeword put back your add-on settings: " + said3.join(", "), true);
    return said3;
  }
  var theirs12 = {};
  var asked4 = {};
  var theirSets = (mn) => theirs12[mn] || null;
  function askSets(mn) {
    asked4[mn] = Date.now();
    return sendTo(mn, "deedSetsAsk", {});
  }
  function sendSets(mn, comp, dw) {
    asked4[mn] = Date.now();
    const m3 = {};
    if (comp) m3.comp = comp;
    if (dw) m3.disp = dw;
    return sendTo(mn, "deedSetsSet", m3);
  }
  function readView(m3) {
    const groups = Array.isArray(m3.comp) ? m3.comp.slice(0, 6).map((g2) => {
      const o3 = g2 && typeof g2 === "object" ? g2 : {};
      return { id: oneLine(o3.id, 20), name: oneLine(o3.name, 60), items: (Array.isArray(o3.items) ? o3.items : []).slice(0, 60).map((x2) => {
        const i4 = x2 && typeof x2 === "object" ? x2 : {};
        return { id: oneLine(i4.id, 30), label: oneLine(i4.label, 60), on: i4.on === true, hint: i4.hint ? oneLine(i4.hint, 160) : void 0 };
      }).filter((i4) => i4.id && i4.label) };
    }) : null;
    const d3 = m3.disp && typeof m3.disp === "object" ? m3.disp : null;
    const dv = d3 ? {
      who: oneLine(d3.who, 12),
      clock: oneLine(d3.clock, 10),
      whoOpts: (Array.isArray(d3.whoOpts) ? d3.whoOpts : []).slice(0, 12).map((x2) => {
        const o3 = x2 && typeof x2 === "object" ? x2 : {};
        return { id: oneLine(o3.id, 12), label: oneLine(o3.label, 60) };
      }).filter((x2) => x2.id),
      doses: (Array.isArray(d3.doses) ? d3.doses : []).slice(0, 60).map((x2) => {
        const o3 = x2 && typeof x2 === "object" ? x2 : {};
        return { id: oneLine(o3.id, 30), label: oneLine(o3.label, 60), on: o3.on === true };
      }).filter((x2) => x2.id)
    } : null;
    return { may: m3.may === true, comp: groups, disp: dv, hard: m3.hard === true, said: Array.isArray(m3.said) ? m3.said.slice(0, 20).map((x2) => oneLine(x2, 160)) : void 0 };
  }
  function onSetsMsg(m3) {
    if (m3.type === "deedSetsAsk") {
      if (here(m3.from)) sendTo(m3.from, "deedSets", setsView(m3.from));
      return true;
    }
    if (m3.type === "deedSetsSet") {
      const said3 = here(m3.from) ? applySets(m3.from, m3.comp, m3.disp) : null;
      sendTo(m3.from, "deedSets", { ...setsView(m3.from), said: said3 || [] });
      return true;
    }
    if (m3.type === "deedSets") {
      if (!asked4[m3.from] || Date.now() - asked4[m3.from] > 12e4) return true;
      theirs12[m3.from] = { ...readView(m3), at: Date.now() };
      changed();
      return true;
    }
    return false;
  }

  // deed/src/ui/theirsets.tsx
  function TheirSetsScreen(props) {
    const mn = props.mn, v3 = theirSets(mn), name = nameOf(mn), [open2, setOpen] = d2(""), [waiting2, setWaiting] = d2(false);
    h2(() => {
      if (here(mn)) {
        askSets(mn);
        setWaiting(true);
        setTimeout(() => setWaiting(false), 5e3);
      }
    }, [mn]);
    const flip = (id, on2) => {
      sendSets(mn, { [id]: on2 }, null);
    };
    if (!here(mn)) return /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: [
      name,
      " isn't in your room: their settings open only in the same room."
    ] }) });
    if (!v3) return /* @__PURE__ */ u2("div", { class: "card", children: [
      /* @__PURE__ */ u2("p", { class: "muted", children: waiting2 ? "Askin' their Deed\u2026" : "Their Deed didn't answer: they may not run it (or an older one)." }),
      !waiting2 && /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
        askSets(mn);
        setWaiting(true);
        setTimeout(() => setWaiting(false), 5e3);
      }, children: "Ask again" })
    ] });
    if (!v3.may) return /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { class: "muted", children: `Their Deed doesn't let you change their settings. (That's their "Change your add-on settings" say-so: their owner and keyholders, unless they've said otherwise.)` }) });
    return /* @__PURE__ */ u2("div", { children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { class: "muted", children: [
          "Each change goes to ",
          name,
          " straight away: they're told, and it's written in their Ledger.",
          v3.hard ? " They're in hardcore: it holds till you or another keyholder change it." : " Their safeword puts back what you changed.",
          " Their limits and privacy stay theirs."
        ] }),
        v3.said && v3.said.length > 0 && /* @__PURE__ */ u2("div", { class: "say", children: [
          "Changed: ",
          v3.said.join("; "),
          "."
        ] }),
        v3.said && v3.said.length === 0 && /* @__PURE__ */ u2("div", { class: "say", children: "Nothin' changed (it was that already, or the farm girl has the last word on that one)." })
      ] }),
      v3.comp ? v3.comp.map((g2) => /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "\u{1F404} ",
          g2.name
        ] }),
        g2.id === "switches" && /* @__PURE__ */ u2("p", { class: "muted", children: "These are asked of the farm girl as if they'd said them, so her own rules hold (in hardcore she keeps them as they were)." }),
        g2.items.map((it) => /* @__PURE__ */ u2("label", { class: "tick", title: it.hint || "", children: [
          /* @__PURE__ */ u2("input", { type: "checkbox", checked: it.on, onChange: (e3) => flip(it.id, e3.currentTarget.checked) }),
          /* @__PURE__ */ u2("span", { children: [
            it.label,
            it.hint && open2 === it.id ? /* @__PURE__ */ u2("small", { class: "muted", children: [
              " \xB7 ",
              it.hint
            ] }) : null
          ] }),
          it.hint && /* @__PURE__ */ u2("button", { class: "btn", style: "padding:0 6px", onClick: (e3) => {
            e3.preventDefault();
            setOpen(open2 === it.id ? "" : it.id);
          }, children: "?" })
        ] }))
      ] })) : /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F404} Their Companion" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "They don't run the Farmhand Companion (or it's still loadin')." })
      ] }),
      v3.disp ? /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F489} Their Dispensary" }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Who can dose them" }),
          /* @__PURE__ */ u2("select", { "aria-label": "Who can dose them", value: v3.disp.who, onChange: (e3) => sendSets(mn, null, { who: e3.currentTarget.value }), children: v3.disp.whoOpts.map((o3) => /* @__PURE__ */ u2("option", { value: o3.id, children: o3.label })) })
        ] }),
        /* @__PURE__ */ u2("label", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Its clock" }),
          /* @__PURE__ */ u2("select", { "aria-label": "Its clock", value: v3.disp.clock, onChange: (e3) => sendSets(mn, null, { clock: e3.currentTarget.value }), children: [
            /* @__PURE__ */ u2("option", { value: "online", children: "doses wear off only while they're online" }),
            /* @__PURE__ */ u2("option", { value: "real", children: "doses wear off in real time" })
          ] })
        ] }),
        /* @__PURE__ */ u2("div", { class: "field", children: [
          /* @__PURE__ */ u2("span", { children: "Doses that can take them" }),
          /* @__PURE__ */ u2("div", { class: "row", children: v3.disp.doses.map((d3) => /* @__PURE__ */ u2("label", { class: "tick", children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: d3.on, onChange: (e3) => sendSets(mn, null, { off: { [d3.id]: !e3.currentTarget.checked } }) }),
            " ",
            d3.label
          ] })) })
        ] })
      ] }) : /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u{1F489} Their Dispensary" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "They don't run The Farmhand's Dispensary." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "\u2696\uFE0F Their Deed" }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "Their Deed's own settings are its pages, each behind its own say-so: their Rule book, punishments and curses, and on their page, their shifts, orders and who may do what." }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          askRules(mn);
          go({ id: "rules", title: name + "'s Rule book", arg: mn });
        }, children: "Their Rule book" }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
          askPun(mn);
          askCurses(mn);
          go({ id: "punish", title: name + "'s punishments & curses", arg: mn });
        }, children: "Their punishments & curses" }),
        /* @__PURE__ */ u2("button", { class: "btn", onClick: () => go({ id: "theirs", title: name, arg: mn }), children: "Their page" })
      ] })
    ] });
  }

  // deed/src/ui/changelog.tsx
  var LOG = [
    { v: "0.35", what: [
      "More ways to say when a rule holds. On top of rooms, people and the time of day: certain days of the week, only while you're alone (or with so many others there), in the farm's room or anywhere but, in map rooms, while your arousal is so high, and while you're bound, gagged, blindfolded, kneelin', collared, leashed, naked, in chastity, in a trance, denied, or on a shift (or while you aren't).",
      "All of them, or any one of them: the new \u201CIt holds\u201D box picks which.",
      "A Deed can carry its own \u201Cwhen\u201D now, for all its rules, and any rule clause can have one of its own. You read it before you sign. The farm's contracts can have one too, set by staff when they offer it.",
      "A Deed with a \u201Cwhen\u201D only goes to somebody whose Deed is this new, so an older one never holds those rules all the time by mistake."
    ] },
    { v: "0.34", what: [
      "The denial switch. Whoever may give \u201CDenial on\u201D and \u201CDenial off\u201D (your keyholders, to start with) flips it from their Deed's page for you (Orders, Arousal): for so long or till they switch it off, held on the edge or every one ruined. Whispered too: !deny, !deny 2h, !deny ruin 30m, !undeny. Their \u201CMake them come\u201D still works, one at a time.",
      "The farm's conditioning can switch it on for a while: an hour after a Deep session, three after No human left, a little while when a trigger with deny in it lands. Only for farm stock, four hours at most, and it never cuts a longer one short. Untick it on your Orders page if you'd rather it didn't.",
      "The farm's contracts don't hold your orgasms any more. One you've signed already lets that clause go by itself, and your orgasm rule goes back how it was before.",
      "Your safeword switches denial off (in hardcore, only the farm's)."
    ] },
    { v: "0.32", what: [
      "Challenge somebody to super dice from the Dice screen: a drop-down of everybody in your room (those whose Deed has answered marked \u2705), and their challenge card opens right there.",
      "The Companion's \u{1FAA4} Play tab has a \u{1F3B2} Super dice row: pick who, and the challenge opens in the Deed with them picked."
    ] },
    { v: "0.31", what: [
      "Super dice has modes, picked when you challenge somebody: Normal (each round lost is paid, as ever), Free play (nothin' on it at all: no forfeits, no ribbons or money, and the dice kit's free for both of you), and Hard mode (no round costs as it's lost; whoever loses the match pays every round's forfeit, the rounds they won too; a draw, each pays the rounds they lost). Both Deeds need 0.31 or newer; an older one's yes calls the game off before a die's rolled.",
      "Buy buttons on the duel: on your turn every piece of the kit shows, and one you don't hold is bought and used in one click (money off the farm, ribbons on it, used as soon as the farm says it's yours). Off your turn, Stock up opens a shop for your next turn. In free play it's all free.",
      "Hard mode for a punishment's dice against the house: lose the match (the house takes a draw) and every round's forfeit is paid; win it and nothin' is.",
      "Lines you owe can be said out loud in the room's chat, word for word: each one sent counts. With quiet lines, the line itself goes through."
    ] },
    { v: "0.30", what: [
      "The dice kit, for super dice, used on your turn before you roll: dice-ups (a d4, d6, d8 or d10 added to your roll, never past the die, and they can save a 1), a max roll (your roll lands one under the die, and nothin' cuts it), and sabotage (their next roll cut in half, or to a third).",
      "On the farm the kit's bought with ribbons and kept in the farm's books (the Dice page, ?buy, or the store's Dice kit shelf; ?dicekit shows yours). The farm takes one off you when you use it and tells both Deeds, so nobody can make one up. Anywhere else it's bought with the game's own money and kept in your Deed.",
      "Ribbons on it: tick it when you challenge somebody and the winner takes a tenth of the loser's ribbons (on the farm) or money (anywhere else). They see it before sayin' yes.",
      "The kit works against the house too."
    ] },
    { v: "0.29", what: [
      `Super dice: each of you rolls when you're ready, so there's time to tease about who's goin' to lose. A Roll button on the duel and the Dice screen, or /deed roll on its own. Tick "Roll for me" to have your dice roll themselves; left 10 minutes, a roll goes by itself.`,
      "The duel on screen: the two of you face to face over the room, nerve bars drainin' as the dice shrink, hearts for rounds won, the die tumblin' before it lands, and banners for each roll, each fall and the forfeit paid. The room gets the fanfare too. People watchin' with the Deed see the duel as well (switch that off on the Dice screen).",
      "Stakes made in the punishment maker: a piece (worn, named, your craft, their craft or an outfit code), an outfit, a curse, a dose, a rule set, lines or a shift. They see just what it'd be before sayin' yes.",
      "Super dice against the house, as a punishment: so many rounds, each lost one costin' what you set. Their own Deed plays the house, so nobody else need be there. It carries on after a reload, and the safeword stops it outside hardcore."
    ] },
    { v: "0.28", what: [
      "Dice (a new tile): any dice rolled out loud to the room (1d20, 2d6+3, d100), or /deed roll 2d6.",
      "Super dice against somebody with the Deed, from their page: 1d100, then each rolls as many sides as the last came up, till somebody rolls a 1 and loses the round. Pick how many rounds (up to 10): each is a whole game, and the stakes stack.",
      "Stakes: you set what THEY pay for each round they lose, round by round: restraints (how many, how long), lines to write, a rule for a while, one of the punishments already made for them, or a Deed of yours they sign. Nothin' set, it's a restraint a round (or climbin': one more each round). They see it before sayin' yes and settin' yours; you see theirs, and may still back out before the first roll.",
      "Fair dice: neither Deed can pick the numbers, and each checks the other's rolls. Sayin' yes is your say-so for what's at stake (your limits still hold), and your safeword stops a game."
    ] },
    { v: "0.27", what: [
      "What you call people (on your Ties): a name you see in place of theirs, in the room and its chat. Marked the only name, their own doesn't go when you say it (a name with it in, like \u201CMistress Lana\u201D, does; OOC does). You set them, or whoever has \u201CName the people you know\u201D (your owner, to start with); somebody without the Deed whispers !callme Mistress. Outside hardcore, your safeword lets you use their own names again.",
      "Your Rule book as a code: copy the rules that are on (each as it's set, and when it holds) as a line of text, and put a code on, yours or somebody's from their page. What may not be set stays as it is.",
      "/deed who: who in the room runs the Deed, which, and what they are to you."
    ] },
    { v: "0.26", what: [
      "Time spent, in your Tally: how long you've been bound, gagged, blindfolded, deafened, chaste, plugged or filled, kneelin', and on the edge, counted once a minute while you're on.",
      "Worn longest: the time in each piece of gear (a craft by its name). And every rule's breaks all told, not just the last 50.",
      "Whoever may read your Ledger sees these on your page too (not a private Deed's writer)."
    ] },
    { v: "0.25", what: [
      "Your notebook, in your Ledger: praise, a scoldin', or a note, up to 4,000 letters each. Your lovers can write in it to start with (\u201CWrite in your notebook\u201D on your Ties), and you can write your own. The newest 60 are kept on your account.",
      "Read it out: your keyholders (\u201CMake you read a note out loud\u201D), or whoever wrote a note, can have your Deed say it to the room, who wrote it first, a long one in pieces. Your safeword stops it halfway.",
      "On somebody's page, their notebook: write them one, read theirs (if they let you read their Ledger), and have one read out. Without the Deed: !praise, !scold, !note, and !readout (the newest, or !readout 3)."
    ] },
    { v: "0.24", what: [
      "First come, first served: a Deed with a rule another of your Deeds holds already isn't turned away any more. You can sign it; that clause waits its turn (its page says so, and behind which Deed), and takes over the moment the first one lets you go. Whoever got there first keeps that rule, its settings and its punishments meanwhile.",
      "Some lists add up while they wait: forbidden words, titles you must use, words swapped for others, and the voice's lines. Both Deeds' count."
    ] },
    { v: "0.23", what: [
      "The orders pad: on somebody's page, every order you may give them, one tap each, in sections (body, face, speech, arousal, rooms, time-outs).",
      "New orders: every pose the game lets you take yourself (arms down, arms spread, elbows or wrists behind, legs together); eyes, mouth and your emoticon; say it now; write lines (a sentence, up to 30 times, a minute a line: nothin' else you say goes till they're done); edge, make them come, ruin it, calm down, or set the meter; go to a room (made, private, if it isn't there), or back to the farm.",
      "The club's own time-outs: its isolation cell (up to an hour, and nothin' gets you out early), the asylum (up to a week), your keys locked away (up to a week), how long's left, and serving drinks for the maids. The cell, the asylum and the drinks are nobody's till you say so on your Orders page. Your safeword (outside hardcore) lets you out of the asylum and gives your keys back.",
      "Without the Deed, they're whispers, BCX's and BC+'s ways too: !eyes close, !mouth smile, !emoticon hearts, !arms elbows, !legs together, !saynow, !lines 10 I obey, !orgasm forced, !arousal 50, !goto, !goandwait, !cell 15m, !asylum 2h, !keys 1d, !timeleft, !drinks."
    ] },
    { v: "0.22", what: [
      "Their settings: your owner and keyholders can open your Farmhand Companion's switches (what the farm may do to you, and the farm's own switches) and your Dispensary's (who can dose you, its clock, which doses can take you) from your Deed's page, and change them. It's the new \u201CChange your add-on settings\u201D say-so on Ties: narrow it, or keep it to yourself. Your limits, privacy and how things look on your screen stay yours.",
      "You're told every change, and it's in your Ledger. Outside hardcore, your safeword puts back what they changed (unless you've changed it yourself since). In hardcore any keyholder may, and it holds."
    ] },
    { v: "0.21", what: [
      "Punishments made right on a rule's page: \u201CMake one just for this rule\u201D under what breakin' it brings, and that rule brings it.",
      "Gear from anywhere: a craft from your crafting list, one from theirs (the ones they haven't made private), what they're wearin', or one by its game name. A craft made in LSCG with \u201Ccursed\u201D or \u201Cenchanted\u201D in its name starts that LSCG curse from their own LSCG, if they've let its maker.",
      "Whole outfits as punishments: paste an outfit code (the game's, BCX's, LSCG's, MBS's or WCE's), or pick one you've kept (your LSCG outfit collection, MBS wheel outfits, your wardrobe, what you've on), restraints, clothes and the body's own as you tick. Held on, piece by piece, locked as you say; off after if it wasn't on before.",
      "Curses as punishments: everything they're wearin' of some sorts (BCX's \u201Ccurse all\u201D, the bare slots too if you like), an outfit put on and cursed, or one thing put on one slot and cursed. They lift when the punishment ends.",
      "A forced rule set its own way while the punishment lasts (doll talk at three words, say), and put back as it was after.",
      "Shifts as punishments: a shift owed, as livestock, a farmhand or a drone, worked within a time or owed till it's worked. It clocks them in by itself on the farm; worked, the punishment's over; given again while owed, it's longer.",
      "Shifts in Deeds: a clause that's a shift, theirs for as long as the Deed binds. Leavin' it early breaks the clause.",
      "Curses: curse a slot with a craft (yours or theirs) or a thing by name, put on first; curse many at once (everything worn of some sorts, or an outfit); allow another thing on a cursed slot.",
      "Orders: told to say a line, nothin' else they say, whisper or emote goes till they've typed it out and sent it (OOC in brackets does, and whispers to their owner, keyholders and the farm). Five minutes on, their Deed says it for them, and it counts as missed."
    ] },
    { v: "0.20", what: [
      "Shifts, part two: the farm dresses you for a shift (your stock outfit, or the farmhand uniform) and gives your own clothes back after, its padlocks opened. A tick on each shift turns it off; a drone shift keeps the drone card's own uniform.",
      "Their shifts on somebody's page: their owner and keyholders see them and the one they're on, and can let them off it. Whoever holds their \u201CSet your shifts\u201D say-so sets and takes off their shifts from their own Deed; they're told, and it's in their Ledger."
    ] },
    { v: "0.19", what: [
      "Shifts (/deed shifts, and /deed shift to clock in or out): time you belong to the farm as livestock, a farmhand, or a drone. On set days and hours (it clocks in by itself while you're on), for a set length, or so many hours a week. The farm girl switches your farm role for it and back after, and her office board shows who's on shift. Time only counts while you're on; pauses for real life; leavin' early while on breaks \u201CKeep your shifts\u201D if it's on you, unless a keyholder lets you off; the safeword ends it and breaks nothin'. Every tile on the menu is open now.",
      "Fixed: somebody's page said they didn't run the Deed when they did, so you couldn't offer them a Deed, and a signed Deed's updates didn't reach them. The Deed loads a moment after you land in your room, so nobody had said hi. Now it says hi when it loads, asks them straight out when you open their page (\u201CAskin' their Deed\u2026\u201D), and asks anybody it hasn't heard from. \u201CHere without the Deed\u201D is only noted after their Deed's been asked and hasn't answered.",
      "Fixed: back from somebody's page takes you back to their profile, not to your own Deed."
    ] },
    { v: "0.18", what: [
      "The Brand (/deed brand): hardcore's own ceremony, with three people. A keyholder of yours while you're in hardcore (or the farm) offers their brand, its words and any gear it welds on; you take it and ask somebody in the room to witness; they say so and it's sealed, on your Deed and theirs, and the room's told. Welded gear comes back if it's taken off. It's yours till the brander or the farm takes it off; your limits hold, and outside hardcore your safeword lifts it. Anybody can see whose brand you bear (on their page in the Deed)."
    ] },
    { v: "0.17", what: [
      "The Tally (/deed tally): counts that last. Deeds signed, kept to the end, let out early, ended by the safeword; rules broken, punishments, cursed gear put back; hardcore and the time spent in it; orders obeyed and missed. Whoever may read your Ledger sees it with it.",
      "Rooms (/deed rooms): keep the room you're in (its map too, if you like) or a code from the game's room editor. Put one back on a room you're admin of with a click, or open it in the game's Create room from the lobby.",
      "Orders (/deed orders): whisper !kneel, !stand, !spread, !fours, !back, !hands up, !come, !say and a line, !beg or !thank, or give them from their Deed's page. Each order says who may give it. Poses are done for you if you could take them yourself; the rest are yours to do in 90 seconds. A missed order counts, and breaks \u201CObey orders\u201D if it's on you."
    ] },
    { v: "0.14", what: [
      "The farm's contracts can come as Deeds: written by the farm, ended early only by the farm (unless either side may), and if 30 days pass without a proprietor in your room, you're offered your freedom.",
      "Ask the farm to free you, from anybody's Deed or from hardcore: say why, and only the farm's proprietors read it. If they agree, you're freed the next time you're on the farm. The writer's told it ended, never why.",
      "Somebody bound by a Deed you wrote, or in hardcore with your key, in your room three minutes with no Deed answerin': you're told, once in six hours.",
      "A Deed can hold the game's settings too (gear kept on relog, back to the room, locks that can't be picked...), up to 20 clauses, with a longer note."
    ] },
    { v: "0.13", what: [
      "Deeds: contracts that hold (/deed deeds). Write one: clauses that are the Rule book's rules (set how you want) or your own words, each with its own punishment; a length on the game server's clock (up to 30 days, or till it's released); who may end it early; and whether it needs hardcore. Offer it to somebody in the room with the Deed.",
      "Offered one, you read every line (how each rule's set, what each break brings) and sign it or turn it down. Signed, its rules and punishments are locked till it ends. The writer can always let you go; you can always ask to be let out.",
      "Both sides keep a copy. A wiped Deed gets it back the next time you share a room with the writer, with the time already served (a seal on your account remembers what you signed). Wipe that too and the writer's told: walkin' away shows.",
      "Your safeword ends a Deed, unless it holds you in hardcore (then it asks your keyholders). One till it's released offers you your freedom after 30 days without the writer in your room.",
      "On somebody's page: the Deeds bindin' them that they let you see."
    ] },
    { v: "0.12", what: [
      "Quotas, a new group in the Rule book: who may set them, your limits, hardcore and what missin' one brings are the Rule book's own.",
      "The farm's two, your milk quota (any amount, in any unit) and your sex drone quota (uses a shift): set here, your Deed tells the farm girl, and she says how you're doin'. She takes a raise from anybody; under the farm's own number only from somebody else, never from you, and under what her staff set only from staff or your owner. Short at the farm, she tells your Deed, and it's a break.",
      "The Deed's own, counted on your Deed: orgasms (at least, or no more than), bein' used, sayin' a line, time on your knees, time in gear, time on the farm, and loads taken (your Dispensary counts those, 0.37.0 or later). Judged at your day's end, only on days you were in a room long enough (each one says how long)."
    ] },
    { v: "0.11", what: [
      "A load takes any amount, in mL, litres, ounces, cups, pints or gallons (up to what one hole takes).",
      "An addictive load: the one who takes it keeps thinkin' about whose seed it was, every so often, harder and oftener the more loads they take. The maker can write up to five lines of their own for those thoughts. Only they see them; deep in it, the room notices now and then. It wears off (half a day a load, a week at most); their safeword clears it, and they can switch it off in their Dispensary (\u201CAddictive seed can hook me\u201D). Needs the Dispensary 0.36.0.",
      "On a proprietor's Deed: their kryptonite as a punishment. The farm girl keeps the word and the clock; the Deed only asks her. Not with her, and it waits till they are (a day at most). Their safeword ends it."
    ] },
    { v: "0.10", what: [
      "A dose punishment can hold up to four doses, each set up on its own: how strong (half, whole, double or triple), how long each lasts, and its own pick where it has one: where Fill-Out fills you out, which spot Tender makes tender, what the Statue Serum turns you to, which animal's tongue, which hole, how much more room.",
      "A load (the Seed dose): where it goes, how much, and whether it's an ovipositor's. An ovipositor's pumps a clutch of eggs into a pussy or an ass, for somebody who's said ?eggs on at the farm; the farm girl books the clutch.",
      "How it's given: once, as a time-release capsule, on an IV drip (kept in you the whole time the punishment runs, and it wears off soon after), or by an auto-injector (one now, then one every so many minutes while it runs). A drip or an injector shows under Runnin' now, and Lift takes it out.",
      "The Dispensary's own safeword takes a drip or an injector out too. Needs the Dispensary 0.35.0."
    ] },
    { v: "0.9", what: [
      "A dose as a punishment: one of the Dispensary's (whole, half or double), given only if the one givin' it is on your Dispensary's own list of who may dose you, and only if you haven't switched that dose off there. It runs on the Dispensary's clock. Needs the Dispensary 0.34.0.",
      "Your safeword (outside hardcore) lifts the doses the Deed gave you. The game's own safeword is the Dispensary's to answer, as always."
    ] },
    { v: "0.8", what: [
      "Curses: a slot of yours held as it is (gear, clothes, or your own hair and eyes). Taken off, it comes back; somethin' else put there is swapped back; kept just as it is, its colour and settings come back too. It can be locked (only if nothin' else has locked it), allow more than one thing, or keep the slot bare.",
      "A curse can hold only in some rooms, while somebody is there, or at certain times, and end on a date (switched off, or lifted).",
      "A new say-so, Curse you, for cursin', switchin' on and off, and liftin'. Your owner and keyholders can do it from their own Deed. Mark the slots that are never cursed: yours alone.",
      "A punishment holdin' the same slot goes first. Your safeword switches curses off outside hardcore, and the game's own safeword always does, even in hardcore."
    ] },
    { v: "0.7", what: [
      "Punishments: made once and named. Gear put on you (taken from what you're wearin' there, just as it is, or named), locked if it says; a rule forced on you; or lines to write, with no talkin' out loud till they're written (whispers and brackets still go). Each lasts so long, or till it's lifted.",
      "Each rule says what breakin' it brings: which punishments, after how many breaks in how many minutes, and what happens when it's broken again while one's runnin' (it gets longer, starts over, or nothin' more). Every break counts, logged or not.",
      "Gear taken off goes back on, and comes off again when it's over if it wasn't on before. Somebody else's lock is left be, and somethin' fought over and over rests a minute. A rule forced on is put back as it was after.",
      "A new say-so, Punish you: who makes punishments, gives them, lifts them, and says what breakin' a rule brings. Your owner and keyholders can do it from their own Deed.",
      "Your safeword ends them: outside hardcore all of them, and in hardcore the lines and the ones that keep you from talkin'. The game's own safeword ends the gear ones too, even in hardcore."
    ] },
    { v: "0.6", what: [
      "Social in the Rule book: greet the room (said for you, or you say it first), greet newcomers, a farewell, hello to the club, listen to my voice, your friends, blacklist and whitelist, friends hidden while blind, your nickname and profile held (yours put back after), your emoticon, who may leash you (the farm always may), your owner, lovers and subs, no activities, your difficulty, no maid's rescue, no club slave work, no GGTS, names and icons hidden, time kept, and money watched.",
      "Game settings in the Rule book: twenty of the game's own settings can be held where they're set (who may use gear on you, your arousal meter, what you miss blind and deaf, lock timers and more). Yours comes back when the rule ends. The game's safeword is never one of them.",
      "Hands off your own Rule book: while you're bound (or always), those with the say change it for you. Your limits stay yours."
    ] },
    { v: "0.5", what: [
      "Items and locks in the Rule book, each on yourself or on others: freein' (low-difficulty things can still come off, and swappin' can be stopped too), tyin' up (or only not those more dominant than you), remotes, keys, pickin' locks, lockin', the wardrobe, and usin' only your own gear on others.",
      "Rooms in the Rule book: no makin' rooms, only these rooms, no leavin' (at all, or while somebody of a place is there), come when called (a beep with the words and their room), the room admin screen, admin while bound, hand over admin, and always carry a suitcase.",
      "No leavin' never stops you bein' moved (a leash, a kick, the game's own safeword), and closin' the tab always works."
    ] },
    { v: "0.4", what: [
      "Senses in the Rule book: harder of hearing and harder to see (on top of what you wear), always heard and always seen (by place or by name), catch some words, hear like your animal (only farm words and your name get through), and fully blind (any blindfold, closed eyes).",
      "Body in the Rule book: kneel, held in a position (arms, legs, or all of you), forbidden poses, leave slowly, your orgasms (edged, ruined, or no resisting), secret arousal, and when you're idle (the AFK face, closed eyes, kneeling, a reply to whispers).",
      "Pose rules never fight your gear: where a restraint holds you, they leave it be. Idle only counts while you're in a room; being offline never does."
    ] },
    { v: "0.3", what: [
      "The Rule book: BCX's and BC+'s rules in one book, starting with speech. Forbidden words, words you must say, doll talk, say at least, only set phrases, only sounds, speaking out loud, emotes, whispering, titles, swapped words, no shouting, speaking like your animal, faltering, garbled speech, whispers to you, and retype it.",
      "Each rule is on or off. When it's on it can be enforced (your message stays in your box and doesn't go) and logged (the break goes in your Ledger).",
      `When a rule holds: always, or only in public or private rooms, in rooms with a name (or never in them), while somebody of a place on your ladder is there (or isn't), while certain people are there, between two times of day, and until a date. Every rule follows the Rule book's own "when" unless it has its own.`,
      "Your limits, rule by rule: open, limited (only those with the say-so for limited rules), or never. They're yours alone, and frozen in hardcore.",
      "Two new say-sos in Ties: who may put rules on you, and who may touch the ones you've marked limited.",
      "No OOC (at all, or while gagged), beeps you send (none, or no words in them) and beeps to you. Your owner, keyholders and the farm can always be whispered and beeped, and your safeword lifts these three even in hardcore.",
      "Your safeword, outside hardcore, takes every rule off you. The Rule book can never turn the safeword off.",
      "Every other rule leaves OOC (in brackets) alone, and a message that's only OOC always goes.",
      "Somebody else's Rule book, from their page: see it if they let you, and change it where you have the say. Every change is shown to them and kept in their Ledger."
    ] },
    { v: "0.2", what: [
      "Ties: who you belong to, top to bottom (the farm for farm stock, your owner, keyholders, farm staff, lovers, mistresses, then the rest), and mistresses added by member number.",
      "Who may do what: each say-so goes to a place on the ladder and everybody above it. Nobody can give one a place higher than their own.",
      "Four presets: In charge, Switch, Livestock and Property. Property gives your own say away; somebody with the say gives it back, or your safeword does (outside hardcore).",
      "In hardcore your keyholders hold the say over your Deed.",
      "Somebody else's Deed: see who they belong to and who may do what, if they let you, and change what you're allowed to. Every change is shown to them and kept in their Ledger.",
      "Who reads your Ledger moved from Settings to Ties."
    ] },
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

  // deed/src/roomsave.ts
  var MAX_ROOMS = 12;
  var nums = (v3) => Array.isArray(v3) ? [...new Set(v3.filter((x2) => typeof x2 === "number" && Number.isInteger(x2) && x2 > 0))].slice(0, 1e3) : [];
  var words = (v3, n3) => Array.isArray(v3) ? v3.filter((x2) => typeof x2 === "string").map((x2) => x2.slice(0, 40)).slice(0, n3) : [];
  var str2 = (v3, n3) => typeof v3 === "string" ? v3.slice(0, n3) : "";
  function tidy(raw, withMap) {
    const r3 = raw && typeof raw === "object" ? raw : null;
    if (!r3 || typeof r3.Name !== "string") return null;
    const m3 = r3.MapData && typeof r3.MapData === "object" ? r3.MapData : null;
    const MapData = { Type: m3 && typeof m3.Type === "string" ? m3.Type.slice(0, 20) : "Never" };
    if (withMap && m3) {
      if (typeof m3.Fog === "boolean") MapData.Fog = m3.Fog;
      if (typeof m3.Tiles === "string" && m3.Tiles.length <= 4e4) MapData.Tiles = m3.Tiles;
      if (typeof m3.Objects === "string" && m3.Objects.length <= 4e4) MapData.Objects = m3.Objects;
    }
    const c3 = r3.Custom && typeof r3.Custom === "object" && !Array.isArray(r3.Custom) ? r3.Custom : null;
    let Custom;
    if (c3) {
      Custom = {};
      for (const [k3, v3] of Object.entries(c3).slice(0, 12)) if (/^[A-Za-z]{1,30}$/.test(k3) && (typeof v3 === "string" ? v3.length <= 400 : typeof v3 === "number" || typeof v3 === "boolean")) Custom[k3] = v3;
    }
    return {
      Name: str2(r3.Name, 20).trim(),
      Language: str2(r3.Language, 4) || "EN",
      Description: str2(r3.Description, 100),
      Background: str2(r3.Background, 100),
      Limit: Math.max(2, Math.min(20, Math.round(Number(r3.Limit) || 10))),
      Admin: nums(r3.Admin),
      Whitelist: nums(r3.Whitelist),
      Ban: nums(r3.Ban),
      BlockCategory: words(r3.BlockCategory, 20),
      Game: str2(r3.Game, 30),
      Visibility: words(r3.Visibility, 6),
      Access: words(r3.Access, 6),
      MapData,
      Custom,
      Space: typeof r3.Space === "string" ? r3.Space.slice(0, 20) : void 0
    };
  }
  function roomNow(withMap) {
    if (!inRoom() || !W.ChatRoomData) return null;
    let r3 = null;
    try {
      r3 = typeof W.ChatRoomGetSettings === "function" ? W.ChatRoomGetSettings(W.ChatRoomData) : null;
    } catch (e3) {
      r3 = null;
    }
    return tidy(r3 || W.ChatRoomData, withMap);
  }
  var amAdmin = () => {
    try {
      return inRoom() && (typeof W.ChatRoomPlayerIsAdmin === "function" ? !!W.ChatRoomPlayerIsAdmin() : nums((W.ChatRoomData || {}).Admin).includes(me()));
    } catch (e3) {
      return false;
    }
  };
  var encode = (s3) => W.LZString ? W.LZString.compressToBase64(JSON.stringify(s3)) : "";
  function decode(code, withMap) {
    try {
      const t3 = W.LZString && W.LZString.decompressFromBase64(String(code || "").trim());
      return t3 ? tidy(JSON.parse(t3), withMap !== false) : null;
    } catch (e3) {
      return null;
    }
  }
  var rooms = () => st().rooms;
  var roomList = () => Object.entries(st().rooms).sort((a3, b2) => b2[1].at - a3[1].at);
  var newId5 = () => "r" + Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  function keep3(name, s3, map) {
    if (Object.keys(rooms()).length >= MAX_ROOMS) return "You've " + MAX_ROOMS + " rooms kept already: let one go first.";
    const code = encode(s3);
    if (!code) return "The game's packer isn't here, so the room can't be kept.";
    if (code.length > 12e3) return map ? "That room's map is too big to keep: keep it without the map." : "That room's too big to keep.";
    rooms()[newId5()] = { name: oneLine(name, 40) || s3.Name || "A room", at: now(), code, map, from: s3.Name };
    save();
    changed();
    return "";
  }
  function keepRoom(name, withMap) {
    const s3 = roomNow(withMap);
    if (!s3) return "You need to be in a room to keep it.";
    return keep3(name || s3.Name, s3, withMap && !!s3.MapData.Tiles);
  }
  function keepCode(name, code) {
    const s3 = decode(code);
    if (!s3) return "That isn't a room code the game gave: in the room editor, Export copies one.";
    return keep3(name || s3.Name, s3, !!s3.MapData.Tiles);
  }
  function dropRoom(id) {
    if (!rooms()[id]) return false;
    delete rooms()[id];
    save();
    changed();
    return true;
  }
  function renameRoom(id, name) {
    const r3 = rooms()[id], n3 = oneLine(name, 40);
    if (!r3 || !n3) return false;
    r3.name = n3;
    save();
    changed();
    return true;
  }
  var codeOf2 = (id) => rooms()[id] ? rooms()[id].code : "";
  function putBack(id, withName) {
    const r3 = rooms()[id], s3 = r3 && decode(r3.code);
    if (!s3) return "That kept room can't be read.";
    if (!inRoom()) return "You need to be in a room: or, in the lobby, open it in Create room.";
    if (!amAdmin()) return "You're not an admin of this room, so it isn't yours to change.";
    const cur2 = roomNow(true);
    const Room = { ...s3, Name: withName ? s3.Name : cur2 ? cur2.Name : s3.Name, Admin: [.../* @__PURE__ */ new Set([...s3.Admin, me()])], Space: cur2 ? cur2.Space : s3.Space };
    if (Room.Space === void 0) delete Room.Space;
    if (!r3.map && cur2) Room.MapData = cur2.MapData.Type === s3.MapData.Type ? cur2.MapData : s3.MapData;
    if (!Room.Custom) delete Room.Custom;
    if (typeof W.ServerSend !== "function") return "The game isn't connected.";
    const P4 = W.Player;
    W.ServerSend("ChatRoomAdmin", { MemberNumber: P4 && typeof P4.ID === "number" ? P4.ID : 0, Room, Action: "Update" });
    return "";
  }
  function openCreate(id, done2) {
    const r3 = rooms()[id], s3 = r3 && decode(r3.code);
    if (!s3) return "That kept room can't be read.";
    if (inRoom()) return "You're in a room: leave it first, or put this one back on it.";
    if (typeof W.ChatAdminStart !== "function") return "The game's Create room isn't here (you need to be in the lobby).";
    if (W.CurrentScreen !== "ChatSearch") return "Go to the lobby (the room list) first.";
    const fill2 = { ...s3, Admin: [.../* @__PURE__ */ new Set([...s3.Admin, me()])] };
    delete fill2.Space;
    try {
      W.ChatAdminStart("create");
    } catch (e3) {
      return "The game's Create room didn't open.";
    }
    let tries3 = 0;
    const go3 = () => {
      if (W.CurrentScreen !== "ChatAdmin" || typeof W.ChatEditorAdminSettingsImport !== "function") {
        if (++tries3 < 30) setTimeout(go3, 100);
        else if (done2) done2("The game's Create room didn't open.");
        return;
      }
      try {
        W.ChatEditorAdminSettingsImport(fill2);
        if (done2) done2("");
      } catch (e3) {
        if (done2) done2("The game wouldn't take all of it: check the fields before you press Create.");
      }
    };
    setTimeout(go3, 50);
    return "";
  }

  // deed/src/ui/rooms.tsx
  function RoomsScreen() {
    const [name, setName2] = d2(""), [map, setMap] = d2(false), [code, setCode] = d2(""), [said3, setSaid] = d2("");
    const [sure, setSure] = d2(""), [shown, setShown] = d2(""), [named, setNamed] = d2(""), [newName, setNewName] = d2("");
    const list3 = roomList(), inside = inRoom(), admin = inside && amAdmin(), lobby = !inside && W.CurrentScreen === "ChatSearch";
    const cur2 = inside ? roomNow(false) : null;
    const tell = (why, ok) => {
      setSaid(why || ok);
      draw();
    };
    return /* @__PURE__ */ u2("div", { class: "rooms", children: [
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("p", { children: "Room setups you've kept: its name, description, background, size, who's admin, whitelisted and banned, what's blocked, who can see it and come in, and its map if you like. Put one back with a click." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: inside ? admin ? "You're admin here: puttin' one back changes this room (it keeps this room's name unless you say)." : "You're not an admin here, so you can keep this room but not change it." : lobby ? "You're in the lobby: open one in the game's Create room, then press Create." : "Go to a room to keep it or put one back, or to the lobby to make one from it." })
      ] }),
      said3 && /* @__PURE__ */ u2("div", { class: "card", children: /* @__PURE__ */ u2("p", { children: said3 }) }),
      inside && /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "Keep this room",
          cur2 ? ": " + cur2.Name : ""
        ] }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "text", maxLength: 40, placeholder: cur2 ? cur2.Name : "Its name", value: name, onInput: (e3) => setName2(e3.currentTarget.value) }),
          /* @__PURE__ */ u2("label", { children: [
            /* @__PURE__ */ u2("input", { type: "checkbox", checked: map, onChange: (e3) => setMap(e3.currentTarget.checked) }),
            " with its map"
          ] }),
          /* @__PURE__ */ u2("button", { class: "btn acc", disabled: list3.length >= MAX_ROOMS, onClick: () => {
            const w3 = keepRoom(name.trim(), map);
            if (!w3) setName2("");
            tell(w3, "Kept.");
          }, children: "Keep it" })
        ] })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: [
          "Kept rooms (",
          list3.length,
          " of ",
          MAX_ROOMS,
          ")"
        ] }),
        list3.length ? /* @__PURE__ */ u2("ul", { class: "list", children: list3.map(([id, r3]) => {
          const s3 = decode(r3.code);
          return /* @__PURE__ */ u2("li", { children: [
            /* @__PURE__ */ u2("span", { class: "grow", children: [
              named === id ? /* @__PURE__ */ u2("span", { class: "row", children: [
                /* @__PURE__ */ u2("input", { type: "text", maxLength: 40, value: newName, onInput: (e3) => setNewName(e3.currentTarget.value) }),
                /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
                  renameRoom(id, newName);
                  setNamed("");
                }, children: "Save" })
              ] }) : /* @__PURE__ */ u2("b", { children: r3.name }),
              /* @__PURE__ */ u2("span", { class: "muted", children: [
                " \xB7 ",
                s3 ? s3.Name + ", " + s3.Limit + " folk, " + (s3.Background || "no background") : "can't be read",
                r3.map ? ", with its map" : "",
                " \xB7 kept ",
                when(r3.at)
              ] }),
              s3 && s3.Description ? /* @__PURE__ */ u2("span", { class: "muted", children: [
                /* @__PURE__ */ u2("br", {}),
                s3.Description
              ] }) : null
            ] }),
            admin && (sure === id + ":back" ? /* @__PURE__ */ u2("span", { class: "row", children: [
              /* @__PURE__ */ u2("button", { class: "btn acc", onClick: () => {
                tell(putBack(id, false), "Sent: the room changes in a moment.");
                setSure("");
              }, children: "Put it back" }),
              /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
                tell(putBack(id, true), "Sent, name and all.");
                setSure("");
              }, children: "With its name too" })
            ] }) : /* @__PURE__ */ u2("button", { class: "btn acc", onClick: () => setSure(id + ":back"), children: "Put it back\u2026" })),
            lobby && /* @__PURE__ */ u2("button", { class: "btn acc", onClick: () => {
              const w3 = openCreate(id, (why) => tell(why, "Filled in: check it, then press Create."));
              if (w3) tell(w3, "");
            }, children: "Make a room from it" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setShown(shown === id ? "" : id), children: shown === id ? "Hide its code" : "Its code" }),
            /* @__PURE__ */ u2("button", { class: "btn", onClick: () => {
              setNamed(named === id ? "" : id);
              setNewName(r3.name);
            }, children: "Rename" }),
            sure === id + ":drop" ? /* @__PURE__ */ u2("button", { class: "btn bad", onClick: () => {
              dropRoom(id);
              setSure("");
            }, children: "Yes, let it go" }) : /* @__PURE__ */ u2("button", { class: "btn", onClick: () => setSure(id + ":drop"), children: "Let go\u2026" }),
            shown === id && /* @__PURE__ */ u2("textarea", { class: "code", rows: 3, readOnly: true, value: codeOf2(id), onFocus: (e3) => e3.currentTarget.select() })
          ] });
        }) }) : /* @__PURE__ */ u2("p", { class: "muted", children: "None kept yet." }),
        /* @__PURE__ */ u2("p", { class: "muted", children: "A kept room's code is the game's own: paste it into the room editor's Import, or keep one from its Export below." })
      ] }),
      /* @__PURE__ */ u2("div", { class: "card", children: [
        /* @__PURE__ */ u2("h2", { children: "Keep a room code" }),
        /* @__PURE__ */ u2("textarea", { class: "code", rows: 3, placeholder: "Paste a code from the game's room editor (Export)", value: code, onInput: (e3) => setCode(e3.currentTarget.value) }),
        /* @__PURE__ */ u2("div", { class: "row", children: [
          /* @__PURE__ */ u2("input", { type: "text", maxLength: 40, placeholder: "Call it (optional)", value: inside ? "" : name, onInput: (e3) => setName2(e3.currentTarget.value) }),
          /* @__PURE__ */ u2("button", { class: "btn", disabled: !code.trim() || list3.length >= MAX_ROOMS, onClick: () => {
            const w3 = keepCode(inside ? "" : name.trim(), code);
            if (!w3) {
              setCode("");
              setName2("");
            }
            tell(w3, "Kept.");
          }, children: "Keep it" })
        ] })
      ] })
    ] });
  }

  // deed/src/ui/window.tsx
  var host = null;
  var mount = null;
  var closed2 = () => {
  };
  function whenClosed(f4) {
    closed2 = f4;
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
  function place2() {
    const vw = W.innerWidth || 1024, vh = W.innerHeight || 768, saved2 = st().win;
    ui.w = Math.min(saved2 ? saved2.w : 760, vw * 0.96);
    ui.h = Math.min(saved2 ? saved2.h : 620, vh * 0.92);
    ui.x = saved2 ? Math.max(0, Math.min(saved2.x, vw - 120)) : Math.max(8, (vw - ui.w) / 2);
    ui.y = saved2 ? Math.max(0, Math.min(saved2.y, vh - 60)) : Math.max(8, (vh - ui.h) / 2);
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
      case "ties":
        return /* @__PURE__ */ u2(TiesScreen, {});
      case "rules":
        return /* @__PURE__ */ u2(RuleBookScreen, { mn: Number(s3.arg) || 0 });
      case "rule":
        return /* @__PURE__ */ u2(RuleScreen, { arg: String(s3.arg || "") });
      case "rulewhen":
        return /* @__PURE__ */ u2(RuleWhenScreen, { mn: Number(s3.arg) || 0 });
      case "punish":
        return /* @__PURE__ */ u2(PunishScreen, { mn: Number(s3.arg) || 0 });
      case "deeds":
        return /* @__PURE__ */ u2(DeedsScreen, { mn: Number(s3.arg) || 0 });
      case "deed":
        return /* @__PURE__ */ u2(DeedScreen, { id: String(s3.arg || "") });
      case "soon":
        return /* @__PURE__ */ u2(SoonScreen, { name: String(s3.arg || "") });
      case "theirs":
        return /* @__PURE__ */ u2(TheirsScreen, { mn: Number(s3.arg) || 0 });
      case "sets":
        return /* @__PURE__ */ u2(TheirSetsScreen, { mn: Number(s3.arg) || 0 });
      case "changelog":
        return /* @__PURE__ */ u2(ChangelogScreen, {});
      case "tally":
        return /* @__PURE__ */ u2(TallyScreen, {});
      case "rooms":
        return /* @__PURE__ */ u2(RoomsScreen, {});
      case "orders":
        return /* @__PURE__ */ u2(OrdersScreen, {});
      case "brand":
        return /* @__PURE__ */ u2(BrandScreen, {});
      case "shifts":
        return /* @__PURE__ */ u2(ShiftsScreen, {});
      case "dice":
        return /* @__PURE__ */ u2(DiceScreen, { pick: typeof s3.arg === "number" ? s3.arg : 0 });
      default:
        return /* @__PURE__ */ u2(MenuScreen, {});
    }
  }
  function App() {
    const S7 = st(), cur2 = current(), deep = ui.stack.length > 1;
    const cls = "fd" + (S7.light ? " light" : "") + (S7.themed ? " themed" : "") + (ui.max ? " max" : "") + (phone() ? " phone" : "") + (ui.min ? " min" : "");
    return /* @__PURE__ */ u2("div", { class: cls, style: { left: ui.x + "px", top: ui.y + "px", width: ui.w + "px", height: ui.h + "px" }, role: "dialog", "aria-label": "The Farmhand's Deed", children: [
      /* @__PURE__ */ u2("div", { class: "bar", children: [
        deep && /* @__PURE__ */ u2("button", { title: backToProfile() ? "Back to their profile (Esc)" : "Back (Esc)", "aria-label": "Back", onClick: back, children: "\u2190" }),
        /* @__PURE__ */ u2("span", { class: "brand", title: "The Farmhand's Deed", children: deep ? "\u{1F33E} Deed" : "\u{1F33E} The Farmhand's Deed" }),
        /* @__PURE__ */ u2("span", { class: "where", children: cur2.title }),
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
      /* @__PURE__ */ u2("main", { children: /* @__PURE__ */ u2(Body, { s: cur2 }, ui.stack.length + ":" + cur2.id + ":" + String(cur2.arg || "")) })
    ] });
  }
  function draw2() {
    if (host && mount) R(/* @__PURE__ */ u2(App, {}), mount);
  }
  var windowOpen = () => !!host;
  function openWindow(first, from) {
    if (!host) {
      host = W.document.createElement("div");
      host.id = "farmhand-deed";
      const root = host.attachShadow({ mode: "open" });
      const style2 = W.document.createElement("style");
      style2.textContent = CSS;
      root.appendChild(style2);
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
      place2();
    }
    ui.open = true;
    ui.min = false;
    ui.from = from || 0;
    ui.stack = first && first.id !== "menu" ? [MENU, first] : [MENU];
    draw2();
  }
  function closeWindow() {
    ui.open = false;
    ui.from = 0;
    if (host) {
      if (mount) R(null, mount);
      host.remove();
      host = null;
      mount = null;
    }
    try {
      closed2();
    } catch (e3) {
    }
  }
  setRedraw(draw2, closeWindow, (mn) => {
    try {
      const C4 = (W.ChatRoomCharacter || []).find((c3) => c3 && c3.MemberNumber === mn);
      if (C4 && typeof W.InformationSheetLoadCharacter === "function") W.InformationSheetLoadCharacter(C4);
    } catch (e3) {
    }
  });

  // deed/src/safeword.ts
  function safeword(from) {
    const deals = hardOn() ? [] : dealsSafeword();
    if (deals.length) note("\u{1F54A}\uFE0F Safeword: " + (deals.length === 1 ? "your Deed " + deals[0] + " is" : "your Deeds " + deals.join(", ") + " are") + " over. The writer's told.");
    if (denySafeword()) note("\u{1F54A}\uFE0F Safeword: your denial's switched off. You may come.");
    if (ordersSafeword()) note("\u{1F54A}\uFE0F Safeword: the order you'd been given is dropped.");
    if (notesSafeword()) note("\u{1F54A}\uFE0F Safeword: you stop readin' that note out.");
    if (diceSafeword()) note("\u{1F54A}\uFE0F Safeword: the dice stop.");
    if (namesSafeword()) note("\u{1F54A}\uFE0F Safeword: you may use everybody's own names again (the names you were given stay, as names).");
    shiftSafeword();
    const ended = punSafeword(hardOn(), from);
    if (ended.length) note("\u{1F54A}\uFE0F Safeword: " + (ended.length === 1 ? "your punishment's" : "your punishments are") + " over (" + ended.join(", ") + ").");
    const cursed = curseSafeword(hardOn(), from);
    if (cursed) note("\u{1F54A}\uFE0F Safeword: " + (cursed === 1 ? "your curse is" : "your " + cursed + " curses are") + " switched off" + (hardOn() ? ". Your keyholders can switch them back on." : "."));
    if (hardOn()) {
      const freed = liftForSafeword(true);
      if (freed.length) note("\u{1F54A}\uFE0F Safeword: you may talk again. Off: " + freed.join(", ") + ". Your keyholders can put them back.");
      add(me(), "safe", from === "game" ? "used the game's safeword: your body's free, and hardcore asks your keyholders" : "said the safeword in the Deed: hardcore asks your keyholders");
      askOut();
      return;
    }
    if (brandSafeword(false)) note("\u{1F54A}\uFE0F Safeword: the brand's off you (and its welds).");
    const back2 = giveBack(), lifted = liftForSafeword(false), sets = setsSafeword();
    if (lifted.length) note("\u{1F54A}\uFE0F Safeword: every rule's off you (" + lifted.join(", ") + ").");
    if (sets.length) note("\u{1F54A}\uFE0F Safeword: the settings your keyholders changed are back as they were (" + sets.join("; ") + ").");
    if (locksSafeword()) note("\u{1F54A}\uFE0F Safeword: the asylum's let you go, and your keys are back (where an order of your Deed's put them).");
    add(me(), "safe", (from === "game" ? "used the game's safeword" : "said the safeword in the Deed") + (back2 ? ": your say over your own Deed came back to you" : ""), true);
    if (back2) note("\u{1F54A}\uFE0F Safeword: your say over your own Deed is back with you. Your keyholders and owner can see that in your Ledger.");
    else if (from === "deed") note("\u{1F54A}\uFE0F Nothin' in your Deed holds you just now. The game's own safeword frees your body any time.");
  }
  function initSafeword(mod2) {
    for (const f4 of ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"]) {
      try {
        mod2.hookFunction(f4, 0, (args, next2) => {
          const r3 = next2(args);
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
  var T3 = 4e12;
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
          since: num2(H2.since, 0, T3),
          until: num2(H2.until, 0, T3),
          checkAt: num2(H2.checkAt, 0, T3),
          log: Array.isArray(H2.log) ? H2.log.filter((l3) => !!l3 && typeof l3 === "object").slice(-50).map((l3) => ({ t: num2(l3.t, 0, T3), by: Math.round(num2(l3.by, 0, 1e9)), what: clip(l3.what, 200) })) : []
        },
        wards: {}
      };
      if (d3.wards && typeof d3.wards === "object") {
        for (const [k3, x2] of Object.entries(d3.wards).slice(0, 50)) {
          if (!/^\d{1,9}$/.test(k3) || !x2 || typeof x2 !== "object") continue;
          const o3 = x2;
          out.wards[k3] = { name: oneLine(o3.name, 40), until: num2(o3.until, 0, T3), due: num2(o3.due, 0, T3), seen: num2(o3.seen, 0, T3), checked: num2(o3.checked, 0, T3), asked: num2(o3.asked, 0, T3) };
        }
      }
      return out;
    } catch (e3) {
      return null;
    }
  }
  function takeOver2() {
    const S7 = st(), D4 = readDispensary(), said3 = [];
    const first = !S7.moved;
    if (D4 && first) {
      let n3 = 0;
      for (const k3 of D4.keys) if (k3 !== me() && !S7.keys.includes(k3) && S7.keys.length < MAX_KEYS) {
        S7.keys.push(k3);
        n3++;
      }
      if (n3) said3.push(n3 + " keyholder" + (n3 === 1 ? "" : "s"));
      let w3 = 0;
      for (const [k3, x2] of Object.entries(D4.wards)) if (!S7.wards[k3]) {
        S7.wards[k3] = Object.assign({}, x2, { deed: false });
        w3++;
      }
      if (w3) said3.push(w3 + " key" + (w3 === 1 ? "" : "s") + " you hold");
      if (D4.stock && !S7.stock) {
        S7.stock = true;
        said3.push("your place on the farm's books");
      }
    }
    if (D4 && D4.hard.on && !S7.hard.on && D4.hard.since > S7.hard.ended && D4.hard.since > S7.hard.since) {
      const H2 = D4.hard, t3 = now();
      const until = H2.until ? Math.min(H2.until, Math.max(H2.since, H2.checkAt) + CHECK_DAYS * DAY) : 0;
      if (!(until && until <= t3)) {
        S7.hard = { on: true, since: H2.since, until, checkAt: H2.checkAt || H2.since, ended: S7.hard.ended };
        for (const l3 of H2.log) S7.ledger.push({ t: l3.t, by: l3.by, k: "move", what: "(Dispensary) " + l3.what });
        S7.ledger.sort((a3, b2) => a3.t - b2.t);
        said3.push("your hardcore" + (until ? ", endin' on the same date" : ", with no end date"));
      }
    }
    if (first) S7.moved = now();
    if (said3.length) add(me(), "move", "brought over from the Dispensary: " + said3.join(", "), true);
    else if (first) save(true);
    return said3;
  }

  // deed/src/entry.ts
  var SCREENS = {
    keys: { id: "keys", title: "Key ring" },
    key: { id: "keys", title: "Key ring" },
    hardcore: { id: "keys", title: "Key ring" },
    ledger: { id: "ledger", title: "Ledger" },
    log: { id: "ledger", title: "Ledger" },
    settings: { id: "settings", title: "Settings" },
    rules: { id: "rules", title: "Rule book" },
    rule: { id: "rules", title: "Rule book" },
    punish: { id: "punish", title: "Punishments & curses" },
    punishments: { id: "punish", title: "Punishments & curses" },
    lines: { id: "punish", title: "Punishments & curses" },
    deeds: { id: "deeds", title: "Deeds" },
    deed: { id: "deeds", title: "Deeds" },
    contracts: { id: "deeds", title: "Deeds" },
    contract: { id: "deeds", title: "Deeds" },
    tally: { id: "tally", title: "Tally" },
    counts: { id: "tally", title: "Tally" },
    rooms: { id: "rooms", title: "Rooms" },
    room: { id: "rooms", title: "Rooms" },
    orders: { id: "orders", title: "Orders" },
    order: { id: "orders", title: "Orders" },
    brand: { id: "brand", title: "Brand" },
    witness: { id: "brand", title: "Brand" },
    shifts: { id: "shifts", title: "Shifts" },
    dice: { id: "dice", title: "Dice" },
    ties: { id: "ties", title: "Ties" },
    perms: { id: "ties", title: "Ties" },
    permissions: { id: "ties", title: "Ties" },
    roles: { id: "ties", title: "Ties" }
  };
  function open(what2) {
    const s3 = what2 ? SCREENS[String(what2).toLowerCase()] : void 0;
    openWindow(s3);
  }
  function whoHere(wait = 2500) {
    const room2 = (Array.isArray(W.ChatRoomCharacter) ? W.ChatRoomCharacter : []).filter((c3) => isMember(c3.MemberNumber) && c3.MemberNumber !== me());
    if (!room2.length) {
      note("\u{1F4DC} Nobody else is here.");
      return 0;
    }
    for (const c3 of room2) if (!deedVer(c3.MemberNumber)) ping(c3.MemberNumber, true);
    setTimeout(() => {
      const lines2 = room2.map((c3) => {
        const mn = c3.MemberNumber, v3 = deedVer(mn), r3 = rankOf(mn), n3 = nameFor(mn);
        const bits = [v3 ? "Deed v" + v3 : "no Deed answered"];
        if (mn === BOT) bits.push("the farm");
        else if (r3 !== "public") bits.push(RANK_WORDS[r3]);
        if (wards()[mn]) bits.push("you hold their key");
        return (v3 ? "\u2705 " : "\u25AB\uFE0F ") + (c3.Nickname || c3.Name || "#" + mn) + " #" + mn + (n3 ? " (\u201C" + n3.n + "\u201D to you)" : "") + ": " + bits.join(" \xB7 ");
      });
      const runs = room2.filter((c3) => deedVer(c3.MemberNumber)).length;
      note("\u{1F4DC} Who's here: " + runs + " of " + room2.length + " run the Deed.\n" + lines2.join("\n"));
    }, wait);
    return room2.length;
  }
  function initCommand() {
    if (typeof W.CommandCombine !== "function") return;
    try {
      W.CommandCombine([{
        Tag: "deed",
        Description: "[keys | ledger | tally | orders | brand | shifts | shift | ties | rules | punish | deeds | rooms | settings | status | who | roll 2d6 | dice | safeword]: open The Farmhand's Deed",
        Action: (args) => {
          const a3 = String(args || "").trim().toLowerCase();
          if (a3 === "safeword") {
            safeword("deed");
            return;
          }
          if (a3 === "who") {
            whoHere();
            return;
          }
          if (/^roll\b/.test(a3)) {
            const said3 = a3.slice(4).trim();
            if (!said3 && rollTurn()) return;
            const spec = said3 || "1d20";
            if (!rollDice(spec)) note("\u{1F3B2} Dice like 1d20, 2d6+3 or d100: up to 20 dice of up to 1000 sides.");
            return;
          }
          if (a3 === "shift" || a3 === "shift in" || a3 === "shift out" || a3 === "shift pause") {
            const n3 = onShift();
            if (a3 === "shift pause") {
              const w3 = pause();
              if (w3) note("\u{1F570}\uFE0F " + w3);
              return;
            }
            if (n3 || a3 === "shift out") {
              const w3 = clockOut();
              if (w3) note("\u{1F570}\uFE0F " + w3);
              return;
            }
            const list3 = plans();
            if (!list3.length) {
              open("shifts");
              return;
            }
            const why = [];
            for (const p3 of list3) {
              const w3 = clockIn(p3.id, "command");
              if (!w3) return;
              why.push(w3);
            }
            note("\u{1F570}\uFE0F " + why[0]);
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
      mod2.hookFunction("InformationSheetMenuButtons", 5, (args, next2) => {
        const list3 = next2(args);
        try {
          const C4 = args[0], mn = C4 && C4.MemberNumber, mine3 = !!C4 && (typeof C4.IsPlayer === "function" && C4.IsPlayer() || mn === me());
          if (Array.isArray(list3) && typeof W.InformationSheetMenuButton === "function" && isMember(mn) && mn !== BOT) {
            const tip = mine3 ? "The Farmhand's Deed" : runsDeed(mn) ? "The Farmhand's Deed (they run v" + deedVer(mn) + ")" : "The Farmhand's Deed: what holds them";
            list3.push(W.InformationSheetMenuButton("farmhand-deed-button", () => {
              try {
                if (typeof W.InformationSheetExit === "function") W.InformationSheetExit();
              } catch (e3) {
              }
              openWindow(mine3 ? void 0 : { id: "theirs", title: "#" + mn, arg: mn }, mine3 ? 0 : mn);
            }, ICON, tip));
          }
        } catch (e3) {
          console.warn("[Deed] the profile button:", e3);
        }
        return list3;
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

  // deed/src/rules/senses.ts
  var RANK_OPTS2 = [
    { id: "", label: "nobody by place" },
    { id: "owner", label: "your owner" },
    { id: "key", label: "keyholders and up" },
    { id: "lover", label: "lovers and up" },
    { id: "mistress", label: "mistresses and up" },
    { id: "white", label: "your whitelist and up" },
    { id: "friend", label: "friends and up" }
  ];
  var LEVEL = (top) => [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "4", label: "badly" }, { id: top, label: "nearly all of it" }];
  var S5 = (d3) => ({ group: "senses", from: "both", ...d3 });
  var FARM_WORDS = ["good", "girl", "boy", "pet", "cow", "moo", "come", "here", "sit", "kneel", "down", "up", "stay", "stop", "no", "yes", "milk", "barn", "stall", "bad", "now", "drink", "eat", "walk", "heel", "beg", "quiet", "open", "hold", "still"];
  var SENSES = [
    S5({
      id: "senses.deaf",
      name: "Harder of hearin'",
      about: "You hear as if somethin's over your ears, on top of whatever is.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "level", kind: "choice", label: "How deaf", def: "1", options: LEVEL("7") }]
    }),
    S5({
      id: "senses.heard",
      name: "Always heard",
      about: "These folk come through clear, however deaf you are.",
      canEnforce: false,
      canLog: false,
      settings: [
        { id: "rank", kind: "choice", label: "By place", def: "owner", options: RANK_OPTS2 },
        { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 },
        { id: "gagged", kind: "toggle", label: "Even when they're gagged (if they let their words through)", def: false }
      ]
    }),
    S5({
      id: "senses.some",
      name: "Catch some words",
      about: "Through muffled hearin', these words still come through, and now and then a few others.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "words", kind: "words", label: "Words you always catch", def: [], maxLen: 30, maxItems: 40 }, { id: "random", kind: "toggle", label: "And a few others, at random", def: true }]
    }),
    S5({
      id: "senses.animal",
      name: "Hear like your animal",
      about: "Only farm words get through: your name, good girl, come, kneel, milk... The rest is mumble.",
      canEnforce: false,
      canLog: false,
      from: "BC+",
      settings: [
        { id: "how", kind: "choice", label: "The rest", def: "4", options: [{ id: "2", label: "muffled" }, { id: "4", label: "mumble" }, { id: "12", label: "gone" }] },
        { id: "words", kind: "words", label: "More words that get through", def: [], maxLen: 30, maxItems: 40 }
      ]
    }),
    S5({
      id: "senses.blind",
      name: "Harder to see",
      about: "You see as if somethin's over your eyes, on top of whatever is.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "level", kind: "choice", label: "How blind", def: "1", options: [{ id: "1", label: "a little" }, { id: "2", label: "plenty" }, { id: "3", label: "fully" }] }]
    }),
    S5({
      id: "senses.seen",
      name: "Always seen",
      about: "These folk you see, however blind you are.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "rank", kind: "choice", label: "By place", def: "owner", options: RANK_OPTS2 }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }]
    }),
    S5({
      id: "senses.dark",
      name: "Fully blind",
      about: "A blindfold blinds you fully, and closed eyes do too.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "fold", kind: "toggle", label: "Any blindfold blinds you fully", def: true }, { id: "eyes", kind: "toggle", label: "Closed eyes blind you fully", def: true }]
    })
  ];
  register(...SENSES);
  var through = (id, mn) => {
    if (!isMember(mn) || mn === me()) return false;
    if ((setting(id, "members") || []).includes(mn)) return true;
    const min = setting(id, "rank");
    if (!min) return false;
    const r3 = rankOf(mn);
    return r3 !== "blocked" && ix(r3) <= ix(min);
  };
  var plain3 = (w3) => w3.toLowerCase().replace(/[^\p{L}']/gu, "");
  var hearing = 0;
  var clearDeaf = false;
  var clearBlind = false;
  function keepWords(text, keep5, chance, garble) {
    return text.split(/(\([^)]*\)?|\s+)/).map((t3) => !t3 || /^\s+$/.test(t3) || t3.startsWith("(") ? t3 : keep5.includes(plain3(t3)) || chance && Math.random() < chance ? t3 : garble(t3)).join("");
  }
  function initSenses(mod2) {
    const p3 = (name, prio, f4) => {
      try {
        mod2.hookFunction(name, prio, f4);
      } catch (e3) {
      }
    };
    p3("Player.GetDeafLevel", 1, (args, next2) => {
      let r3 = next2(args);
      if (holds("senses.deaf")) r3 += Number(setting("senses.deaf", "level")) || 0;
      return hearing && r3 < 1 && holds("senses.animal") ? 1 : r3;
    });
    p3("Player.GetDeafLevel", 9, (args, next2) => clearDeaf ? 0 : next2(args));
    p3("Player.GetBlindLevel", 1, (args, next2) => {
      let r3 = next2(args);
      if (holds("senses.blind")) r3 += Number(setting("senses.blind", "level")) || 0;
      if (holds("senses.dark") && setting("senses.dark", "fold") && W.Player && Array.isArray(W.Player.Effect) && ["BlindHeavy", "BlindNormal", "BlindLight"].some((e3) => W.Player.Effect.includes(e3)) && !W.Player.Effect.includes("VRAvatars")) r3 = 3;
      const light = W.Player && W.Player.GameplaySettings && W.Player.GameplaySettings.SensDepChatLog === "SensDepLight";
      return Math.min(r3, light ? 2 : 3);
    });
    p3("Player.GetBlindLevel", 6, (args, next2) => clearBlind ? 0 : next2(args));
    setInterval(() => {
      try {
        if (holds("senses.dark") && setting("senses.dark", "eyes")) W.DialogFacialExpressionsSelectedBlindnessLevel = 3;
      } catch (e3) {
      }
    }, 1e3);
    p3("ChatRoomMessage", 9, (args, next2) => {
      const d3 = args[0];
      if (!d3 || typeof d3 !== "object") return next2(args);
      const heard3 = holds("senses.heard") && through("senses.heard", d3.Sender), seen2 = holds("senses.seen") && through("senses.seen", d3.Sender);
      if (heard3 && setting("senses.heard", "gagged") && Array.isArray(d3.Dictionary)) {
        const o3 = d3.Dictionary.find((x2) => x2 && typeof x2.Original === "string");
        if (o3 && (d3.Type === "Chat" || d3.Type === "Whisper")) d3.Content = String(o3.Original);
      }
      hearing++;
      if (heard3) clearDeaf = true;
      if (seen2) clearBlind = true;
      try {
        return next2(args);
      } finally {
        hearing--;
        clearDeaf = false;
        clearBlind = false;
      }
    });
    p3("SpeechTransformDeafenIntensity", 3, (args, next2) => {
      const n3 = next2(args);
      return hearing && holds("senses.animal") ? Math.max(n3, Number(setting("senses.animal", "how")) || 4) : n3;
    });
    p3("SpeechTransformGagGarble", 3, (args, next2) => {
      const [text, n3, ooc] = args;
      if (!hearing || typeof text !== "string" || !text || !(n3 > 0)) return next2(args);
      const keep5 = [], animal = holds("senses.animal"), some = holds("senses.some");
      if (!animal && !some) return next2(args);
      if (animal) {
        keep5.push(...FARM_WORDS, ...(setting("senses.animal", "words") || []).map(plain3));
        const P4 = W.Player || {};
        keep5.push(plain3(String(P4.Nickname || P4.Name || "")));
      }
      if (some) keep5.push(...(setting("senses.some", "words") || []).map(plain3));
      return keepWords(text, keep5.filter((x2) => x2), some && setting("senses.some", "random") ? 0.25 : 0, (t3) => next2([t3, n3, ooc]));
    });
    const seenWhile = (mn, args, next2) => {
      const on2 = holds("senses.seen") && through("senses.seen", mn);
      if (on2) clearBlind = true;
      try {
        return next2(args);
      } finally {
        if (on2) clearBlind = false;
      }
    };
    p3("DrawCharacter", 0, (args, next2) => seenWhile(args[0] && args[0].MemberNumber, args, next2));
    p3("DialogMenuButtonBuild", 0, (args, next2) => seenWhile(args[0] && args[0].MemberNumber, args, next2));
    p3("ChatRoomCharacterViewClickCharacter", 0, (args, next2) => seenWhile(args[0] && args[0].MemberNumber, args, next2));
    p3("ChatRoomUpdateDisplay", 0, (args, next2) => {
      const r3 = next2(args);
      try {
        if (!holds("senses.seen") || !Array.isArray(W.ChatRoomCharacterDrawlist) || !Array.isArray(W.ChatRoomCharacter)) return r3;
        let added = false;
        for (const c3 of W.ChatRoomCharacter) if (c3 && through("senses.seen", c3.MemberNumber) && !W.ChatRoomCharacterDrawlist.includes(c3)) {
          W.ChatRoomCharacterDrawlist.push(c3);
          added = true;
        }
        if (added) {
          W.ChatRoomSenseDepBypass = true;
          W.ChatRoomCharacterDrawlist.sort((a3, b2) => W.ChatRoomCharacter.indexOf(a3) - W.ChatRoomCharacter.indexOf(b2));
          W.ChatRoomCharacterViewCharacterCount = W.ChatRoomCharacterDrawlist.length;
        }
      } catch (e3) {
      }
      return r3;
    });
  }

  // deed/src/rules/items.ts
  var both = (selfDef, othersDef) => [
    { id: "self", kind: "toggle", label: "On yourself", def: selfDef },
    { id: "others", kind: "toggle", label: "On others", def: othersDef }
  ];
  var I2 = (d3) => ({ group: "items", from: "both", canEnforce: false, canLog: false, ...d3 });
  var ITEMS = [
    I2({
      id: "items.free",
      name: "Freein'",
      about: "No takin' off, strugglin' out of or escapin' gear. Somebody else can still free you.",
      settings: [
        ...both(true, false),
        { id: "easy", kind: "toggle", label: "Low-difficulty things (toys, plushies) still come off", def: false },
        { id: "swap", kind: "toggle", label: "No swappin' one thing for another either", def: false }
      ]
    }),
    I2({
      id: "items.tie",
      name: "Tyin' up",
      about: "No puttin' gear on yourself, or on others.",
      settings: [...both(true, false), { id: "dom", kind: "toggle", label: "On others: only not on those more dominant than you", def: true }]
    }),
    I2({ id: "items.remote", name: "Remotes", about: "No remotes: no buzzin' yourself, or others.", settings: both(true, false) }),
    I2({ id: "items.keys", name: "Keys", about: "No unlockin' locks, even with the key.", settings: both(true, false) }),
    I2({ id: "items.pick", name: "Pickin' locks", about: "No pickin' locks.", settings: both(true, false) }),
    I2({ id: "items.lock", name: "Lockin'", about: "No puttin' locks on.", settings: both(true, false) }),
    I2({ id: "items.wardrobe", name: "Wardrobe", about: "No changin' clothes: somebody else dresses you.", settings: both(true, false) }),
    I2({ id: "items.own", name: "Only your own gear", about: "On others you may use only what you own yourself, not what's theirs.", from: "BCX", settings: [] })
  ];
  register(...ITEMS);
  var on = (id, self) => holds(id) && !!setting(id, self ? "self" : "others");
  var BUTTONS = {
    "items.free": (b2) => b2 === "Remove" || b2 === "Struggle" || b2 === "Dismount" || b2 === "Escape",
    "items.remote": (b2) => b2 === "Remote" || b2.startsWith("RemoteDisabled"),
    "items.keys": (b2) => b2 === "Unlock",
    "items.pick": (b2) => b2.startsWith("PickLock"),
    "items.lock": (b2) => b2 === "Lock" || b2 === "LockMenu" || b2 === "LockDisabled"
  };
  var isMe = (c3) => !!c3 && (c3.ID === 0 || typeof c3.IsPlayer === "function" && c3.IsPlayer());
  function difficulty(c3) {
    if (!c3.FocusGroup || typeof W.InventoryGet !== "function") return null;
    const it = W.InventoryGet(c3, c3.FocusGroup.Name);
    if (!it) return null;
    return (it.Asset && it.Asset.Difficulty || 0) + (it.Property && typeof it.Property.Difficulty === "number" ? it.Property.Difficulty : 0);
  }
  function hidden(c3) {
    const self = isMe(c3), out = [];
    for (const id of Object.keys(BUTTONS)) {
      if (!on(id, self)) continue;
      if (id === "items.free" && setting("items.free", "easy")) {
        const d3 = difficulty(c3);
        if (d3 !== null && d3 <= 1) continue;
      }
      out.push(id);
    }
    return out;
  }
  function itemWhy(c3, item, worn3) {
    const self = isMe(c3);
    if (on("items.tie", self)) {
      if (self) return "Your Rule book: no tyin' yourself up.";
      const domMe = typeof W.ReputationCharacterGet === "function" ? W.ReputationCharacterGet(W.Player, "Dominant") : 0, domThem = typeof W.ReputationCharacterGet === "function" ? W.ReputationCharacterGet(c3, "Dominant") : 0;
      if (!setting("items.tie", "dom") || domMe < domThem) return "Your Rule book: no tyin' them up.";
    }
    if (on("items.free", self) && setting("items.free", "swap") && worn3 && item && worn3.Asset && item.Asset && (worn3.Asset.Name !== item.Asset.Name || worn3.Craft !== item.Craft)) return "Your Rule book: no swappin' it.";
    return null;
  }
  function initItems(mod2) {
    const p3 = (name, prio, f4) => {
      try {
        mod2.hookFunction(name, prio, f4);
      } catch (e3) {
      }
    };
    p3("DialogMenuButtonBuild", 0, (args, next2) => {
      const r3 = next2(args), c3 = args[0];
      try {
        const go3 = hidden(c3);
        if (go3.length && Array.isArray(W.DialogMenuButton)) {
          for (let i4 = W.DialogMenuButton.length - 1; i4 >= 0; i4--) if (go3.some((id) => BUTTONS[id](String(W.DialogMenuButton[i4])))) W.DialogMenuButton.splice(i4, 1);
        }
      } catch (e3) {
      }
      return r3;
    });
    const tryAdd = () => {
      try {
        const m3 = W.DialogMenuMapping && W.DialogMenuMapping.items;
        if (!m3 || !m3.clickStatusCallbacks) return false;
        m3.clickStatusCallbacks.FarmhandDeed = (c3, item, worn3) => itemWhy(c3, item, worn3);
        return true;
      } catch (e3) {
        return false;
      }
    };
    if (!tryAdd()) {
      const t3 = setInterval(() => {
        if (tryAdd()) clearInterval(t3);
      }, 5e3);
    }
    p3("Player.CanChangeClothesOn", 2, (args, next2) => on("items.wardrobe", isMe(args[0])) ? false : next2(args));
    p3("DialogInventoryBuild", 1, (args, next2) => {
      const c3 = args[0];
      if (!c3 || isMe(c3) || !holds("items.own")) return next2(args);
      const keep5 = c3.Inventory;
      try {
        c3.Inventory = [];
        return next2(args);
      } finally {
        c3.Inventory = keep5;
      }
    });
  }

  // deed/src/rules/social.ts
  var S6 = (d3) => ({ group: "social", from: "both", ...d3 });
  var EVERY = [{ id: "", label: "everybody" }, ...RANKS2];
  var tog = (id, label2, def) => ({ id, kind: "toggle", label: label2, def });
  var fmtTime = (ms) => {
    const m3 = Math.floor(ms / 6e4), h4 = Math.floor(m3 / 60);
    return h4 ? h4 + " h " + m3 % 60 + " min" : m3 + " min";
  };
  var SOCIAL = [
    S6({
      id: "social.greet",
      name: "Greet the room",
      about: "When you come into a room with folk in it, the room's greeted first.",
      canEnforce: true,
      canLog: true,
      settings: [
        { id: "words", kind: "text", label: "The greetin' (start it with * for an emote)", def: "Hello, everyone.", maxLen: 200 },
        { id: "how", kind: "choice", label: "How", def: "said", options: [{ id: "said", label: "said for you as you come in" }, { id: "first", label: "you say it, before anythin' else" }] },
        tog("emotes", "Saying it first: emotes wait for it too", false)
      ]
    }),
    S6({
      id: "social.welcome",
      name: "Greet newcomers",
      about: "Each one who comes in gets a whisper from you (once, till they've been gone ten minutes).",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [
        { id: "words", kind: "text", label: "The greetin' ({name} is their name)", def: "Welcome, {name}.", maxLen: 200 },
        { id: "rank", kind: "choice", label: "Who's greeted", def: "", options: EVERY }
      ]
    }),
    S6({
      id: "social.farewell",
      name: "Farewell",
      about: "When you leave a room, you say goodbye first (once a room in ten minutes).",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "words", kind: "text", label: "The farewell (start it with * for an emote)", def: "Goodbye, everyone.", maxLen: 200 }]
    }),
    S6({
      id: "social.hello",
      name: "Hello to the club",
      about: "When you log in, these people get a beep from you, so they know you're here.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "members", kind: "members", label: "Who's beeped", def: [], maxItems: 20 }, { id: "words", kind: "text", label: "With these words (or none)", def: "", maxLen: 200 }]
    }),
    S6({
      id: "social.voice",
      name: "Listen to my voice",
      about: "Now and then, one of these comes to you in the room. Only you see it.",
      canEnforce: false,
      canLog: false,
      settings: [
        { id: "lines", kind: "words", label: "What you hear", def: [], maxLen: 200, maxItems: 30 },
        { id: "mins", kind: "choice", label: "How often", def: "15", options: ["2", "5", "10", "15", "30"].map((m3) => ({ id: m3, label: "every " + m3 + " minutes" })) }
      ]
    }),
    S6({
      id: "social.friends",
      name: "Your friends",
      about: "No changin' your friend list.",
      canEnforce: true,
      canLog: true,
      from: "BC+",
      settings: [tog("add", "No addin' friends", true), tog("drop", "No takin' friends off", true)]
    }),
    S6({
      id: "social.blacklist",
      name: "Your blacklist",
      about: "Those of a place on your ladder can't be blacklisted or ghosted.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "rank", kind: "choice", label: "Kept off it", def: "mistress", options: RANKS2 }]
    }),
    S6({
      id: "social.whitelist",
      name: "Your whitelist",
      about: "Only those of a place may go on your whitelist.",
      canEnforce: true,
      canLog: true,
      settings: [{ id: "rank", kind: "choice", label: "Only", def: "mistress", options: RANKS2.filter((r3) => r3.id !== "white") }]
    }),
    S6({
      id: "social.unseen",
      name: "Friends hidden while blind",
      about: "Blind, your friend list doesn't show who's who, and you can't beep them (beeps to you can still be answered).",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [{ id: "members", kind: "members", label: "Always seen", def: [], maxItems: 20 }]
    }),
    S6({
      id: "social.nickname",
      name: "Your nickname",
      about: "Your nickname's held: set to this, or kept as it is.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "name", kind: "text", label: "The nickname (empty: yours, kept as it is)", def: "", maxLen: 20 }, tog("back", "Yours put back when it ends", true)]
    }),
    S6({
      id: "social.profile",
      name: "Your profile",
      about: "Your profile's held: set to this, or kept as it is. Yours is kept to put back.",
      canEnforce: false,
      canLog: false,
      settings: [
        { id: "how", kind: "choice", label: "Your profile", def: "keep", options: [{ id: "keep", label: "kept as it is" }, { id: "set", label: "set to this" }] },
        { id: "text", kind: "text", label: "The profile", def: "", maxLen: 4e3 },
        tog("back", "Yours put back when it ends", true)
      ]
    }),
    S6({ id: "social.emoticon", name: "Your emoticon", about: "No changin' the emoticon over your head.", canEnforce: true, canLog: true, settings: [] }),
    S6({
      id: "social.leash",
      name: "Who may leash you",
      about: "Anybody else's leash slips. The farm can always lead you.",
      canEnforce: false,
      canLog: false,
      settings: [{ id: "rank", kind: "choice", label: "Who", def: "key", options: RANKS2 }, { id: "members", kind: "members", label: "And these people", def: [], maxItems: 20 }]
    }),
    S6({ id: "social.owner", name: "Your owner", about: "No leavin' your owner, and no givin' yourself to a new one. Your owner can still let you go.", canEnforce: false, canLog: true, settings: [] }),
    S6({
      id: "social.lovers",
      name: "Your lovers",
      about: "No new lovers, and no leavin' the ones you have. They can still leave you.",
      canEnforce: false,
      canLog: true,
      settings: [tog("add", "No new lovers", true), tog("drop", "No breakin' up", true)]
    }),
    S6({
      id: "social.subs",
      name: "Your subs",
      about: "No new subs, and no lettin' yours go. They can still leave you.",
      canEnforce: false,
      canLog: true,
      settings: [tog("add", "No new subs", true), tog("drop", "No lettin' them go", true)]
    }),
    S6({
      id: "social.activities",
      name: "No activities",
      about: "No touchin', lickin' and the like. Others can still do them to you.",
      canEnforce: false,
      canLog: false,
      settings: [tog("self", "On yourself", true), tog("others", "On others", true)]
    }),
    S6({ id: "social.difficulty", name: "Your difficulty", about: "No changin' your difficulty.", canEnforce: true, canLog: true, settings: [] }),
    S6({ id: "social.maid", name: "No maid's rescue", about: "No askin' the maids in the main hall to get you out.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
    S6({ id: "social.slave", name: "No club slave work", about: "No takin' a club slave collar from the club management.", canEnforce: false, canLog: false, from: "BCX", settings: [] }),
    S6({ id: "social.ggts", name: "No GGTS", about: "No trainin' with the asylum's GGTS.", canEnforce: true, canLog: true, from: "BCX", settings: [] }),
    S6({
      id: "social.names",
      name: "Names and icons hidden",
      about: "What you see over folk in the room is hidden, like the eye button above the chat.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [
        { id: "level", kind: "choice", label: "Hidden", def: "icons", options: [{ id: "icons", label: "icons" }, { id: "arousal", label: "icons and arousal" }, { id: "names", label: "icons, arousal and names" }] },
        tog("emoticons", "Emoticons too", false)
      ]
    }),
    S6({
      id: "social.time",
      name: "Time kept",
      about: "How long this has held is counted: while it's on and its \u201Cwhen\u201D is met, and you're here.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [],
      status: () => "Counted so far: " + fmtTime(Number(memo("time.ms") || 0) + (holds("social.time") && timeFrom ? Date.now() - timeFrom : 0)) + "."
    }),
    S6({
      id: "social.money",
      name: "Money watched",
      about: "What you spend is written in your Ledger, with what's left.",
      canEnforce: false,
      canLog: false,
      from: "BCX",
      settings: [tog("earn", "And what you earn", false)]
    })
  ];
  register(...SOCIAL);
  var timeFrom = 0;
  var P2 = () => W.Player;
  var roomFolk2 = () => (W.ChatRoomCharacter || []).map((c3) => c3 && c3.MemberNumber).filter((m3) => isMember(m3) && m3 !== me());
  var plain4 = (t3) => t3.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  function sayLine(text) {
    const emote = text.startsWith("*"), t3 = emote ? text.replace(/^\*+\s*/, "") : text, type = emote ? "Emote" : "Chat";
    if (!t3 || typeof W.ServerSend !== "function") return;
    sayAsDeed(() => {
      const gen = W.ChatRoomGenerateChatRoomChatMessage, d3 = typeof gen === "function" ? gen(type, t3) : { Content: t3, Type: type };
      W.ServerSend("ChatRoomChat", d3);
    });
  }
  var lastRoom = "";
  var owed = false;
  var joinedAt = 0;
  var greet = () => String(setting("social.greet", "words") || "").trim();
  var GREET_KEY = "deedGreeted";
  function greetedLately(room2) {
    try {
      const g2 = JSON.parse(W.sessionStorage.getItem(GREET_KEY) || "{}");
      return g2 && g2.room === room2 && Date.now() - Number(g2.at || 0) < 6e5;
    } catch (e3) {
      return false;
    }
  }
  function greetedNow(room2) {
    try {
      W.sessionStorage.setItem(GREET_KEY, JSON.stringify({ room: room2, at: Date.now() }));
    } catch (e3) {
    }
  }
  function cameIn() {
    owed = false;
    if (!holds("social.greet") || !greet()) return;
    if (greetedLately(lastRoom)) return;
    greetedNow(lastRoom);
    if (setting("social.greet", "how") === "first") {
      owed = true;
      const box = W.document.getElementById("InputChat");
      if (box && !box.value) box.value = greet();
      return;
    }
    setTimeout(() => {
      if (holds("social.greet") && inRoom() && roomFolk2().length) sayLine(greet());
    }, 1500);
  }
  var welcomed = /* @__PURE__ */ new Map();
  function welcome(mn) {
    if (!holds("social.welcome") || !roomFolk2().includes(mn)) return;
    const t3 = welcomed.get(mn);
    if (t3 !== void 0 && (t3 === 0 || t3 > Date.now())) return;
    welcomed.set(mn, 0);
    const r3 = setting("social.welcome", "rank");
    if (r3 && !atLeast(mn, r3)) return;
    const text = oneLine(String(setting("social.welcome", "words") || "").replace(/\{name\}/g, nameOf(mn)), 250);
    if (!text) return;
    sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: text, Type: "Whisper", Target: mn }));
    note("You whispered " + nameOf(mn) + " a greetin': \u201C" + text + "\u201D", "#bfae95");
  }
  var saidBye = /* @__PURE__ */ new Map();
  var _voiceDue = () => {
    voiceAt = 0;
  };
  var nickFarmHeld = () => {
    const s3 = state("social.nickname");
    return holds("social.nickname") && (s3.by === BOT || PROPRIETORS.includes(s3.by));
  };
  function farmDroneNick() {
    if (!nickFarmHeld()) return "";
    try {
      const C4 = W.FarmhandCompanion, n3 = C4 && typeof C4.droneNick === "function" ? String(C4.droneNick() || "") : "";
      return /^Unit \d{1,3}$/.test(n3) ? n3 : "";
    } catch (e3) {
      return "";
    }
  }
  var helloDone = false;
  var voiceAt = Date.now();
  var nickSaid = 0;
  var profSaid = 0;
  var emoHidden = false;
  function socialTick() {
    const p3 = P2();
    if (!p3 || !p3.MemberNumber) return;
    if (!helloDone && W.CurrentScreen && W.CurrentScreen !== "Login") {
      helloDone = true;
      if (holds("social.hello")) {
        const words2 = String(setting("social.hello", "words") || "").trim(), l3 = setting("social.hello", "members") || [];
        for (const mn of l3) if (isMember(mn) && mn !== me()) W.ServerSend("AccountBeep", words2 ? { MemberNumber: mn, BeepType: "", IsSecret: true, Message: words2 } : { MemberNumber: mn, BeepType: "", IsSecret: true });
      }
    }
    if (holds("social.voice") && inRoom()) {
      const l3 = settingAll("social.voice", "lines") || [], mins5 = Number(setting("social.voice", "mins")) || 15;
      if (l3.length && Date.now() >= voiceAt + mins5 * 6e4) {
        voiceAt = Date.now();
        voice(l3[Math.floor(Math.random() * l3.length)]);
      }
    } else voiceAt = Date.now();
    const nameRx = W.ServerCharacterNicknameRegex;
    if (holds("social.nickname")) {
      if (memo("nick.own") === void 0) remember("nick.own", String(p3.Nickname || ""));
      const want = farmDroneNick() || String(setting("social.nickname", "name") || "").trim() || String(memo("nick.own") || "");
      if ((want === "" || !nameRx || nameRx.test(want)) && String(p3.Nickname || "") !== want) {
        p3.Nickname = want;
        sync({ Nickname: want }, true);
        if (Date.now() - nickSaid > 6e4) {
          nickSaid = Date.now();
          note("\u{1F4CF} Your Rule book holds your nickname: \u201C" + (want || p3.Name) + "\u201D.");
        }
      }
    } else if (memo("nick.own") !== void 0) {
      const was = String(memo("nick.own"));
      if (setting("social.nickname", "back") && String(p3.Nickname || "") !== was) {
        p3.Nickname = was;
        sync({ Nickname: was }, true);
      }
      remember("nick.own", void 0);
    }
    if (holds("social.profile")) {
      if (memo("profile.own") === void 0) remember("profile.own", String(p3.Description || ""));
      const want = setting("social.profile", "how") === "set" ? String(setting("social.profile", "text") || "") : String(memo("profile.own") || "");
      if (String(p3.Description || "") !== want) {
        setProfile(want);
        if (Date.now() - profSaid > 6e4) {
          profSaid = Date.now();
          note("\u{1F4CF} Your Rule book holds your profile.");
        }
      }
    } else if (memo("profile.own") !== void 0) {
      const was = String(memo("profile.own"));
      if (setting("social.profile", "back") && String(p3.Description || "") !== was) setProfile(was);
      remember("profile.own", void 0);
    }
    if (holds("social.time")) {
      if (!timeFrom) timeFrom = Date.now();
      else if (Date.now() - timeFrom >= 6e4) {
        remember("time.ms", Number(memo("time.ms") || 0) + (Date.now() - timeFrom));
        timeFrom = Date.now();
      }
    } else if (timeFrom) {
      remember("time.ms", Number(memo("time.ms") || 0) + (Date.now() - timeFrom));
      timeFrom = 0;
    }
    if (!state("social.time").on && memo("time.ms") !== void 0) remember("time.ms", void 0);
    const hideE = holds("social.names") && !!setting("social.names", "emoticons");
    if (hideE !== emoHidden) {
      emoHidden = hideE;
      try {
        for (const c3 of W.ChatRoomCharacter || []) if (typeof W.CharacterLoadCanvas === "function") W.CharacterLoadCanvas(c3);
      } catch (e3) {
      }
    }
    if (holds("social.money") && typeof p3.Money === "number" && isFinite(p3.Money)) {
      const last2 = memo("money.last");
      if (last2 === void 0) remember("money.last", p3.Money);
      else if (last2 !== p3.Money) {
        if (p3.Money < last2) add(me(), "rule", "spent " + (last2 - p3.Money) + " money (" + p3.Money + " left)");
        else if (setting("social.money", "earn")) add(me(), "rule", "earned " + (p3.Money - last2) + " money (" + p3.Money + " now)");
        remember("money.last", p3.Money);
      }
    } else if (memo("money.last") !== void 0) remember("money.last", void 0);
  }
  function sync(d3, force) {
    try {
      const u4 = W.ServerAccountUpdate;
      if (u4 && typeof u4.QueueData === "function") u4.QueueData(d3, force);
    } catch (e3) {
    }
  }
  function setProfile(text) {
    const p3 = P2();
    p3.Description = text;
    let stored = text;
    try {
      const z3 = W.LZString;
      if (z3 && typeof z3.compressToUTF16 === "function") {
        const c3 = "\u256C" + z3.compressToUTF16(text);
        if (c3.length < text.length || text.startsWith("\u256C")) stored = c3;
      }
    } catch (e3) {
    }
    sync({ Description: stored });
  }
  function initSocial(mod2) {
    const p3 = (name, prio, f4) => {
      try {
        mod2.hookFunction(name, prio, f4);
      } catch (e3) {
      }
    };
    addCheck((type, msg) => {
      if (!owed || !holds("social.greet") || setting("social.greet", "how") !== "first" || !greet()) return null;
      if (type === "Whisper" || type === "Emote" && !setting("social.greet", "emotes")) return null;
      const g2 = greet(), said3 = type === "Emote" ? "*" + spoken(msg) : spoken(msg);
      if (plain4(said3) === plain4(g2) && type === "Emote" === g2.startsWith("*")) {
        owed = false;
        return null;
      }
      if (!enforced("social.greet") && type === "Chat") owed = false;
      return { id: "social.greet", why: "greet the room first: \u201C" + g2 + "\u201D" };
    });
    p3("ChatRoomSync", 0, (args, next2) => {
      const name = args[0] && typeof args[0].Name === "string" ? args[0].Name : "";
      const r3 = next2(args);
      if (name && name !== lastRoom) {
        lastRoom = name;
        joinedAt = Date.now();
        cameIn();
      }
      return r3;
    });
    p3("ChatRoomSyncMemberLeave", 2, (args, next2) => {
      const r3 = next2(args), mn = args[0] && args[0].SourceMemberNumber;
      if (welcomed.has(mn)) welcomed.set(mn, Date.now() + 6e5);
      return r3;
    });
    p3("ChatRoomAddCharacterToChatRoom", 3, (args, next2) => {
      const before2 = (W.ChatRoomCharacter || []).length, r3 = next2(args), c3 = args[0];
      if (holds("social.welcome") && Date.now() - joinedAt > 3e3 && (W.ChatRoomCharacter || []).length > before2 && c3 && isMember(c3.MemberNumber) && c3.MemberNumber !== me()) {
        const mn = c3.MemberNumber;
        setTimeout(() => welcome(mn), 2e3);
      }
      return r3;
    });
    p3("ChatRoomAttemptLeave", 4, (args, next2) => {
      const room2 = W.ChatRoomData && W.ChatRoomData.Name ? String(W.ChatRoomData.Name).toLowerCase() : "";
      const words2 = String(setting("social.farewell", "words") || "").trim();
      if (holds("social.farewell") && words2 && room2 && inRoom() && !(saidBye.get(room2) > Date.now())) {
        saidBye.set(room2, Date.now() + 6e5);
        sayLine(words2);
      }
      return next2(args);
    });
    p3("ChatRoomListUpdate", 6, (args, next2) => {
      const [list3, adding, mn] = args, pl2 = P2();
      if (pl2 && list3 && list3 === pl2.FriendList && holds("social.friends") && setting("social.friends", adding ? "add" : "drop")) {
        if (enforced("social.friends")) {
          breach("social.friends", adding ? "Your Rule book: no addin' friends." : "Your Rule book: no takin' friends off.", true);
          return;
        }
        breach("social.friends", adding ? "added a friend" : "took a friend off", false);
      }
      if (pl2 && adding && isMember(mn) && (list3 === pl2.BlackList || list3 === pl2.GhostList) && holds("social.blacklist") && atLeast(mn, setting("social.blacklist", "rank"))) {
        if (enforced("social.blacklist")) {
          breach("social.blacklist", "Your Rule book: " + nameOf(mn) + " can't go on your blacklist.", true);
          return;
        }
        breach("social.blacklist", "blacklisted " + nameOf(mn), false);
      }
      if (pl2 && adding && isMember(mn) && list3 === pl2.WhiteList && holds("social.whitelist") && !atLeast(mn, setting("social.whitelist", "rank"))) {
        if (enforced("social.whitelist")) {
          breach("social.whitelist", "Your Rule book: " + nameOf(mn) + " can't go on your whitelist.", true);
          return;
        }
        breach("social.whitelist", "whitelisted " + nameOf(mn), false);
      }
      return next2(args);
    });
    p3("FriendListLoadFriendList", 1, (args, next2) => {
      const r3 = next2(args);
      try {
        const pl2 = P2();
        if (holds("social.unseen") && pl2 && typeof pl2.GetBlindLevel === "function" && pl2.GetBlindLevel() >= 3) {
          const keep5 = setting("social.unseen", "members") || [];
          W.document.querySelectorAll(".friend-list-row").forEach((row) => {
            const num3 = row.querySelector(".MemberNumber"), name = row.querySelector(".MemberName");
            if (!num3) return;
            const mn = Number.parseInt(num3.textContent || "", 10);
            if (keep5.includes(mn)) return;
            num3.textContent = "######";
            if (name) name.textContent = "Someone";
            row.querySelectorAll("button").forEach((b2) => {
              b2.disabled = true;
            });
          });
        }
      } catch (e3) {
      }
      return r3;
    });
    p3("DialogSelfMenuMapping.Expression._ClickButton", 5, (args, next2) => {
      const c3 = args[1], pair = args[2];
      if (c3 && typeof c3.IsPlayer === "function" && c3.IsPlayer() && pair && pair.Group === "Emoticon" && holds("social.emoticon")) {
        if (enforced("social.emoticon")) {
          breach("social.emoticon", "Your Rule book: your emoticon stays as it is.", true);
          return "Blocked by your Rule book";
        }
        breach("social.emoticon", "changed the emoticon", false);
      }
      return next2(args);
    });
    const slipped = /* @__PURE__ */ new Map();
    p3("ChatRoomCanBeLeashedBy", 4, (args, next2) => {
      const [src, c3] = args;
      if (!holds("social.leash") || !c3 || typeof c3.IsPlayer !== "function" || !c3.IsPlayer() || !isMember(src) || src === me() || src === BOT || PROPRIETORS.includes(src)) return next2(args);
      if ((setting("social.leash", "members") || []).includes(src) || atLeast(src, setting("social.leash", "rank"))) return next2(args);
      if (!(slipped.get(src) > Date.now())) {
        slipped.set(src, Date.now() + 6e4);
        const text = (P2().Nickname || P2().Name) + "'s leash slips out of " + nameOf(src) + "'s hand.";
        if (inRoom()) sayAsDeed(() => W.ServerSend("ChatRoomChat", { Content: "Beep", Type: "Action", Dictionary: [{ Tag: "Beep", Text: text }] }));
      }
      return false;
    });
    const sayNo = (id, why) => breach(id, "Your Rule book: " + why + ".", true);
    p3("ChatRoomOwnershipOptionIs", 5, (args, next2) => {
      if (args[0] === "CanStartTrial" && holds("social.owner")) return false;
      if (args[0] === "CanOfferStartTrial" && holds("social.subs") && setting("social.subs", "add")) return false;
      return next2(args);
    });
    for (const fn of ["ManagementCanBeReleasedOnline", "ManagementCanBreakTrialOnline", "ManagementCannotBeReleasedOnline", "ManagementCanBeReleased", "ManagementCannotBeReleased"])
      p3(fn, 5, (args, next2) => !holds("social.owner") && next2(args));
    p3("ManagementCannotBeReleasedExtreme", 5, (args, next2) => holds("social.owner") || next2(args));
    p3("ChatRoomSendOwnershipRequest", 5, (args, next2) => {
      const req = args[0], opt = W.ChatRoomOwnershipOption;
      if (holds("social.owner") && (req === "Accept" && opt === "CanStartTrial" || req === "Break")) {
        sayNo("social.owner", "you stay with your owner");
        return;
      }
      if (holds("social.subs") && setting("social.subs", "add") && req === "Propose" && opt === "CanOfferStartTrial") {
        sayNo("social.subs", "no new subs");
        return;
      }
      if (holds("social.subs") && setting("social.subs", "drop") && req === "Release") {
        sayNo("social.subs", "you keep your subs");
        return;
      }
      return next2(args);
    });
    p3("ChatRoomLovershipOptionIs", 5, (args, next2) => {
      if ((args[0] === "CanOfferBeginDating" || args[0] === "CanBeginDating") && holds("social.lovers") && setting("social.lovers", "add")) return false;
      return next2(args);
    });
    for (const fn of ["ManagementCanBreakDatingLoverOnline", "ManagementCanBreakUpLoverOnline"]) p3(fn, 5, (args, next2) => !(holds("social.lovers") && setting("social.lovers", "drop")) && next2(args));
    p3("ChatRoomSendLovershipRequest", 5, (args, next2) => {
      const req = args[0], opt = W.ChatRoomLovershipOption;
      if (holds("social.lovers") && setting("social.lovers", "add") && (req === "Propose" && opt === "CanOfferBeginDating" || req === "Accept" && opt === "CanBeginDating")) {
        sayNo("social.lovers", "no new lovers");
        return;
      }
      if (holds("social.lovers") && setting("social.lovers", "drop") && req === "Break") {
        sayNo("social.lovers", "you keep your lovers");
        return;
      }
      return next2(args);
    });
    p3("DialogMenuButtonBuild", 2, (args, next2) => {
      const r3 = next2(args), c3 = args[0];
      try {
        const self = !!c3 && (c3.ID === 0 || typeof c3.IsPlayer === "function" && c3.IsPlayer());
        if (holds("social.activities") && setting("social.activities", self ? "self" : "others") && Array.isArray(W.DialogMenuButton)) {
          const i4 = W.DialogMenuButton.indexOf("Activity");
          if (i4 >= 0) W.DialogMenuButton.splice(i4, 1);
        }
      } catch (e3) {
      }
      return r3;
    });
    p3("PreferenceSubscreenDifficultyConfirm", 5, (args, next2) => {
      const lvl = W.PreferenceDifficultyLevel, pl2 = P2();
      if (holds("social.difficulty") && lvl !== null && lvl !== void 0 && pl2 && typeof pl2.GetDifficulty === "function" && lvl !== pl2.GetDifficulty()) {
        if (enforced("social.difficulty")) {
          breach("social.difficulty", "Your Rule book: your difficulty stays as it is.", true);
          return;
        }
        breach("social.difficulty", "changed the difficulty", false);
      }
      return next2(args);
    });
    p3("LogValue", 5, (args, next2) => holds("social.maid") && args[0] === "MaidsDisabled" && args[1] === "Maid" ? (Number(W.CurrentTime) || Date.now()) + 5e8 : next2(args));
    p3("MainHallMaidsDisabledBegForMore", 5, (args, next2) => holds("social.maid") ? false : next2(args));
    p3("ManagementCanBeClubSlave", 0, (args, next2) => holds("social.slave") ? false : next2(args));
    p3("AsylumGGTSClick", 0, (args, next2) => {
      if (holds("social.ggts") && typeof W.MouseIn === "function" && W.MouseIn(1e3, 0, 500, 1e3)) {
        if (enforced("social.ggts")) {
          breach("social.ggts", "Your Rule book: no GGTS.", true);
          return;
        }
        breach("social.ggts", "trained with GGTS", false);
      }
      return next2(args);
    });
    const LEVEL2 = { icons: 1, arousal: 2, names: 3 };
    p3("ChatRoomCharacterViewDraw", 1, (args, next2) => {
      if (!holds("social.names")) return next2(args);
      const ww = W, keep5 = ww.ChatRoomHideIconState;
      try {
        ww.ChatRoomHideIconState = Math.max(Number(keep5) || 0, LEVEL2[setting("social.names", "level")] || 1);
        return next2(args);
      } finally {
        ww.ChatRoomHideIconState = keep5;
      }
    });
    p3("CharacterLoadCanvas", 2, (args, next2) => {
      if (!holds("social.names") || !setting("social.names", "emoticons") || typeof W.InventoryGet !== "function") return next2(args);
      const e3 = W.InventoryGet(args[0], "Emoticon");
      if (!e3 || !e3.Property || e3.Property.Expression === void 0) return next2(args);
      const keep5 = e3.Property.Expression;
      try {
        e3.Property.Expression = null;
        return next2(args);
      } finally {
        e3.Property.Expression = keep5;
      }
    });
    setInterval(socialTick, 3e3);
  }

  // deed/src/rules/settings.ts
  var TOG = (on2, off) => [{ id: "on", label: on2, v: true }, { id: "off", label: off, v: false }];
  var at2 = (o3, k3) => ({ get: (P4) => P4[o3] ? P4[o3][k3] : void 0, set: (P4, v3) => {
    if (P4[o3]) P4[o3][k3] = v3;
  } });
  var PINS = [
    {
      id: "settings.items",
      name: "Who may use gear on you",
      about: "The game's item permission.",
      from: "both",
      def: "all",
      opts: [
        { id: "all", label: "everybody", v: 0 },
        { id: "noblack", label: "everybody but your blacklist", v: 1 },
        { id: "doms", label: "your owner, lovers, whitelist and dominants", v: 2 },
        { id: "white", label: "your owner, lovers and whitelist", v: 3 },
        { id: "lovers", label: "your owner and lovers", v: 4 },
        { id: "owner", label: "your owner only", v: 5 }
      ],
      get: (P4) => P4.AllowedInteractions,
      set: (P4, v3) => {
        P4.AllowedInteractions = v3;
      }
    },
    { id: "settings.picking", name: "Your locks can't be picked", about: "Whether locks on you can be picked.", from: "both", def: "on", opts: TOG("they can't be picked", "they can be picked"), ...at2("OnlineSharedSettings", "DisablePickingLocksOnSelf") },
    { id: "settings.alone", name: "No single-player rooms while bound", about: "Bound, you can't go into the club's own rooms (where its maids could help you).", from: "both", def: "on", opts: TOG("not while bound", "always allowed"), ...at2("GameplaySettings", "OfflineLockedRestrained") },
    {
      id: "settings.arousal",
      name: "Your arousal meter",
      about: "The game's sexual activities and arousal meter.",
      from: "both",
      def: "Hybrid",
      opts: [
        { id: "Inactive", label: "no sexual activities", v: "Inactive" },
        { id: "NoMeter", label: "activities, no meter", v: "NoMeter" },
        { id: "Manual", label: "a meter you work yourself", v: "Manual" },
        { id: "Hybrid", label: "a hybrid meter", v: "Hybrid" },
        { id: "Automatic", label: "a locked meter", v: "Automatic" }
      ],
      ...at2("ArousalSettings", "Active")
    },
    {
      id: "settings.stutter",
      name: "Stutterin' when you're worked up",
      about: "When your speech stutters.",
      from: "both",
      def: "All",
      opts: [{ id: "None", label: "never", v: "None" }, { id: "Arousal", label: "when you're aroused", v: "Arousal" }, { id: "Vibration", label: "when you're buzzin'", v: "Vibration" }, { id: "All", label: "aroused and buzzin'", v: "All" }],
      ...at2("ArousalSettings", "AffectStutter")
    },
    { id: "settings.vibes", name: "Fancy vibrator modes", about: "The advanced vibrator modes (escalate, tease, edge and so on).", from: "both", def: "off", opts: TOG("blocked", "allowed"), ...at2("ArousalSettings", "DisableAdvancedVibes") },
    { id: "settings.afk", name: "Your AFK bubble", about: "The bubble that shows you're away.", from: "both", def: "on", opts: TOG("shown", "hidden"), ...at2("OnlineSettings", "EnableAfkTimer") },
    { id: "settings.body", name: "Others may change your whole body", about: "Whether others can change your body, not only your clothes.", from: "both", def: "on", opts: TOG("they may", "they may not"), ...at2("OnlineSharedSettings", "AllowFullWardrobeAccess") },
    { id: "settings.cosplay", name: "Your ears, tails and wings", about: "Whether others can change your cosplay bits.", from: "both", def: "off", opts: TOG("kept from others", "others may change them"), ...at2("OnlineSharedSettings", "BlockBodyCosplay") },
    {
      id: "settings.sensdep",
      name: "What you miss, blind and deaf",
      about: "The game's sensory deprivation setting.",
      from: "both",
      def: "Normal",
      opts: [
        { id: "SensDepLight", label: "light", v: "SensDepLight" },
        { id: "Normal", label: "normal", v: "Normal" },
        { id: "SensDepNames", label: "names hidden", v: "SensDepNames" },
        { id: "SensDepTotal", label: "heavy", v: "SensDepTotal" },
        { id: "SensDepExtreme", label: "total", v: "SensDepExtreme" }
      ],
      ...at2("GameplaySettings", "SensDepChatLog")
    },
    { id: "settings.adjacent", name: "Only those beside you, half blind", about: "Half blind, folk who aren't beside you are hidden.", from: "both", def: "on", opts: TOG("hidden", "always seen"), ...at2("ImmersionSettings", "BlindAdjacent") },
    { id: "settings.muffle", name: "Room names garbled while blind", about: "Blind, room names and descriptions are garbled.", from: "both", def: "on", opts: TOG("garbled", "readable"), ...at2("ImmersionSettings", "ChatRoomMuffle") },
    { id: "settings.relog", name: "Your gear stays on when you log back in", about: "Whether loggin' in again takes your gear off.", from: "both", def: "on", opts: TOG("it stays on", "it comes off"), ...at2("GameplaySettings", "DisableAutoRemoveLogin") },
    { id: "settings.leashed", name: "Led to other rooms on a leash", about: "Leashed, whether you can be led out to another room.", from: "both", def: "on", opts: TOG("you can be", "you can't be"), ...at2("OnlineSharedSettings", "AllowPlayerLeashing") },
    { id: "settings.rejoin", name: "Back to the room when you log in", about: "Whether loggin' in takes you back to the room you were in.", from: "both", def: "on", opts: TOG("back to the room", "the main hall"), ...at2("ImmersionSettings", "ReturnToChatRoom") },
    { id: "settings.events", name: "Things happen while you're plugged", about: "The game's events while you're plugged or buzzin'.", from: "both", def: "on", opts: TOG("they happen", "they don't"), ...at2("ImmersionSettings", "StimulationEvents") },
    { id: "settings.tints", name: "Gear may tint your view", about: "Whether gear can tint what you see.", from: "both", def: "on", opts: TOG("it may", "it may not"), ...at2("ImmersionSettings", "AllowTints") },
    { id: "settings.blur", name: "Gear may blur your view", about: "Whether gear can blur what you see.", from: "both", def: "on", opts: TOG("it may", "it may not"), ...at2("GraphicsSettings", "AllowBlur") },
    { id: "settings.flip", name: "Upside down, the room turns over", about: "Whether the room turns over when you're hung upside down.", from: "both", def: "on", opts: TOG("it turns over", "it stays upright"), ...at2("GraphicsSettings", "InvertRoom") },
    {
      id: "settings.timers",
      name: "How long lock timers may run",
      about: "The longest a timer lock on you may be set for.",
      from: "BCX",
      def: "LockTimerLimitDefault",
      opts: [
        { id: "LockTimerLimitDefault", label: "the game's own", v: "LockTimerLimitDefault" },
        { id: "LockTimerLimitDay", label: "a day", v: "LockTimerLimitDay" },
        { id: "LockTimerLimitWeek", label: "a week", v: "LockTimerLimitWeek" },
        { id: "LockTimerLimitMonth", label: "a month", v: "LockTimerLimitMonth" },
        { id: "LockTimerLimitYear", label: "a year", v: "LockTimerLimitYear" },
        { id: "LockTimerLimitUnlimited", label: "no end", v: "LockTimerLimitUnlimited" }
      ],
      ...at2("OnlineSharedSettings", "LockTimerLimit")
    }
  ];
  var defs2 = PINS.map((p3) => ({
    id: p3.id,
    group: "settings",
    name: p3.name,
    about: p3.about + " Held while this is on; yours comes back after.",
    from: p3.from,
    canEnforce: false,
    canLog: true,
    settings: [{ id: "to", kind: "choice", label: "Held at", def: p3.def, options: p3.opts.map((o3) => ({ id: o3.id, label: o3.label })) }, { id: "back", kind: "toggle", label: "Yours put back when it ends", def: true }]
  }));
  defs2.push({
    id: "settings.hands",
    group: "settings",
    name: "Hands off your own Rule book",
    from: "BCX",
    canEnforce: false,
    canLog: false,
    about: "You can't change your own Rule book: those with the say do it for you. Your limits stay yours, and it only bites when you've an owner or keyholder.",
    settings: [{ id: "when", kind: "choice", label: "When", def: "bound", options: [{ id: "bound", label: "while you're bound" }, { id: "always", label: "always" }] }]
  });
  register(...defs2);
  function sync2() {
    try {
      const P4 = W.Player, u4 = W.ServerAccountUpdate;
      if (!P4 || !u4 || typeof u4.QueueData !== "function") return;
      u4.QueueData({
        ArousalSettings: P4.ArousalSettings,
        GameplaySettings: P4.GameplaySettings,
        ImmersionSettings: P4.ImmersionSettings,
        OnlineSettings: P4.OnlineSettings,
        OnlineSharedSettings: P4.OnlineSharedSettings,
        GraphicsSettings: P4.GraphicsSettings,
        AllowedInteractions: P4.AllowedInteractions
      });
    } catch (e3) {
    }
  }
  var held = /* @__PURE__ */ new Set();
  function pinTick() {
    const P4 = W.Player;
    if (!P4 || !P4.MemberNumber) return;
    let dirty = false;
    for (const p3 of PINS) {
      const key = p3.id + ".was";
      if (holds(p3.id)) {
        const o3 = p3.opts.find((x2) => x2.id === setting(p3.id, "to")), cur2 = p3.get(P4);
        if (!o3 || cur2 === void 0) continue;
        if (memo(key) === void 0) remember(key, cur2);
        if (cur2 !== o3.v) {
          if (held.has(p3.id)) breach(p3.id, "Your Rule book holds \u201C" + p3.name + "\u201D: it's put back.", true);
          p3.set(P4, o3.v);
          dirty = true;
        }
        held.add(p3.id);
      } else {
        held.delete(p3.id);
        const was = memo(key);
        if (was === void 0) continue;
        if (setting(p3.id, "back") && p3.get(P4) !== void 0 && p3.get(P4) !== was) {
          p3.set(P4, was);
          dirty = true;
        }
        remember(key, void 0);
      }
    }
    if (dirty) sync2();
  }
  function handsOff2() {
    if (!holds("settings.hands")) return false;
    const P4 = W.Player;
    if (setting("settings.hands", "when") === "bound" && !(P4 && typeof P4.IsRestrained === "function" && P4.IsRestrained())) return false;
    if (say("rules").min === "self") return false;
    return !!(P4 && P4.Ownership && P4.Ownership.MemberNumber) || keyholders().length > 0;
  }
  function initSettings() {
    whenSelfOff(handsOff2);
    setInterval(pinTick, 2500);
  }

  // deed/src/rules/quota.ts
  var Q2 = (d3) => ({ group: "quota", canEnforce: false, canLog: true, from: "the farm", ...d3 });
  var ON_FOR = (def) => ({ id: "minOn", kind: "number", label: "A day counts only if you're in a room at least (minutes)", def, min: 0, max: 600 });
  var UNIT_OPTS = Object.keys(UNITS).map((k3) => ({ id: k3, label: UNITS[k3][2] }));
  var GEAR_OPTS = [{ id: "arms", label: "arms bound" }, { id: "gag", label: "gagged" }, { id: "blind", label: "blindfolded" }, { id: "chaste", label: "in chastity" }, { id: "any", label: "in any restraint" }];
  var MILK_MAX = 2e4;
  var DRONE_MAX = 30;
  var fresh3 = () => ({ orgasm: 0, used: 0, say: 0, kneel: 0, gear: {}, farm: 0, on: 0, l0: loadsNow() });
  var dayOf = (t3) => {
    const d3 = new Date(t3);
    return d3.getFullYear() + "-" + (d3.getMonth() + 1) + "-" + d3.getDate();
  };
  var C3 = null;
  var cDay = "";
  function counts() {
    if (!C3) {
      try {
        const o3 = JSON.parse(String(memo("qCount") || "null"));
        if (o3 && typeof o3 === "object" && typeof o3.d === "string") {
          C3 = Object.assign(fresh3(), o3.c || {});
          cDay = o3.d;
        }
      } catch (e3) {
      }
      if (!C3) {
        C3 = fresh3();
        cDay = dayOf(now());
      }
    }
    return C3;
  }
  var keep4 = (soon) => remember("qCount", JSON.stringify({ d: cDay, c: counts() }), soon);
  function loadsNow() {
    try {
      const d3 = disp();
      return d3 && typeof d3.loads === "function" ? Number(d3.loads()) || 0 : -1;
    } catch (e3) {
      return -1;
    }
  }
  var loadsToday = (c3) => {
    const n3 = loadsNow();
    return n3 < 0 || c3.l0 < 0 ? 0 : Math.max(0, n3 - c3.l0);
  };
  var mins4 = (m3) => {
    const h4 = Math.floor(m3 / 60), r3 = Math.round(m3 % 60);
    return h4 ? h4 + " h" + (r3 ? " " + r3 + " min" : "") : Math.round(m3) + " min";
  };
  function farmWord() {
    try {
      const o3 = JSON.parse(String(memo("qFarm") || "null"));
      return o3 && typeof o3 === "object" ? o3 : null;
    } catch (e3) {
      return null;
    }
  }
  function heardFarm(q2) {
    if (!q2 || typeof q2 !== "object") return;
    const x2 = q2, n3 = (v3, hi2) => typeof v3 === "number" && isFinite(v3) ? Math.max(-1, Math.min(hi2, Math.round(v3))) : 0;
    const f4 = {
      milk: x2.milk && typeof x2.milk === "object" ? { q: n3(x2.milk.q, 1e6), got: n3(x2.milk.got, 1e6) } : null,
      drone: x2.drone && typeof x2.drone === "object" ? { n: n3(x2.drone.n, 100), got: n3(x2.drone.got, 1e3) } : null,
      at: now()
    };
    remember("qFarm", JSON.stringify(f4));
  }
  var milkWant = () => Math.min(MILK_MAX, Math.round(Number(setting("quota.milk", "amount")) * (UNITS[String(setting("quota.milk", "unit"))] || UNITS.ml)[0]));
  var unitOf = () => String(setting("quota.milk", "unit") || "ml");
  var QUOTAS = [
    Q2({
      id: "quota.milk",
      name: "Milk quota",
      about: "Your milk quota at the farm, a day. The farm girl keeps it and judges it, as she always has; short is a naughty mark there, and a break here.",
      settings: [{ id: "amount", kind: "number", label: "How much a day", def: 1e3, min: 0, max: MILK_MAX, dec: 2 }, { id: "unit", kind: "choice", label: "Measured in", def: "ml", options: UNIT_OPTS }],
      status: () => {
        if (!st().stock) return "Only for the farm's stock: you're not on its books.";
        const f4 = farmWord();
        if (!f4) return "The farm girl hasn't said yet: she'll take it next time you're with her.";
        if (!f4.milk) return "The farm says you don't make milk, so there's no quota to keep.";
        return "At the farm: " + amountIn(f4.milk.got, unitOf()) + " of " + amountIn(f4.milk.q, unitOf()) + " in the pail today (her word, " + mins4((now() - f4.at) / 6e4) + " ago).";
      }
    }),
    Q2({
      id: "quota.drone",
      name: "Sex drone quota",
      about: "Your quota as a sex drone at the farm: uses a shift. Short when you clock off, you owe strokes there (if your corrections are on), and it's a break here.",
      settings: [{ id: "uses", kind: "number", label: "Uses a shift", def: 3, min: 0, max: DRONE_MAX }],
      status: () => {
        if (!st().stock) return "Only for the farm's stock: you're not on its books.";
        const f4 = farmWord();
        if (!f4 || !f4.drone) return "The farm girl hasn't said yet: she'll take it next time you're with her.";
        return "At the farm: " + f4.drone.n + " a shift" + (f4.drone.got >= 0 ? ", " + f4.drone.got + " so far this shift" : "") + ".";
      }
    }),
    Q2({
      id: "quota.orgasm",
      name: "Orgasms",
      about: "So many a day: at least that many (short at the day's end is a break), or no more than that many (each one over is a break). Ruined ones don't count.",
      from: "the Deed",
      settings: [
        { id: "how", kind: "choice", label: "", def: "least", options: [{ id: "least", label: "at least" }, { id: "most", label: "no more than" }] },
        { id: "n", kind: "number", label: "Orgasms a day", def: 3, min: 0, max: 50 },
        ON_FOR(60)
      ],
      status: () => "Today: " + counts().orgasm + (setting("quota.orgasm", "how") === "most" ? ", no more than " : " of ") + setting("quota.orgasm", "n") + "."
    }),
    Q2({
      id: "quota.used",
      name: "Bein' used",
      about: "Things others do to you (any activity on you by somebody else), so many a day.",
      from: "the Deed",
      settings: [{ id: "n", kind: "number", label: "Times a day", def: 10, min: 1, max: 500 }, ON_FOR(60)],
      status: () => "Today: " + counts().used + " of " + setting("quota.used", "n") + "."
    }),
    Q2({
      id: "quota.say",
      name: "Say it",
      about: "Say this so many times a day (out loud or whispered: each message with it in counts once).",
      from: "the Deed",
      settings: [{ id: "line", kind: "text", label: "What to say", def: "I'm a good girl.", maxLen: 120 }, { id: "n", kind: "number", label: "Times a day", def: 5, min: 1, max: 100 }, ON_FOR(30)],
      status: () => "Today: " + counts().say + " of " + setting("quota.say", "n") + "."
    }),
    Q2({
      id: "quota.kneel",
      name: "Time on your knees",
      about: "So long on your knees, a day.",
      from: "the Deed",
      settings: [{ id: "mins", kind: "number", label: "Minutes a day", def: 30, min: 1, max: 1440 }, ON_FOR(60)],
      status: () => "Today: " + mins4(counts().kneel) + " of " + mins4(Number(setting("quota.kneel", "mins"))) + "."
    }),
    Q2({
      id: "quota.gear",
      name: "Time in gear",
      about: "So long bound, gagged, blindfolded or locked in chastity, a day.",
      from: "the Deed",
      settings: [{ id: "what", kind: "choice", label: "In what", def: "arms", options: GEAR_OPTS }, { id: "mins", kind: "number", label: "Minutes a day", def: 60, min: 1, max: 1440 }, ON_FOR(60)],
      status: () => "Today: " + mins4(counts().gear[String(setting("quota.gear", "what"))] || 0) + " of " + mins4(Number(setting("quota.gear", "mins"))) + "."
    }),
    Q2({
      id: "quota.farm",
      name: "Time on the farm",
      about: "So long in the farm girl's room, a day.",
      from: "the Deed",
      settings: [{ id: "mins", kind: "number", label: "Minutes a day", def: 60, min: 1, max: 1440 }, ON_FOR(30)],
      status: () => "Today: " + mins4(counts().farm) + " of " + mins4(Number(setting("quota.farm", "mins"))) + "."
    }),
    Q2({
      id: "quota.loads",
      name: "Loads taken",
      about: "So many loads a day, in any hole (your Dispensary counts them, so it needs the Dispensary).",
      from: "the Deed",
      settings: [{ id: "n", kind: "number", label: "Loads a day", def: 3, min: 1, max: 100 }, ON_FOR(60)],
      status: () => loadsNow() < 0 ? "Needs the Dispensary (0.37.0 or later) to count your loads." : "Today: " + loadsToday(counts()) + " of " + setting("quota.loads", "n") + "."
    })
  ];
  register(...QUOTAS);
  var OWN = ["quota.orgasm", "quota.used", "quota.say", "quota.kneel", "quota.gear", "quota.farm", "quota.loads"];
  function shortOf(id, c3) {
    const n3 = (k3) => Number(setting(id, k3)) || 0, x2 = (v3) => String(v3);
    switch (id) {
      case "quota.orgasm":
        return setting(id, "how") === "most" ? null : [c3.orgasm, n3("n"), x2];
      case "quota.used":
        return [c3.used, n3("n"), x2];
      case "quota.say":
        return [c3.say, n3("n"), x2];
      case "quota.kneel":
        return [Math.floor(c3.kneel), n3("mins"), mins4];
      case "quota.gear":
        return [Math.floor(c3.gear[String(setting(id, "what"))] || 0), n3("mins"), mins4];
      case "quota.farm":
        return [Math.floor(c3.farm), n3("mins"), mins4];
      case "quota.loads":
        return [loadsToday(c3), n3("n"), x2];
    }
    return null;
  }
  function judge(c3, day) {
    const out = [];
    for (const id of OWN) {
      if (!holds(id) || c3.on < (Number(setting(id, "minOn")) || 0)) continue;
      const s3 = shortOf(id, c3);
      if (!s3 || s3[0] >= s3[1]) continue;
      const d3 = defOf(id);
      note("\u{1F4CA} Short on your quota \u201C" + (d3 ? d3.name : id) + "\u201D " + (day === dayOf(now() - 864e5) ? "yesterday" : "on " + day) + ": " + s3[2](s3[0]) + " of " + s3[2](s3[1]) + ". That's a break.");
      breach(id, "", false);
      out.push(id);
    }
    return out;
  }
  function bump2(k3) {
    const c3 = counts();
    c3[k3]++;
    keep4(true);
    if (k3 === "orgasm" && holds("quota.orgasm") && setting("quota.orgasm", "how") === "most" && c3.orgasm > (Number(setting("quota.orgasm", "n")) || 0)) {
      note("\u{1F4CA} That's " + c3.orgasm + " today: over your quota of " + setting("quota.orgasm", "n") + ". That's a break.");
      breach("quota.orgasm", "", false);
    }
  }
  var P3 = () => W.Player;
  var is = (f4) => {
    try {
      const p3 = P3();
      return !!p3 && typeof p3[f4] === "function" && !!p3[f4]();
    } catch (e3) {
      return false;
    }
  };
  var geared = (k3) => k3 === "arms" ? !!P3() && typeof P3().CanInteract === "function" && !P3().CanInteract() : k3 === "gag" ? is("IsGagged") : k3 === "blind" ? is("IsBlind") : k3 === "chaste" ? is("IsVulvaChaste") : is("IsRestrained");
  var lastTick2 = 0;
  function quotaTick() {
    if (!me()) return;
    const t3 = now(), day = dayOf(t3), c3 = counts();
    if (day !== cDay) {
      if (memo("qJudged") !== cDay) {
        judge(c3, cDay);
        remember("qJudged", cDay);
      }
      C3 = fresh3();
      cDay = day;
      keep4();
    }
    const dt = lastTick2 ? Math.min(60, Math.max(0, (Date.now() - lastTick2) / 1e3)) / 60 : 0;
    lastTick2 = Date.now();
    if (dt > 0 && inRoom()) {
      c3.on += dt;
      if (is("IsKneeling")) c3.kneel += dt;
      for (const g2 of GEAR_OPTS) if (geared(g2.id)) c3.gear[g2.id] = (c3.gear[g2.id] || 0) + dt;
      if (here(BOT)) c3.farm += dt;
      keep4();
    }
    if (c3.l0 < 0) {
      c3.l0 = loadsNow();
      if (c3.l0 >= 0) keep4();
    }
    sendFarm();
  }
  var askedAt7 = 0;
  function farmSig() {
    const m3 = state("quota.milk"), d3 = state("quota.drone"), o3 = {};
    o3.milk = m3.on ? milkWant() : "default";
    o3.drone = d3.on ? Math.max(0, Math.min(DRONE_MAX, Number(setting("quota.drone", "uses")) || 0)) : "default";
    return o3;
  }
  function sendFarm(force) {
    if (!st().stock || !here(BOT)) return false;
    const o3 = farmSig(), sig2 = JSON.stringify(o3), was = memo("qSent");
    if (!force && sig2 === was) return false;
    if (was === void 0 && o3.milk === "default" && o3.drone === "default") return false;
    if (!force && Date.now() - askedAt7 < 6e4) return false;
    askedAt7 = Date.now();
    const m3 = state("quota.milk"), d3 = state("quota.drone");
    const by = (s3) => isMember(s3.by) ? s3.by : me();
    return sendTo(BOT, "deedQuota", { milk: o3.milk, drone: o3.drone, byMilk: by(m3), byDrone: by(d3), by: by(m3.at >= d3.at ? m3 : d3) });
  }
  var REFUSE = {
    self: "you can raise your own, never lower it",
    staff: "the farm's staff set it, and only they (or your owner) lower it",
    nomilk: "the farm says you don't make milk",
    books: "you're not on the farm's books"
  };
  function onQuotaOk(m3) {
    remember("qSent", JSON.stringify(farmSig()));
    heardFarm(m3.quota);
    const f4 = farmWord();
    for (const k3 of ["milk", "drone"]) {
      const r3 = m3[k3];
      if (!r3 || r3.ok) continue;
      const at3 = k3 === "milk" ? f4 && f4.milk ? amountIn(f4.milk.q, unitOf()) : "" : f4 && f4.drone ? f4.drone.n + " a shift" : "";
      note("\u{1F4CA} The farm kept your " + (k3 === "milk" ? "milk" : "sex drone") + " quota" + (at3 ? " at " + at3 : "") + ": " + (REFUSE[String(r3.why)] || "it wouldn't take that") + ".");
    }
    if (m3.why === "books") note("\u{1F4CA} The farm girl says you're not on her books, so she keeps no quota of yours.");
  }
  function missed3(x2) {
    if (!x2 || typeof x2 !== "object") return;
    const o3 = x2, at3 = Number(o3.at) || 0;
    if (at3 && at3 <= (Number(memo("qMissAt")) || 0)) return;
    if (at3) remember("qMissAt", at3);
    const id = o3.k === "milk" ? "quota.milk" : o3.k === "drone" ? "quota.drone" : "";
    if (!id || !holds(id)) return;
    const got = Number(o3.got) || 0, q2 = Number(o3.q) || 0;
    note("\u{1F4CA} The farm girl says you came up short on your " + (id === "quota.milk" ? "milk quota: " + amountIn(got, unitOf()) + " of " + amountIn(q2, unitOf()) : "sex drone quota: " + got + " of " + q2 + " uses that shift") + ". That's a break.");
    breach(id, "", false);
  }
  function onQuotaMsg(m3) {
    if (m3.from !== BOT) return false;
    if (m3.type === "deedQuotaOk") {
      onQuotaOk(m3);
      return true;
    }
    if (m3.type === "deedQuotaMiss") {
      missed3(m3);
      return true;
    }
    return false;
  }
  function initQuotas(mod2) {
    whenWelcome((m3) => {
      heardFarm(m3.quota);
      if (Array.isArray(m3.miss)) for (const x2 of m3.miss.slice(0, 10)) missed3(x2);
    });
    try {
      mod2.hookFunction("ActivityOrgasmStart", 5, (args, next2) => {
        const c3 = args[0], ruined = !!W.ActivityOrgasmRuined;
        const r3 = next2(args);
        try {
          if (c3 && typeof c3.IsPlayer === "function" && c3.IsPlayer() && !ruined) bump2("orgasm");
        } catch (e3) {
        }
        return r3;
      });
    } catch (e3) {
    }
    mod2.hookFunction("ChatRoomMessage", 9, (args, next2) => {
      const r3 = next2(args), d3 = args[0];
      try {
        if (d3 && me()) {
          if (d3.Type === "Activity" && typeof d3.Sender === "number" && d3.Sender !== me() && Array.isArray(d3.Dictionary)) {
            const e3 = d3.Dictionary.find((x2) => x2 && x2.TargetCharacter != null);
            if (e3 && Number(e3.TargetCharacter) === me()) bump2("used");
          } else if (d3.Sender === me() && (d3.Type === "Chat" || d3.Type === "Whisper") && typeof d3.Content === "string" && holds("quota.say")) {
            const want = plain5(String(setting("quota.say", "line") || ""));
            if (want && plain5(spoken(d3.Content)).includes(want)) bump2("say");
          }
        }
      } catch (e3) {
      }
      return r3;
    });
  }
  var plain5 = (t3) => oneLine(t3, 400).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
  var _quota = { counts: () => counts(), day: () => cDay, setDay: (d3) => {
    cDay = d3;
  }, judge: () => judge(counts(), cDay), reset: () => {
    C3 = null;
    cDay = "";
    lastTick2 = 0;
    askedAt7 = 0;
  }, bump: bump2 };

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
    cleanRules();
    cleanPunish();
    cleanCurses();
    initDeeds();
    initRing(mod, (m3) => onPeerMsg(m3) || onLedgerMsg(m3) || onPermMsg(m3) || onRuleMsg(m3) || onPunMsg(m3) || onCurseMsg(m3) || onQuotaMsg(m3) || onDealMsg(m3) || onOrderMsg(m3) || onDenyMsg(m3, () => mayOrder(BOT, "deny")) || onNoteMsg(m3) || onNameMsg(m3) || onCodeMsg(m3) || onDiceMsg(m3) || onSetsMsg(m3) || onBrandMsg(m3) || onShiftMsg(m3) || onFarmMsg(m3));
    initSpeech(mod);
    initBeeps(mod);
    initSenses(mod);
    initBody(mod);
    initItems(mod);
    initRooms(mod);
    initSocial(mod);
    initSettings();
    initPunish();
    initLinesHeard(mod);
    initCurses();
    initQuotas(mod);
    initOrders(mod);
    initDenial(mod);
    stateHook("denied", denied);
    stateHook("shift", () => !!onShift());
    initStats();
    initNames(mod);
    setInterval(() => {
      try {
        diceTick();
      } catch (e3) {
      }
    }, 5e3);
    initShifts();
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
    const moved2 = takeOver2();
    if (moved2.length) setTimeout(() => note("Your keys came over from the Dispensary: " + moved2.join(", ") + ". The Deed holds them now; /deed opens it."), 4e3);
    setInterval(() => {
      try {
        if (me() && me() !== account) {
          account = me();
          closeWindow();
          load();
          resetNotes();
          cleanRules();
          cleanPunish();
          cleanCurses();
          cleanDeeds();
          _quota.reset();
          _deeds.reset();
          takeOver2();
        }
        tick();
        tickRules();
        hello(false);
        quotaTick();
        dealTick();
      } catch (e3) {
        console.warn("[Deed] tick:", e3);
      }
    }, 3e4);
    console.log("[Deed] v" + VERSION + " loaded");
  }
  var boot = setInterval(() => {
    const P4 = W.Player;
    if (!P4 || typeof P4.MemberNumber !== "number" || !P4.ExtensionSettings) return;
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
    may: (mn, id) => started && may(Number(mn), String(id)),
    stock: () => started && st().stock,
    askOut: () => started ? askOut() : 0,
    open: (what2) => {
      if (started) open(what2);
    },
    // (Dec 26) super dice from the Companion's Play tab: who in the room could play, and the challenge screen (with one picked)
    diceFolk: () => started ? diceFolk().map((p3) => ({ ...p3 })) : [],
    challenge: (mn) => {
      if (started) openWindow({ id: "dice", title: "Dice", arg: Number(mn) > 0 ? Number(mn) : void 0 });
    },
    // (Dec 28) the Companion asks before it puts another name on you: "" = go ahead, else why your name stays. A drone shift
    // (forDrone) may wear its unit number over a name the farm holds; nothin' else may
    nameHeld: (forDrone) => started && holds("social.nickname") && !(forDrone && nickFarmHeld()) ? "your Deed's Rule book keeps your name" : ""
  });
  if (W.__FARMHAND_TEST__) W.__deed = {
    breach,
    plea,
    pleaded,
    freedomDue,
    brings,
    newDraft,
    putDraft,
    dropDraft,
    offer,
    withdraw,
    sign,
    decline,
    endIt,
    endDeal,
    askLetOut,
    markBroken,
    takeFreedom,
    dealsMine,
    dealsWrote,
    dealOf,
    live,
    signCheck,
    askDeeds,
    theirDeeds,
    dealTick,
    _deeds,
    quotaTick,
    sendFarm,
    _quota,
    onQuotaMsg,
    st,
    now,
    serverKnown,
    tick,
    hardOn,
    keyholders,
    isKey,
    askOut,
    wards,
    onKey,
    lock,
    unlock,
    addKey,
    removeKey,
    keyDo,
    rankOf,
    may,
    setSay,
    setRole,
    putPreset,
    giveBack,
    say,
    askDeed,
    askSet,
    askRole,
    theirDeed,
    _resetPerms,
    runsDeed,
    safeword,
    takeOver: takeOver2,
    open,
    closeWindow,
    _resetAsk,
    askLedger,
    theirLedger,
    setRule,
    setBookCond,
    setLimit,
    holds,
    enforced,
    ruleState: state,
    tickRules,
    askRules,
    askRuleSet,
    theirRules,
    _resetRules,
    speechCheck: check,
    speechChange: change,
    _resetSpeech,
    poseBlocked,
    bodyTick,
    _idleFor,
    itemHidden: hidden,
    itemWhy,
    mayLeave,
    mayEnter,
    mayCall,
    roomTick,
    socialTick,
    pinTick,
    handsOff: handsOff2,
    ruleStatus,
    memo,
    _voiceDue,
    curseMany,
    allowAlso,
    punCursed,
    readOutfit,
    packOutfit,
    keptOutfits,
    keptOutfit,
    myCrafts,
    specFrom,
    cleanCraft,
    pinToRule,
    punViewFor: viewFor5,
    bindPlan,
    dropBound,
    boundWords,
    clauseWords,
    applySets,
    setsView,
    setsSafeword,
    askSets,
    theirSets,
    makePun,
    dropPun,
    givePun,
    liftPun,
    startPun,
    endPun,
    punTick,
    cleanPunish,
    punSummary: summary,
    writeLine,
    isTheLine,
    owedLines,
    punDefs,
    punRunning,
    punSafeword,
    askPun,
    askPunDo,
    theirPun,
    _resetPun,
    addCurse,
    allowWorn,
    setCurse,
    liftCurse,
    curseList,
    curseTick,
    setNever,
    theirCurses,
    askCurses,
    askCurseDo,
    ping,
    peerTick,
    openFrom: (mn) => openWindow({ id: "theirs", title: "#" + mn, arg: mn }, mn),
    openDeedPage: (id) => openWindow({ id: "deed", title: "Deed", arg: id }),
    openScreen: (id) => openWindow({ id, title: id }),
    askShifts,
    theirShifts,
    setPlan,
    dropPlan,
    shiftPlans: plans,
    onShift,
    clockIn,
    clockOut,
    shiftPause: pause,
    shiftTick,
    letOff,
    farmSaid,
    offerBrand,
    takeBrand,
    refuseBrand,
    askWitness,
    witnessBrand: witness,
    witnessAsks,
    brandOn,
    brandOffer,
    brandsGiven,
    unbrandThem: takeOff2,
    askBrand,
    theirBrand,
    mayBrand,
    denial,
    denied,
    denyOn,
    denyOff,
    farmMay,
    setFarmMay,
    cleanDeeds,
    condMet: met,
    cleanCond,
    condWords,
    giveOrder: give,
    setOrder,
    orderList,
    orderPending: pending,
    orderTick,
    orderHeard: heard2,
    readWhisper,
    askOrders,
    theirOrders,
    sendOrder,
    resetGaps,
    minutesIn,
    locksSafeword,
    notes,
    writeNote: write,
    dropNote: drop,
    readOut,
    pieces,
    resetNotes,
    readingNow,
    statTick,
    stateNow,
    gearNow,
    statLists,
    setName,
    nameFor,
    nameBreak,
    namesSafeword,
    codeOf,
    readCode,
    putCode,
    whoHere,
    diceTick,
    challenge,
    diceAccept: accept,
    diceGo: go2,
    diceBackOut: backOut,
    rollDice,
    readDice,
    sha256,
    rollAt,
    allGames,
    gameWith,
    applyStake,
    _games,
    _gap,
    rollTurn,
    myTurn,
    setAuto,
    allHouses,
    _houses,
    _autoAfter,
    cleanMake: cleanMake2,
    makeWords: makeWords2,
    stakeWords,
    watchDuels,
    setWatch,
    reshow,
    duelNow,
    useKit,
    kitFor,
    _useWait,
    kitTap,
    verAtLeast,
    ownKit,
    buyKit,
    farmKit,
    kitWork: work,
    money,
    tallyAll,
    tallyCount: count,
    keepRoom,
    keepCode,
    putBack,
    openCreate,
    roomList,
    dropRoom,
    renameRoom,
    roomDecode: decode
  };
})();
