// The B&B map studio, built from studio/map/src by tools/studio-pack.mjs. Preact (MIT) is inside.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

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
  function S(n2) {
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
    var s3, h3, p3, v3, y3, _2, g2 = t3 && t3.__k || w, m3 = l3.length;
    for (f4 = T(u4, l3, g2, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h3 = -1 != p3.__i && g2[p3.__i] || d, p3.__i = s3, _2 = q(n2, p3, h3, i4, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h3.ref != p3.ref && (h3.ref && J(h3.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n2), h3.__e && (h3.__e = null)) : "function" == typeof p3.type && void 0 !== _2 ? f4 = _2 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
    return u4.__e = y3, f4;
  }
  function T(n2, l3, u4, t3, i4) {
    var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h3 = 0;
    for (n2.__k = new Array(i4), r3 = 0; r3 < i4; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i4 > a3 ? h3-- : i4 < a3 && h3++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h3-- : c3 == f4 + 1 ? h3++ : (c3 > f4 ? h3-- : h3++, o3.__u |= 4))) : n2.__k[r3] = null;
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
    var s3, h3, p3, v3, y3, d3, _2, k3, x2, M, I2, P2, A3, H3, T3, j3, F = u4.type;
    if (void 0 !== u4.constructor) return null;
    128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
    n: if ("function" == typeof F) {
      h3 = e3.length;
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
        if (p3.context = P2, p3.props = x2, p3.__P = n2, p3.__e = false, A3 = l.__r, H3 = 0, M) p3.state = p3.__s, p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
        else do {
          p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
        } while (p3.__d && ++H3 < 25);
        p3.state = p3.__s, null != p3.getChildContext && (i4 = m(m({}, i4), p3.getChildContext())), M && !v3 && null != p3.getSnapshotBeforeUpdate && (_2 = p3.getSnapshotBeforeUpdate(y3, d3)), T3 = null != s3 && s3.type === S && null == s3.key ? E(s3.props.children) : s3, f4 = L(n2, g(T3) ? T3 : [T3], u4, t3, i4, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
      } catch (n3) {
        if (e3.length = h3, u4.__v = null, c3 || null != o3) {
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
    var s3, h3, p3, v3, y3, w3, _2, m3 = i4.props || d, k3 = t3.props, x2 = t3.type;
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
      for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h3 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _2 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
      if (h3) c3 || p3 && (h3.__html == p3.__html || h3.__html == u4.innerHTML) || (u4.innerHTML = h3.__html), t3.__k = [];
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
    t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i4) ? null : i4 && i4.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i4 || t3).__k = k(S, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i4 ? [i4] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i4 ? i4 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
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
  }, C.prototype.render = S, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = function(n2, l3) {
    return n2.__v.__b - l3.__v.__b;
  }, H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

  // node_modules/preact/hooks/dist/hooks.module.js
  var t2;
  var r2;
  var u2;
  var i2;
  var o2 = 0;
  var f2 = [];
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
  function h2(n2, u4) {
    var i4 = s2(t2++, 3);
    !c2.__s && C2(i4.__H, u4) && (i4.__ = n2, i4.u = u4, r2.__H.__h.push(i4));
  }
  function A2(n2) {
    return o2 = 5, T2(function() {
      return { current: n2 };
    }, []);
  }
  function T2(n2, r3) {
    var u4 = s2(t2++, 7);
    return C2(u4.__H, r3) && (u4.__ = n2(), u4.__H = r3, u4.__h = n2), u4.__;
  }
  function j2() {
    for (var n2; n2 = f2.shift(); ) {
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
    i4 && (u2 === r2 ? (i4.__h = [], r2.__h = [], i4.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })) : (i4.__h.some(z2), i4.__h.some(B2), i4.__h = [], t2 = 0)), u2 = r2;
  }, c2.diffed = function(n2) {
    v2 && v2(n2);
    var t3 = n2.__c;
    t3 && t3.__H && (t3.__H.__h.length && (1 !== f2.push(t3) && i2 === c2.requestAnimationFrame || ((i2 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u, n3.u = void 0);
    })), u2 = r2 = null;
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
  function C2(n2, t3) {
    return !n2 || n2.length !== t3.length || t3.some(function(t4, r3) {
      return t4 !== n2[r3];
    });
  }
  function D2(n2, t3) {
    return "function" == typeof t3 ? t3(n2) : t3;
  }

  // studio/map/src/game.ts
  var game_exports = {};
  __export(game_exports, {
    BLANK: () => BLANK,
    BLANK_EFFECT: () => BLANK_EFFECT,
    H: () => H2,
    N: () => N2,
    W: () => W,
    assetUrl: () => assetUrl,
    catalogue: () => catalogue,
    doodadName: () => doodadName,
    drawWholeMap: () => drawWholeMap,
    effectName: () => effectName,
    effectOf: () => effectOf,
    emptyModel: () => emptyModel,
    exportString: () => exportString,
    fromRoomData: () => fromRoomData,
    gameReady: () => gameReady,
    importString: () => importString,
    objectOf: () => objectOf,
    perceptionFrom: () => perceptionFrom,
    pushToGame: () => pushToGame,
    standable: () => standable,
    takeOverScreen: () => takeOverScreen,
    tileOf: () => tileOf
  });
  var W = 40;
  var H2 = 40;
  var N2 = W * H2;
  var BLANK = 100;
  var BLANK_EFFECT = 10;
  function gameReady() {
    try {
      return typeof CurrentScreen === "string" && CurrentScreen === "Login" && typeof MapManager === "object" && !!MapManager && typeof MapDataTiles === "object" && typeof ChatRoomMapViewDrawGrid === "function" && typeof Player === "object" && !!Player && typeof CurrentScreenFunctions === "object";
    } catch (e3) {
      return false;
    }
  }
  function takeOverScreen() {
    const none = () => {
    };
    try {
      CurrentScreenFunctions.Unload?.();
    } catch (e3) {
    }
    CurrentScreen = "FarmMapStudio";
    CurrentScreenFunctions = {
      Run: none,
      Draw: none,
      Click: none,
      MouseDown: none,
      MouseUp: none,
      MouseMove: none,
      MouseWheel: none,
      Load: async () => {
      },
      Unload: none,
      Resize: none,
      KeyDown: () => false,
      KeyUp: () => false,
      Exit: none,
      Paste: none
    };
  }
  var roomReady = false;
  function room() {
    if (roomReady) return;
    if (MapDataTiles.size === 0) MapDataLoad();
    if (typeof Player.MemberNumber !== "number") Player.MemberNumber = 1;
    Player.MapData = { Pos: { X: 20, Y: 20 }, PrivateState: {} };
    ChatRoomData = { Name: "B&B map studio", Admin: [Player.MemberNumber], Character: [], Background: "MainHall", MapData: { Type: "Always" } };
    window.FarmMapStudioBackground = "MainHall";
    ChatRoomCharacter = [];
    ChatRoomMapViewScheduleMapUpdate = () => {
    };
    ChatRoomMapViewHasSuperPowers = () => false;
    MapManager.Map.clear();
    roomReady = true;
  }
  function catalogue() {
    room();
    return { tiles: [...MapDataTiles.values()], objects: [...MapDataObjects.values()], effects: [...MapDataEffects.values()] };
  }
  var tileOf = (id) => MapDataTiles.get(id);
  var objectOf = (id) => MapDataObjects.get(id);
  var effectOf = (id) => MapDataEffects.get(id);
  var assetUrl = (kind, d3) => MapGetAssetUrl(kind, d3.Type, d3.Style);
  var doodadName = (d3) => !d3 ? "nothing" : d3.Name || d3.Style.replace(/([a-z])([A-Z])/g, "$1 $2") + " (" + d3.Type.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase() + ")";
  var LIGHT_NAMES = { 10: "No lighting", 11: "Light shadow", 12: "Shadow", 13: "Dark shadow", 14: "Red tint", 15: "Blue tint", 16: "Green tint", 17: "Yellow glow" };
  var effectName = (e3) => !e3 ? "none" : LIGHT_NAMES[e3.ID] || e3.Type.replace(/([a-z])([A-Z])/g, "$1 $2") + " " + e3.ID;
  function emptyModel() {
    return { tiles: new Array(N2).fill(BLANK), objects: new Array(N2).fill(BLANK), effects: Array.from({ length: N2 }, () => []), cells: {}, settings: {}, fog: false };
  }
  function readFromGame() {
    const M = MapManager.Map, m3 = emptyModel();
    for (let i4 = 0; i4 < N2; i4++) {
      m3.tiles[i4] = M.getTileId(i4) ?? BLANK;
      m3.objects[i4] = M.getObjectId(i4) ?? BLANK;
      m3.effects[i4] = (M.getEffectsByIndex(i4) || []).map((e3) => e3.ID).filter((id) => id !== BLANK_EFFECT);
      const c3 = M.getObjectConfig(i4);
      if (c3 && c3.Type === "Sign") m3.cells[i4] = { Type: "Sign", Text: String(c3.Text || "") };
      else if (c3 && (c3.Type === "Teleporter" || c3.Type === "Tether")) m3.cells[i4] = JSON.parse(JSON.stringify(c3));
      if (typeof M.getObjectSettings === "function") {
        const s3 = M.getObjectSettings(i4);
        if (s3 && typeof s3.ID === "number") m3.settings[i4] = JSON.parse(JSON.stringify(s3));
      }
    }
    m3.fog = !!M.hasFogEnabled;
    return m3;
  }
  function fromRoomData(data) {
    room();
    if (!data || typeof data.Tiles !== "string") return null;
    try {
      MapManager.Map.clear();
      return MapManager.Map.loadGlobalMapData(data) ? readFromGame() : null;
    } catch (e3) {
      return null;
    }
  }
  function importString(s3) {
    room();
    let ok = false;
    try {
      ok = MapManager.Map.importString(String(s3 || "").trim());
    } catch (e3) {
      ok = false;
    }
    return ok ? readFromGame() : null;
  }
  function pushToGame(m3) {
    room();
    const data = {
      Type: "Always",
      Tiles: m3.tiles.map((id) => String.fromCharCode(id)).join(""),
      Objects: m3.objects.map((id) => String.fromCharCode(id)).join(""),
      CellData: m3.cells
    };
    if (m3.fog) data.Fog = true;
    ChatRoomData.MapData = data;
    MapManager.Map.clear();
    MapManager.Map.loadGlobalMapData(data);
    const list = m3.effects.map((ids) => {
      const l3 = ids.map((id) => MapDataEffects.get(id)).filter(Boolean);
      return l3.length ? l3 : [MapDataEffects.get(BLANK_EFFECT)];
    });
    MapManager.Map.replaceAllEffects(list);
    if (typeof MapManager.Map.setObjectSettings === "function") {
      for (const [k3, s3] of Object.entries(m3.settings || {})) {
        const i4 = Number(k3);
        if (!s3 || s3.ID !== m3.objects[i4]) continue;
        const { ID: _id, ...rest } = s3;
        try {
          MapManager.Map.setObjectSettings(i4, rest, false);
        } catch (e3) {
        }
      }
    }
  }
  function exportString(m3) {
    pushToGame(m3);
    return String(MapManager.Map.exportString() || "");
  }
  function drawWholeMap(ctx, tile) {
    const keep = {
      canvas: MainCanvas,
      range: ChatRoomMapViewPerceptionRange,
      sight: ChatRoomMapViewGetSightRange,
      fog: ChatRoomMapFogIsActive,
      coll: ChatRoomMapViewCollision,
      edit: ChatRoomMapViewEditMode,
      mx: MouseX,
      my: MouseY,
      pos: Player.MapData,
      chars: ChatRoomCharacter
    };
    try {
      MainCanvas = ctx;
      ChatRoomMapViewPerceptionRange = 20;
      ChatRoomMapViewGetSightRange = () => 99;
      ChatRoomMapFogIsActive = () => false;
      ChatRoomMapViewCollision = () => {
      };
      ChatRoomMapViewEditMode = "";
      MouseX = -9999;
      MouseY = -9999;
      Player.MapData = { Pos: { X: 20, Y: 20 }, PrivateState: {} };
      ChatRoomCharacter = [];
      ctx.save();
      ctx.fillStyle = "#14161b";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ChatRoomMapViewDrawGrid(0, 0, tile * 41, tile * 41);
      ctx.restore();
    } finally {
      MainCanvas = keep.canvas;
      ChatRoomMapViewPerceptionRange = keep.range;
      ChatRoomMapViewGetSightRange = keep.sight;
      ChatRoomMapFogIsActive = keep.fog;
      ChatRoomMapViewCollision = keep.coll;
      ChatRoomMapViewEditMode = keep.edit;
      MouseX = keep.mx;
      MouseY = keep.my;
      Player.MapData = keep.pos;
      ChatRoomCharacter = keep.chars;
    }
  }
  function perceptionFrom(x2, y3) {
    const keep = Player.MapData;
    try {
      Player.MapData = { Pos: { X: x2, Y: y3 }, PrivateState: {} };
      MapManager.Map.updatePlayerPerception();
      return { sight: [...MapManager.Map.sightMask], hearing: [...MapManager.Map.hearingMask] };
    } finally {
      Player.MapData = keep;
    }
  }
  var DIRS = ["North", "South", "East", "West", ""];
  function enterable(f4) {
    if (typeof f4 !== "function") return true;
    return DIRS.some((d3) => {
      try {
        return !!f4(d3);
      } catch (e3) {
        return true;
      }
    });
  }
  function standable(m3, i4) {
    const o3 = MapDataObjects.get(m3.objects[i4]);
    if (o3 && typeof o3.CanEnter === "function") return enterable(o3.CanEnter);
    const t3 = MapDataTiles.get(m3.tiles[i4]);
    if (t3 && t3.Type === "Wall" && typeof t3.CanEnter !== "function") return false;
    return enterable(t3 && t3.CanEnter);
  }

  // studio/map/src/model.ts
  var idx = (x2, y3) => x2 + y3 * W;
  var xy = (i4) => ({ X: i4 % W, Y: Math.floor(i4 / W) });
  var inMap = (x2, y3) => x2 >= 0 && y3 >= 0 && x2 < W && y3 < H2;
  var clone = (o3) => JSON.parse(JSON.stringify(o3));
  function newLayout(name) {
    return { v: 1, name, notes: "", map: emptyModel(), farm: { spots: {}, zones: {} }, tints: {} };
  }
  function mendLayout(raw, name) {
    const L2 = newLayout(String(raw && raw.name || name));
    if (!raw || typeof raw !== "object") return L2;
    L2.notes = String(raw.notes || "");
    const m3 = raw.map;
    if (m3 && Array.isArray(m3.tiles) && m3.tiles.length === N2 && Array.isArray(m3.objects) && m3.objects.length === N2) {
      L2.map = {
        tiles: m3.tiles.map(Number),
        objects: m3.objects.map(Number),
        effects: Array.isArray(m3.effects) && m3.effects.length === N2 ? m3.effects.map((l3) => Array.isArray(l3) ? l3.map(Number) : []) : L2.map.effects,
        cells: m3.cells && typeof m3.cells === "object" ? m3.cells : {},
        settings: m3.settings && typeof m3.settings === "object" ? m3.settings : {},
        fog: !!m3.fog
      };
    }
    if (raw.farm && typeof raw.farm === "object") {
      for (const [k3, p3] of Object.entries(raw.farm.spots || {})) if (p3 && typeof p3.X === "number") L2.farm.spots[k3] = { X: p3.X, Y: p3.Y };
      for (const [k3, z3] of Object.entries(raw.farm.zones || {})) if (z3 && typeof z3 === "object") L2.farm.zones[k3] = Object.assign(clone(z3), { group: z3.group || k3 });
    }
    if (raw.tints && typeof raw.tints === "object") L2.tints = clone(raw.tints);
    L2.savedAt = raw.savedAt;
    return L2;
  }
  function getCell(m3, layer, i4) {
    return layer === "effects" ? m3.effects[i4].slice().sort().join(",") : String(m3[layer][i4]);
  }
  function setCell(m3, layer, i4, id, replaceEffects = true) {
    if (layer === "tiles") m3.tiles[i4] = id;
    else if (layer === "objects") m3.objects[i4] = id;
    else if (id === 10 || id === 0) m3.effects[i4] = [];
    else if (replaceEffects) m3.effects[i4] = [id];
    else if (!m3.effects[i4].includes(id)) m3.effects[i4] = m3.effects[i4].concat(id);
  }
  function brush(x2, y3, size) {
    const r3 = Math.floor(size / 2), out = [];
    for (let dy = -r3; dy <= r3; dy++) for (let dx = -r3; dx <= r3; dx++) if (inMap(x2 + dx, y3 + dy)) out.push(idx(x2 + dx, y3 + dy));
    return out;
  }
  function rectCells(a3, b2) {
    const out = [];
    for (let y3 = Math.min(a3.Y, b2.Y); y3 <= Math.max(a3.Y, b2.Y); y3++) for (let x2 = Math.min(a3.X, b2.X); x2 <= Math.max(a3.X, b2.X); x2++) if (inMap(x2, y3)) out.push(idx(x2, y3));
    return out;
  }
  function floodCells(m3, layer, x2, y3) {
    const start = idx(x2, y3), want = getCell(m3, layer, start), seen = new Uint8Array(N2), out = [], stack = [start];
    while (stack.length) {
      const i4 = stack.pop();
      if (seen[i4]) continue;
      seen[i4] = 1;
      if (getCell(m3, layer, i4) !== want) continue;
      out.push(i4);
      const p3 = xy(i4);
      if (p3.X > 0) stack.push(i4 - 1);
      if (p3.X < W - 1) stack.push(i4 + 1);
      if (p3.Y > 0) stack.push(i4 - W);
      if (p3.Y < H2 - 1) stack.push(i4 + W);
    }
    return out;
  }
  function cut(m3, a3, b2, layers) {
    const x0 = Math.min(a3.X, b2.X), y0 = Math.min(a3.Y, b2.Y), w3 = Math.abs(a3.X - b2.X) + 1, h3 = Math.abs(a3.Y - b2.Y) + 1;
    const s3 = { w: w3, h: h3 };
    for (const L2 of layers) {
      const arr = [];
      for (let y3 = 0; y3 < h3; y3++) for (let x2 = 0; x2 < w3; x2++) {
        const i4 = idx(x0 + x2, y0 + y3);
        arr.push(L2 === "effects" ? m3.effects[i4].slice() : m3[L2][i4]);
      }
      s3[L2] = arr;
    }
    return s3;
  }
  function clearRegion(m3, a3, b2, layers, floor = BLANK) {
    for (const i4 of rectCells(a3, b2)) for (const L2 of layers) {
      if (L2 === "tiles") m3.tiles[i4] = floor;
      else if (L2 === "objects") m3.objects[i4] = BLANK;
      else m3.effects[i4] = [];
    }
  }
  function stampAt(m3, s3, x0, y0) {
    for (let y3 = 0; y3 < s3.h; y3++) for (let x2 = 0; x2 < s3.w; x2++) {
      if (!inMap(x0 + x2, y0 + y3)) continue;
      const i4 = idx(x0 + x2, y0 + y3), k3 = x2 + y3 * s3.w;
      if (s3.tiles) m3.tiles[i4] = s3.tiles[k3];
      if (s3.objects) m3.objects[i4] = s3.objects[k3];
      if (s3.effects) m3.effects[i4] = s3.effects[k3].slice();
    }
  }
  function moveFarm(f4, a3, b2, dx, dy) {
    const inside = (p3) => !!p3 && p3.X >= Math.min(a3.X, b2.X) && p3.X <= Math.max(a3.X, b2.X) && p3.Y >= Math.min(a3.Y, b2.Y) && p3.Y <= Math.max(a3.Y, b2.Y);
    for (const p3 of Object.values(f4.spots)) if (inside(p3)) {
      p3.X += dx;
      p3.Y += dy;
    }
    for (const z3 of Object.values(f4.zones)) for (const c3 of [z3.a, z3.b]) if (inside(c3)) {
      c3.X += dx;
      c3.Y += dy;
    }
  }
  var History = class {
    constructor(max = 200) {
      this.max = max;
      __publicField(this, "back", []);
      __publicField(this, "fwd", []);
    }
    push(state) {
      this.back.push(JSON.stringify(state));
      if (this.back.length > this.max) this.back.shift();
      this.fwd = [];
    }
    undo(now) {
      const s3 = this.back.pop();
      if (!s3) return null;
      this.fwd.push(JSON.stringify(now));
      return JSON.parse(s3);
    }
    redo(now) {
      const s3 = this.fwd.pop();
      if (!s3) return null;
      this.back.push(JSON.stringify(now));
      return JSON.parse(s3);
    }
    get canUndo() {
      return this.back.length > 0;
    }
    get canRedo() {
      return this.fwd.length > 0;
    }
    clear() {
      this.back = [];
      this.fwd = [];
    }
  };

  // studio/map/src/farm.ts
  var SPOT_KINDS = [
    { key: "trap", label: "Traps", color: "#e0567a", secret: true, test: (n2) => n2.startsWith("trap-") },
    { key: "water", label: "Water", color: "#4aa3e8", test: (n2) => /^(water-|pond|pool|creek|well|bath|shower)/.test(n2) },
    { key: "feed", label: "Troughs and feed", color: "#e8a33d", test: (n2) => /^(trough|feed|hay)/.test(n2) },
    { key: "milking", label: "Milking", color: "#f1e3c4", test: (n2) => /^(milking|milkstall|pump)/.test(n2) },
    { key: "glory", label: "Glory stalls", color: "#a36be0", test: (n2) => n2.startsWith("glory-") },
    { key: "pen", label: "Stocks, pens and benches", color: "#a07850", test: (n2) => /^(stocks|pen|bench|use-bench|cage|kennel|corral)/.test(n2) },
    { key: "nest", label: "Nests and birthing", color: "#d8b04a", test: (n2) => /^(nest|farrow|birth|calv|foal|whelp|lamb)/.test(n2) },
    { key: "safe", label: "Home, safe and staff", color: "#5fbf7a", test: (n2) => /^(home|safe|staff|rescue|office|entry|exit)/.test(n2) },
    { key: "other", label: "Everything else", color: "#9aa3b2", test: () => true }
  ];
  var kindOf = (name) => SPOT_KINDS.find((k3) => k3.test(name));
  var DEFAULT_TINTS = Object.fromEntries(SPOT_KINDS.map((k3) => [k3.key, { color: k3.color, alpha: 0.12 }]));
  var tintFor = (tints, key) => tints[key] || DEFAULT_TINTS[key];
  function zoneColor(name) {
    let h3 = 0;
    for (const c3 of name) h3 = h3 * 31 + c3.charCodeAt(0) >>> 0;
    return "hsl(" + h3 % 360 + " 70% 60%)";
  }
  function checkFarm(m3, f4) {
    const out = [], seen = /* @__PURE__ */ new Map();
    for (const [name, p3] of Object.entries(f4.spots)) {
      if (p3.X < 0 || p3.Y < 0 || p3.X >= W || p3.Y >= H2) {
        out.push({ level: "bad", text: name + " is off the map (" + p3.X + "," + p3.Y + ")" });
        continue;
      }
      const i4 = idx(p3.X, p3.Y);
      if (!standable(m3, i4)) out.push({ level: "bad", text: name + " is on a square nobody can stand on (" + p3.X + "," + p3.Y + ")", at: p3 });
      if (seen.has(i4)) out.push({ level: "note", text: name + " and " + seen.get(i4) + " share " + p3.X + "," + p3.Y, at: p3 });
      else seen.set(i4, name);
      const g2 = name.match(/^glory-(\d+)$/);
      if (g2 && !f4.spots["glory-" + g2[1] + "-visitor"]) out.push({ level: "note", text: name + " has no visitor side (glory-" + g2[1] + "-visitor)", at: p3 });
    }
    for (const [name, z3] of Object.entries(f4.zones)) {
      if (!z3.a || !z3.b) out.push({ level: "bad", text: "zone " + name + " is missing its " + (!z3.a ? "A" : "B") + " corner" });
    }
    return out;
  }

  // studio/map/src/editor.ts
  var Editor = class {
    constructor() {
      __publicField(this, "layout", newLayout("farm"));
      __publicField(this, "history", new History());
      __publicField(this, "tool", "look");
      __publicField(this, "pick", { layer: "tiles", id: 215 });
      __publicField(this, "size", 1);
      __publicField(this, "view", {
        grid: true,
        coords: true,
        objects: true,
        effects: true,
        zones: true,
        labels: true,
        spots: Object.fromEntries(SPOT_KINDS.map((k3) => [k3.key, true])),
        walk: false,
        heat: false,
        glaze: false,
        sight: false
      });
      __publicField(this, "sel", null);
      __publicField(this, "selected", null);
      __publicField(this, "hover", null);
      __publicField(this, "clip", null);
      __publicField(this, "stamps", []);
      __publicField(this, "heat", {});
      __publicField(this, "unsaved", false);
      __publicField(this, "mapVer", 0);
      // goes up when the map itself changes (the base picture is drawn again)
      __publicField(this, "ver", 0);
      // goes up on any change at all (the screens draw again)
      __publicField(this, "message", "");
      __publicField(this, "fns", /* @__PURE__ */ new Set());
      // ── regions ──
      __publicField(this, "layersAll", ["tiles", "objects", "effects"]);
    }
    on(f4) {
      this.fns.add(f4);
      return () => this.fns.delete(f4);
    }
    emit() {
      this.ver++;
      for (const f4 of this.fns) f4();
    }
    say(text) {
      this.message = text;
      this.emit();
    }
    get map() {
      return this.layout.map;
    }
    // ── changes ──
    begin() {
      this.history.push(this.layout);
      this.unsaved = true;
    }
    mapChanged() {
      this.mapVer++;
      this.emit();
    }
    load(L2, keepHistory = false) {
      this.layout = L2;
      if (!keepHistory) this.history.clear();
      this.unsaved = false;
      this.sel = null;
      this.selected = null;
      this.mapChanged();
    }
    undo() {
      const s3 = this.history.undo(this.layout);
      if (s3) {
        this.layout = s3;
        this.unsaved = true;
        this.mapChanged();
      }
    }
    redo() {
      const s3 = this.history.redo(this.layout);
      if (s3) {
        this.layout = s3;
        this.unsaved = true;
        this.mapChanged();
      }
    }
    // ── painting (a stroke: begin() once on mouse down, then these as the mouse moves) ──
    paintAt(p3) {
      if (!inMap(p3.X, p3.Y)) return;
      const id = this.tool === "erase" ? this.pick.layer === "tiles" ? BLANK : this.pick.layer === "objects" ? BLANK : 10 : this.pick.id;
      for (const i4 of brush(p3.X, p3.Y, this.size)) setCell(this.map, this.pick.layer, i4, id);
      this.mapChanged();
    }
    fillAt(p3) {
      if (!inMap(p3.X, p3.Y)) return;
      this.begin();
      for (const i4 of floodCells(this.map, this.pick.layer, p3.X, p3.Y)) setCell(this.map, this.pick.layer, i4, this.pick.id);
      this.mapChanged();
    }
    fillRect(a3, b2) {
      this.begin();
      for (const i4 of rectCells(a3, b2)) setCell(this.map, this.pick.layer, i4, this.pick.id);
      this.mapChanged();
    }
    eyedrop(p3) {
      if (!inMap(p3.X, p3.Y)) return;
      const i4 = idx(p3.X, p3.Y);
      this.pick = this.pick.layer === "tiles" ? { layer: "tiles", id: this.map.tiles[i4] } : this.pick.layer === "objects" ? { layer: "objects", id: this.map.objects[i4] } : { layer: "effects", id: this.map.effects[i4][0] || 10 };
      this.emit();
    }
    copy() {
      if (!this.sel) return;
      this.clip = cut(this.map, this.sel.a, this.sel.b, this.layersAll);
      this.say("Copied " + this.clip.w + " \xD7 " + this.clip.h + ". Pick the stamp tool (or press V) and click where it goes.");
    }
    cutSel() {
      if (!this.sel) return;
      this.copy();
      this.begin();
      clearRegion(this.map, this.sel.a, this.sel.b, this.layersAll);
      this.mapChanged();
    }
    clearSel() {
      if (!this.sel) return;
      this.begin();
      clearRegion(this.map, this.sel.a, this.sel.b, ["objects", "effects"]);
      this.mapChanged();
    }
    stampHere(p3) {
      if (!this.clip) {
        this.say("Nothing to stamp yet: select a block and copy it (Ctrl+C), or pick a saved stamp.");
        return;
      }
      this.begin();
      stampAt(this.map, this.clip, p3.X, p3.Y);
      this.mapChanged();
    }
    // move the selected block (map and the farm's spots and zones inside it) by dx,dy
    moveSel(dx, dy) {
      if (!this.sel || !dx && !dy) return;
      const { a: a3, b: b2 } = this.sel;
      this.begin();
      const s3 = cut(this.map, a3, b2, this.layersAll);
      clearRegion(this.map, a3, b2, this.layersAll);
      stampAt(this.map, s3, Math.min(a3.X, b2.X) + dx, Math.min(a3.Y, b2.Y) + dy);
      moveFarm(this.layout.farm, a3, b2, dx, dy);
      this.sel = { a: { X: a3.X + dx, Y: a3.Y + dy }, b: { X: b2.X + dx, Y: b2.Y + dy } };
      this.mapChanged();
    }
    // ── the farm layer ──
    spotAt(p3) {
      for (const [n2, s3] of Object.entries(this.layout.farm.spots)) if (s3.X === p3.X && s3.Y === p3.Y) return n2;
      return null;
    }
    addSpot(name, p3) {
      this.begin();
      this.layout.farm.spots[name] = { X: p3.X, Y: p3.Y };
      this.selected = { kind: "spot", name };
      this.emit();
    }
    moveSpot(name, p3) {
      const s3 = this.layout.farm.spots[name];
      if (!s3 || !inMap(p3.X, p3.Y)) return;
      s3.X = p3.X;
      s3.Y = p3.Y;
      this.emit();
    }
    renameSpot(from, to) {
      const f4 = this.layout.farm.spots;
      if (!f4[from] || !to || f4[to]) return;
      this.begin();
      f4[to] = f4[from];
      delete f4[from];
      this.selected = { kind: "spot", name: to };
      this.emit();
    }
    deleteSpot(name) {
      this.begin();
      delete this.layout.farm.spots[name];
      if (this.selected && this.selected.kind === "spot" && this.selected.name === name) this.selected = null;
      this.emit();
    }
    // (a zone's group is its own name when it's a place of its own, the way the bot writes them: the bot throws away
    // every zone at once if one comes without a group)
    addZone(name, a3, b2, group) {
      this.begin();
      this.layout.farm.zones[name] = { a: { ...a3 }, b: { ...b2 }, group: group || name };
      this.selected = { kind: "zone", name };
      this.emit();
    }
    zoneAt(p3) {
      for (const [n2, z3] of Object.entries(this.layout.farm.zones)) if (z3.a && z3.b && p3.X >= Math.min(z3.a.X, z3.b.X) && p3.X <= Math.max(z3.a.X, z3.b.X) && p3.Y >= Math.min(z3.a.Y, z3.b.Y) && p3.Y <= Math.max(z3.a.Y, z3.b.Y)) return n2;
      return null;
    }
    renameZone(from, to, group) {
      const z3 = this.layout.farm.zones;
      if (!z3[from] || !to || to !== from && z3[to]) return;
      this.begin();
      const v3 = z3[from];
      delete z3[from];
      v3.group = group || to;
      z3[to] = v3;
      this.selected = { kind: "zone", name: to };
      this.emit();
    }
    deleteZone(name) {
      this.begin();
      delete this.layout.farm.zones[name];
      if (this.selected && this.selected.kind === "zone" && this.selected.name === name) this.selected = null;
      this.emit();
    }
    // a copy of the map with what's hidden taken out (furniture, lighting), for the picture
    viewModel() {
      if (this.view.objects && this.view.effects) return this.map;
      const m3 = clone(this.map);
      if (!this.view.objects) m3.objects = new Array(N2).fill(BLANK);
      if (!this.view.effects) m3.effects = Array.from({ length: N2 }, () => []);
      return m3;
    }
    standable(p3) {
      return standable(this.map, idx(p3.X, p3.Y));
    }
  };
  var ed = new Editor();

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
  var f3 = 0;
  var i3 = Array.isArray;
  function u3(e3, t3, n2, o3, i4, u4) {
    t3 || (t3 = {});
    var a3, c3, p3 = t3;
    if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
    var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f3, __i: -1, __u: 0, __source: i4, __self: u4 };
    if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
    return l.vnode && l.vnode(l3), l3;
  }

  // studio/map/src/ui/MapView.tsx
  var TS = 48;
  var SIZE = W * TS;
  function MapView() {
    const base = A2(null), over = A2(null);
    const off = A2(null);
    const [zoom, setZoom] = d2(0.5);
    const drag = A2(null);
    h2(() => {
      let timer = 0, until = 0, lastMap = -1, lastView = "";
      const draw = () => {
        if (!off.current) {
          off.current = document.createElement("canvas");
          off.current.width = off.current.height = TS * 41;
        }
        const o3 = off.current.getContext("2d"), b2 = base.current.getContext("2d");
        try {
          pushToGame(ed.viewModel());
          drawWholeMap(o3, TS);
        } catch (e3) {
          console.error("[map studio] drawing:", e3);
        }
        b2.clearRect(0, 0, SIZE, SIZE);
        b2.drawImage(off.current, 0, 0, SIZE, SIZE, 0, 0, SIZE, SIZE);
        try {
          pushToGame(ed.map);
        } catch (e3) {
        }
      };
      const tick = () => {
        draw();
        if (Date.now() < until) timer = window.setTimeout(tick, 400);
      };
      const check = () => {
        const v3 = ed.view.objects + "," + ed.view.effects;
        if (ed.mapVer === lastMap && v3 === lastView) return;
        lastMap = ed.mapVer;
        lastView = v3;
        until = Date.now() + 5e3;
        clearTimeout(timer);
        tick();
      };
      check();
      const off1 = ed.on(check);
      return () => {
        off1();
        clearTimeout(timer);
      };
    }, []);
    h2(() => {
      let raf = 0;
      const paint = () => {
        raf = 0;
        drawOverlay(over.current.getContext("2d"), drag.current);
      };
      const ask = () => {
        if (!raf) raf = requestAnimationFrame(paint);
      };
      ask();
      return ed.on(ask);
    }, []);
    const at = (e3) => ({ X: Math.floor(e3.offsetX / (TS * zoom)), Y: Math.floor(e3.offsetY / (TS * zoom)) });
    const insideSel = (p3) => !!ed.sel && p3.X >= Math.min(ed.sel.a.X, ed.sel.b.X) && p3.X <= Math.max(ed.sel.a.X, ed.sel.b.X) && p3.Y >= Math.min(ed.sel.a.Y, ed.sel.b.Y) && p3.Y <= Math.max(ed.sel.a.Y, ed.sel.b.Y);
    function down(e3) {
      const p3 = at(e3);
      if (!inMap(p3.X, p3.Y)) return;
      if (e3.button === 2 || e3.altKey) {
        ed.eyedrop(p3);
        return;
      }
      const t3 = ed.tool;
      if (t3 === "look") {
        const s3 = ed.spotAt(p3);
        ed.selected = s3 ? { kind: "spot", name: s3 } : { kind: "tile", at: p3 };
        ed.emit();
        return;
      }
      if (t3 === "paint" || t3 === "erase") {
        ed.begin();
        ed.paintAt(p3);
        drag.current = { kind: "paint", a: p3, last: p3 };
        return;
      }
      if (t3 === "fill") {
        ed.fillAt(p3);
        return;
      }
      if (t3 === "stamp") {
        ed.stampHere(p3);
        return;
      }
      if (t3 === "rect" || t3 === "zone") {
        drag.current = { kind: t3, a: p3, last: p3 };
        ed.emit();
        return;
      }
      if (t3 === "select") {
        if (insideSel(p3)) drag.current = { kind: "move", a: p3, last: p3 };
        else {
          ed.sel = { a: p3, b: p3 };
          drag.current = { kind: "select", a: p3, last: p3 };
          ed.emit();
        }
        return;
      }
      if (t3 === "spot") {
        const s3 = ed.spotAt(p3);
        if (s3) {
          ed.selected = { kind: "spot", name: s3 };
          ed.begin();
          drag.current = { kind: "spot", a: p3, last: p3, spot: s3 };
          ed.emit();
          return;
        }
        const name = prompt("A name for the spot at " + p3.X + "," + p3.Y + "? The bot goes by these names: trough-1, water-3, milking1, glory-2, glory-2-visitor, stocks, home, trap-snare\u2026");
        const clean = String(name || "").trim();
        if (clean) {
          if (ed.layout.farm.spots[clean]) {
            alert(clean + " is already on the map. Pick it with the spot tool and drag it instead.");
            return;
          }
          ed.addSpot(clean, p3);
        }
      }
    }
    function move(e3) {
      const p3 = at(e3);
      if (!ed.hover || ed.hover.X !== p3.X || ed.hover.Y !== p3.Y) {
        ed.hover = inMap(p3.X, p3.Y) ? p3 : null;
      }
      const d3 = drag.current;
      if (d3 && inMap(p3.X, p3.Y) && (p3.X !== d3.last.X || p3.Y !== d3.last.Y)) {
        if (d3.kind === "paint") ed.paintAt(p3);
        else if (d3.kind === "select" && ed.sel) ed.sel = { a: d3.a, b: p3 };
        else if (d3.kind === "spot" && d3.spot) ed.moveSpot(d3.spot, p3);
        else if (d3.kind === "move") {
          ed.moveSel(p3.X - d3.last.X, p3.Y - d3.last.Y);
        }
        d3.last = p3;
        d3.moved = true;
      }
      ed.emit();
    }
    function up(e3) {
      const d3 = drag.current;
      drag.current = null;
      if (!d3) return;
      const p3 = at(e3), b2 = inMap(p3.X, p3.Y) ? p3 : d3.last;
      if (d3.kind === "rect") ed.fillRect(d3.a, b2);
      else if (d3.kind === "zone") {
        const name = String(prompt("A name for the zone from " + d3.a.X + "," + d3.a.Y + " to " + b2.X + "," + b2.Y + "? (barn, pasture, office\u2026)") || "").trim();
        if (name) {
          const group = String(prompt("Part of a bigger place made of several boxes (barn-1 and barn-2 make the barn)? Its name, or leave it empty.") || "").trim();
          ed.addZone(name, d3.a, b2, group || void 0);
        } else ed.emit();
      } else ed.emit();
    }
    const px = SIZE * zoom;
    return /* @__PURE__ */ u3("div", { class: "mv", children: [
      /* @__PURE__ */ u3("div", { class: "mv-zoom", children: [
        /* @__PURE__ */ u3("button", { onClick: () => setZoom((z3) => Math.max(0.25, +(z3 - 0.125).toFixed(3))), children: "\u2212" }),
        /* @__PURE__ */ u3("span", { children: [
          Math.round(zoom * 100),
          "%"
        ] }),
        /* @__PURE__ */ u3("button", { onClick: () => setZoom((z3) => Math.min(2, +(z3 + 0.125).toFixed(3))), children: "+" }),
        /* @__PURE__ */ u3("span", { class: "mv-hover", children: ed.hover ? ed.hover.X + "," + ed.hover.Y : "" })
      ] }),
      /* @__PURE__ */ u3("div", { class: "mv-scroll", onWheel: (e3) => {
        if (e3.ctrlKey) {
          e3.preventDefault();
          setZoom((z3) => Math.min(2, Math.max(0.25, z3 * (e3.deltaY < 0 ? 1.15 : 1 / 1.15))));
        }
      }, children: /* @__PURE__ */ u3("div", { class: "mv-stack", style: { width: px + "px", height: px + "px" }, children: [
        /* @__PURE__ */ u3("canvas", { ref: base, width: SIZE, height: SIZE, style: { width: px + "px", height: px + "px" } }),
        /* @__PURE__ */ u3(
          "canvas",
          {
            ref: over,
            width: SIZE,
            height: SIZE,
            style: { width: px + "px", height: px + "px" },
            class: "mv-over tool-" + ed.tool,
            onMouseDown: down,
            onMouseMove: move,
            onMouseUp: up,
            onMouseLeave: () => {
              ed.hover = null;
              ed.emit();
            },
            onContextMenu: (e3) => e3.preventDefault()
          }
        )
      ] }) })
    ] });
  }
  function drawOverlay(c3, drag) {
    const v3 = ed.view, F = ed.layout.farm, sq = (p3) => [p3.X * TS, p3.Y * TS];
    c3.clearRect(0, 0, SIZE, SIZE);
    c3.font = "bold 13px system-ui, sans-serif";
    c3.textBaseline = "top";
    if (v3.glaze) {
      for (const [name, p3] of Object.entries(F.spots)) {
        const k3 = kindOf(name), t3 = tintFor(ed.layout.tints, k3.key);
        if (!v3.spots[k3.key]) continue;
        c3.globalAlpha = t3.alpha;
        c3.fillStyle = t3.color;
        c3.fillRect(p3.X * TS, p3.Y * TS, TS, TS);
      }
      c3.globalAlpha = 1;
      return;
    }
    if (v3.sight && ed.selected && ed.selected.kind !== "zone") {
      const from = ed.selected.kind === "tile" ? ed.selected.at : F.spots[ed.selected.name];
      if (from) {
        const pr = perceptionFrom(from.X, from.Y);
        for (let i4 = 0; i4 < W * H2; i4++) {
          if (pr.sight[i4]) continue;
          c3.fillStyle = pr.hearing[i4] ? "rgba(20,30,70,0.45)" : "rgba(0,0,0,0.6)";
          c3.fillRect(i4 % W * TS, Math.floor(i4 / W) * TS, TS, TS);
        }
        c3.strokeStyle = "#7fd3ff";
        c3.lineWidth = 3;
        c3.setLineDash([6, 4]);
        c3.strokeRect((from.X - 1) * TS, (from.Y - 1) * TS, TS * 3, TS * 3);
        c3.setLineDash([]);
      }
    }
    if (v3.walk) {
      c3.strokeStyle = "rgba(255,70,70,0.55)";
      c3.lineWidth = 2;
      for (let y3 = 0; y3 < H2; y3++) for (let x2 = 0; x2 < W; x2++) if (!ed.standable({ X: x2, Y: y3 })) {
        const [X, Y] = sq({ X: x2, Y: y3 });
        c3.beginPath();
        c3.moveTo(X + 4, Y + 4);
        c3.lineTo(X + TS - 4, Y + TS - 4);
        c3.moveTo(X + TS - 4, Y + 4);
        c3.lineTo(X + 4, Y + TS - 4);
        c3.stroke();
      }
    }
    if (v3.heat) {
      const max = Math.max(1, ...Object.values(ed.heat));
      for (const [name, z3] of Object.entries(F.zones)) {
        const mins = ed.heat[z3.group || name] || ed.heat[name] || 0;
        if (!mins || !z3.a || !z3.b) continue;
        c3.fillStyle = "rgba(255,60,30," + (0.1 + 0.5 * mins / max).toFixed(2) + ")";
        c3.fillRect(Math.min(z3.a.X, z3.b.X) * TS, Math.min(z3.a.Y, z3.b.Y) * TS, (Math.abs(z3.a.X - z3.b.X) + 1) * TS, (Math.abs(z3.a.Y - z3.b.Y) + 1) * TS);
      }
    }
    if (v3.grid) {
      c3.strokeStyle = "rgba(255,255,255,0.12)";
      c3.lineWidth = 1;
      c3.beginPath();
      for (let k3 = 0; k3 <= W; k3++) {
        c3.moveTo(k3 * TS + 0.5, 0);
        c3.lineTo(k3 * TS + 0.5, SIZE);
        c3.moveTo(0, k3 * TS + 0.5);
        c3.lineTo(SIZE, k3 * TS + 0.5);
      }
      c3.stroke();
    }
    if (v3.coords) {
      c3.fillStyle = "rgba(255,255,255,0.75)";
      c3.font = "11px system-ui, sans-serif";
      for (let k3 = 0; k3 < W; k3++) {
        c3.fillText(String(k3), k3 * TS + 3, 2);
        if (k3) c3.fillText(String(k3), 3, k3 * TS + 2);
      }
      c3.font = "bold 13px system-ui, sans-serif";
    }
    if (v3.zones) {
      for (const [name, z3] of Object.entries(F.zones)) {
        if (!z3.a || !z3.b) continue;
        const x0 = Math.min(z3.a.X, z3.b.X) * TS, y0 = Math.min(z3.a.Y, z3.b.Y) * TS, w3 = (Math.abs(z3.a.X - z3.b.X) + 1) * TS, h4 = (Math.abs(z3.a.Y - z3.b.Y) + 1) * TS;
        const sel = ed.selected && ed.selected.kind === "zone" && ed.selected.name === name;
        c3.strokeStyle = zoneColor(z3.group || name);
        c3.lineWidth = sel ? 5 : 2.5;
        c3.strokeRect(x0 + 2, y0 + 2, w3 - 4, h4 - 4);
        if (v3.labels) {
          c3.fillStyle = "rgba(0,0,0,0.55)";
          const label = name + (z3.group && z3.group !== name ? " \xB7 " + z3.group : "");
          c3.fillRect(x0 + 4, y0 + h4 - 20, c3.measureText(label).width + 8, 17);
          c3.fillStyle = zoneColor(z3.group || name);
          c3.fillText(label, x0 + 8, y0 + h4 - 18);
        }
      }
    }
    for (const [name, p3] of Object.entries(F.spots)) {
      const k3 = kindOf(name);
      if (!v3.spots[k3.key]) continue;
      const [X, Y] = sq(p3), sel = ed.selected && ed.selected.kind === "spot" && ed.selected.name === name;
      c3.globalAlpha = 0.22;
      c3.fillStyle = k3.color;
      c3.fillRect(X, Y, TS, TS);
      c3.globalAlpha = 1;
      c3.strokeStyle = sel ? "#fff" : k3.color;
      c3.lineWidth = sel ? 4 : 2.5;
      c3.beginPath();
      c3.arc(X + TS / 2, Y + TS / 2, TS * 0.32, 0, Math.PI * 2);
      c3.stroke();
      if (!ed.standable(p3)) {
        c3.fillStyle = "#ff4a4a";
        c3.fillText("!", X + TS - 10, Y + 2);
      }
      if (v3.labels) {
        c3.fillStyle = "rgba(0,0,0,0.6)";
        c3.fillRect(X, Y + TS - 15, Math.min(TS * 3, c3.measureText(name).width + 6), 15);
        c3.fillStyle = k3.color;
        c3.fillText(name, X + 3, Y + TS - 14);
      }
    }
    if (ed.sel) {
      const { a: a3, b: b2 } = ed.sel;
      c3.strokeStyle = "#ffd84a";
      c3.lineWidth = 3;
      c3.setLineDash([10, 6]);
      c3.strokeRect(Math.min(a3.X, b2.X) * TS + 1, Math.min(a3.Y, b2.Y) * TS + 1, (Math.abs(a3.X - b2.X) + 1) * TS - 2, (Math.abs(a3.Y - b2.Y) + 1) * TS - 2);
      c3.setLineDash([]);
    }
    if (drag && (drag.kind === "rect" || drag.kind === "zone")) {
      c3.strokeStyle = drag.kind === "zone" ? "#7fffb0" : "#ffffff";
      c3.lineWidth = 3;
      c3.strokeRect(Math.min(drag.a.X, drag.last.X) * TS, Math.min(drag.a.Y, drag.last.Y) * TS, (Math.abs(drag.a.X - drag.last.X) + 1) * TS, (Math.abs(drag.a.Y - drag.last.Y) + 1) * TS);
    }
    const h3 = ed.hover;
    if (h3) {
      c3.strokeStyle = "rgba(255,255,255,0.9)";
      c3.lineWidth = 2;
      if (ed.tool === "paint" || ed.tool === "erase") {
        const r3 = Math.floor(ed.size / 2);
        c3.strokeRect((h3.X - r3) * TS, (h3.Y - r3) * TS, ed.size * TS, ed.size * TS);
      } else if (ed.tool === "stamp" && ed.clip) {
        c3.strokeStyle = "#ffd84a";
        c3.strokeRect(h3.X * TS, h3.Y * TS, ed.clip.w * TS, ed.clip.h * TS);
      } else c3.strokeRect(h3.X * TS, h3.Y * TS, TS, TS);
    }
    if (ed.selected && ed.selected.kind === "tile") {
      const p3 = ed.selected.at;
      c3.strokeStyle = "#7fd3ff";
      c3.lineWidth = 3;
      c3.strokeRect(p3.X * TS + 2, p3.Y * TS + 2, TS - 4, TS - 4);
    }
  }

  // studio/map/src/ui/Palette.tsx
  var TABS = [{ key: "tiles", label: "Floors and walls" }, { key: "objects", label: "Furniture" }, { key: "effects", label: "Lighting" }];
  var pretty = (s3) => s3.replace(/([a-z])([A-Z])/g, "$1 $2");
  function Palette() {
    const cat = T2(() => catalogue(), []);
    const [q2, setQ] = d2("");
    const layer = ed.pick.layer;
    const list = layer === "tiles" ? cat.tiles : layer === "objects" ? cat.objects.filter((o3) => o3.Style !== "Blank" || o3.ID === 100) : cat.effects;
    const groups = T2(() => {
      const needle = q2.trim().toLowerCase(), g2 = /* @__PURE__ */ new Map();
      for (const d3 of list) {
        const label = layer === "effects" ? effectName(d3) : doodadName(d3);
        if (needle && !(label.toLowerCase().includes(needle) || d3.Type.toLowerCase().includes(needle) || String(d3.ID) === needle)) continue;
        const k3 = pretty(d3.Type);
        if (!g2.has(k3)) g2.set(k3, []);
        g2.get(k3).push(d3);
      }
      return [...g2];
    }, [layer, q2, list]);
    const pick = (id) => {
      ed.pick = { layer, id };
      if (ed.tool === "look" || ed.tool === "select" || ed.tool === "spot" || ed.tool === "zone" || ed.tool === "stamp") ed.tool = "paint";
      ed.emit();
    };
    return /* @__PURE__ */ u3("div", { class: "pal", children: [
      /* @__PURE__ */ u3("div", { class: "tabs", children: TABS.map((t3) => /* @__PURE__ */ u3("button", { class: layer === t3.key ? "on" : "", onClick: () => {
        ed.pick = { layer: t3.key, id: t3.key === "tiles" ? 215 : t3.key === "objects" ? 100 : 11 };
        ed.emit();
      }, children: t3.label })) }),
      /* @__PURE__ */ u3("input", { class: "pal-q", placeholder: "Search: grass, steel, bed, x-cross\u2026", value: q2, onInput: (e3) => setQ(e3.target.value) }),
      /* @__PURE__ */ u3("div", { class: "pal-list", children: [
        groups.map(([type, items]) => /* @__PURE__ */ u3("div", { class: "pal-group", children: [
          /* @__PURE__ */ u3("div", { class: "pal-type", children: type }),
          /* @__PURE__ */ u3("div", { class: "pal-grid", children: items.map((d3) => {
            const on = ed.pick.id === d3.ID;
            if (layer === "effects") {
              const c3 = d3.Color || [0, 0, 0, 0];
              return /* @__PURE__ */ u3("button", { class: "pal-item fx" + (on ? " on" : ""), title: effectName(d3) + " \xB7 " + d3.ID, onClick: () => pick(d3.ID), children: [
                /* @__PURE__ */ u3("span", { class: "swatch", style: { background: "rgba(" + c3[0] + "," + c3[1] + "," + c3[2] + "," + Math.max(0.08, c3[3]) + ")" } }),
                effectName(d3)
              ] });
            }
            const dd = d3;
            return /* @__PURE__ */ u3("button", { class: "pal-item" + (on ? " on" : ""), title: doodadName(dd) + " \xB7 " + dd.ID, onClick: () => pick(dd.ID), children: dd.Style === "Blank" ? /* @__PURE__ */ u3("span", { class: "blank", children: "none" }) : /* @__PURE__ */ u3("img", { loading: "lazy", src: assetUrl(layer === "tiles" ? "Tile" : "Object", dd), alt: "" }) });
          }) })
        ] })),
        !groups.length && /* @__PURE__ */ u3("p", { class: "muted", children: "Nothing matches that." })
      ] })
    ] });
  }

  // studio/map/src/io.ts
  var NAME_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
  var cleanName = (s3) => String(s3 || "").toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  async function get(path) {
    const r3 = await fetch(path, { cache: "no-store" });
    if (!r3.ok) throw new Error(await r3.text().catch(() => "") || path + ": " + r3.status);
    return r3.json();
  }
  async function post(path, body, type = "application/json") {
    const r3 = await fetch(path, { method: "POST", headers: { "Content-Type": type }, body: typeof body === "string" ? body : JSON.stringify(body) });
    if (!r3.ok) throw new Error(await r3.text().catch(() => "") || path + ": " + r3.status);
    return r3.json().catch(() => ({}));
  }
  var listLayouts = async () => (await get("/__studio/maps/")).layouts || [];
  var loadLayout = async (name) => mendLayout(await get("/__studio/maps/" + name + ".json"), name);
  async function saveLayout(L2) {
    if (!NAME_RE.test(L2.name)) throw new Error("a layout's name is small letters, numbers and dashes");
    L2.savedAt = (/* @__PURE__ */ new Date()).toISOString();
    await post("/__studio/maps/" + L2.name + ".json", L2);
    return L2;
  }
  var listVersions = async (name) => (await get("/__studio/maps/" + name + "/versions")).versions || [];
  var loadVersion = async (name, file) => mendLayout(await get("/__studio/maps/" + name + "/versions/" + file), name);
  var loadStamps = async () => {
    try {
      return (await get("/__studio/stamps")).stamps || [];
    } catch (e3) {
      return [];
    }
  };
  var saveStamps = async (stamps) => {
    await post("/__studio/stamps", { stamps });
  };
  var farmNow = async () => get("/__studio/farm-now");
  var writeDoc = async (text) => {
    await post("/__studio/docs/farm-map-decoded.txt", text, "text/plain");
  };

  // studio/map/src/doc.ts
  var nm = (d3) => d3 ? (d3.Name || d3.Style) + " [" + d3.Type + "]" : "?";
  function decodedText(m3, f4, layoutName) {
    const out = [];
    const count = (arr) => {
      const c3 = /* @__PURE__ */ new Map();
      for (const id of arr) c3.set(id, (c3.get(id) || 0) + 1);
      return [...c3].sort((a3, b2) => a3[0] - b2[0]);
    };
    out.push('(Written by the B&B map studio from the layout "' + layoutName + '", ' + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + ". Trap spots are never listed here.)", "");
    out.push("TILES");
    for (const [id, n2] of count(m3.tiles)) out.push("  " + id + " \xD7" + n2 + " " + nm(tileOf(id)));
    out.push("", "OBJECTS");
    for (const [id, n2] of count(m3.objects)) out.push("  " + id + " \xD7" + n2 + " " + nm(objectOf(id)));
    out.push("", "OBJECT PLACES");
    for (let i4 = 0; i4 < N2; i4++) if (m3.objects[i4] !== BLANK) {
      const o3 = objectOf(m3.objects[i4]);
      if (o3 && o3.Style !== "Blank") {
        const p3 = xy(i4);
        out.push("  " + p3.X + "," + p3.Y + " " + o3.Style + " [" + o3.Type + "]");
      }
    }
    out.push("", "SPOTS");
    for (const [name, p3] of Object.entries(f4.spots).sort((a3, b2) => a3[0].localeCompare(b2[0]))) {
      if (kindOf(name).secret) continue;
      out.push("  " + name + " @" + p3.X + "," + p3.Y + ": " + nm(tileOf(m3.tiles[idx(p3.X, p3.Y)])));
    }
    out.push("", "ZONES");
    for (const [name, z3] of Object.entries(f4.zones).sort((a3, b2) => a3[0].localeCompare(b2[0])))
      out.push("  " + name + (z3.group && z3.group !== name ? " (part of " + z3.group + ")" : "") + ": " + (z3.a ? z3.a.X + "," + z3.a.Y : "?") + " \u2192 " + (z3.b ? z3.b.X + "," + z3.b.Y : "?"));
    const letters = /* @__PURE__ */ new Map(), ABC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    out.push("", "PICTURE (* = furniture)", "   " + Array.from({ length: W }, (_2, x2) => String(x2 % 10)).join(""));
    for (let y3 = 0; y3 < H2; y3++) {
      let row = "";
      for (let x2 = 0; x2 < W; x2++) {
        const i4 = idx(x2, y3), o3 = objectOf(m3.objects[i4]);
        if (m3.objects[i4] !== BLANK && o3 && o3.Style !== "Blank") {
          row += "*";
          continue;
        }
        if (!letters.has(m3.tiles[i4])) letters.set(m3.tiles[i4], ABC[letters.size] || "?");
        row += letters.get(m3.tiles[i4]);
      }
      out.push(String(y3).padStart(2) + " " + row);
    }
    out.push("", "LEGEND");
    for (const [id, l3] of letters) {
      const t3 = tileOf(id);
      out.push("  " + l3 + " " + (t3 ? t3.Type + "/" + (t3.Name || t3.Style) : String(id)));
    }
    return out.join("\n") + "\n";
  }

  // studio/map/src/ui/Panels.tsx
  var copyText = async (t3) => {
    try {
      await navigator.clipboard.writeText(t3);
      return true;
    } catch (e3) {
      return false;
    }
  };
  var when = (s3) => s3 ? new Date(s3).toLocaleString() : "never saved";
  function LayoutsPanel() {
    const [list, setList] = d2([]), [vers, setVers] = d2(null), [busy, setBusy] = d2(false);
    const refresh = () => listLayouts().then(setList).catch((e3) => ed.say("Couldn't list the layouts: " + e3.message));
    h2(() => {
      refresh();
    }, []);
    const L2 = ed.layout;
    async function save(asName) {
      setBusy(true);
      try {
        const out = clone(L2);
        if (asName) out.name = asName;
        await saveLayout(out);
        if (asName) ed.load(out, true);
        else {
          ed.layout.savedAt = out.savedAt;
          ed.unsaved = false;
        }
        ed.say('Saved "' + out.name + '".');
        refresh();
      } catch (e3) {
        ed.say("Couldn't save: " + e3.message);
      }
      setBusy(false);
    }
    async function open(name) {
      if (ed.unsaved && !confirm('"' + L2.name + `" has changes that aren't saved. Open "` + name + '" anyway?')) return;
      try {
        ed.load(await loadLayout(name));
        setVers(null);
        ed.say('Opened "' + name + '".');
      } catch (e3) {
        ed.say("Couldn't open it: " + e3.message);
      }
    }
    async function useForEvent() {
      const s3 = exportString(ed.map);
      const ok = await copyText("/mappaste " + s3);
      ed.say(ok ? "Copied. In the farm room: paste it into the chat and send (it starts /mappaste). Then tell the bot ?layout " + L2.name + " so its spots and zones match." + (ed.unsaved ? " Save first, or the bot gets the last saved spots." : "") : "The browser wouldn't let me copy. Use the Bring out box below.");
    }
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "Layout" }),
      /* @__PURE__ */ u3("div", { class: "row", children: [
        /* @__PURE__ */ u3("b", { class: "lname", children: L2.name }),
        ed.unsaved ? /* @__PURE__ */ u3("span", { class: "chip warn", children: "not saved" }) : /* @__PURE__ */ u3("span", { class: "chip", children: [
          "saved ",
          when(L2.savedAt)
        ] })
      ] }),
      /* @__PURE__ */ u3(
        "textarea",
        {
          class: "notes",
          placeholder: "Notes: what this layout is for (race day, the trap maze, the everyday farm\u2026)",
          value: L2.notes,
          onInput: (e3) => {
            L2.notes = e3.target.value;
            ed.unsaved = true;
            ed.emit();
          }
        }
      ),
      /* @__PURE__ */ u3("div", { class: "row", children: [
        /* @__PURE__ */ u3("button", { class: "primary", disabled: busy, onClick: () => save(), children: "Save" }),
        /* @__PURE__ */ u3("button", { disabled: busy, onClick: () => {
          const n2 = cleanName(prompt("Save a copy under a new name (small letters, numbers and dashes): race-day, trap-maze\u2026") || "");
          if (n2) {
            if (!NAME_RE.test(n2)) return ed.say("That name won't do.");
            save(n2);
          }
        }, children: "Save as\u2026" }),
        /* @__PURE__ */ u3("button", { onClick: () => {
          const n2 = cleanName(prompt("A new, empty layout's name?") || "");
          if (n2 && (!ed.unsaved || confirm("Leave unsaved changes behind?"))) {
            ed.load(newLayout(n2));
            ed.say("A fresh layout: bring in a map below, or paint one.");
          }
        }, children: "New" })
      ] }),
      /* @__PURE__ */ u3("button", { class: "wide event", onClick: useForEvent, children: "Use this layout in the room\u2026" }),
      /* @__PURE__ */ u3("h4", { children: "All layouts" }),
      /* @__PURE__ */ u3("ul", { class: "list", children: [
        list.map((x2) => /* @__PURE__ */ u3("li", { class: x2.name === L2.name ? "on" : "", children: [
          /* @__PURE__ */ u3("a", { onClick: () => open(x2.name), children: x2.name }),
          /* @__PURE__ */ u3("small", { children: when(x2.savedAt) })
        ] })),
        !list.length && /* @__PURE__ */ u3("li", { class: "muted", children: "None saved yet." })
      ] }),
      /* @__PURE__ */ u3("h4", { children: [
        'Old versions of "',
        L2.name,
        '"'
      ] }),
      vers === null ? /* @__PURE__ */ u3("button", { onClick: () => listVersions(L2.name).then(setVers).catch(() => setVers([])), children: "Show them" }) : /* @__PURE__ */ u3("ul", { class: "list", children: [
        vers.map((v3) => /* @__PURE__ */ u3("li", { children: /* @__PURE__ */ u3("a", { onClick: async () => {
          if (!confirm("Bring back the version from " + when(v3.savedAt) + "? (Your current one can be undone.)")) return;
          const old = await loadVersion(L2.name, v3.file);
          ed.begin();
          old.name = L2.name;
          ed.layout = old;
          ed.unsaved = true;
          ed.mapChanged();
          ed.say("Brought back the version from " + when(v3.savedAt) + ". Save to keep it.");
        }, children: when(v3.savedAt) }) })),
        !vers.length && /* @__PURE__ */ u3("li", { class: "muted", children: "No older versions." })
      ] })
    ] });
  }
  function InOutPanel() {
    const [text, setText] = d2("");
    async function bringIn() {
      const s3 = text.trim().replace(/^\/?mappaste\s+/i, "");
      const m3 = s3 && importString(s3);
      if (!m3) return ed.say("That isn't a map I can read. In the farm room, type /mapcopy, then paste what it copied here.");
      ed.begin();
      ed.layout.map = m3;
      setText("");
      ed.mapChanged();
      ed.say("The room's map is in. The farm's spots and zones are as they were: get the bot's with the button below.");
    }
    async function bringFarm() {
      try {
        const now = await farmNow();
        if (!confirm("Take the bot's spots and zones (" + Object.keys(now.farm.spots).length + " spots, " + Object.keys(now.farm.zones).length + " zones, from its backup of " + when(now.at) + ") in place of this layout's?")) return;
        ed.begin();
        ed.layout.farm = now.farm;
        ed.heat = now.heat || {};
        ed.emit();
        ed.say("The bot's spots and zones are in (" + now.from + ").");
      } catch (e3) {
        ed.say("Couldn't read the bot's backup: " + e3.message);
      }
    }
    async function bringRoom() {
      try {
        const now = await farmNow(), m3 = now.map && fromRoomData(now.map);
        if (!m3) return ed.say("The bot's backup has no map of the room in it. Use /mapcopy in the farm room instead.");
        if (!confirm("Take the room's map as the bot last saw it (backup of " + when(now.at) + ") in place of this layout's map? (Spots and zones stay as they are.)")) return;
        ed.begin();
        ed.layout.map = m3;
        ed.mapChanged();
        ed.say("The room's map is in, from the bot's backup. For the very latest, use /mapcopy in the room.");
      } catch (e3) {
        ed.say("Couldn't read the bot's backup: " + e3.message);
      }
    }
    async function bringOut() {
      const s3 = exportString(ed.map);
      const ok = await copyText("/mappaste " + s3);
      setText(ok ? "" : "/mappaste " + s3);
      ed.say(ok ? "Copied: paste it into the farm room's chat and send." : "Copy the text in the box.");
    }
    async function doc() {
      if (!confirm("Write docs/farm-map-decoded.txt from this layout? (That page goes on GitHub, so traps are left out.)")) return;
      try {
        await writeDoc(decodedText(ed.map, ed.layout.farm, ed.layout.name));
        ed.say("docs/farm-map-decoded.txt is written.");
      } catch (e3) {
        ed.say("Couldn't write it: " + e3.message);
      }
    }
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "Bring in, bring out" }),
      /* @__PURE__ */ u3("p", { class: "muted", children: [
        "In the farm room, type ",
        /* @__PURE__ */ u3("code", { children: "/mapcopy" }),
        " and paste here. To put a map in the room: ",
        /* @__PURE__ */ u3("code", { children: "/mappaste" }),
        " (you need to be room admin)."
      ] }),
      /* @__PURE__ */ u3("textarea", { class: "mapstr", placeholder: "Paste what /mapcopy copied", value: text, onInput: (e3) => setText(e3.target.value) }),
      /* @__PURE__ */ u3("div", { class: "row", children: [
        /* @__PURE__ */ u3("button", { class: "primary", onClick: bringIn, children: "Bring the map in" }),
        /* @__PURE__ */ u3("button", { onClick: bringOut, children: "Copy for /mappaste" })
      ] }),
      /* @__PURE__ */ u3("button", { class: "wide", onClick: bringRoom, children: "Get the room's map from the bot's backup" }),
      /* @__PURE__ */ u3("button", { class: "wide", onClick: bringFarm, children: "Get the bot's spots and zones" }),
      /* @__PURE__ */ u3("button", { class: "wide", onClick: doc, children: "Write the map doc" })
    ] });
  }
  function FarmPanel() {
    const [q2, setQ] = d2("");
    const F = ed.layout.farm, warns = checkFarm(ed.map, F), S2 = ed.selected;
    const spots = Object.entries(F.spots).filter(([n2]) => !q2 || n2.includes(q2.toLowerCase())).sort((a3, b2) => a3[0].localeCompare(b2[0]));
    const zones = Object.entries(F.zones).sort((a3, b2) => a3[0].localeCompare(b2[0]));
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "The farm's layer" }),
      warns.length ? /* @__PURE__ */ u3("ul", { class: "warns", children: warns.map((w3) => /* @__PURE__ */ u3("li", { class: w3.level, children: /* @__PURE__ */ u3("a", { onClick: () => {
        if (w3.at) {
          ed.selected = { kind: "tile", at: w3.at };
          ed.emit();
        }
      }, children: w3.text }) })) }) : /* @__PURE__ */ u3("p", { class: "ok", children: "Nothing wrong with the spots and zones." }),
      S2 && S2.kind === "spot" && F.spots[S2.name] && /* @__PURE__ */ u3("div", { class: "edit", children: [
        /* @__PURE__ */ u3("b", { children: S2.name }),
        " ",
        /* @__PURE__ */ u3("span", { class: "muted", children: [
          kindOf(S2.name).label,
          " \xB7 ",
          F.spots[S2.name].X,
          ",",
          F.spots[S2.name].Y
        ] }),
        /* @__PURE__ */ u3("div", { class: "row", children: [
          /* @__PURE__ */ u3("button", { onClick: () => {
            const n2 = String(prompt("A new name for " + S2.name + "?", S2.name) || "").trim();
            if (n2 && n2 !== S2.name) {
              if (F.spots[n2]) return ed.say(n2 + " is taken.");
              ed.renameSpot(S2.name, n2);
            }
          }, children: "Rename" }),
          /* @__PURE__ */ u3("button", { class: "bad", onClick: () => confirm("Take " + S2.name + " off the map?") && ed.deleteSpot(S2.name), children: "Remove" })
        ] })
      ] }),
      S2 && S2.kind === "zone" && F.zones[S2.name] && /* @__PURE__ */ u3("div", { class: "edit", children: [
        /* @__PURE__ */ u3("b", { children: S2.name }),
        " ",
        /* @__PURE__ */ u3("span", { class: "muted", children: F.zones[S2.name].group ? "part of " + F.zones[S2.name].group : "a place of its own" }),
        /* @__PURE__ */ u3("div", { class: "row", children: [
          /* @__PURE__ */ u3("button", { onClick: () => {
            const n2 = String(prompt("A new name?", S2.name) || "").trim();
            if (!n2) return;
            const g2 = String(prompt("Part of a bigger place? Its name, or empty.", F.zones[S2.name].group || "") || "").trim();
            ed.renameZone(S2.name, n2, g2 || void 0);
          }, children: "Rename" }),
          /* @__PURE__ */ u3("button", { class: "bad", onClick: () => confirm("Take the zone " + S2.name + " away?") && ed.deleteZone(S2.name), children: "Remove" })
        ] })
      ] }),
      /* @__PURE__ */ u3("h4", { children: [
        "Spots (",
        Object.keys(F.spots).length,
        ")"
      ] }),
      /* @__PURE__ */ u3("input", { placeholder: "Find a spot", value: q2, onInput: (e3) => setQ(e3.target.value) }),
      /* @__PURE__ */ u3("ul", { class: "list tight", children: spots.map(([n2, p3]) => /* @__PURE__ */ u3("li", { class: S2 && S2.kind === "spot" && S2.name === n2 ? "on" : "", children: [
        /* @__PURE__ */ u3("span", { class: "dot", style: { background: kindOf(n2).color } }),
        /* @__PURE__ */ u3("a", { onClick: () => {
          ed.selected = { kind: "spot", name: n2 };
          ed.emit();
        }, children: n2 }),
        /* @__PURE__ */ u3("small", { children: [
          p3.X,
          ",",
          p3.Y
        ] })
      ] })) }),
      /* @__PURE__ */ u3("h4", { children: [
        "Zones (",
        zones.length,
        ")"
      ] }),
      /* @__PURE__ */ u3("ul", { class: "list tight", children: zones.map(([n2, z3]) => /* @__PURE__ */ u3("li", { class: S2 && S2.kind === "zone" && S2.name === n2 ? "on" : "", children: [
        /* @__PURE__ */ u3("a", { onClick: () => {
          ed.selected = { kind: "zone", name: n2 };
          ed.emit();
        }, children: n2 }),
        /* @__PURE__ */ u3("small", { children: z3.group && z3.group !== n2 ? z3.group : "" })
      ] })) })
    ] });
  }
  function ViewPanel() {
    const v3 = ed.view, flip = (k3) => {
      v3[k3] = !v3[k3];
      ed.emit();
    };
    const Box = ({ k: k3, label, hint }) => /* @__PURE__ */ u3("label", { class: "check", title: hint, children: [
      /* @__PURE__ */ u3("input", { type: "checkbox", checked: !!v3[k3], onChange: () => flip(k3) }),
      label
    ] });
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "Show" }),
      /* @__PURE__ */ u3(Box, { k: "grid", label: "Grid" }),
      /* @__PURE__ */ u3(Box, { k: "coords", label: "Numbers along the edges" }),
      /* @__PURE__ */ u3(Box, { k: "objects", label: "Furniture" }),
      /* @__PURE__ */ u3(Box, { k: "effects", label: "Lighting" }),
      /* @__PURE__ */ u3(Box, { k: "zones", label: "Zones" }),
      /* @__PURE__ */ u3(Box, { k: "labels", label: "Names on the map" }),
      /* @__PURE__ */ u3(Box, { k: "walk", label: "Where nobody can stand (red \xD7)" }),
      /* @__PURE__ */ u3(Box, { k: "heat", label: "Where folks spend their time (from the bot's backup)" }),
      /* @__PURE__ */ u3(Box, { k: "sight", label: "What they see from the picked square", hint: "Dark: can't see it. Blue: can't see it, but can hear it. The dashed box is whisper range." }),
      /* @__PURE__ */ u3(Box, { k: "glaze", label: "As players would see the glaze (nothing else)" }),
      /* @__PURE__ */ u3("h4", { children: "Spots" }),
      SPOT_KINDS.map((k3) => /* @__PURE__ */ u3("label", { class: "check", children: [
        /* @__PURE__ */ u3("input", { type: "checkbox", checked: v3.spots[k3.key], onChange: () => {
          v3.spots[k3.key] = !v3.spots[k3.key];
          ed.emit();
        } }),
        /* @__PURE__ */ u3("span", { class: "dot", style: { background: k3.color } }),
        k3.label,
        k3.secret ? " (secret)" : ""
      ] }))
    ] });
  }
  function GlazePanel() {
    const T3 = ed.layout.tints;
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "Glaze" }),
      /* @__PURE__ */ u3("p", { class: "muted", children: "A faint wash over each kind of spot, like a trapped chest you'd only spot if you were looking. Designed here; the Companion will draw it for players once that's built." }),
      SPOT_KINDS.filter((k3) => k3.key !== "other").map((k3) => {
        const t3 = tintFor(T3, k3.key);
        return /* @__PURE__ */ u3("div", { class: "glaze", children: [
          /* @__PURE__ */ u3("span", { class: "dot", style: { background: t3.color } }),
          k3.label,
          /* @__PURE__ */ u3("input", { type: "color", value: t3.color, onInput: (e3) => {
            T3[k3.key] = { color: e3.target.value, alpha: t3.alpha };
            ed.unsaved = true;
            ed.emit();
          } }),
          /* @__PURE__ */ u3("input", { type: "range", min: 0, max: 0.5, step: 0.01, value: t3.alpha, onInput: (e3) => {
            T3[k3.key] = { color: t3.color, alpha: +e3.target.value };
            ed.unsaved = true;
            ed.emit();
          } }),
          /* @__PURE__ */ u3("small", { children: [
            Math.round(t3.alpha * 100),
            "%"
          ] })
        ] });
      }),
      /* @__PURE__ */ u3("button", { onClick: () => {
        ed.layout.tints = clone(DEFAULT_TINTS);
        ed.unsaved = true;
        ed.emit();
      }, children: "Back to the defaults" })
    ] });
  }
  function StampsPanel() {
    const save = async () => {
      try {
        await saveStamps(ed.stamps);
      } catch (e3) {
        ed.say("Couldn't save the stamps: " + e3.message);
      }
    };
    return /* @__PURE__ */ u3("div", { class: "panel", children: [
      /* @__PURE__ */ u3("h3", { children: "Stamps" }),
      /* @__PURE__ */ u3("p", { class: "muted", children: "Select a block (S), copy it (Ctrl+C), then keep it here. Pick one and click the map to put it down (V)." }),
      /* @__PURE__ */ u3("button", { class: "wide", disabled: !ed.clip, onClick: () => {
        const n2 = String(prompt("A name for this stamp? (milking stall, pen, glory row\u2026)") || "").trim();
        if (!n2 || !ed.clip) return;
        ed.stamps = ed.stamps.concat({ ...clone(ed.clip), name: n2 });
        ed.emit();
        save();
      }, children: "Keep what's copied as a stamp" }),
      /* @__PURE__ */ u3("ul", { class: "list", children: [
        ed.stamps.map((s3, i4) => /* @__PURE__ */ u3("li", { class: ed.clip && ed.clip.name === s3.name ? "on" : "", children: [
          /* @__PURE__ */ u3("a", { onClick: () => {
            ed.clip = clone(s3);
            ed.tool = "stamp";
            ed.emit();
          }, children: s3.name }),
          /* @__PURE__ */ u3("small", { children: [
            s3.w,
            " \xD7 ",
            s3.h
          ] }),
          /* @__PURE__ */ u3("button", { class: "x", title: "Throw it away", onClick: () => {
            if (confirm("Throw away the stamp " + s3.name + "?")) {
              ed.stamps = ed.stamps.filter((_2, j3) => j3 !== i4);
              ed.emit();
              save();
            }
          }, children: "\xD7" })
        ] })),
        !ed.stamps.length && /* @__PURE__ */ u3("li", { class: "muted", children: "None kept yet." })
      ] })
    ] });
  }
  function Inspector() {
    const S2 = ed.selected, p3 = S2 && S2.kind === "tile" ? S2.at : S2 && S2.kind === "spot" ? ed.layout.farm.spots[S2.name] : null;
    if (!p3) return /* @__PURE__ */ u3("div", { class: "panel insp muted", children: "Pick a square with the look tool (L) to see what's on it." });
    const i4 = idx(p3.X, p3.Y), m3 = ed.map, o3 = m3.objects[i4] !== BLANK ? objectOf(m3.objects[i4]) : void 0;
    const spots = Object.entries(ed.layout.farm.spots).filter(([, s3]) => s3.X === p3.X && s3.Y === p3.Y).map(([n2]) => n2), zone = ed.zoneAt(p3);
    return /* @__PURE__ */ u3("div", { class: "panel insp", children: [
      /* @__PURE__ */ u3("h3", { children: [
        "Square ",
        p3.X,
        ",",
        p3.Y
      ] }),
      /* @__PURE__ */ u3("div", { children: [
        "Floor: ",
        doodadName(tileOf(m3.tiles[i4]))
      ] }),
      /* @__PURE__ */ u3("div", { children: [
        "Furniture: ",
        o3 && o3.Style !== "Blank" ? doodadName(o3) : "none"
      ] }),
      /* @__PURE__ */ u3("div", { children: [
        "Lighting: ",
        m3.effects[i4].length ? m3.effects[i4].map((id) => effectName(effectOf(id))).join(", ") : "none"
      ] }),
      /* @__PURE__ */ u3("div", { children: [
        "Can stand here: ",
        ed.standable(p3) ? "yes" : /* @__PURE__ */ u3("b", { class: "bad", children: "no" })
      ] }),
      zone && /* @__PURE__ */ u3("div", { children: [
        "Zone: ",
        zone
      ] }),
      spots.length > 0 && /* @__PURE__ */ u3("div", { children: [
        "Spots: ",
        spots.join(", ")
      ] }),
      m3.cells[i4] && m3.cells[i4].Type === "Sign" && /* @__PURE__ */ u3("div", { children: [
        'Sign: "',
        m3.cells[i4].Text,
        '"'
      ] }),
      m3.cells[i4] && m3.cells[i4].Type === "Teleporter" && /* @__PURE__ */ u3("div", { children: [
        "Teleport pad",
        m3.cells[i4].Destination ? " to " + m3.cells[i4].Destination.X + ", " + m3.cells[i4].Destination.Y : ""
      ] }),
      m3.cells[i4] && m3.cells[i4].Type === "Tether" && /* @__PURE__ */ u3("div", { children: "Tether point" }),
      m3.settings && m3.settings[i4] && m3.settings[i4].ID === m3.objects[i4] && /* @__PURE__ */ u3("div", { children: "Turned, sized or coloured in the game" })
    ] });
  }

  // studio/map/src/ui/App.tsx
  var TOOLS = [
    { t: "look", key: "L", label: "Look", hint: "Pick a square to see what's on it (and what can be seen from it)" },
    { t: "paint", key: "B", label: "Brush", hint: "Paint what's picked in the catalogue. Right-click picks up what's under the mouse." },
    { t: "erase", key: "E", label: "Erase", hint: "Take furniture or lighting away (floors go back to plain planks)" },
    { t: "fill", key: "F", label: "Fill", hint: "Fill everything joined that's the same" },
    { t: "rect", key: "R", label: "Box", hint: "Drag a box to fill" },
    { t: "select", key: "S", label: "Select", hint: "Drag to select a block; drag inside it to move it (spots and zones go along)" },
    { t: "stamp", key: "V", label: "Stamp", hint: "Put down what's copied, or a kept stamp" },
    { t: "spot", key: "P", label: "Spot", hint: "Click to add one of the bot's spots, drag one to move it" },
    { t: "zone", key: "Z", label: "Zone", hint: "Drag a box for a zone" }
  ];
  function App() {
    const [, setVer] = d2(0), [side, setSide] = d2("layout");
    h2(() => ed.on(() => setVer(ed.ver)), []);
    h2(() => {
      (async () => {
        ed.stamps = await loadStamps();
        try {
          ed.load(await loadLayout("farm"));
          ed.say("Opened the farm. Pick a tool along the top, or a layout on the right.");
        } catch (e3) {
          const L2 = newLayout("farm");
          L2.notes = "The everyday farm.";
          let gotMap = false;
          try {
            const now = await farmNow();
            L2.farm = now.farm;
            ed.heat = now.heat || {};
            const m3 = now.map && fromRoomData(now.map);
            if (m3) {
              L2.map = m3;
              gotMap = true;
            }
          } catch (e22) {
          }
          ed.load(L2);
          ed.unsaved = true;
          ed.say(gotMap ? "Welcome! This is the farm as the bot last saw it: the room's map with its spots and zones. Look around, then Save to keep it as the layout called farm." : "Welcome! This is a fresh layout called farm with the bot's spots and zones. Now bring in the room's map: in the farm room type /mapcopy, then paste it under Bring in, bring out.");
        }
      })();
    }, []);
    h2(() => {
      const key = (e3) => {
        const tag = e3.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        const k3 = e3.key.toLowerCase(), ctrl = e3.ctrlKey || e3.metaKey;
        if (ctrl && k3 === "z" && !e3.shiftKey) {
          e3.preventDefault();
          ed.undo();
          return;
        }
        if (ctrl && (k3 === "y" || k3 === "z" && e3.shiftKey)) {
          e3.preventDefault();
          ed.redo();
          return;
        }
        if (ctrl && k3 === "c") {
          ed.copy();
          return;
        }
        if (ctrl && k3 === "x") {
          ed.cutSel();
          return;
        }
        if (ctrl && k3 === "s") {
          e3.preventDefault();
          const L2 = clone(ed.layout);
          saveLayout(L2).then(() => {
            ed.layout.savedAt = L2.savedAt;
            ed.unsaved = false;
            ed.say('Saved "' + L2.name + '".');
          }).catch((x2) => ed.say("Couldn't save: " + x2.message));
          return;
        }
        if (ctrl) return;
        if (k3 === "delete" || k3 === "backspace") {
          const S2 = ed.selected;
          if (S2 && S2.kind === "spot") {
            if (confirm("Take " + S2.name + " off the map?")) ed.deleteSpot(S2.name);
          } else if (S2 && S2.kind === "zone") {
            if (confirm("Take the zone " + S2.name + " away?")) ed.deleteZone(S2.name);
          } else if (ed.sel) ed.clearSel();
          return;
        }
        if (k3 === "escape") {
          ed.sel = null;
          ed.selected = null;
          ed.emit();
          return;
        }
        if (k3.startsWith("arrow") && ed.sel) {
          e3.preventDefault();
          ed.moveSel(k3 === "arrowleft" ? -1 : k3 === "arrowright" ? 1 : 0, k3 === "arrowup" ? -1 : k3 === "arrowdown" ? 1 : 0);
          return;
        }
        if (k3 === "1" || k3 === "3" || k3 === "5") {
          ed.size = Number(k3);
          ed.emit();
          return;
        }
        const tool = TOOLS.find((x2) => x2.key.toLowerCase() === k3);
        if (tool) {
          ed.tool = tool.t;
          ed.emit();
        }
      };
      const leave = (e3) => {
        if (ed.unsaved) {
          e3.preventDefault();
          e3.returnValue = "";
        }
      };
      window.addEventListener("keydown", key);
      window.addEventListener("beforeunload", leave);
      return () => {
        window.removeEventListener("keydown", key);
        window.removeEventListener("beforeunload", leave);
      };
    }, []);
    return /* @__PURE__ */ u3("div", { class: "ms", children: [
      /* @__PURE__ */ u3("header", { children: [
        /* @__PURE__ */ u3("h1", { children: "\u{1F5FA}\uFE0F B&B map studio" }),
        /* @__PURE__ */ u3("nav", { class: "tools", children: TOOLS.map((x2) => /* @__PURE__ */ u3("button", { class: ed.tool === x2.t ? "on" : "", title: x2.hint + " (" + x2.key + ")", onClick: () => {
          ed.tool = x2.t;
          ed.emit();
        }, children: [
          x2.label,
          /* @__PURE__ */ u3("kbd", { children: x2.key })
        ] })) }),
        (ed.tool === "paint" || ed.tool === "erase") && /* @__PURE__ */ u3("span", { class: "sizes", children: [1, 3, 5].map((n2) => /* @__PURE__ */ u3("button", { class: ed.size === n2 ? "on" : "", onClick: () => {
          ed.size = n2;
          ed.emit();
        }, children: [
          n2,
          "\xD7",
          n2
        ] })) }),
        /* @__PURE__ */ u3("span", { class: "undo", children: [
          /* @__PURE__ */ u3("button", { disabled: !ed.history.canUndo, onClick: () => ed.undo(), title: "Ctrl+Z", children: "Undo" }),
          /* @__PURE__ */ u3("button", { disabled: !ed.history.canRedo, onClick: () => ed.redo(), title: "Ctrl+Y", children: "Redo" })
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "msg", children: ed.message }),
      /* @__PURE__ */ u3("main", { children: [
        /* @__PURE__ */ u3("aside", { class: "left", children: /* @__PURE__ */ u3(Palette, {}) }),
        /* @__PURE__ */ u3("section", { class: "mid", children: /* @__PURE__ */ u3(MapView, {}) }),
        /* @__PURE__ */ u3("aside", { class: "right", children: [
          /* @__PURE__ */ u3("div", { class: "tabs", children: ["layout", "farm", "view", "stamps"].map((s3) => /* @__PURE__ */ u3("button", { class: side === s3 ? "on" : "", onClick: () => setSide(s3), children: { layout: "Layout", farm: "Farm", view: "Show", stamps: "Stamps" }[s3] })) }),
          side === "layout" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3(LayoutsPanel, {}),
            /* @__PURE__ */ u3(InOutPanel, {})
          ] }),
          side === "farm" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3(Inspector, {}),
            /* @__PURE__ */ u3(FarmPanel, {})
          ] }),
          side === "view" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3(ViewPanel, {}),
            /* @__PURE__ */ u3(GlazePanel, {})
          ] }),
          side === "stamps" && /* @__PURE__ */ u3(StampsPanel, {})
        ] })
      ] })
    ] });
  }

  // studio/map/src/main.tsx
  var tries = 0;
  (function wait() {
    tries++;
    if (gameReady()) {
      try {
        takeOverScreen();
        document.body.classList.add("fh-map-on");
        const root = document.createElement("div");
        root.id = "fh-map";
        document.body.append(root);
        R(/* @__PURE__ */ u3(App, {}), root);
        window.FarmMapStudio = { ed, game: game_exports };
      } catch (e3) {
        console.error("[map studio] couldn't start:", e3);
        document.body.insertAdjacentHTML("beforeend", "<div id='fh-map' class='fail'><h1>B&amp;B map studio</h1><p>It couldn't start: " + String(e3.message || e3).replace(/</g, "&lt;") + "</p></div>");
      }
      return;
    }
    if (tries > 600) {
      document.body.insertAdjacentHTML("beforeend", "<div id='fh-map' class='fail'><h1>B&amp;B map studio</h1><p>The game's own start-up never finished, so there's nothing to draw the map with. Is the internet on? Reload to try again.</p></div>");
      return;
    }
    setTimeout(wait, 150);
  })();
})();
