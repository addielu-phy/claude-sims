/* 共用工具：畫布、箭頭、圖表、滑輪/木塊/繩子繪圖、模擬時間軸、顯示/隱藏、選擇題核對 */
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

  /* 文字：支援下標寫法 m_A、x_{AB}（o.raw 時不解析） */
  function text(ctx, s, x, y, o) {
    o = o || {};
    var size = o.size || 14;
    var mk = function (sz) { return (o.italic ? 'italic ' : '') + (o.bold ? '700 ' : '') + sz + 'px ' + (o.serif ? SERIF : SANS); };
    ctx.save();
    ctx.textBaseline = o.base || 'middle';
    var segs = [];
    if (!o.raw && s.indexOf('_') >= 0) {
      var re = /_\{([^}]*)\}|_(\S)/g, last = 0, m;
      while ((m = re.exec(s))) { if (m.index > last) segs.push({ t: s.slice(last, m.index) }); segs.push({ t: m[1] != null ? m[1] : m[2], sub: true }); last = re.lastIndex; }
      if (last < s.length) segs.push({ t: s.slice(last) });
    } else segs.push({ t: s });
    var total = 0;
    segs.forEach(function (g) { ctx.font = mk(g.sub ? Math.round(size * 0.72) : size); g.w = ctx.measureText(g.t).width; total += g.w; });
    var al = o.align || 'left', cx = al === 'center' ? x - total / 2 : al === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    segs.forEach(function (g) {
      ctx.font = mk(g.sub ? Math.round(size * 0.72) : size);
      var yy = g.sub ? y + size * 0.28 : y;
      if (o.halo !== false) { ctx.lineWidth = o.haloW || 4; ctx.strokeStyle = o.haloColor || 'rgba(251,250,246,.92)'; ctx.lineJoin = 'round'; ctx.strokeText(g.t, cx, yy); }
      ctx.fillStyle = o.color || '#1d2632'; ctx.fillText(g.t, cx, yy);
      cx += g.w;
    });
    ctx.restore();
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

  /* 選擇題：.choices[data-ans="A,C"] 內的 .opt[data-k][data-why]
     單選（預設）：點了立刻核對。多選（data-multi）：點選/取消，再按 .check-multi 一起核對。 */
  function setupChoices() {
    $$('.choices').forEach(function (g) {
      var ans = (g.getAttribute('data-ans') || '').split(','), fb = document.getElementById(g.getAttribute('data-fb'));
      var multi = g.hasAttribute('data-multi');
      var opts = $$('.opt', g);
      opts.forEach(function (o) {
        o.setAttribute('type', 'button');
        o.addEventListener('click', function () {
          var k = o.getAttribute('data-k'), ok = ans.indexOf(k) >= 0;
          if (multi) {
            opts.forEach(function (x) { x.classList.remove('wrong', 'right', 'miss'); });
            o.classList.toggle('sel');
            o.setAttribute('aria-pressed', String(o.classList.contains('sel')));
            if (fb) { fb.className = 'fb'; fb.innerHTML = ''; }
            return;
          }
          opts.forEach(function (x) { x.classList.remove('wrong', 'right'); });
          o.classList.add(ok ? 'right' : 'wrong');
          if (fb) {
            fb.className = 'fb ' + (ok ? 'ok' : 'no');
            fb.innerHTML = (ok ? '✔ ' : '✘ ') + (o.getAttribute('data-why') || (ok ? '答對了！' : '再想想，可以先打開「引導提示」。'));
          }
        });
      });
      if (!multi) return;
      var chk = document.querySelector('.check-multi[data-for="' + g.id + '"]');
      var clr = document.querySelector('.clear-multi[data-for="' + g.id + '"]');
      if (chk) chk.addEventListener('click', function () {
        var nSel = 0, nRight = 0, items = [];
        opts.forEach(function (o) {
          var k = o.getAttribute('data-k'), isAns = ans.indexOf(k) >= 0, sel = o.classList.contains('sel');
          o.classList.remove('wrong', 'right', 'miss');
          if (sel) nSel++;
          if (sel && isAns) { o.classList.add('right'); nRight++; }
          else if (sel && !isAns) o.classList.add('wrong');
          else if (!sel && isAns) o.classList.add('miss');
          else nRight++;
          items.push({ k: k, ok: sel === isAns, isAns: isAns, sel: sel, why: o.getAttribute('data-why') || '' });
        });
        if (!fb) return;
        if (!nSel) { fb.className = 'fb no'; fb.textContent = '請先點選你認為正確的選項（可複選），再按「核對」。'; return; }
        var all = nRight === opts.length;
        fb.className = 'fb ' + (all ? 'ok' : 'no');
        fb.innerHTML = (all ? '✔ 全部正確！每個選項的理由：' : '✘ 還沒全對：綠色＝選對，紅色＝不該選，虛線框＝漏選。看看每個選項的理由：') +
          '<ul class="whylist">' + items.map(function (it) {
            return '<li class="' + (it.ok ? 'ok' : 'no') + '">(' + it.k + ') ' + (it.isAns ? '正確。' : '錯誤。') + it.why + '</li>';
          }).join('') + '</ul>';
      });
      if (clr) clr.addEventListener('click', function () {
        opts.forEach(function (o) { o.classList.remove('wrong', 'right', 'miss', 'sel'); o.setAttribute('aria-pressed', 'false'); });
        if (fb) { fb.className = 'fb'; fb.innerHTML = ''; }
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


  /* ---------- 滑輪、木塊、繩子、支架 ---------- */
  function rrect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  /* 滑輪：圓心 (x,y)、半徑 r；o.rot 轉角（弧度），o.fixed 畫成定滑輪顏色 */
  function pulley(ctx, x, y, r, o) {
    o = o || {};
    ctx.save();
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, o.light || '#eef1f5'); g.addColorStop(1, o.dark || '#98a3b1');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#56606d'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,70,80,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.stroke();
    var rot = o.rot || 0;
    ctx.strokeStyle = '#6d7683'; ctx.lineWidth = Math.max(1.2, r * 0.1); ctx.lineCap = 'round';
    for (var k = 0; k < 3; k++) {
      var a = rot + k * 2 * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22); ctx.lineTo(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74); ctx.stroke();
    }
    ctx.fillStyle = '#3d4652'; ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, r * 0.17), 0, 7); ctx.fill();
    ctx.restore();
  }
  /* 木塊：中心 (cx,cy)；o.ang 旋轉、o.color、o.label（斜體）、o.sub（小字） */
  function block(ctx, cx, cy, w, h, o) {
    o = o || {};
    ctx.save(); ctx.translate(cx, cy); if (o.ang) ctx.rotate(o.ang);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (!o.textOnly) {
      ctx.fillStyle = o.color || '#d9622b'; rrect(ctx, -w / 2, -h / 2, w, h, Math.min(5, h * 0.18)); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.2)'; rrect(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h * 0.3, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.38)'; ctx.lineWidth = 1.2; rrect(ctx, -w / 2, -h / 2, w, h, Math.min(5, h * 0.18)); ctx.stroke();
    }
    if (o.noText) { ctx.restore(); return; }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (o.textOnly) { ctx.lineWidth = 3; ctx.strokeStyle = o.color || '#d9622b'; ctx.lineJoin = 'round'; }
    if (o.label) { ctx.font = (o.roman ? '700 ' : 'italic 700 ') + (o.fs || Math.max(11, Math.min(19, h * 0.46))) + 'px ' + (o.roman ? SANS : SERIF); if (o.textOnly) ctx.strokeText(o.label, 0, o.sub ? -h * 0.16 : 1); ctx.fillText(o.label, 0, o.sub ? -h * 0.16 : 1); }
    if (o.sub) { ctx.font = (o.fs2 || Math.max(10, Math.min(12.5, h * 0.27))) + 'px ' + SANS; if (o.textOnly) ctx.strokeText(o.sub, 0, h * 0.25); ctx.fillText(o.sub, 0, h * 0.25); }
    ctx.restore();
  }
  /* 水平面（地面/桌面/天花板）：side = 'down' 斜線畫在下方，'up' 畫在上方 */
  function hatch(ctx, x0, x1, y, side, o) {
    o = o || {};
    ctx.save(); ctx.strokeStyle = o.color || '#5b6674'; ctx.lineWidth = o.w || 1.8;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.lineWidth = 1; var d = side === 'up' ? -1 : 1, L = o.L || 8, off = o.offset || 0;
    ctx.beginPath();
    var st = 9, start = x0 + ((off % st) + st) % st;
    for (var x = start; x < x1 + L; x += st) {
      var xa = x, xb = x - L * 0.75;
      if (xb < x0) { continue; }
      if (xa > x1) continue;
      ctx.moveTo(xa, y); ctx.lineTo(xb, y + d * L);
    }
    ctx.stroke(); ctx.restore();
  }
  function ropeStyle(ctx, o) { o = o || {}; ctx.strokeStyle = o.color || '#7a5a33'; ctx.lineWidth = o.w || 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.dash) ctx.setLineDash(o.dash); else ctx.setLineDash([]); }
  function line(ctx, x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  /* 力向量（從 (x,y) 出發，長度 (dx,dy) 像素），附標籤 */
  function force(ctx, x, y, dx, dy, color, label, o) {
    o = o || {};
    var L = Math.hypot(dx, dy);
    if (L < 2) return;
    arrow(ctx, x, y, x + dx, y + dy, color, o.w || 2.4, { dash: o.dash });
    if (label) {
      var ux = dx / L, uy = dy / L, px = -uy, py = ux, side = o.side || 1;
      var lx = x + dx + ux * 10 + px * (o.off != null ? o.off : 0) * side, ly = y + dy + uy * 10 + py * (o.off != null ? o.off : 0) * side;
      if (o.at === 'mid') { lx = x + dx * 0.55 + px * 12 * side; ly = y + dy * 0.55 + py * 12 * side; }
      text(ctx, label, lx, ly, { size: o.size || 13, color: color, bold: true, align: 'center', serif: o.serif !== false, italic: o.italic !== false });
    }
  }
  /* 尺寸標示：兩點間雙箭頭＋文字 */
  function dim(ctx, x0, y0, x1, y1, label, o) {
    o = o || {};
    var c = o.color || '#5b6674';
    ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.setLineDash(o.dash || []);
    line(ctx, x0, y0, x1, y1); ctx.setLineDash([]);
    var L = Math.hypot(x1 - x0, y1 - y0); if (L < 6) { ctx.restore(); return; }
    var ux = (x1 - x0) / L, uy = (y1 - y0) / L, s = 5;
    ctx.fillStyle = c;
    [[x0, y0, -1], [x1, y1, 1]].forEach(function (p) {
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - p[2] * ux * s * 1.6 - uy * s * 0.6, p[1] - p[2] * uy * s * 1.6 + ux * s * 0.6);
      ctx.lineTo(p[0] - p[2] * ux * s * 1.6 + uy * s * 0.6, p[1] - p[2] * uy * s * 1.6 - ux * s * 0.6); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    if (label) text(ctx, label, (x0 + x1) / 2 + (o.dx || 0), (y0 + y1) / 2 + (o.dy || 0), { size: o.size || 13, color: c, serif: o.serif !== false, italic: o.italic !== false, align: o.align || 'center' });
  }

  /* ---------- 數字 ---------- */
  function frac(x, maxDen) {
    maxDen = maxDen || 60;
    if (!isFinite(x)) return null;
    var sgn = x < 0 ? -1 : 1; x = Math.abs(x);
    for (var d = 1; d <= maxDen; d++) { var n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-7 * Math.max(1, x)) return { n: sgn * n, d: d }; }
    return null;
  }
  /* x 以 g 為單位 → 「9/17 g」；無簡單分數時用小數 */
  function gtxt(x, unit) {
    unit = unit == null ? 'g' : unit;
    var f = frac(x, 60);
    if (!f) return fixed(x, 3) + ' ' + unit;
    if (f.n === 0) return '0';
    if (f.d === 1) return (f.n === 1 ? '' : f.n === -1 ? '−' : String(f.n).replace('-', '−') + ' ') + unit;
    return String(f.n).replace('-', '−') + '/' + f.d + ' ' + unit;
  }

  /* ---------- 模擬時間軸 ---------- */
  function runner(o) {
    var st = { t: 0, playing: false, speed: o.speed || 1, raf: 0, last: 0 };
    function T() { var v = o.tEnd(); return isFinite(v) && v > 0 ? v : 1e-6; }
    function upd() {
      if (o.scrub) { o.scrub.max = 1000; o.scrub.value = String(Math.round(Math.min(1, st.t / T()) * 1000)); }
      if (o.tlab) o.tlab.textContent = 't = ' + fixed(st.t, 2) + ' s';
      if (o.playBtn) o.playBtn.textContent = st.playing ? '⏸ 暫停' : (st.t >= T() - 1e-9 && st.t > 0 ? '↻ 重播' : '▶ 播放');
      o.render(st.t);
    }
    function frame(now) {
      if (!st.playing) return;
      var dt = Math.min(0.05, Math.max(0, (now - st.last) / 1000)); st.last = now;
      st.t += dt * st.speed;
      if (st.t >= T()) { st.t = T(); st.playing = false; }
      upd();
      if (st.playing) st.raf = requestAnimationFrame(frame); else if (o.onEnd) o.onEnd();
    }
    function play() { if (st.t >= T() - 1e-9) st.t = 0; st.playing = true; st.last = performance.now(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(frame); upd(); }
    function pause() { st.playing = false; cancelAnimationFrame(st.raf); upd(); }
    function reset() { st.playing = false; cancelAnimationFrame(st.raf); st.t = 0; upd(); }
    function set(t) { st.t = Math.max(0, Math.min(T(), t)); upd(); }
    if (o.playBtn) o.playBtn.addEventListener('click', function () { if (st.playing) pause(); else play(); });
    if (o.resetBtn) o.resetBtn.addEventListener('click', reset);
    if (o.scrub) o.scrub.addEventListener('input', function () { st.playing = false; cancelAnimationFrame(st.raf); set(o.scrub.value / 1000 * T()); });
    var sp = null;
    if (o.speedSeg) { sp = seg(o.speedSeg, function (v) { st.speed = parseFloat(v); }); sp.set(String(st.speed)); }
    return {
      play: play, pause: pause, reset: reset, set: set, upd: upd,
      t: function () { return st.t; }, playing: function () { return st.playing; },
      setSpeed: function (v) { st.speed = v; if (sp) sp.set(String(v)); }
    };
  }

  /* 畫面頂端保留給 HUD 的高度（手機版 HUD 移到畫布下方，不必保留） */
  function hudPad(n) { return window.innerWidth <= 620 ? 8 : n; }

  /* ---------- 數據列 ---------- */
  function readout(el, items, showSecret) {
    el.innerHTML = items.map(function (it) {
      var hide = it.secret && !showSecret;
      return '<div class="rd' + (it.hl ? ' hl' : '') + (hide ? ' secret' : '') + '">' + it.k + '<b>' + (hide ? '？（先自己算）' : it.v) + '</b></div>';
    }).join('');
  }

  return {
    $: $, $$: $$, reduce: reduce, SANS: SANS, SERIF: SERIF,
    makeCanvas: makeCanvas, arrow: arrow, text: text,
    fixed: fixed, sci: sci, num: num, niceStep: niceStep, plot: plot,
    pointer: pointer, animate: animate, setupReveal: setupReveal, setupHints: setupHints,
    rrect: rrect, pulley: pulley, block: block, hatch: hatch, ropeStyle: ropeStyle, line: line, force: force, dim: dim,
    frac: frac, gtxt: gtxt, runner: runner, readout: readout, hudPad: hudPad,
    setupChoices: setupChoices, setupDemos: setupDemos, seg: seg
  };
})();
