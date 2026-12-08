/* 第三節 力學能守恆：p12–p15 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const within = F.within;
  const swing = (t, T, A) => A * Math.cos(2 * Math.PI * t / T);

  /* p12-1 單擺：最高點位能最大、最低點動能最大 */
  F.p12_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const P = [285, 22], L = 143, A = deg(28.5);
      [[217, 142], [284, 167], [354, 142]].forEach(([x, y]) => { g.circ(x, y, 15, { fill: '#fff' }); g.circ(x, y, 12, { stroke: '#999', w: 2, dash: [4, 3] }); });
      const th = swing(t, 3, A), x = P[0] + L * Math.sin(th), y = P[1] + L * Math.cos(th);
      g.line(P[0], P[1], x, y, { c: '#222', w: 2.5 });
      g.ball(x, y, 13, '#555', { dark: '#000' });
      const ke = 1 - Math.cos(2 * Math.PI * t / 3) ** 2, pe = 1 - ke;
      const hl = (box, a) => g.rrect(box[0], box[1], box[2], box[3], 10, { stroke: '#e5322b', w: 5, alpha: a });
      const side = Math.cos(2 * Math.PI * t / 3);
      hl([12, 30, 160, 108], clamp((-side - 0.85) * 7));
      hl([390, 68, 158, 90], clamp((side - 0.85) * 7));
      hl([104, 203, 318, 72], clamp((ke - 0.85) * 7));
      g.bars(452, 58, [{ v: pe, c: '#1d7fe3', label: '位能' }, { v: ke, c: '#e5322b', label: '動能' }], { bw: 18, gap: 14, h: 44, size: 14 });
    }
  };

  /* 共用：擺錘（含速度箭頭） */
  function pendulum(g, t, o) {
    const T = o.T || 2.4, th = swing(t, T, o.A), x = o.P[0] + o.L * Math.sin(th), y = o.P[1] + o.L * Math.cos(th);
    g.line(o.P[0], o.P[1], x, y, { c: o.sc || '#555', w: o.sw || 2 });
    g.ball(x, y, o.r, o.col, { dark: o.dark || '#222' });
    const w = -o.A * 2 * Math.PI / T * Math.sin(2 * Math.PI * t / T), v = w * o.L * 0.11;
    if (Math.abs(v) > 3) g.arrow(x, y, x + Math.cos(th) * v, y - Math.sin(th) * v, { c: '#2a9d3c', w: 3.5, head: 11 });
    return { x, y, th };
  }

  /* p12-2 單擺 A→B→C */
  F.p12_2 = {
    dur: 4.8, draw(g, t) {
      g.base();
      g.line(148, 21, 96, 134, { c: '#fff', w: 6 }); g.circ(95, 138, 12, { fill: '#fff' });
      g.circ(95, 138, 9, { stroke: '#999', w: 1.5, dash: [3, 3] });
      pendulum(g, t, { P: [148, 20], L: 130, A: deg(-24), r: 9, col: '#bbb', dark: '#333', T: 2.4 });
    }
  };

  /* p13-1 練習3：單擺 A→B→C */
  F.p13_1 = {
    dur: 5.6, draw(g, t) {
      g.base();
      g.line(108, 28, 29, 164, { c: '#fff', w: 7 });
      [[25, 172], [110, 193], [198, 172]].forEach(([x, y]) => { g.circ(x, y, 11.5, { fill: '#fff' }); g.circ(x, y, 9, { stroke: '#b88', w: 1.5, dash: [3, 3] }); });
      pendulum(g, t, { P: [110, 25], L: 169, A: deg(-30), r: 10, col: '#c0507a', dark: '#4a0f26', T: 2.8, sc: '#777', sw: 1.5 });
    }
  };

  /* p13-2 練習4：等速搭電扶梯上下樓 */
  F.p13_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const orange = g.pick(80, 150), edge = '#6b4a1e';
      const bandL = [[5, 162], [55, 162], [137, 35], [200, 35], [200, 63], [155, 63], [72, 188], [5, 188]];
      const bandR = bandL.map(([x, y]) => [460 - x, y]);
      const ra = [[88, 3], [119, 3], [119, 118], [88, 118]], rb = [[340, 3], [373, 3], [373, 118], [340, 118]];
      const repaint = (rect, band) => { g.erasePoly(rect); within(g, rect, () => g.path(band, { fill: orange, c: edge, w: 2.5, close: true })); };
      repaint(ra, bandL); repaint(rb, bandR);
      const u = pp(t, 6), e = eph(u, 0.05, 0.95), k = lerp(-40, 12, e), kb = lerp(-4, 46, e), da = [0.543, -0.841], db = [0.543, 0.841];
      g.piece(ra, da[0] * k, da[1] * k); g.piece(rb, db[0] * kb, db[1] * kb);
      g.text('位能↑', 4, 14, { size: 18, bold: true, c: '#1d7fe3', align: 'left' });
      g.text('位能↓', 456, 14, { size: 18, bold: true, c: '#1d7fe3', align: 'right' });
      g.text('動能不變', 230, 14, { size: 16, bold: true, c: '#e5322b' });
    }
  };

  /* p14-1 練習5：三種斜面滾下 */
  F.p14_1 = {
    dur: 4.5, draw(g, t) {
      g.base();
      const S = [{ a: [8, 5], b: [100, 135], T: 1.98 }, { a: [125, 65], b: [205, 135], T: 1.79 }, { a: [225, 65], b: [342, 135], T: 2.3 }];
      S.forEach((s, i) => {
        const u = clamp((t - 0.4) / s.T), q = u * u, dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy);
        const nx = dy / L, ny = -dx / L, x = s.a[0] + dx * q + nx * 9, y = s.a[1] + dy * q + ny * 9;
        g.ball(x, y, 9, '#888', { dark: '#222' });
        if (u >= 1) { const v = Math.sqrt(s.a[1] < 30 ? 130 : 70) * 4; g.arrow(x + 10, 138, x + 10 + v, 138, { c: '#e5322b', w: 4, head: 12 }); }
      });
      if (t > 3) g.text('末速：甲＞乙＝丙', 175, 176, { size: 18, bold: true, c: '#e5322b', bg: 'rgba(255,255,255,.9)', alpha: eph(t, 3, 3.4) });
    }
  };

  /* p14-2 練習9：光滑軌道，位能與動能互換 */
  const TRACK = [[0, 4], [6, 11], [12, 18], [18, 27], [24, 33], [36, 48.5], [42, 58], [48, 65], [54, 72.5], [60, 80], [66, 88], [72, 96.5], [84, 110], [90, 117], [108, 133], [114, 139], [120, 143], [126, 148], [132, 150.5], [138, 154], [144, 156], [150, 158], [156, 159], [162, 158.5], [168, 158], [180, 157], [192, 154], [204, 149.5], [210, 147], [228, 138], [240, 132], [252, 127], [264, 120], [276, 113.5], [288, 108], [300, 102], [312, 96.5], [324, 92.5], [336, 89], [348, 87.5], [360, 86.5], [380, 86.2], [412, 86.2]];
  let trackT = null;
  function buildTrack() {
    const pts = []; for (let i = 0; i < TRACK.length - 1; i++) { const [x0, y0] = TRACK[i], [x1, y1] = TRACK[i + 1]; for (let k = 0; k < 6; k++) { const u = k / 6; pts.push([lerp(x0, x1, u), lerp(y0, y1, u)]); } }
    pts.push(TRACK[TRACK.length - 1]);
    const G = 220; pts.splice(0, 14); const y0 = pts[0][1] - 2; let tt = 0; const out = [[pts[0][0], pts[0][1], 0]];
    for (let i = 1; i < pts.length; i++) { const ds = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), v = Math.sqrt(2 * G * (pts[i][1] - y0)); tt += ds / v; out.push([pts[i][0], pts[i][1], tt]); }
    return out;
  }
  F.p14_2 = {
    dur: 4.6, draw(g, t) {
      g.base();
      trackT = trackT || buildTrack();
      const tt = Math.max(0, t - 0.4), last = trackT[trackT.length - 1];
      let p = last;
      for (let i = 1; i < trackT.length; i++) if (trackT[i][2] >= tt) { const a = trackT[i - 1], b = trackT[i], u = (tt - a[2]) / (b[2] - a[2]); p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; break; }
      if (tt > last[2]) p = [last[0] + (tt - last[2]) * Math.sqrt(2 * 220 * (86 - 18)), 86];
      g.ball(p[0], p[1] - 9, 9, '#e5322b', { dark: '#5a0b0b' });
      const h = clamp((160 - p[1]) / 156), ke = 1 - (p[1] - 4) / (160 - 4) < 0 ? 0 : (p[1] - 4) / 156;
      g.bars(205, 62, [{ v: h, c: '#1d7fe3', label: '位能' }, { v: ke, c: '#e5322b', label: '動能' }], { bw: 16, gap: 14, h: 46, size: 13 });
    }
  };

  /* p14-3 表格：跳躍高度與起跳速率 */
  F.p14_3 = {
    dur: 6, draw(g, t) {
      g.base();
      const rows = [[72, 128], [130, 186]], k = Math.floor(t / 2) % 3;
      if (k < 2) { const [y0, y1] = rows[k], a = eph(t % 2, 0, 0.3) * (1 - eph(t % 2, 1.7, 2)); g.rect(14, y0, 396, y1 - y0, { fill: 'rgba(255,236,80,0.35)', alpha: a }); g.rect(14, y0, 396, y1 - y0, { stroke: '#1d7fe3', w: 4, alpha: a }); }
      else { const a = eph(t % 2, 0, 0.3) * (1 - eph(t % 2, 1.7, 2)); g.text('v∝√h → √(2.5÷0.1)＝5 倍', 212, 100, { size: 28, bold: true, c: '#e5322b', bg: 'rgba(255,255,255,.95)', bs: '#e5322b', br: 8, pad: 12, alpha: a }); }
    }
  };

  /* p14-4 練習12：碰撞後擺錘上升高度 h */
  F.p14_4 = {
    dur: 5, draw(g, t) {
      g.base();
      g.erase(12, 160, 82, 44); g.erase(82, 160, 44, 44); g.line(103, 24, 103, 166, { c: '#fff', w: 6 });
      const P = [103, 20], L = 165, A = deg(45);
      let bx = 35, th = 0, vb = 0;
      if (t < 1) { bx = 35 + 32 * ph(t, 0, 1); vb = 1; }
      else if (t < 3) { th = A * Math.sin(Math.PI * ph(t, 1, 3)); }
      else if (t < 4) { bx = 67 - 32 * ph(t, 3, 4); vb = -1; }
      const x = P[0] + L * Math.sin(th), y = P[1] + L * Math.cos(th);
      g.line(P[0], P[1], x, y, { c: '#000', w: 3 });
      const mball = (cx, cy) => { g.circ(cx, cy, 18, { fill: '#fff', stroke: '#000', w: 3 }); g.text('m', cx, cy + 1, { size: 24, serif: true }); };
      mball(bx, 185); mball(x, y);
      if (vb) g.arrow(bx + (vb > 0 ? 20 : -20), 185, bx + (vb > 0 ? 52 : -52), 185, { c: '#2a9d3c', w: 4, head: 12 });
      if (vb > 0) g.text('v', bx + 34, 170, { size: 22, it: true, c: '#2a9d3c' });
      if (t > 1.9 && t < 2.1 + 0.2) g.text('½mv²＝mgh', 60, 40, { size: 20, bold: true, c: '#e5322b', alpha: eph(t, 1.9, 2.1) });
      if (t >= 2.3 && t < 3) g.text('½mv²＝mgh', 60, 40, { size: 20, bold: true, c: '#e5322b', alpha: 1 - eph(t, 2.8, 3) });
    }
  };

  /* p14-5 練習14：光滑斜面滑下，粗糙平面上停止 */
  F.p14_5 = {
    dur: 6, draw(g, t) {
      g.base();
      const poly = [[35, 28], [53, -1], [84, 18], [67, 48]], pv = [51, 39], brown = g.pick(60, 90);
      g.erasePoly(poly);
      within(g, poly, () => g.path([[28, 26], [200, 125], [28, 128]], { fill: brown, c: 'none', close: true }));
      const a0 = Math.atan2(125 - 39, 200 - 51), L1 = Math.hypot(149, 86);
      let x, y, rot = 0, pe, ke, heat;
      if (t < 0.4) { x = 51; y = 39; pe = 1; ke = 0; heat = 0; }
      else if (t < 1.8) { const s = ph(t, 0.4, 1.8) ** 2; x = 51 + 149 * s; y = 39 + 86 * s; pe = 1 - s; ke = s; heat = 0; }
      else if (t < 4.6) { const u = ph(t, 1.8, 4.6), s = 1 - (1 - u) ** 2; x = 200 + 255 * s; y = 126; pe = 0; ke = 1 - s; heat = s; rot = -a0 * eph(t, 1.8, 2.0); }
      else { x = 455; y = 126; pe = 0; ke = 0; heat = 1; rot = -a0; }
      g.piece(poly, x - pv[0], y - pv[1], { px: pv[0], py: pv[1], rot });
      g.bars(300, 60, [{ v: pe, c: '#1d7fe3', label: '位能' }, { v: ke, c: '#e5322b', label: '動能' }, { v: heat, c: '#f08a00', label: '熱' }], { bw: 18, gap: 16, h: 42, size: 14 });
    }
  };

  /* p15-1 練習15：彈簧振動中的能量轉換 */
  F.p15_1 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(110, 37, 128, 339);
      const eq = 231, A = 78;
      const mass = (cx, cy) => g.mv(58, 211, 41, 41, cx - 78.5, cy - 231.5);
      // 圖三：手往下拉，然後放手
      let y3;
      if (t < 1.4) y3 = eq + A * eph(t, 0.2, 1.4); else y3 = eq + A * Math.cos(2 * Math.PI * (t - 1.4) / 1.5);
      g.spring(137, 37, 137, y3 - 20, { n: 11, amp: 12, c: '#666', w: 2.5, lead: 10 }); mass(137, y3);
      if (t < 1.7) g.alpha(1 - eph(t, 1.4, 1.7), () => g.mv(108, 322, 60, 54, 0, y3 - (eq + A)));
      // 圖四：持續上下振動，虛線為最高、最低點
      const y4 = eq + A * Math.cos(2 * Math.PI * t / 1.5);
      g.rect(177, eq - A - 20, 40, 40, { stroke: '#d77', dash: [5, 4], w: 2 }); g.rect(177, eq + A - 20, 40, 40, { stroke: '#d77', dash: [5, 4], w: 2 });
      g.spring(197, 37, 197, y4 - 20, { n: 11, amp: 12, c: '#666', w: 2.5, lead: 10 }); mass(197, y4);
    }
  };
})();
