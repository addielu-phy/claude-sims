/* 動態講義引擎：每張圖是一個 canvas，座標系＝原圖裁切像素（216 dpi，1pt = 3px） */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const ph = (t, a, b) => clamp((t - a) / (b - a));
  const eph = (t, a, b) => ease(ph(t, a, b));
  const pp = (t, T) => { const u = ((t % T) + T) % T / T; return u < 0.5 ? u * 2 : 2 - u * 2; };
  const deg = d => d * Math.PI / 180;
  const fmt = (v, n = 0) => { const s = v.toFixed(n); return s === '-0' ? '0' : s; };
  window.U = { TAU, clamp, lerp, ease, ph, eph, pp, deg, fmt };

  const FONT = '"Microsoft JhengHei","PingFang TC","Noto Sans TC","Heiti TC",sans-serif';
  const SERIF = '"Times New Roman","PMingLiU","Noto Serif TC",serif';
  const IS = { blue: (r, g, b) => b > 140 && r < 110 && b - r > 60, red: (r, g, b) => r > 170 && g < 110 && b < 110, dark: (r, g, b) => r < 90 && g < 90 && b < 90 };
  window.IS = IS;
  const COL = { blue: '#1d7fe3', red: '#e5322b', green: '#2a9d3c', orange: '#f08a00', purple: '#8e44ad', ink: '#222', gray: '#777', ke: '#e5322b', pe: '#1d7fe3', el: '#2a9d3c', heat: '#f08a00' };

  class Gfx {
    constructor(cv, img) { this.cv = cv; this.c = cv.getContext('2d'); this.img = img; this.W = cv.width; this.H = cv.height; this.COL = COL; }
    base() { this.c.drawImage(this.img, 0, 0); }
    fill(col = '#fff') { this.c.fillStyle = col; this.c.fillRect(0, 0, this.W, this.H); }
    erase(x, y, w, h, col = '#fff') { this.c.fillStyle = col; this.c.fillRect(x, y, w, h); }
    erasePoly(p, col = '#fff') { const c = this.c; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = col; c.fill(); }
    /* 搬動原圖中矩形區塊：src(x,y,w,h) 平移 dx,dy；可繞 (px,py)（原圖座標）旋轉 rot、縮放 s */
    mv(x, y, w, h, dx = 0, dy = 0, o = {}) {
      const c = this.c, px = o.px ?? x + w / 2, py = o.py ?? y + h / 2;
      c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
      c.translate(px + dx, py + dy); if (o.rot) c.rotate(o.rot); if (o.s) c.scale(o.s, o.sy ?? o.s);
      c.drawImage(this.img, x, y, w, h, x - px, y - py, w, h); c.restore();
    }
    /* 搬動原圖中多邊形區塊 */
    piece(pts, dx = 0, dy = 0, o = {}) {
      const c = this.c; let px = o.px, py = o.py;
      if (px == null) { px = pts.reduce((s, q) => s + q[0], 0) / pts.length; py = pts.reduce((s, q) => s + q[1], 0) / pts.length; }
      c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
      c.translate(px + dx, py + dy); if (o.rot) c.rotate(o.rot); if (o.s) c.scale(o.s, o.sy ?? o.s); c.translate(-px, -py);
      c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
      c.drawImage(this.img, 0, 0); c.restore();
    }
    /* 以變換繪製任意內容 */
    tf(px, py, rot, fn, dx = 0, dy = 0) { const c = this.c; c.save(); c.translate(px + dx, py + dy); c.rotate(rot || 0); c.translate(-px, -py); fn(); c.restore(); }
    alpha(a, fn) { const c = this.c; c.save(); c.globalAlpha *= a; fn(); c.restore(); }
    clipRect(x, y, w, h, fn) { const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); }
    line(x1, y1, x2, y2, o = {}) {
      const c = this.c; c.save(); c.strokeStyle = o.c || COL.ink; c.lineWidth = o.w || 3; c.lineCap = o.cap || 'round';
      if (o.dash) c.setLineDash(o.dash); if (o.alpha != null) c.globalAlpha = o.alpha;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
    }
    path(p, o = {}) {
      if (!p || p.length < 2) return; const c = this.c; c.save(); c.strokeStyle = o.c || COL.ink; c.lineWidth = o.w || 3; c.lineJoin = 'round'; c.lineCap = 'round';
      if (o.dash) c.setLineDash(o.dash); if (o.alpha != null) c.globalAlpha = o.alpha;
      c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (o.close) c.closePath();
      if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.c !== 'none') c.stroke(); c.restore();
    }
    arrow(x1, y1, x2, y2, o = {}) {
      const c = this.c, w = o.w || 5, L = Math.hypot(x2 - x1, y2 - y1); if (L < 0.5) return;
      const hl = Math.min(o.head || (w * 3 + 10), L), hw = o.hw || (hl * 0.55), a = Math.atan2(y2 - y1, x2 - x1);
      c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.strokeStyle = c.fillStyle = o.c || COL.blue; c.lineWidth = w; c.lineCap = 'butt';
      if (o.dash) c.setLineDash(o.dash);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * hl * 0.8, y2 - Math.sin(a) * hl * 0.8); c.stroke(); c.setLineDash([]);
      c.translate(x2, y2); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-hl, hw); c.lineTo(-hl * 0.8, 0); c.lineTo(-hl, -hw); c.closePath(); c.fill();
      if (o.both) { c.rotate(Math.PI); c.translate(L, 0); c.beginPath(); c.moveTo(0, 0); c.lineTo(-hl, hw); c.lineTo(-hl * 0.8, 0); c.lineTo(-hl, -hw); c.closePath(); c.fill(); }
      c.restore();
    }
    /* 以角度與長度畫箭頭 */
    arrowA(x, y, ang, len, o = {}) { this.arrow(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, o); }
    /* 圓弧箭頭（轉動方向） */
    arcArrow(cx, cy, r, a0, a1, o = {}) {
      const c = this.c, w = o.w || 4; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.strokeStyle = c.fillStyle = o.c || COL.red; c.lineWidth = w;
      const ccw = a1 < a0, ry = o.ry || r; c.beginPath(); c.ellipse(cx, cy, r, ry, 0, a0, a1, ccw); c.stroke();
      const ex = cx + r * Math.cos(a1), ey = cy + ry * Math.sin(a1); const tan = Math.atan2(ry * Math.cos(a1), -r * Math.sin(a1)) + (ccw ? Math.PI : 0);
      const hl = o.head || w * 3 + 8; c.translate(ex, ey); c.rotate(tan); c.beginPath(); c.moveTo(hl * 0.6, 0); c.lineTo(-hl * 0.5, hl * 0.55); c.lineTo(-hl * 0.5, -hl * 0.55); c.closePath(); c.fill(); c.restore();
    }
    circ(x, y, r, o = {}) {
      const c = this.c; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
      if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.w || 2; if (o.dash) c.setLineDash(o.dash); c.stroke(); } c.restore();
    }
    ball(x, y, r, col = '#c0392b', o = {}) {
      const c = this.c, g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, '#fff'); g.addColorStop(0.25, col); g.addColorStop(1, o.dark || '#222');
      c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.restore();
    }
    rect(x, y, w, h, o = {}) {
      const c = this.c; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
      if (o.fill) { c.fillStyle = o.fill; c.fillRect(x, y, w, h); } if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.w || 2; if (o.dash) c.setLineDash(o.dash); c.strokeRect(x, y, w, h); } c.restore();
    }
    rrect(x, y, w, h, r, o = {}) {
      const c = this.c; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.beginPath(); c.roundRect(x, y, w, h, r);
      if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.w || 2; c.stroke(); } c.restore();
    }
    text(s, x, y, o = {}) {
      const c = this.c; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
      c.font = `${o.it ? 'italic ' : ''}${o.bold ? 'bold ' : ''}${o.size || 30}px ${o.serif ? SERIF : (o.font || FONT)}`;
      c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
      if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
      if (o.bg) { const m = c.measureText(s), w = m.width + (o.pad ?? 8) * 2, h = (o.size || 30) * 1.25; const bx = c.textAlign === 'center' ? x - w / 2 : c.textAlign === 'right' ? x - w + (o.pad ?? 8) : x - (o.pad ?? 8); c.fillStyle = o.bg; if (o.br) { c.beginPath(); c.roundRect(bx, y - h / 2, w, h, o.br); c.fill(); if (o.bs) { c.strokeStyle = o.bs; c.lineWidth = 2; c.stroke(); } } else c.fillRect(bx, y - h / 2, w, h); }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.sw || 6; c.lineJoin = 'round'; c.strokeText(s, x, y); }
      c.fillStyle = o.c || COL.ink; c.fillText(s, x, y); c.restore();
    }
    spring(x1, y1, x2, y2, o = {}) {
      const c = this.c, n = o.n || 12, amp = o.amp || 10, L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), lead = o.lead ?? 6;
      c.save(); c.translate(x1, y1); c.rotate(a); c.strokeStyle = o.c || COL.ink; c.lineWidth = o.w || 2.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(lead, 0); const seg = (L - 2 * lead) / n;
      for (let i = 0; i < n; i++) { c.lineTo(lead + seg * (i + 0.25), -amp); c.lineTo(lead + seg * (i + 0.75), amp); }
      c.lineTo(L - lead, 0); c.lineTo(L, 0); c.stroke(); c.restore();
    }
    /* 螺旋彈簧（側視圈狀） */
    coil(x1, y1, x2, y2, o = {}) {
      const c = this.c, n = o.n || 10, r = o.r || 10, L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
      c.save(); c.translate(x1, y1); c.rotate(a); c.strokeStyle = o.c || COL.ink; c.lineWidth = o.w || 2.5; c.beginPath(); c.moveTo(0, 0);
      const N = n * 24; for (let i = 0; i <= N; i++) { const u = i / N, x = u * L + Math.cos(u * n * TAU) * (o.tilt ?? r * 0.35) - (o.tilt ?? r * 0.35) * (1 - u) * 0, y = Math.sin(u * n * TAU) * r; c.lineTo(x, y); }
      c.stroke(); c.restore();
    }
    /* 小型能量長條圖：items=[{v,max,c,label}] */
    bars(x, y, items, o = {}) {
      const bw = o.bw || 26, gap = o.gap || 12, H = o.h || 90, max = o.max || 1, size = o.size || 22;
      const c = this.c; c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
      if (o.frame !== false) { c.fillStyle = 'rgba(255,255,255,0.88)'; c.strokeStyle = '#bbb'; c.lineWidth = 1.5; const fw = items.length * (bw + gap) + gap, fh = H + size * 1.6 + 10; c.beginPath(); c.roundRect(x - gap / 2 - 4, y - H - 8, fw + 8, fh, 8); c.fill(); c.stroke(); }
      items.forEach((it, i) => {
        const bx = x + i * (bw + gap), v = clamp(it.v / (it.max || max)); c.fillStyle = '#eee'; c.fillRect(bx, y - H, bw, H);
        c.fillStyle = it.c; c.fillRect(bx, y - H * v, bw, H * v); c.strokeStyle = '#888'; c.lineWidth = 1; c.strokeRect(bx, y - H, bw, H);
        c.fillStyle = '#333'; c.font = `bold ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(it.label, bx + bw / 2, y + 4);
      });
      c.restore();
    }
    /* 建立「清理過」的來源圖（例如先抹掉箭頭），之後可用 src() 切換來源 */
    clean(key, fn) {
      this._cl = this._cl || {}; if (this._cl[key]) return this._cl[key];
      const cv = document.createElement('canvas'); cv.width = this.W; cv.height = this.H; const cc = cv.getContext('2d', { willReadFrequently: true }); cc.drawImage(this.img, 0, 0);
      const save = this.c, saveW = this.img; this.c = cc; fn(this); this.c = save; this.img = saveW; this._cl[key] = cv; return cv;
    }
    /* 依顏色找出箭頭等線條，逐列以左右兩側顏色內插補掉（只用於 clean 來源圖） */
    inpaint(x, y, w, h, test, pad = 1) {
      const c = this.c; x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y)); w = Math.min(this.W - x, Math.round(w)); h = Math.min(this.H - y, Math.round(h));
      const im = c.getImageData(x, y, w, h), d = im.data;
      for (let j = 0; j < h; j++) {
        let i = 0;
        while (i < w) {
          const k = (j * w + i) * 4;
          if (!test(d[k], d[k + 1], d[k + 2])) { i++; continue; }
          let e = i; while (e < w && test(d[(j * w + e) * 4], d[(j * w + e) * 4 + 1], d[(j * w + e) * 4 + 2])) e++;
          const a0 = Math.max(0, i - 1 - pad), a1 = Math.min(w - 1, e + pad), ka = (j * w + a0) * 4, kb = (j * w + a1) * 4;
          for (let q = Math.max(0, i - pad); q < Math.min(w, e + pad); q++) { const u = (q - a0) / Math.max(1, a1 - a0), kk = (j * w + q) * 4; for (let ch = 0; ch < 3; ch++) d[kk + ch] = d[ka + ch] + (d[kb + ch] - d[ka + ch]) * u; d[kk + 3] = 255; }
          i = e + pad;
        }
      }
      c.putImageData(im, x, y);
    }
    src(img, fn) { const s = this.img; this.img = img; try { fn(); } finally { this.img = s; } }
    /* 讀取原圖某點顏色（作為抹除用底色） */
    pick(x, y) {
      if (!this._pc) { const cv = document.createElement('canvas'); cv.width = this.W; cv.height = this.H; const cc = cv.getContext('2d', { willReadFrequently: true }); cc.drawImage(this.img, 0, 0); this._pc = cc; }
      const d = this._pc.getImageData(Math.round(x), Math.round(y), 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`;
    }
  }
  /* 圖片快取的抹除色：每張圖共用一個 Gfx 實例 */

  const FIG = window.FIG = window.FIG || {};
  const state = { paused: false, original: false };
  const items = [];

  function setup() {
    const M = window.META;
    document.querySelectorAll('canvas.fig').forEach(cv => {
      const id = cv.dataset.id, f = M.figs.find(q => q.id === id); if (!f) return;
      cv.width = f.w; cv.height = f.h;
      const it = { id, cv, f, img: null, g: null, vis: false, t0: 0, pausedAt: null, offset: 0, loading: false };
      items.push(it);
      cv.addEventListener('click', () => {
        if (it.pausedAt == null) it.pausedAt = performance.now(); else { it.offset += performance.now() - it.pausedAt; it.pausedAt = null; }
        cv.classList.toggle('paused', it.pausedAt != null); draw(it, performance.now());
      });
      cv.addEventListener('dblclick', e => { e.preventDefault(); it.t0 = performance.now(); it.offset = 0; it.pausedAt = null; cv.classList.remove('paused'); });
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      const it = items.find(q => q.cv === e.target); if (!it) return; it.vis = e.isIntersecting;
      if (it.vis) load(it);
    }), { rootMargin: '300px 0px' });
    items.forEach(it => io.observe(it.cv));
    requestAnimationFrame(loop);
  }
  function load(it) {
    if (it.img || it.loading) return; it.loading = true;
    const im = new Image(); im.onload = () => { it.img = im; it.g = new Gfx(it.cv, im); it.t0 = performance.now(); it.pbase = state.pausedTotal || 0; draw(it, it.t0); }; im.src = 'figs/' + it.f.src;
  }
  function draw(it, now) {
    if (!it.g) return; const g = it.g, spec = FIG[it.id];
    g.c.setTransform(1, 0, 0, 1, 0, 0); g.c.globalAlpha = 1;
    if (state.original || !spec) { g.c.clearRect(0, 0, g.W, g.H); g.base(); return; }
    const ref = it.pausedAt != null ? it.pausedAt : (state.paused ? state.pausedAt : now);
    let t = Math.max(0, (ref - it.t0 - it.offset - ((state.pausedTotal || 0) - (it.pbase || 0))) / 1000);
    const T = spec.dur || 6; t = t % T;
    try { g.c.clearRect(0, 0, g.W, g.H); g.c.save(); spec.draw(g, t, T); g.c.restore(); }
    catch (err) { console.error(it.id, err); g.c.setTransform(1, 0, 0, 1, 0, 0); g.base(); }
  }
  let last = 0;
  function loop(now) {
    if (now - last > 1000 / 40) { last = now; for (const it of items) if (it.vis && it.g && !state.paused && it.pausedAt == null) draw(it, now); }
    requestAnimationFrame(loop);
  }
  /* 全域控制 */
  window.HANDOUT = {
    togglePause() {
      const now = performance.now();
      if (!state.paused) { state.paused = true; state.pausedAt = now; }
      else { state.paused = false; state.pausedTotal = (state.pausedTotal || 0) + (now - state.pausedAt); }
      items.forEach(it => draw(it, now)); return state.paused;
    },
    toggleOriginal() { state.original = !state.original; items.forEach(it => draw(it, performance.now())); return state.original; },
    restartAll() { const now = performance.now(); state.pausedTotal = 0; if (state.paused) state.pausedAt = now; items.forEach(it => { it.t0 = now; it.offset = 0; it.pbase = 0; it.pausedAt = null; it.cv.classList.remove('paused'); draw(it, now); }); },
    /* 測試用：把所有圖畫在指定時間 t（秒） */
    renderAt(t) { items.forEach(it => { if (!it.g) return; const spec = FIG[it.id]; const g = it.g; g.c.setTransform(1, 0, 0, 1, 0, 0); g.c.clearRect(0, 0, g.W, g.H); if (!spec) { g.base(); return; } try { g.c.save(); spec.draw(g, t % (spec.dur || 6), spec.dur || 6); g.c.restore(); } catch (e) { console.error(it.id, e); } }); },
    frame(id, t) { const it = items.find(q => q.id === id); if (!it || !it.g) return null; const spec = FIG[id], g = it.g; g.c.setTransform(1, 0, 0, 1, 0, 0); g.c.clearRect(0, 0, g.W, g.H); if (!spec) g.base(); else { try { g.c.save(); spec.draw(g, t % (spec.dur || 6), spec.dur || 6); g.c.restore(); } catch (e) { return 'ERR:' + e.message; } } return it.cv.toDataURL('image/png'); },
    dur(id) { return (FIG[id] || {}).dur || 0; },
    loadAll() { items.forEach(load); return items.length; },
    ready() { return items.every(it => it.g); },
    items
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
