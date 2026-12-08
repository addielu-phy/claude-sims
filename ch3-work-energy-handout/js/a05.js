/* 第五節 力矩：p19–p22 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const within = F.within;
  const rot = (p, c, a) => { const dx = p[0] - c[0], dy = p[1] - c[1], C = Math.cos(a), S = Math.sin(a); return [c[0] + dx * C - dy * S, c[1] + dx * S + dy * C]; };
  F.rot = rot;

  /* p19-1 力矩簡圖：外力使槓桿繞支點轉動 */
  F.p19_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [30, 121], poly = [[28, 111], [297, 111], [297, 60], [380, 60], [380, 130], [28, 130]];
      g.erasePoly([[40, 110], [380, 110], [380, 131], [40, 131]]); g.erase(296, 58, 86, 56); g.erase(330, 128, 22, 56);
      const a = deg(7) * Math.sin(Math.PI * pp(t, 5)) ** 2;
      g.tf(P[0], P[1], a, () => g.piece(poly, 0, 0));
      const A = rot([340, 121], P, a);
      g.line(A[0], 40, A[0], 175, { c: '#d6246e', w: 3, dash: [9, 6] });
      g.arrow(A[0], A[1] + 4, A[0], A[1] + 56, { c: '#1d7fe3', w: 5, head: 15 });
      const k = eph(t % 5, 0.3, 1.0);
      g.line(P[0], P[1] + 32, P[0] + (A[0] - P[0]) * k, P[1] + 32, { c: '#e5322b', w: 4 });
      g.line(P[0], P[1] + 24, P[0], P[1] + 40, { c: '#e5322b', w: 3 }); if (k > 0.98) g.line(A[0], P[1] + 24, A[0], P[1] + 40, { c: '#e5322b', w: 3 });
      g.arcArrow(P[0], P[1], 70, -0.35, -0.35 + 0.7 * eph(t % 5, 0.8, 2.0), { c: '#e5322b', w: 4 });
      g.text('力矩 τ＝F×d', 30, 30, { size: 24, bold: true, c: '#e5322b', align: 'left', alpha: eph(t % 5, 1.0, 1.5) });
    }
  };

  /* p19-2 四種施力方向：力臂大小決定轉動效果 */
  F.p19_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const s = Math.sin(Math.PI * pp(t, 3)) ** 2;
      // ① 垂直施力：力臂最大
      const P1 = [30, 122], a1 = deg(9) * s;
      g.erase(190, 54, 26, 66);
      g.erase(28, 111, 206, 20); g.tf(P1[0], P1[1], a1, () => g.mv(28, 111, 206, 20));
      const A1 = rot([208, 117], P1, a1);
      g.arrow(A1[0], A1[1] - 62, A1[0], A1[1] - 2, { c: '#000', w: 2.5, head: 13 });
      g.arcArrow(P1[0], P1[1], 92, 0.05, 0.05 + 0.5 * s + 0.05, { c: '#e5322b', w: 4 });
      // ② 斜向施力：力臂為垂直距離
      const P2 = [302, 123], a2 = deg(5) * s;
      g.erasePoly([[461, 120], [477, 120], [520, 40], [505, 34]]);
      g.line(305, 136, 433, 185, { c: '#fff', w: 8 }); g.line(470, 121, 414, 228, { c: '#fff', w: 8 }); g.erase(418, 162, 34, 32);
      g.erase(300, 111, 210, 20); g.tf(P2[0], P2[1], a2, () => g.mv(300, 111, 210, 20));
      const A2 = rot([470, 116], P2, a2), d = [-40 / 80.6, 70 / 80.6];
      g.arrow(A2[0] - d[0] * 82, A2[1] - d[1] * 82, A2[0], A2[1], { c: '#000', w: 2.5, head: 13 });
      g.line(A2[0], A2[1], A2[0] + d[0] * 120, A2[1] + d[1] * 120, { c: '#000', w: 2, dash: [8, 6] });
      const w = [P2[0] - A2[0], P2[1] - A2[1]], pr = w[0] * d[0] + w[1] * d[1], foot = [A2[0] + d[0] * pr, A2[1] + d[1] * pr];
      g.line(P2[0], P2[1], foot[0], foot[1], { c: '#e5322b', w: 3.5 });
      const n = [(P2[0] - foot[0]), (P2[1] - foot[1])], nl = Math.hypot(...n); n[0] /= nl; n[1] /= nl;
      g.path([[foot[0] + n[0] * 12, foot[1] + n[1] * 12], [foot[0] + n[0] * 12 + d[0] * 12, foot[1] + n[1] * 12 + d[1] * 12], [foot[0] + d[0] * 12, foot[1] + d[1] * 12]], { c: '#000', w: 2 });
      g.arcArrow(P2[0], P2[1], 92, 0.05, 0.05 + 0.3 * s + 0.05, { c: '#e5322b', w: 4 });
      // ③④ 力臂為零：不轉動
      const k = 0.5 + 0.5 * Math.sin(t * 5);
      g.text('τ＝0', 600, 190, { size: 30, bold: true, c: '#e5322b', alpha: k });
      g.text('τ＝0', 1000, 200, { size: 30, bold: true, c: '#e5322b', alpha: k });
      g.circ(580, 136, 9, { stroke: '#e5322b', w: 3, alpha: k }); g.circ(943, 136, 9, { stroke: '#e5322b', w: 3, alpha: k });
    }
  };

  /* 共用：秤桿調整秤錘到平衡位置 */
  function steelyard(g, t, o) {
    g.base();
    o.erase.forEach(r => g.erase(...r));
    const u = eph(t, 0.4, 3.6), xr = lerp(o.x0, o.x1, u), a = -o.tilt * (1 - u) ** 1.4 + (t > 3.6 ? o.tilt * 0.08 * Math.sin((t - 3.6) * 7) * Math.exp(-(t - 3.6) * 3) : 0);
    g.tf(o.P[0], o.P[1], a, () => g.mv(...o.rod));
    const hl = rot(o.hookL, o.P, a), hr = rot([xr, o.hookL[1]], o.P, a);
    g.mv(...o.left, hl[0] - o.hookL[0], hl[1] - o.hookL[1]);
    g.mv(...o.right, hr[0] - o.hookR[0], hr[1] - o.hookR[1]);
    return { u, xr, a };
  }

  /* p20-1 中國桿秤：W1X＝W2Y 時平衡 */
  F.p20_1 = {
    dur: 6, draw(g, t) {
      const r = steelyard(g, t, { P: [145, 100], rod: [0, 91, 414, 19], hookL: [55, 101], hookR: [345, 101], left: [15, 106, 100, 202], right: [318, 106, 62, 202], x0: 235, x1: 345, tilt: deg(6), erase: [[0, 89, 414, 23], [12, 104, 106, 204], [314, 104, 70, 204], [152, 52, 205, 36]] });
      g.circ(145, 100, 4, { fill: '#c06' });
      g.arrow(150, 78, r.xr, 78, { c: '#000', w: 2, head: 12, both: true });
      g.text('Y', (150 + r.xr) / 2, 62, { size: 30 });
      if (t > 3.6) g.text('W₁X＝W₂Y　平衡', 404, 22, { size: 22, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 3.6, 4) });
    }
  };

  /* p20-2 直線跑步：移動不轉動 */
  F.p20_2 = {
    dur: 1.2, draw(g, t) {
      const c = g.c, bob = Math.abs(Math.sin(Math.PI * t / 0.6)) * 4, sx = Math.sin(2 * Math.PI * t / 1.2) * 3;
      c.drawImage(g.img, -10 + sx, -8 - bob, g.W + 20, g.H + 16);
      for (let i = 0; i < 5; i++) { const y = 70 + i * 32, x = ((t * 400 + i * 70) % 160); g.line(60 - x, y, 20 - x + 40, y, { c: 'rgba(255,255,255,.8)', w: 3 }); }
      g.arrow(220, 255, 330, 255, { c: '#2a9d3c', w: 6, head: 18 });
      g.text('移動', 250, 232, { size: 22, bold: true, c: '#fff', stroke: '#2a9d3c', sw: 5 });
    }
  };

  /* p20-3 地球儀：轉動不移動 */
  F.p20_3 = {
    dur: 3, draw(g, t) {
      g.base();
      const cx = 100, cy = 118, rx = 104, ry = 26, a0 = (t / 3) * Math.PI * 2;
      for (let i = 0; i < 10; i++) { const a = a0 + i * Math.PI / 5, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); const front = Math.sin(a) > 0; g.circ(x, y, front ? 5 : 3, { fill: front ? '#e5322b' : 'rgba(229,50,43,.35)' }); }
      g.arcArrow(cx, cy, rx + 4, 0.2, 1.3, { ry: ry + 4, c: '#e5322b', w: 4 });
      g.text('轉動', 175, 290, { size: 22, bold: true, c: '#e5322b' });
    }
  };

  /* p20-4 保齡球：移動又轉動 */
  F.p20_4 = {
    dur: 3, draw(g, t) {
      g.base();
      const cx = 130, cy = 222, r = 89, a = (t / 3) * Math.PI * 2;
      const c = g.c; c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#050505'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      c.translate(cx, cy); c.rotate(a); c.translate(-cx, -cy); c.drawImage(g.img, 0, 0); c.restore();
      g.arcArrow(cx, cy, r + 12, -2.4, -1.0, { c: '#ffd24a', w: 5 });
      g.arrow(160, 318, 300, 318, { c: '#ffd24a', w: 6, head: 18 });
      g.text('移動＋轉動', 240, 295, { size: 22, bold: true, c: '#ffd24a', stroke: '#000', sw: 4 });
    }
  };

  /* p20-5 靜止的蹺蹺板：合力＝0、合力矩＝0 */
  F.p20_5 = {
    dur: 4, draw(g, t) {
      g.base();
      const k = 0.55 + 0.45 * Math.sin(t * Math.PI);
      g.text('靜止', 300, 22, { size: 24, bold: true, c: '#fff', stroke: '#2b6d1f', sw: 6, alpha: k });
      g.text('合力＝0　合力矩＝0', 182, 138, { size: 20, bold: true, c: '#fff', stroke: '#1f4d16', sw: 5 });
    }
  };

  /* p21-1 範例1：35kgw 與門成 30° 拉門 */
  F.p21_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const O = [280, 120], door = [[88, 108], [284, 108], [284, 145], [88, 145]];
      g.erasePoly(door); g.erasePoly([[4, 38], [20, 28], [104, 114], [88, 128]]); g.erase(20, 114, 70, 12); g.erase(55, 98, 30, 18);
      const a = deg(18) * eph(pp(t, 6), 0.1, 0.9);
      g.tf(O[0], O[1], a, () => g.piece(door, 0, 0));
      const E = rot([95, 122], O, a), dl = rot([25, 122], O, a), ang = Math.PI + a + deg(30);
      g.line(E[0], E[1], dl[0], dl[1], { c: '#000', w: 2, dash: [6, 5] });
      g.arrow(E[0], E[1], E[0] + Math.cos(ang) * 120, E[1] + Math.sin(ang) * 120, { c: '#000', w: 4, head: 16 });
      const pv = [Math.cos(a - Math.PI / 2), Math.sin(a - Math.PI / 2)];
      g.arrow(E[0], E[1], E[0] + pv[0] * 60, E[1] + pv[1] * 60, { c: '#e5322b', w: 4, head: 14, alpha: eph(t % 6, 0.5, 1) });
      g.text('F⊥＝35×sin30°＝17.5 kgw', 4, 152, { size: 15, bold: true, c: '#e5322b', align: 'left', alpha: eph(t % 6, 0.5, 1) });
      g.text('τ＝17.5×2＝35', 306, 14, { size: 17, bold: true, c: '#1d7fe3', align: 'right', alpha: eph(t % 6, 1.2, 1.7) });
      g.arcArrow(O[0], O[1], 40, Math.PI + 0.05, Math.PI + 0.05 + a + 0.3, { c: '#1d7fe3', w: 3 });
    }
  };

  /* p21-2 類題：合力矩 (A)160、(B)80 */
  F.p21_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const pa = [[55, 51], [205, 51], [205, 66], [188, 66], [188, 118], [55, 118]], pb = [[325, 52], [478, 52], [478, 131], [325, 131]];
      g.erasePoly(pa); g.erasePoly(pb);
      g.path([[190, 86], [210, 86], [200, 66]], { fill: '#000', c: '#000', w: 1, close: true });
      g.path([[462, 42], [478, 42], [470, 56]], { fill: '#000', c: '#000', w: 1, close: true });
      const s = eph(pp(t, 6), 0.1, 0.8);
      g.tf(200, 60, -deg(10) * s, () => g.piece(pa, 0, 0));
      g.tf(470, 58, -deg(5) * s, () => g.piece(pb, 0, 0));
      g.arcArrow(200, 60, 120, Math.PI + 0.1, Math.PI + 0.1 + 0.5 * s + 0.01, { c: '#e5322b', w: 4 });
      g.arcArrow(470, 58, 120, Math.PI + 0.1, Math.PI + 0.1 + 0.25 * s + 0.01, { c: '#e5322b', w: 4 });
      const k = eph(t % 6, 2.0, 2.5);
      g.text('30×4＋20×2＝160', 130, 166, { size: 20, bold: true, c: '#e5322b', alpha: k, bg: 'rgba(255,255,255,.9)' });
      g.text('30×4−20×2＝80', 410, 166, { size: 20, bold: true, c: '#e5322b', alpha: k, bg: 'rgba(255,255,255,.9)' });
    }
  };

  /* p21-3 練習1：轉動水龍頭，合力＝0、合力矩≠0 */
  F.p21_3 = {
    dur: 3, draw(g, t) {
      g.base();
      const a = (t / 3) * Math.PI * 2, sx = Math.cos(a);
      g.erase(66, 4, 120, 30);
      g.mv(66, 4, 120, 30, 0, 0, { s: Math.abs(sx) < 0.08 ? 0.08 : sx, sy: 1, px: 122, py: 19 });
      g.arcArrow(122, 10, 64, 0.3, 2.6, { ry: 9, c: '#e5322b', w: 3 });
      g.text('合力＝0', 2, 52, { size: 16, bold: true, c: '#e5322b', align: 'left' });
      g.text('合力矩≠0', 2, 74, { size: 16, bold: true, c: '#e5322b', align: 'left' });
    }
  };

  /* p22-1 練習4：三種情形的合力矩 5、6、7 */
  F.p22_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const L = [
        { P: [25, 70], poly: [[22, 12], [168, 12], [168, 104], [122, 104], [122, 86], [40, 86], [40, 76], [22, 76]], tau: 5 },
        { P: [268, 70], poly: [[194, 8], [344, 8], [344, 104], [282, 104], [282, 76], [254, 76], [254, 104], [194, 104]], tau: 6 },
        { P: [478, 70], poly: [[380, 6], [532, 6], [532, 106], [492, 106], [492, 76], [464, 76], [464, 106], [380, 106]], tau: 7 },
      ];
      const u = ph(t, 0.5, 3.5);
      L.forEach((q, i) => {
        g.erasePoly(q.poly);
        const tri = i === 0 ? [[14, 92], [36, 92], [25, 74]] : [[q.P[0] - 12, 92], [q.P[0] + 12, 92], [q.P[0], 74]];
        g.path(tri, { fill: '#000', c: '#000', w: 1, close: true });
        const a = deg(1.3) * q.tau * u * u;
        g.tf(q.P[0], q.P[1], a, () => g.piece(q.poly, 0, 0));
        g.text(`τ＝${q.tau}`, [140, 330, 520][i], 122, { size: 22, bold: true, c: '#e5322b', alpha: eph(t, 3.6, 4) });
      });
    }
  };

  /* p22-2 練習6：拔釘器（槓桿） */
  F.p22_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [80, 199], bar = [[90, 12], [118, 12], [100, 168], [134, 160], [134, 190], [108, 198], [70, 198], [66, 186]], nail = [110, 163, 18, 52];
      g.erasePoly(bar); g.erase(...nail);
      g.line(0, 199.5, 140, 199.5, { c: '#000', w: 4 });
      const a = -deg(14) * eph(pp(t, 5), 0.15, 0.85);
      const tip = rot([118, 170], P, a);
      g.clipRect(0, 0, 140, 200, () => g.mv(...nail, 0, tip[1] - 170));
      g.tf(P[0], P[1], a, () => g.piece(bar, 0, 0));
      const top = rot([103, 22], P, a);
      g.arrow(top[0] + 30, top[1], top[0] + 2, top[1], { c: '#e5322b', w: 4, head: 12 });
      g.text('F', top[0] + 40, top[1] - 14, { size: 20, bold: true, c: '#e5322b' });
    }
  };

  /* p22-3 練習7：重物的力矩＝重量×水平距離 */
  F.p22_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [56, 178], bx = 152, k1 = eph(t, 0.4, 1.2), k2 = eph(t, 1.4, 2.4);
      g.line(bx, 108, bx, 108 + 72 * k1, { c: '#1d7fe3', w: 2.5, dash: [6, 5] });
      g.line(P[0], P[1], P[0] + (bx - P[0]) * k2, P[1], { c: '#e5322b', w: 4 });
      if (k2 > 0.5) g.text('6 cm', (P[0] + bx) / 2, 162, { size: 20, bold: true, c: '#e5322b', bg: 'rgba(255,255,255,.85)', alpha: k2 });
      g.arrow(157, 116, 157, 150, { c: '#1d7fe3', w: 4, head: 12, alpha: k1 });
      g.text('合力矩＝40', 214, 14, { size: 16, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 2.6, 3.0) });
    }
  };

  /* p22-4 練習9：桿秤稱魚 */
  F.p22_4 = {
    dur: 6, draw(g, t) {
      const r = steelyard(g, t, { P: [82, 64], rod: [16, 57, 224, 14], hookL: [35, 64], hookR: [190, 64], left: [12, 70, 48, 180], right: [176, 70, 38, 124], x0: 125, x1: 190, tilt: deg(8), erase: [[14, 55, 228, 18], [10, 68, 52, 182], [174, 68, 42, 128], [88, 28, 110, 28]] });
      g.arrow(86, 50, r.xr, 50, { c: '#000', w: 1.5, head: 9, both: true });
      g.text('d₂', (86 + r.xr) / 2, 38, { size: 20 });
      if (t > 3.6) g.text('F₁d₁＝F₂d₂', 236, 230, { size: 18, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 3.6, 4) });
    }
  };

  /* p22-5 練習10：以木棒撬起石頭 */
  F.p22_5 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [178, 127], L0 = [27, 78], R0 = [222, 141];
      g.line(72, 92, 226, 142, { c: '#fff', w: 8 }); g.erase(214, 95, 86, 62);
      const k = eph(pp(t, 5), 0.15, 0.85), a = -deg(6) * k;
      const Lp = rot(L0, P, a), Rp = rot(R0, P, a);
      g.erase(0, 0, 74, 160); g.mv(0, 0, 74, 160, 0, (Lp[1] - L0[1]) * 0.9);
      g.line(Lp[0], Lp[1], Rp[0], Rp[1], { c: '#111', w: 5 });
      g.mv(214, 95, 86, 62, 0, Rp[1] - R0[1]);
      g.arrow(Lp[0] - 18, Lp[1] - 42, Lp[0] - 18, Lp[1] - 6, { c: '#e5322b', w: 4, head: 12, alpha: k });
      g.text('F×150＝400×30 → F＝80 kgw', 296, 14, { size: 16, bold: true, c: '#e5322b', align: 'right', alpha: eph(t % 5, 1.0, 1.5) });
    }
  };

  /* p22-6 練習11：螞蟻爬到超過平衡點，直尺翻轉 */
  F.p22_6 = {
    dur: 7, draw(g, t) {
      g.base();
      const P = [110, 79], ruler = [[38, 82], [410, 22], [418, 36], [44, 96]], ant = [228, 26, 28, 26], nut = [72, 58, 28, 30];
      g.erasePoly(ruler); g.erase(...ant); g.erase(...nut);
      g.line(30, 96, 480, 96, { c: g.pick(300, 100), w: 1 });
      const tip = t < 4 ? 0 : eph(t, 4, 4.6) * (1 - eph(t, 6.4, 7));
      const a = deg(11.5) * tip;
      g.tf(P[0], P[1], a, () => { g.piece(ruler, 0, 0); g.mv(...nut); });
      const s = t < 4 ? lerp(0.45, 0.78, ph(t, 0.3, 4)) : 0.78;
      const base = [45 + (410 - 45) * s, 88 + (30 - 88) * s], pos = rot([base[0], base[1] - 12], P, a);
      g.mv(...ant, pos[0] - 242, pos[1] - 39, { rot: a });
      g.circ(110, 87, 4, { stroke: '#555', w: 2, fill: '#fff' });
      if (tip > 0.9) g.text('花生被舉起！', 150, 14, { size: 20, bold: true, c: '#e5322b' });
    }
  };

  /* p22-7 練習12：三力矩平衡 */
  F.p22_7 = {
    dur: 5, draw(g, t) {
      g.base();
      const poly = [[0, 0], [568, 0], [568, 80], [430, 80], [430, 100], [392, 100], [392, 80], [0, 80]];
      g.erasePoly(poly);
      g.path([[398, 100], [422, 100], [410, 78]], { fill: '#8a3a2a', c: '#5a2a1a', w: 1, close: true });
      const a = deg(3) * Math.sin(t * 5) * Math.exp(-t * 1.2);
      g.tf(410, 78, a, () => g.piece(poly, 0, 0));
      g.text('Fa×30＋Fb×10＝Fc×10', 162, 22, { size: 19, bold: true, c: '#e5322b', alpha: eph(t, 1.5, 2) });
      g.text('→ 3Fa＋Fb＝Fc', 162, 48, { size: 19, bold: true, c: '#e5322b', alpha: eph(t, 2.2, 2.7) });
    }
  };
})();
