/* =========================================================
   A Christmas Letter — main script
   ---------------------------------------------------------
   CONFIG holds the defaults. URL parameters override them:
     ?to=Sarah&from=Evan&msg=Wishing%20you%20a%20wonderful%20Christmas
   Use %0A (a new line) in msg to start a new paragraph.
   ========================================================= */
const CONFIG = {
  to: 'Friend',
  from: 'Evan',
  msg:
    'Wishing you a Christmas full of warmth, laughter and the people you love most.\n' +
    'Thank you for every bit of kindness you have shown me this year. It meant more than you know.\n' +
    'Here is to slow mornings, good food, and a new year full of wonderful things.',
  closing: 'With love and warmest wishes,',
  year: 2026
};

(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var html = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var STATIC = reduced || !hasGSAP;
  if (STATIC) html.classList.add('is-static');

  history.scrollRestoration && (history.scrollRestoration = 'manual');
  window.scrollTo(0, 0);

  /* ---------- Personalisation ---------- */
  var params = new URLSearchParams(location.search);
  function param(name, max) {
    var v = params.get(name);
    if (!v) return '';
    return v.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').trim().slice(0, max);
  }
  var DATA = {
    to: param('to', 40) || CONFIG.to,
    from: param('from', 40) || CONFIG.from,
    msg: param('msg', 1500) || CONFIG.msg,
    closing: CONFIG.closing,
    year: CONFIG.year
  };

  $$('[data-to]').forEach(function (e) { e.textContent = DATA.to; });
  $$('[data-from]').forEach(function (e) { e.textContent = DATA.from; });
  $$('[data-year]').forEach(function (e) { e.textContent = DATA.year; });
  $('#closingLine').textContent = DATA.closing;
  document.title = 'A Christmas letter for ' + DATA.to;
  if (DATA.to.length > 12) $('#coverName').classList.add('long');
  if (DATA.to.length > 10) $('.end-name').classList.add('long');

  var initial = (Array.from(DATA.from)[0] || 'E').toUpperCase();

  /* ---------- Wax seal (shared by cover + envelope) ---------- */
  var sealUid = 0;
  function sealSVG(letter) {
    var id = 'sg' + (++sealUid), d = '';
    for (var i = 0; i <= 90; i++) {
      var a = i / 90 * Math.PI * 2;
      var r = 44 + 2.3 * Math.sin(a * 7) + 1.3 * Math.sin(a * 13 + 1.3) + 0.7 * Math.sin(a * 29);
      d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2);
    }
    var L = esc(letter);
    return '<svg viewBox="-50 -50 100 100" xmlns="' + SVGNS + '">' +
      '<defs><radialGradient id="' + id + '" cx="36%" cy="30%" r="80%">' +
      '<stop offset="0" stop-color="#fff2c6"/><stop offset=".42" stop-color="#e0b55c"/><stop offset="1" stop-color="#8a6526"/>' +
      '</radialGradient></defs>' +
      '<path d="' + d + 'Z" fill="url(#' + id + ')"/>' +
      '<circle r="34" fill="none" stroke="#7d5a22" stroke-width="1.6" opacity=".55"/>' +
      '<circle r="38.5" fill="none" stroke="#fff3cf" stroke-width="1" stroke-dasharray="1 3.2" opacity=".55"/>' +
      '<circle r="31" fill="none" stroke="#fff3cf" stroke-width=".8" opacity=".5"/>' +
      '<path d="M-20 18 Q-10 26 0 22 Q10 26 20 18" fill="none" stroke="#7d5a22" stroke-width="1.2" opacity=".5"/>' +
      '<text x=".8" y="12.8" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="32" font-weight="600" fill="#fff3cf" opacity=".55">' + L + '</text>' +
      '<text x="0" y="12" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="32" font-weight="600" fill="#6f4f1c" opacity=".9">' + L + '</text>' +
      '</svg>';
  }
  $$('[data-seal]').forEach(function (e) { e.innerHTML = sealSVG(initial); });

  /* ---------- Cover wreath ---------- */
  (function buildWreath() {
    var svg = $('#wreathSvg');
    var greens = ['#1f4d3b', '#2c6a4f', '#173d2f', '#3a7a5a'];
    [[78, 30, 0], [64, 26, 0.5], [71, 28, 0.25]].forEach(function (ring, ri) {
      for (var i = 0; i < ring[1]; i++) {
        var a = (i + ring[2]) / ring[1] * Math.PI * 2;
        var x = Math.cos(a) * ring[0], y = Math.sin(a) * ring[0];
        var rot = a * 180 / Math.PI + 90 + ((i * 7 + ri * 3) % 5 - 2) * 14;
        el('ellipse', {
          cx: x.toFixed(2), cy: y.toFixed(2), rx: 15, ry: 5.6,
          transform: 'rotate(' + rot.toFixed(1) + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ')',
          fill: greens[(i + ri) % greens.length]
        }, svg);
      }
    });
    // little gold sprigs
    for (var j = 0; j < 12; j++) {
      var b = j / 12 * Math.PI * 2 + 0.2;
      el('circle', { cx: (Math.cos(b) * 72).toFixed(2), cy: (Math.sin(b) * 72).toFixed(2), r: 1.6, fill: '#f3dc9f', opacity: .9 }, svg);
    }
    // berries
    [-150, -100, -50, -10, 30, 150].forEach(function (deg) {
      var a = deg * Math.PI / 180, cx = Math.cos(a) * 72, cy = Math.sin(a) * 72;
      [[0, 0], [5, 3], [-2, 5.5]].forEach(function (o, k) {
        el('circle', { cx: cx + o[0], cy: cy + o[1], r: 3.6 - k * 0.3, fill: k === 1 ? '#a3182b' : '#c22a38' }, svg);
      });
      el('circle', { cx: cx - 1, cy: cy - 1.2, r: 1, fill: '#fff', opacity: .55 }, svg);
    });
    // bow
    var bow = el('g', { transform: 'translate(0 76)' }, svg);
    el('path', { d: 'M0 0 C-10 -14 -30 -14 -28 0 C-26 10 -10 6 0 0Z', fill: '#a3182b' }, bow);
    el('path', { d: 'M0 0 C10 -14 30 -14 28 0 C26 10 10 6 0 0Z', fill: '#a3182b' }, bow);
    el('path', { d: 'M-2 2 L-14 26 L-8 24 L-5 30 L2 4Z', fill: '#8c1424' }, bow);
    el('path', { d: 'M2 2 L14 26 L8 24 L5 30 L-2 4Z', fill: '#8c1424' }, bow);
    el('circle', { r: 5, fill: '#c22a38' }, bow);
    // seal in the middle
    var holder = el('g', { transform: 'translate(-44 -44)' }, svg);
    var inner = el('svg', { width: 88, height: 88, viewBox: '-50 -50 100 100' }, holder);
    inner.innerHTML = sealSVG(initial).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  })();

  /* ---------- Village ---------- */
  var village = (function buildVillage() {
    var root = $('#vScene'), G = 262;
    var C = { back: '#14254f', backRoof: '#172a5a', front: '#0a1430', roof: '#0d1a3c', dark: '#1a2650', snow: '#eaf0f9', pine: '#0b1d33' };
    var wins = [], lamps = [], chimneys = [];

    function win(p, x, y, w, h, o) {
      o = o || {};
      var rx = o.rx == null ? 1 : o.rx;
      el('rect', { x: x, y: y, width: w, height: h, rx: rx, fill: C.dark }, p);
      var g = el('g', { 'class': 'win' }, p);
      el('circle', { cx: x + w / 2, cy: y + h / 2, r: Math.max(w, h) * 1.25, fill: 'url(#vGlow)', opacity: o.dim ? .6 : 1 }, g);
      el('rect', { x: x, y: y, width: w, height: h, rx: rx, fill: 'url(#vLit)', opacity: o.dim ? .7 : 1 }, g);
      if (o.mull !== false && w >= 9) {
        el('path', { d: 'M' + (x + w / 2) + ' ' + y + 'V' + (y + h) + 'M' + x + ' ' + (y + h * .5) + 'H' + (x + w), stroke: C.front, 'stroke-width': 1.1 }, p);
      }
      if (!o.dim) el('rect', { x: x - 1.2, y: y + h - .6, width: w + 2.4, height: 2, rx: 1, fill: C.snow, opacity: .85 }, p);
      wins.push(g);
    }

    function roofSnow(p, pts, sw, op) {
      el('polyline', { points: pts, fill: 'none', stroke: C.snow, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: op }, p);
    }

    function house(h, back) {
      var g = el('g', {}, root);
      var fill = back ? C.back : C.front, roof = back ? C.backRoof : C.roof;
      if (h.ch) {
        el('rect', { x: h.ch[0], y: h.ch[1], width: 8, height: h.top - h.ch[1] + 2, fill: fill }, g);
        el('rect', { x: h.ch[0] - 1.5, y: h.ch[1] - 2.5, width: 11, height: 3.6, rx: 1.6, fill: C.snow }, g);
        chimneys.push([h.ch[0] + 4, h.ch[1] - 5]);
      }
      el('rect', { x: h.x, y: h.top, width: h.w, height: G - h.top + 4, fill: fill }, g);
      el('polygon', { points: (h.x - 5) + ',' + (h.top + .5) + ' ' + (h.x + h.w / 2) + ',' + h.peak + ' ' + (h.x + h.w + 5) + ',' + (h.top + .5), fill: roof }, g);
      roofSnow(g, (h.x - 6) + ',' + (h.top + 1) + ' ' + (h.x + h.w / 2) + ',' + (h.peak - 1) + ' ' + (h.x + h.w + 6) + ',' + (h.top + 1), back ? 2.4 : 3.4, back ? .65 : 1);

      if (back) {
        var bx = h.w >= 40 ? [h.x + h.w * .22, h.x + h.w * .78 - 7] : [h.x + h.w / 2 - 3.5];
        bx.forEach(function (x) { win(g, x, h.top + 10, 7, 8, { dim: true, mull: false }); });
        return;
      }
      var cx = h.x + h.w / 2;
      if (h.shop) {
        // shop window + striped awning
        win(g, h.x + 7, G - 34, 28, 24, {});
        for (var s = 0; s < 6; s++) {
          el('rect', { x: h.x + 5 + s * 5.33, y: G - 41, width: 5.33, height: 6, fill: s % 2 ? '#f3ead2' : '#a3182b' }, g);
        }
        el('path', { d: 'M' + (h.x + 5) + ' ' + (G - 35) + ' h32', stroke: C.snow, 'stroke-width': 1.5, opacity: .8 }, g);
        win(g, h.x + 10, h.top + 12, 10, 12, {});
        win(g, h.x + 40, h.top + 12, 10, 12, {});
        el('rect', { x: h.x + 41, y: G - 24, width: 12, height: 24, rx: 1, fill: '#2a1c1a' }, g);
        el('circle', { cx: h.x + 47, cy: G - 16, r: 3.1, fill: 'none', stroke: '#2f6b4f', 'stroke-width': 1.8 }, g);
        return;
      }
      var cols = [h.x + h.w * .2, h.x + h.w * .8 - 10];
      for (var y = h.top + 12; y + 13 <= G - 28; y += 25) {
        cols.forEach(function (x) { win(g, x, y, 10, 13, {}); });
      }
      el('rect', { x: cx - 6, y: G - 22, width: 12, height: 22, rx: 1, fill: '#2a1c1a' }, g);
      el('circle', { cx: cx, cy: G - 15, r: 3.1, fill: 'none', stroke: '#2f6b4f', 'stroke-width': 1.8 }, g);
      el('circle', { cx: cx, cy: G - 11.8, r: 1, fill: '#c22a38' }, g);
    }

    function church() {
      var c = el('g', {}, root);
      el('rect', { x: 250, y: 190, width: 80, height: G - 186, fill: C.front }, c);
      el('polygon', { points: '244,190.5 290,152 336,190.5', fill: C.roof }, c);
      roofSnow(c, '243,191 290,151 337,191', 3.4, 1);
      el('rect', { x: 277, y: 112, width: 26, height: G - 108, fill: C.front }, c);
      el('polygon', { points: '272,114 290,60 308,114', fill: C.roof }, c);
      roofSnow(c, '271,115 290,59 309,115', 3, 1);
      el('path', { d: 'M290 60V44M284.5 49H295.5', stroke: '#e2b75e', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, c);
      win(c, 285, 124, 10, 15, { rx: 5, mull: false });
      win(c, 259, 203, 10, 23, { rx: 5, mull: false });
      win(c, 311, 203, 10, 23, { rx: 5, mull: false });
      // round window
      el('circle', { cx: 290, cy: 166, r: 7, fill: C.dark }, c);
      var g = el('g', { 'class': 'win' }, c);
      el('circle', { cx: 290, cy: 166, r: 15, fill: 'url(#vGlow)' }, g);
      el('circle', { cx: 290, cy: 166, r: 7, fill: 'url(#vLit)' }, g);
      el('path', { d: 'M290 159V173M283 166H297', stroke: C.front, 'stroke-width': 1.1 }, c);
      wins.push(g);
      // glowing arched door
      win(c, 283, 230, 14, G - 230 + 2, { rx: 6, mull: false });
      el('path', { d: 'M290 231V264', stroke: C.front, 'stroke-width': 1.1 }, c);
    }

    function pine(x, h) {
      var g = el('g', {}, root), b = G + 3;
      el('rect', { x: x - 2, y: b - 8, width: 4, height: 8, fill: '#0a1526' }, g);
      for (var i = 0; i < 3; i++) {
        var w = h * .36 * (1 - i * .22), yb = b - 6 - h * .26 * i, yt = yb - h * .44;
        el('polygon', { points: (x - w) + ',' + yb + ' ' + x + ',' + yt + ' ' + (x + w) + ',' + yb, fill: C.pine }, g);
        el('polygon', { points: (x - w * .34) + ',' + (yt + h * .15) + ' ' + x + ',' + yt + ' ' + (x + w * .34) + ',' + (yt + h * .15), fill: C.snow, opacity: .85 }, g);
      }
    }

    function lamp(x) {
      el('path', { d: 'M' + x + ' ' + (G + 2) + 'V' + (G - 36) + 'M' + (x - 4) + ' ' + (G - 36) + 'H' + (x + 4), stroke: '#08112a', 'stroke-width': 2.2 }, root);
      var g = el('g', { 'class': 'lamp' }, root);
      el('circle', { cx: x, cy: G - 40, r: 20, fill: 'url(#vGlow)' }, g);
      el('rect', { x: x - 3, y: G - 44, width: 6, height: 8, rx: 1.5, fill: 'url(#vLit)' }, g);
      el('path', { d: 'M' + (x - 4.8) + ' ' + (G - 44) + 'L' + x + ' ' + (G - 49) + 'L' + (x + 4.8) + ' ' + (G - 44) + 'Z', fill: '#08112a' }, root);
      el('path', { d: 'M' + (x - 4) + ' ' + (G - 45.5) + 'L' + x + ' ' + (G - 49.5) + 'L' + (x + 4) + ' ' + (G - 45.5), stroke: C.snow, 'stroke-width': 1.4, fill: 'none', 'stroke-linecap': 'round' }, root);
      lamps.push(g);
    }

    [
      { x: 0, w: 50, top: 200, peak: 178 }, { x: 66, w: 40, top: 178, peak: 158 }, { x: 140, w: 50, top: 188, peak: 166 },
      { x: 222, w: 36, top: 176, peak: 156 }, { x: 330, w: 40, top: 174, peak: 150 }, { x: 396, w: 50, top: 184, peak: 164 },
      { x: 456, w: 34, top: 158, peak: 138 }, { x: 520, w: 44, top: 184, peak: 164 }, { x: 566, w: 34, top: 194, peak: 174 }
    ].forEach(function (h) { house(h, true); });

    house({ x: 40, w: 60, top: 205, peak: 170, ch: [82, 162] });
    house({ x: 110, w: 45, top: 175, peak: 145 });
    house({ x: 170, w: 60, top: 200, peak: 165, ch: [212, 166] });
    church();
    house({ x: 345, w: 60, top: 195, peak: 160, shop: true, ch: [390, 162] });
    house({ x: 420, w: 40, top: 168, peak: 136 });
    house({ x: 475, w: 65, top: 205, peak: 172, ch: [518, 166] });
    house({ x: 550, w: 46, top: 214, peak: 188 });

    [[20, 44], [163, 40], [468, 46], [600, 40]].forEach(function (p) { pine(p[0], p[1]); });

    // snowy ground + a little path to the church door
    el('path', { d: 'M0 258 Q60 250 130 257 T260 256 T390 257 T520 254 T600 256 V300 H0Z', fill: 'url(#snowGrad)' }, root);
    el('path', { d: 'M284 262 C286 276 276 288 262 300 L322 300 C306 288 296 276 296 262Z', fill: '#c7d3ea', opacity: .7 }, root);
    lamp(240); lamp(413);

    chimneys.forEach(function (c) {
      for (var k = 0; k < 3; k++) {
        el('circle', { cx: c[0], cy: c[1], r: 3.4, 'class': 'smoke', style: 'animation-delay:' + (-k * 2) + 's' }, root);
      }
    });

    // light-up order: shuffled, but in a gentle left-to-right drift
    var order = wins.map(function (w, i) {
      var box = w.getBBox ? w.getBBox() : { x: i * 20 };
      return { w: w, k: box.x + Math.random() * 260 };
    }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.w; });

    return { wins: order, lamps: lamps };
  })();

  /* ---------- Tree ---------- */
  var tree = (function buildTree() {
    var lightsG = $('#lights'), ornG = $('#ornaments'), presG = $('#presents');
    var lights = [], orns = [], presents = [];
    var colors = ['#ffd98a', '#ff7a6b', '#fff4d8', '#ffb35c'];

    $$('.garland').forEach(function (p, gi) {
      var L = p.getTotalLength(), n = [5, 7, 9][gi];
      for (var i = 0; i < n; i++) {
        var pt = p.getPointAtLength(L * (i + .5) / n), c = colors[(i + gi) % colors.length];
        var g = el('g', { 'class': 'light' }, lightsG);
        el('circle', { cx: pt.x, cy: pt.y, r: 6.5, fill: c, opacity: .28 }, g);
        el('circle', { cx: pt.x, cy: pt.y, r: 2.6, fill: c, 'class': 'bulb', style: 'animation-delay:' + (-Math.random() * 2.4).toFixed(2) + 's' }, g);
        lights.push(g);
      }
      if (!STATIC) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }
    });

    [[134, 116, 6, '#b3202f'], [170, 104, 5.5, '#e2b75e'], [150, 133, 5, '#f3ead2'],
     [128, 162, 6, '#e2b75e'], [176, 168, 6.5, '#b3202f'], [104, 206, 7, '#f3ead2'], [150, 192, 6, '#b3202f'], [196, 212, 7, '#e2b75e'],
     [100, 254, 7, '#b3202f'], [200, 258, 7.5, '#f3ead2'], [150, 272, 7, '#e2b75e'],
     [80, 308, 8, '#e2b75e'], [122, 300, 7, '#f3ead2'], [178, 302, 8, '#b3202f'], [222, 304, 7.5, '#e2b75e']
    ].forEach(function (o) {
      var x = o[0], y = o[1], r = o[2];
      var g = el('g', { 'class': 'orn' }, ornG);
      el('path', { d: 'M' + x + ' ' + (y - r - 4) + 'V' + (y - r), stroke: '#e2b75e', 'stroke-width': .8 }, g);
      el('rect', { x: x - 2, y: y - r - 1.6, width: 4, height: 2.6, rx: .6, fill: '#e2b75e' }, g);
      el('circle', { cx: x, cy: y, r: r, fill: o[3] }, g);
      el('circle', { cx: x - r * .35, cy: y - r * .35, r: r * .3, fill: '#fff', opacity: .55 }, g);
      orns.push(g);
    });

    // star
    var d = '';
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 22;
      d += (i ? 'L' : 'M') + (150 + Math.cos(a) * rr).toFixed(2) + ' ' + (40 + Math.sin(a) * rr).toFixed(2);
    }
    $('#starPath').setAttribute('d', d + 'Z');

    [
      { x: 50, w: 50, h: 34, c: '#a3182b', rb: '#e8c06a' },
      { x: 104, w: 38, h: 25, c: '#e2b75e', rb: '#a3182b' },
      { x: 164, w: 46, h: 30, c: '#f3ead2', rb: '#a3182b' },
      { x: 216, w: 36, h: 22, c: '#2f6b4f', rb: '#e8c06a' }
    ].forEach(function (p) {
      var base = 378, y = base - p.h, cx = p.x + p.w / 2;
      var g = el('g', { 'class': 'present' }, presG);
      el('rect', { x: p.x, y: y, width: p.w, height: p.h, rx: 2, fill: p.c }, g);
      el('rect', { x: p.x + p.w * .62, y: y, width: p.w * .38, height: p.h, fill: '#000', opacity: .1 }, g);
      el('rect', { x: p.x - 2, y: y - 1, width: p.w + 4, height: 7, rx: 1.5, fill: p.c }, g);
      el('rect', { x: p.x - 2, y: y + 5, width: p.w + 4, height: 1.4, fill: '#000', opacity: .15 }, g);
      el('rect', { x: cx - 3, y: y - 1, width: 6, height: p.h + 1, fill: p.rb }, g);
      el('ellipse', { cx: cx - 6.5, cy: y - 4, rx: 7, ry: 4, transform: 'rotate(-22 ' + (cx - 6.5) + ' ' + (y - 4) + ')', fill: 'none', stroke: p.rb, 'stroke-width': 2.6 }, g);
      el('ellipse', { cx: cx + 6.5, cy: y - 4, rx: 7, ry: 4, transform: 'rotate(22 ' + (cx + 6.5) + ' ' + (y - 4) + ')', fill: 'none', stroke: p.rb, 'stroke-width': 2.6 }, g);
      el('circle', { cx: cx, cy: y - 1.5, r: 3, fill: p.rb }, g);
      presents.push(g);
    });

    return { lights: lights, orns: orns, presents: presents };
  })();

  /* ---------- Letter body ---------- */
  var greetText = 'Dear ' + DATA.to + ',';
  $('#greetFull').textContent = greetText;
  var msgBody = $('#msgBody'), words = [];
  DATA.msg.split(/\n+/).forEach(function (par) {
    par = par.trim();
    if (!par) return;
    var p = document.createElement('p');
    var parts = par.split(/\s+/);
    parts.forEach(function (word, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = word;
      p.appendChild(s);
      words.push(s);
      if (i < parts.length - 1) p.appendChild(document.createTextNode(' '));
    });
    msgBody.appendChild(p);
  });

  /* ---------- Effects ---------- */
  Effects.stars($$('.stars'));
  Effects.Snow($('#snow'), { reduced: reduced });
  var confetti = Effects.Confetti($('#confetti'));

  /* ---------- Cover ---------- */
  var cover = $('#cover'), openBtn = $('#openBtn'), muteBtn = $('#muteBtn');
  var progress = $('.progress'), bar = $('.progress span');
  var opened = false;

  cover.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  cover.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });

  openBtn.addEventListener('click', function () {
    if (opened) return;
    opened = true;
    var playing = window.Music && Music.start();

    html.classList.add('is-open');
    html.classList.remove('is-locked');
    window.scrollTo(0, 0);
    cover.classList.add('is-opening');
    progress.classList.add('on');

    if (playing) {
      muteBtn.hidden = false;
      requestAnimationFrame(function () { muteBtn.classList.add('on'); });
    }
    if (hasGSAP) requestAnimationFrame(function () { ScrollTrigger.refresh(); });

    setTimeout(function () {
      cover.hidden = true;
      var s = $('#storyStart');
      if (s && s.focus) s.focus({ preventScroll: true });
    }, reduced ? 600 : 1350);
  });

  muteBtn.addEventListener('click', function () {
    var m = Music.toggle();
    muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', m ? 'Unmute music' : 'Mute music');
  });

  /* ---------- Progress bar ---------- */
  var ticking = false;
  function updateProgress() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });

  /* ---------- Letter typing (fires once) ---------- */
  var greetEl = $('.greet'), greetTyped = $('#greetTyped'), closeEl = $('#paperClose');
  var letterDone = false;
  function revealLetter() {
    if (letterDone) return;
    letterDone = true;
    if (reduced) {
      greetTyped.textContent = greetText;
      greetEl.classList.add('done');
      msgBody.classList.add('shown');
      closeEl.classList.add('shown');
      return;
    }
    var chars = Array.from(greetText), i = 0;
    (function type() {
      greetTyped.textContent = chars.slice(0, ++i).join('');
      if (i < chars.length) setTimeout(type, 55 + Math.random() * 65);
      else setTimeout(showBody, 380);
    })();
  }
  function showBody() {
    var step = Math.min(60, 4500 / Math.max(1, words.length));
    words.forEach(function (w, i) { w.style.transitionDelay = Math.round(i * step) + 'ms'; });
    msgBody.classList.add('shown');
    setTimeout(function () {
      greetEl.classList.add('done');
      closeEl.classList.add('shown');
    }, words.length * step + 500);
  }

  /* ---------- Ending ---------- */
  var ending = $('#ending'), endDone = false;
  function celebrate() {
    if (endDone) return;
    endDone = true;
    ending.classList.add('in');
    setTimeout(function () {
      var r = $('.end-name').getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (reduced) confetti.burst(x, y, 24, true);
      else {
        confetti.burst(x, y, window.innerWidth < 600 ? 90 : 140);
        setTimeout(function () { confetti.burst(x, y + 40, 40, true); }, 2400);
      }
    }, reduced ? 200 : 500);
  }
  ending.addEventListener('click', function (e) {
    if (!endDone || e.target.closest('button')) return;
    confetti.burst(e.clientX, e.clientY, reduced ? 12 : 36, true);
  });
  $('#againBtn').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { revealLetter(); obs.disconnect(); } });
    }, { rootMargin: '0px 0px -18% 0px' }).observe($('#paper'));
    new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { celebrate(); obs.disconnect(); } });
    }, { threshold: 0.4 }).observe(ending);
  } else {
    revealLetter(); celebrate();
  }

  /* ---------- Scroll scenes (GSAP + ScrollTrigger) ---------- */
  if (STATIC) return;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  function scene(sel, build) {
    var sc = $(sel), stage = $('.stage', sc);
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sc, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true }
    });
    build(tl, sc, stage);
    return tl;
  }
  function capIn(tl, e, at) { tl.fromTo(e, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power1.out' }, at); }
  function capOut(tl, e, at) { tl.to(e, { autoAlpha: 0, y: -14, duration: .9, ease: 'power1.in' }, at); }

  // Sky: moon rises from behind the hills, then dims for the letter
  gsap.fromTo('.moon-wrap', { y: function () { return window.innerHeight * .72; }, scale: .8 }, {
    y: 0, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#s-night', start: 'top top', endTrigger: '#s-village', end: 'top 25%', scrub: 1, invalidateOnRefresh: true }
  });
  gsap.fromTo('.moon-glow', { opacity: .35 }, {
    opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '#s-night', start: 'top top', endTrigger: '#s-village', end: 'top 25%', scrub: 1 }
  });
  gsap.to('.moon', { opacity: .6, ease: 'none', scrollTrigger: { trigger: '#s-env', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.fromTo('.warm', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#s-tree', start: 'top 60%', end: 'top top', scrub: true } });
  gsap.to('.hills', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: true } });

  // 1. Night
  scene('#s-night', function (tl, sc) {
    tl.to($('.hint', sc), { autoAlpha: 0, duration: 1 }, 0)
      .to($('.s1-title', sc), { autoAlpha: 0, y: -50, duration: 3.2, ease: 'power1.in' }, .4);
    capIn(tl, $('.cap', sc), 3.8);
    capOut(tl, $('.cap', sc), 9);
    tl.set({}, {}, 10);
  });

  // 2. Village
  scene('#s-village', function (tl, sc, stage) {
    var sleigh = $('.sleigh', sc);
    capIn(tl, $('.cap-a', sc), .2);
    tl.fromTo($('.village-wrap', sc), { yPercent: 10 }, { yPercent: 0, duration: 2.2, ease: 'power1.out' }, 0)
      .fromTo(village.lamps, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, stagger: .25 }, .6)
      .fromTo(village.wins, { autoAlpha: 0 }, { autoAlpha: 1, duration: .35, stagger: 4 / village.wins.length }, 1.1);
    capOut(tl, $('.cap-a', sc), 5);
    capIn(tl, $('.cap-b', sc), 5.9);
    tl.fromTo(sleigh, { x: function () { return -sleigh.offsetWidth - 30; } },
      { x: function () { return stage.offsetWidth + 40; }, duration: 4.2 }, 5.4)
      .fromTo(sleigh, { y: function () { return stage.offsetHeight * .42; }, rotation: -4 },
      { y: function () { return stage.offsetHeight * .1; }, rotation: -12, duration: 4.2, ease: 'sine.out' }, 5.4);
    capOut(tl, $('.cap-b', sc), 9.3);
  });

  // 3. Tree
  scene('#s-tree', function (tl, sc) {
    capIn(tl, $('.cap-a', sc), .2);
    tl.fromTo($('.tree-glow', sc), { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, duration: 3 }, 0)
      .fromTo($('.tree', sc), { y: 40 }, { y: 0, duration: 1.6, ease: 'power1.out' }, 0)
      .to($$('.garland', sc), { strokeDashoffset: 0, duration: 1.4, stagger: .5 }, 1)
      .fromTo(tree.lights, { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .3, stagger: .1 }, 1.5)
      .fromTo(tree.orns, { autoAlpha: 0, scale: 0, transformOrigin: '50% 0%' }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(2.2)', stagger: .24 }, 2.4);
    capOut(tl, $('.cap-a', sc), 5);
    tl.fromTo('#starGroup .star', { autoAlpha: 0, scale: 0, rotation: -144, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: 'back.out(1.8)' }, 6)
      .fromTo('#starGroup .star-glow', { autoAlpha: 0, scale: .2, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 1, ease: 'power2.out' }, 6.7)
      .fromTo(tree.presents, { y: -520, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease: 'bounce.out', stagger: .4 }, 7);
    capIn(tl, $('.cap-b', sc), 8.4);
    capOut(tl, $('.cap-b', sc), 10.6);
  });

  // 4. Envelope -> letter
  scene('#s-env', function (tl, sc, stage) {
    var wrap = $('#envWrap'), flap = $('#envFlap'), mini = $('#mini'), bot = $('#miniBot');
    var parts = [$('.env-back', wrap), $('.env-front', wrap), flap, $('#envSeal')];
    gsap.set(flap, { transformPerspective: 900, transformOrigin: '50% 0%' });
    gsap.set(bot, { rotationX: 180, transformPerspective: 1100, transformOrigin: '50% 0%' });
    gsap.set($('.mini-bot-front', bot), { autoAlpha: 0 });
    gsap.set($('.mini-back', bot), { autoAlpha: 1 });

    function targetY() {
      var EH = wrap.offsetHeight, SH = stage.offsetHeight;
      return SH * .45 - mini.offsetHeight / 2 - wrap.offsetTop - EH * .06;
    }

    capIn(tl, $('.cap-a', sc), 0);
    tl.fromTo(wrap, { y: 60, scale: .92 }, { y: 0, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
      .to('#envSeal', { scale: 1.12, duration: .6, ease: 'power1.out' }, 1.6)
      .to('.seal-l', { x: -30, y: 80, rotation: -42, autoAlpha: 0, duration: 1.3, ease: 'power1.in' }, 2.2)
      .to('.seal-r', { x: 30, y: 88, rotation: 38, autoAlpha: 0, duration: 1.3, ease: 'power1.in' }, 2.28);
    capOut(tl, $('.cap-a', sc), 3);
    tl.to(flap, { rotationX: 180, duration: 1.8, ease: 'power1.inOut' }, 3.1)
      .set($('.flap-in', flap), { opacity: 1 }, 4)
      .set(flap, { zIndex: 2 }, 4)
      .to(mini, { y: function () { return -wrap.offsetHeight * .82; }, duration: 2, ease: 'power1.inOut' }, 5)
      .set(mini, { zIndex: 7 }, 7)
      .to(parts, { y: function () { return stage.offsetHeight * .6; }, autoAlpha: 0, duration: 1.6, ease: 'power1.in', stagger: .04 }, 7.05)
      .to(mini, { y: targetY, duration: 2, ease: 'power1.inOut' }, 7.3)
      .to(bot, { rotationX: 0, duration: 2, ease: 'power1.inOut' }, 7.8)
      .set($('.mini-back', bot), { autoAlpha: 0 }, 8.8)
      .set($('.mini-bot-front', bot), { autoAlpha: 1 }, 8.8);
    capIn(tl, $('.cap-b', sc), 9.7);
    tl.to([mini, $('.cap-b', sc)], { autoAlpha: 0, y: '-=30', duration: 1, ease: 'power1.in' }, 11.3);
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
