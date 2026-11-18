/* 共用工具：畫布、箭頭、圖表、電力線追蹤、顯示/隱藏、選擇題核對 */
var U = (function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Heiti TC",system-ui,sans-serif';
  var SERIF = '"Times New Roman","Noto Serif TC",serif';

  /* 畫布：寬度跟著容器，高度 = 寬 × aspect（可限制最小/最大高度） */
  function makeCanvas(canvas, opts, draw) {
    var st = { w: 0, h: 0, dpr: 1, ctx: canvas.getContext('2d') };
    function resize() {
      var w = Math.round(canvas.getBoundingClientRect().width) || 600;
      var h = Math.round(Math.min(opts.maxH || 1e9, Math.max(opts.minH || 0, w * opts.aspect)));
      var dpr = Math.min(2.5, window.devicePixelRatio || 1);
      canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      st.w = w; st.h = h; st.dpr = dpr;
      st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (opts.onResize) opts.onResize(st);
      draw();
    }
    st.resize = resize;
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (Math.abs(Math.round(canvas.getBoundingClientRect().width) - st.w) > 0) resize();
      }).observe(canvas);
    } else window.addEventListener('resize', resize);
    resize();
    return st;
  }

  function arrow(ctx, x0, y0, x1, y1, color, w, o) {
    o = o || {};
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    if (L < 0.8) return;
    w = w || 2;
    var head = Math.min(o.head || (5 + w * 2.6), L * 0.7);
    var ux = dx / L, uy = dy / L;
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    if (o.dash) ctx.setLineDash(o.dash);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * head * 0.85, y1 - uy * head * 0.85); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * head - uy * head * 0.42, y1 - uy * head + ux * head * 0.42);
    ctx.lineTo(x1 - ux * head + uy * head * 0.42, y1 - uy * head - ux * head * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function text(ctx, s, x, y, o) {
    o = o || {};
    var font = (o.italic ? 'italic ' : '') + (o.bold ? '700 ' : '') + (o.size || 14) + 'px ' + (o.serif ? SERIF : SANS);
    ctx.save();
    ctx.font = font;
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'middle';
    if (o.halo !== false) {
      ctx.lineWidth = o.haloW || 4; ctx.strokeStyle = o.haloColor || 'rgba(251,250,246,.92)'; ctx.lineJoin = 'round';
      ctx.strokeText(s, x, y);
    }
    ctx.fillStyle = o.color || '#1d2632';
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  function charge(ctx, x, y, q, r, o) {
    o = o || {};
    var pos = q > 0;
    var c1 = pos ? '#f07b72' : '#6f9be8', c2 = pos ? '#cf3b35' : '#2c5fc8';
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.6, r * 0.18); ctx.lineCap = 'round';
    var s = r * 0.5;
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
    if (pos) { ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); }
    ctx.stroke();
    ctx.restore();
  }

  /* 小的 + / − 記號（感應電荷） */
  function sign(ctx, x, y, pos, s, color) {
    ctx.save();
    ctx.strokeStyle = color || (pos ? '#cf3b35' : '#2c5fc8'); ctx.lineWidth = Math.max(1.4, s * 0.32); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
    if (pos) { ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); }
    ctx.stroke(); ctx.restore();
  }

  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function fixed(v, d) {
    if (!isFinite(v)) return '—';
    var s = v.toFixed(d == null ? 3 : d);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    return s.replace('-', '−');
  }
  function sci(v, sig) {
    if (!isFinite(v)) return '—';
    if (v === 0) return '0';
    sig = sig || 3;
    var e = Math.floor(Math.log10(Math.abs(v)));
    var m = v / Math.pow(10, e);
    var ms = m.toFixed(sig - 1);
    if (Math.abs(parseFloat(ms)) >= 10) { e += 1; ms = (v / Math.pow(10, e)).toFixed(sig - 1); }
    if (e === 0) return ms.replace('-', '−');
    return ms.replace('-', '−') + ' × 10' + String(e).split('').map(function (c) { return SUP[c]; }).join('');
  }
  function num(v, sig) { // 自動：太大太小用科學記號
    var a = Math.abs(v);
    if (a !== 0 && (a >= 1e4 || a < 1e-2)) return sci(v, sig || 3);
    return fixed(v, sig == null ? 3 : sig);
  }

  function niceStep(range, n) {
    var raw = range / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }

  /* 折線圖 */
  function plot(ctx, W, H, o) {
    var pad = o.pad || { l: 46, r: 12, t: 14, b: 34 };
    var x0 = pad.l, x1 = W - pad.r, y0 = pad.t, y1 = H - pad.b;
    var X = function (x) { return x0 + (x - o.xmin) / (o.xmax - o.xmin) * (x1 - x0); };
    var Y = function (y) { return y1 - (y - o.ymin) / (o.ymax - o.ymin) * (y1 - y0); };
    var Xi = function (px) { return o.xmin + (px - x0) / (x1 - x0) * (o.xmax - o.xmin); };
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    (o.shade || []).forEach(function (s) {
      ctx.fillStyle = s.color; ctx.fillRect(X(Math.max(s.x0, o.xmin)), y0, X(Math.min(s.x1, o.xmax)) - X(Math.max(s.x0, o.xmin)), y1 - y0);
      if (s.label) text(ctx, s.label, (X(Math.max(s.x0, o.xmin)) + X(Math.min(s.x1, o.xmax))) / 2, y0 + 9, { size: 11, align: 'center', color: '#6b7380', halo: false });
    });
    // 格線與刻度
    var xs = o.xstep || niceStep(o.xmax - o.xmin, 6), ys = o.ystep || niceStep(o.ymax - o.ymin, 4);
    ctx.lineWidth = 1; ctx.strokeStyle = '#eee8dc';
    ctx.font = '11.5px ' + SANS; ctx.fillStyle = '#6b7380';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var xv = Math.ceil(o.xmin / xs - 1e-9) * xs; xv <= o.xmax + 1e-9; xv += xs) {
      ctx.beginPath(); ctx.moveTo(X(xv), y0); ctx.lineTo(X(xv), y1); ctx.stroke();
      ctx.fillText(o.xfmt ? o.xfmt(xv) : fixed(xv, xs < 1 ? (xs < 0.1 ? 2 : 1) : 0), X(xv), y1 + 4);
    }
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var yv = Math.ceil(o.ymin / ys - 1e-9) * ys; yv <= o.ymax + 1e-9; yv += ys) {
      ctx.beginPath(); ctx.moveTo(x0, Y(yv)); ctx.lineTo(x1, Y(yv)); ctx.stroke();
      ctx.fillText(o.yfmt ? o.yfmt(yv) : fixed(yv, ys < 1 ? (ys < 0.1 ? 2 : 1) : 0), x0 - 5, Y(yv));
    }
    ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
    if (o.ymin < 0 && o.ymax > 0) { ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x1, Y(0)); ctx.stroke(); }
    if (o.xlabel) text(ctx, o.xlabel, x1, y1 + 24, { size: 12, align: 'right', color: '#5b6674', halo: false });
    if (o.ylabel) text(ctx, o.ylabel, x0 + 4, y0 + 2, { size: 12, align: 'left', color: '#5b6674', base: 'top' });
    (o.vlines || []).forEach(function (v) {
      if (v.x < o.xmin || v.x > o.xmax) return;
      ctx.strokeStyle = v.color || '#9aa1aa'; ctx.lineWidth = v.w || 1; ctx.setLineDash(v.dash || [4, 4]);
      ctx.beginPath(); ctx.moveTo(X(v.x), y0); ctx.lineTo(X(v.x), y1); ctx.stroke(); ctx.setLineDash([]);
      if (v.label) text(ctx, v.label, X(v.x) + 4, y0 + 10, { size: 11.5, color: v.color || '#5b6674' });
    });
    ctx.beginPath(); ctx.rect(x0, y0 - 2, x1 - x0, y1 - y0 + 4); ctx.clip();
    (o.curves || []).forEach(function (c) {
      ctx.strokeStyle = c.color; ctx.lineWidth = c.w || 2; ctx.setLineDash(c.dash || []);
      ctx.beginPath();
      var n = c.n || 400, pen = false, xa = c.x0 != null ? Math.max(c.x0, o.xmin) : o.xmin, xb = c.x1 != null ? Math.min(c.x1, o.xmax) : o.xmax;
      for (var i = 0; i <= n; i++) {
        var xv = xa + (xb - xa) * i / n, yv = c.f(xv);
        if (!isFinite(yv)) { pen = false; continue; }
        yv = Math.max(o.ymin - (o.ymax - o.ymin), Math.min(o.ymax + (o.ymax - o.ymin), yv));
        if (pen) ctx.lineTo(X(xv), Y(yv)); else { ctx.moveTo(X(xv), Y(yv)); pen = true; }
      }
      ctx.stroke(); ctx.setLineDash([]);
    });
    (o.segs || []).forEach(function (s) {
      ctx.strokeStyle = s.color; ctx.lineWidth = s.w || 2; ctx.setLineDash(s.dash || []);
      ctx.beginPath(); s.pts.forEach(function (p, i) { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); }); ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.restore();
    (o.marks || []).forEach(function (m) {
      if (m.x < o.xmin || m.x > o.xmax || !isFinite(m.y)) return;
      var yy = Math.max(y0, Math.min(y1, Y(m.y)));
      if (m.guide) {
        ctx.save(); ctx.strokeStyle = m.color; ctx.globalAlpha = 0.45; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(X(m.x), y1); ctx.lineTo(X(m.x), yy); ctx.lineTo(x0, yy); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = m.fill || m.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(m.x), yy, m.r || 5, 0, 7); ctx.fill(); ctx.stroke();
      if (m.label) text(ctx, m.label, X(m.x) + (m.dx || 8), yy + (m.dy || -10), { size: 12, color: m.color, bold: true, align: m.align || 'left' });
    });
    return { X: X, Y: Y, Xi: Xi, x0: x0, x1: x1, y0: y0, y1: y1 };
  }

  /* 電力線追蹤：E(x,y) 回傳 [Ex,Ey]；sgn=+1 順著電場，−1 逆著電場；stop(x,y) 回傳結束原因 */
  function trace(E, x, y, sgn, o) {
    var pts = [[x, y]], h = o.h || 0.02, max = o.max || 1500;
    function dir(px, py) {
      var e = E(px, py), m = Math.hypot(e[0], e[1]);
      if (!(m > 1e-14)) return null;
      return [sgn * e[0] / m, sgn * e[1] / m];
    }
    for (var i = 0; i < max; i++) {
      var d1 = dir(x, y); if (!d1) return { pts: pts, end: 'null' };
      var d2 = dir(x + 0.5 * h * d1[0], y + 0.5 * h * d1[1]); if (!d2) return { pts: pts, end: 'null' };
      x += h * d2[0]; y += h * d2[1];
      pts.push([x, y]);
      var s = o.stop(x, y, pts.length);
      if (s) return { pts: pts, end: s };
    }
    return { pts: pts, end: 'max' };
  }

  /* 畫一條電力線（已轉成螢幕座標的點），中段加箭頭 */
  function drawLine(ctx, sp, color, w, arrows) {
    if (sp.length < 2) return;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]);
    for (var i = 1; i < sp.length; i++) ctx.lineTo(sp[i][0], sp[i][1]);
    ctx.stroke();
    // 依弧長放箭頭
    var len = 0, seg = [];
    for (i = 1; i < sp.length; i++) { var l = Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]); seg.push(l); len += l; }
    var marks = arrows || [0.5];
    ctx.fillStyle = color;
    marks.forEach(function (fr) {
      var target = len * fr, acc = 0;
      for (var j = 1; j < sp.length; j++) {
        if (acc + seg[j - 1] >= target) {
          var t = (target - acc) / (seg[j - 1] || 1);
          var px = sp[j - 1][0] + t * (sp[j][0] - sp[j - 1][0]), py = sp[j - 1][1] + t * (sp[j][1] - sp[j - 1][1]);
          var dx = sp[j][0] - sp[j - 1][0], dy = sp[j][1] - sp[j - 1][1], m = Math.hypot(dx, dy) || 1;
          dx /= m; dy /= m; var s = 5.5;
          ctx.beginPath(); ctx.moveTo(px + dx * s, py + dy * s);
          ctx.lineTo(px - dx * s - dy * s * 0.6, py - dy * s + dx * s * 0.6);
          ctx.lineTo(px - dx * s + dy * s * 0.6, py - dy * s - dx * s * 0.6);
          ctx.closePath(); ctx.fill();
          break;
        }
        acc += seg[j - 1];
      }
    });
    ctx.restore();
  }

  /* 指標拖曳 */
  function pointer(canvas, h) {
    var active = false;
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    canvas.addEventListener('pointerdown', function (e) {
      var p = pos(e);
      if (h.down && h.down(p.x, p.y, e)) { active = true; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = pos(e);
      if (active) { h.move(p.x, p.y, e); e.preventDefault(); }
      else if (h.hover) canvas.style.cursor = h.hover(p.x, p.y) || 'default';
    });
    function end() { if (active) { active = false; if (h.up) h.up(); } }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  /* 動畫：dur 毫秒，step(u) 0→1 */
  function animate(dur, step, done) {
    var stopped = false, id = 0;
    if (reduce) { step(1); if (done) done(); return { stop: function () {} }; }
    var t0 = performance.now();
    function f(t) {
      if (stopped) return;
      var u = Math.min(1, (t - t0) / dur);
      step(u);
      if (u < 1) id = requestAnimationFrame(f); else if (done) done();
    }
    id = requestAnimationFrame(f);
    return { stop: function () { stopped = true; cancelAnimationFrame(id); } };
  }

  /* 顯示／隱藏按鈕 */
  function setupReveal() {
    $$('[data-toggle]').forEach(function (b) {
      var t = document.getElementById(b.getAttribute('data-toggle'));
      if (!t) return;
      b.setAttribute('aria-controls', t.id);
      b.setAttribute('aria-expanded', String(!t.hidden));
      b.addEventListener('click', function () {
        var open = t.hidden;
        t.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        if (open && b.getAttribute('data-noscroll') == null) {
          var r = t.getBoundingClientRect();
          if (r.top > window.innerHeight * 0.75 || r.top < 0) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
  }

  /* 逐步提示 */
  function setupHints() {
    $$('.guide').forEach(function (g) {
      var items = $$('ol.hints>li', g), next = $('.next-hint', g), all = $('.all-hints', g), reset = $('.reset-hints', g);
      var shown = 0;
      function upd() {
        items.forEach(function (li, i) { li.hidden = i >= shown; });
        if (next) {
          next.disabled = shown >= items.length;
          next.textContent = shown >= items.length ? '提示已全部顯示' : (shown === 0 ? '顯示第 1 個提示' : '下一個提示（' + (shown + 1) + '/' + items.length + '）');
        }
      }
      if (next) next.addEventListener('click', function () { shown = Math.min(items.length, shown + 1); upd(); });
      if (all) all.addEventListener('click', function () { shown = items.length; upd(); });
      if (reset) reset.addEventListener('click', function () { shown = 0; upd(); });
      upd();
    });
  }

  /* 選擇題：.choices[data-ans="E"] 內的 .opt[data-k][data-why] */
  function setupChoices() {
    $$('.choices').forEach(function (g) {
      var ans = (g.getAttribute('data-ans') || '').split(','), fb = document.getElementById(g.getAttribute('data-fb'));
      var multi = g.hasAttribute('data-multi');
      $$('.opt', g).forEach(function (o) {
        o.addEventListener('click', function () {
          var k = o.getAttribute('data-k'), ok = ans.indexOf(k) >= 0;
          if (!multi) $$('.opt', g).forEach(function (x) { x.classList.remove('wrong', 'right'); });
          else o.classList.remove('wrong', 'right');
          o.classList.add(ok ? 'right' : 'wrong');
          if (fb) {
            fb.className = 'fb ' + (ok ? 'ok' : 'no');
            fb.innerHTML = (ok ? '✔ ' : '✘ ') + (o.getAttribute('data-why') || (ok ? '答對了！' : '再想想，可以先打開「引導提示」。'));
          }
        });
      });
    });
    $$('.check-fill').forEach(function (b) {
      var box = document.getElementById(b.getAttribute('data-for'));
      var fb = document.getElementById(b.getAttribute('data-fb'));
      b.addEventListener('click', function () {
        var sel = $$('select', box), right = 0, empty = 0;
        sel.forEach(function (s) {
          s.classList.remove('right', 'wrong');
          if (!s.value) { empty++; return; }
          var ok = s.value === s.getAttribute('data-ans');
          s.classList.add(ok ? 'right' : 'wrong'); if (ok) right++;
        });
        if (fb) {
          var all = right === sel.length;
          fb.className = 'fb ' + (all ? 'ok' : 'no');
          fb.textContent = all ? '✔ 全部正確！' : ('答對 ' + right + ' / ' + sel.length + (empty ? '（還有 ' + empty + ' 格沒選）' : '') + '，紅框的再想想。');
        }
      });
    });
  }

  /* 示範按鈕：[data-demo] 呼叫 fn(name)，並把模擬區捲到可見處 */
  function setupDemos(fn, lab) {
    $$('[data-demo]').forEach(function (b) {
      b.addEventListener('click', function () {
        fn(b.getAttribute('data-demo'), b);
        if (lab) {
          var r = lab.getBoundingClientRect();
          if (r.top < -40 || r.top > window.innerHeight * 0.6) lab.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
  }

  function seg(container, onChange) {
    var bs = $$('button', container);
    bs.forEach(function (b) {
      b.addEventListener('click', function () { set(b.getAttribute('data-v')); onChange(b.getAttribute('data-v')); });
    });
    function set(v) { bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === String(v))); }); }
    return { set: set };
  }

  return {
    $: $, $$: $$, reduce: reduce, SANS: SANS, SERIF: SERIF,
    makeCanvas: makeCanvas, arrow: arrow, text: text, charge: charge, sign: sign,
    fixed: fixed, sci: sci, num: num, niceStep: niceStep, plot: plot, trace: trace, drawLine: drawLine,
    pointer: pointer, animate: animate, setupReveal: setupReveal, setupHints: setupHints,
    setupChoices: setupChoices, setupDemos: setupDemos, seg: seg
  };
})();
