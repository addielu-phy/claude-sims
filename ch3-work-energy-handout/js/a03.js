/* 第二節 功與位能：p7–p10 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  /* 以裁切多邊形重畫直線（補洞用） */
  function within(g, poly, fn) { const c = g.c; c.save(); c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip(); fn(); c.restore(); }
  F.within = within;

  /* p7-1 施力把物體舉高：作功儲存為重力位能，落下時轉為動能 */
  F.p07_1 = {
    dur: 7, draw(g, t) {
      g.base(); g.erase(124, 3, 48, 48);
      let y, phase;
      if (t < 3) { y = 185 - 158 * eph(t, 0.4, 2.8); phase = 0; }
      else if (t < 4) { y = 27; phase = 1; }
      else { const u = ph(t, 4, 5.2); y = 27 + 158 * u * u; phase = u < 1 ? 2 : 3; }
      g.mv(126, 5, 44, 44, 0, y - 27);
      if (phase === 0 && t > 0.4 && y > 75) { g.arrow(148, y - 22, 148, y - 58, { c: '#e5322b', w: 5, head: 13 }); g.text('F＝mg', 160, y - 44, { size: 20, bold: true, c: '#e5322b', align: 'left' }); }
      const h = (185 - y) / 158, ke = phase >= 2 ? 1 - h : 0;
      g.bars(238, 160, [{ v: h, c: '#1d7fe3', label: 'U' }, { v: ke, c: '#e5322b', label: 'Ek' }], { bw: 18, gap: 10, h: 110, size: 18 });
      const lab = phase === 0 ? '外力作正功→位能增加' : phase === 1 ? 'U＝mgh' : '重力作正功→位能變動能';
      g.text(lab, 205, 14, { size: 16, bold: true, c: phase === 2 ? '#e5322b' : '#1d7fe3' });
    }
  };

  /* p7-2 類題：拉繩 2 公尺，小車沿斜面上升 */
  F.p07_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const blk = [[6, 150], [50, 120], [82, 168], [40, 202]], pv = [59, 183];
      const foot = [35, 197], top = [288, 45], dir = [0.857, -0.515];
      g.erasePoly(blk); g.line(60, 150, 287, 6, { c: '#fff', w: 7 }); g.erase(303, 22, 30, 100);
      within(g, blk, () => { g.line(foot[0], foot[1], top[0], top[1], { c: '#000', w: 6 }); g.line(35, 198, 300, 190, { c: '#000', w: 6 }); });
      g.circ(300, 15, 12, { stroke: '#000', w: 3 });
      const u = eph(t, 0.6, 3.6), d = 97 * u;
      g.piece(blk, dir[0] * d, dir[1] * d, { px: pv[0], py: pv[1] });
      g.line(64 + dir[0] * d, 147 + dir[1] * d, 291, 6, { c: '#000', w: 2.5 });
      const ey = 85 + 100 * u;
      g.line(312, 16, 312, ey, { c: '#000', w: 2.5 }); g.arrow(312, ey - 18, 312, ey + 4, { c: '#000', w: 2.5, head: 12 });
      g.text('F', 326, ey + 10, { size: 28, serif: true, bold: true });
      const k = eph(t, 3.7, 4.2);
      g.text('拉力作功 160 J', 6, 18, { size: 19, bold: true, c: '#e5322b', align: 'left', alpha: k });
      g.text('重力作功 −100 J', 6, 46, { size: 19, bold: true, c: '#1d7fe3', align: 'left', alpha: eph(t, 4.2, 4.7) });
      g.text('合力作功 60 J', 6, 74, { size: 19, bold: true, c: '#8e44ad', align: 'left', alpha: eph(t, 4.7, 5.2) });
    }
  };

  /* p7-3 範例2：擺錘撞擊木塊，位能→動能→對木塊作功 */
  F.p07_3 = {
    dur: 7, draw(g, t) {
      g.base();
      const P = [200, 5], L = 230, th0 = deg(45.8);
      g.line(196, 10, 34, 156, { c: '#fff', w: 9 }); g.circ(35, 155, 17, { fill: '#fff' }); g.erase(183, 222, 34, 30); g.erase(205, 189, 92, 62); g.erase(352, 189, 94, 62);
      g.rect(358, 197, 82, 54, { stroke: '#aaa', dash: [8, 6], w: 2 });
      let th, bx = 0;
      if (t < 0.5) th = th0;
      else if (t < 1.6) { const u = ph(t, 0.5, 1.6); th = th0 * Math.cos(u * Math.PI / 2); }
      else { th = 0; const u = ph(t, 1.6, 3.6); bx = 148 * (1 - (1 - u) * (1 - u)); }
      if (t > 1.6) { const s = t - 1.6; th = -deg(6) * Math.sin(s * 4) * Math.exp(-s * 1.5); }
      const x = P[0] - L * Math.sin(th), y = P[1] + L * Math.cos(th);
      g.line(P[0], P[1], x, y, { c: '#000', w: 4 });
      g.circ(x, y, 12, { fill: '#fff', stroke: '#000', w: 3.5 });
      g.mv(209, 197, 84, 54, bx, 0);
      const lab = t < 0.5 ? 'A 點：位能最大' : t < 1.6 ? '位能 → 動能' : t < 3.6 ? '動能 → 對木塊作功' : '木塊被推動';
      g.text(lab, 450, 30, { size: 26, bold: true, c: '#e5322b', align: 'right' });
      if (t > 1.6 && t < 3.6) g.arrow(300 + bx, 223, 300 + bx + 40 * (1 - ph(t, 1.6, 3.6)), 223, { c: '#2a9d3c', w: 4, head: 12 });
    }
  };

  /* p8-1 類題：工人沿斜面等速推車 */
  F.p08_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const poly = [[52, 153.5], [52, 70], [166, 66], [172, 114.6]], dir = [0.951, -0.309];
      g.erasePoly(poly);
      const u = eph(t, 0.4, 4.0), d = 128 * u;
      g.piece(poly, dir[0] * d, dir[1] * d);
      const k = eph(t, 4.1, 4.5);
      g.text('工人作功 2352 J', 205, 128, { size: 14, bold: true, c: '#e5322b', alpha: k });
      g.text('位能增加 1764 J', 205, 144, { size: 14, bold: true, c: '#1d7fe3', alpha: k });
      g.text('摩擦生熱 588 J', 205, 160, { size: 14, bold: true, c: '#f08a00', alpha: k });
    }
  };

  /* p8-2 甲、乙水道：同高度滑下，末速相同，甲先到 */
  F.p08_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const A = [[112, 56], [178, 160]], B = [[165, 42], [385, 152]], Ta = 1.4, Tb = 2.75;
      const at = (p, s) => [lerp(p[0][0], p[1][0], s), lerp(p[0][1], p[1][1], s)];
      const sa = clamp(((t - 0.4) / Ta)) ** 2, sb = clamp(((t - 0.4) / Tb)) ** 2;
      const pa = at(A, sa), pb = at(B, sb);
      g.ball(pb[0], pb[1] - 6, 10, '#e5322b', { dark: '#7a0d0d' });
      g.ball(pa[0], pa[1] - 6, 10, '#1d7fe3', { dark: '#0b2d63' });
      if (sa >= 1) g.text('甲先到', 232, 150, { size: 22, bold: true, c: '#1d7fe3', bg: 'rgba(255,255,255,.8)' });
      if (sb >= 1) g.text('末速相同', 410, 190, { size: 22, bold: true, c: '#e5322b', bg: 'rgba(255,255,255,.8)' });
    }
  };

  /* p8-3 兩木塊受 7N 仍靜止：不作功 */
  F.p08_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const a = eph(t, 0.5, 1.2);
      g.arrow(122, 132, 122 + 52 * a, 132, { c: '#1d7fe3', w: 4, head: 12 });
      g.text('f', 160, 118, { size: 20, it: true, bold: true, c: '#1d7fe3', alpha: a });
      g.arrow(240, 110, 240, 110 + 40 * a, { c: '#1d7fe3', w: 4, head: 12 });
      g.text('mg', 205, 140, { size: 18, it: true, bold: true, c: '#1d7fe3', alpha: a });
      g.text('靜止 S＝0 → 7N 不作功', 6, 22, { size: 18, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 1.8, 2.4) });
    }
  };

  /* p8-4 跳水：踩跳板，人的位能與跳板彈力位能 */
  F.p08_4 = {
    dur: 3.6, draw(g, t) {
      g.base();
      g.erase(52, 0, 90, 92); g.erase(218, 20, 100, 92);
      // 左：落下壓彎跳板再彈起
      const P = 1.8, s = t % P;
      let feet, bend = 0;
      if (s < 1.2) feet = 87 - 42 * (1 - ((s - 0.6) / 0.6) ** 2); else { bend = 22 * Math.sin(Math.PI * (s - 1.2) / 0.6); feet = 87 + bend; }
      const vy = s < 1.2 ? (s - 0.6) : 0;
      g.path([[52, 87], [85, 87 + bend * 0.35], [117, 87 + bend]], { c: '#111', w: 4 });
      g.line(52, 87, 52, 200, { c: '#111', w: 4 });
      g.mv(90, 5, 32, 80, 0, feet - 85);
      if (Math.abs(vy) > 0.05) g.arrow(132, 50, 132, 50 + vy * 80, { c: '#e5322b', w: 4, head: 12 });
      // 右：彈起後入水
      const r = t % 3.6;
      let bend2, fx = 275, fy;
      if (r < 0.5) { bend2 = 18 * (1 - r / 0.5); fy = 87 + bend2; }
      else { bend2 = 0; const q = r - 0.5, v0 = 120, gg = 330; fy = 87 - v0 * q + 0.5 * gg * q * q; fx = 275 + 18 * q; }
      g.path([[222, 87], [252, 87 + bend2 * 0.35], [280, 87 + bend2]], { c: '#111', w: 4 });
      g.line(222, 87, 222, 200, { c: '#111', w: 4 });
      if (fy < 205) g.clipRect(0, 0, 318, 197, () => g.mv(265, 30, 32, 66, fx - 275, fy - 95));
      else g.circ(fx + 10, 197, 4 + (r - 2.5) * 20, { stroke: '#7ab7e0', w: 2, alpha: clamp(1 - (r - 2.6)) });
      const lab = r < 0.5 ? '彈力位能→動能' : (fy < 70 ? '動能→位能' : '位能→動能');
      g.text(lab, 300, 14, { size: 16, bold: true, c: '#e5322b', align: 'right' });
    }
  };

  /* p9-1 練習8：B 等速下降、A 沿斜面上升 */
  F.p09_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const blk = [[19, 72], [56, 55], [72, 91], [35, 106]], dir = [0.94, -0.34];
      g.erasePoly(blk); g.line(58, 75, 238, 6, { c: '#fff', w: 6 }); g.erase(265, 44, 32, 36);
      within(g, blk, () => g.line(0, 117, 257, 25, { c: '#000', w: 4 }));
      g.circ(252, 25, 22, { stroke: '#000', w: 3.5 });
      const u = eph(t, 0.5, 4.0), d = 40 * u;
      g.piece(blk, dir[0] * d, dir[1] * d);
      g.line(62 + dir[0] * d, 72 + dir[1] * d, 240, 4, { c: '#000', w: 3.5 });
      g.line(275, 30, 275, 52 + d, { c: '#000', w: 3.5 });
      g.mv(268, 50, 27, 28, 0, d);
      const k = eph(t, 0.8, 1.4);
      g.text('A 位能↑', 4, 12, { size: 18, bold: true, c: '#1d7fe3', align: 'left', alpha: k });
      g.text('B 位能↓', 348, 30, { size: 18, bold: true, c: '#e5322b', align: 'right', alpha: k });
    }
  };

  /* p9-2 斜拉行李：只有水平分力作功 */
  F.p09_2 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(0, 100, 175, 80); g.erase(170, 0, 219, 182); g.erase(80, 178, 200, 19);
      g.alpha(0.25, () => g.mv(0, 100, 92, 78, 0, 0));
      const u = eph(t, 0.4, 4.2), dx = -175 * (1 - u);
      g.clipRect(0, 0, 389, 197, () => g.mv(170, 0, 219, 182, dx, 0));
      const ox = 262 + dx, oy = 116;
      g.arrow(ox, oy, ox + 34, oy, { c: '#e5322b', w: 4, head: 11 });
      g.text('F∥', ox + 22, oy + 16, { size: 16, bold: true, c: '#e5322b' });
      const sx = 90 + 175 * u;
      g.line(90, 178, 90, 196, { c: '#000', w: 3 });
      if (u > 0.05) { g.arrow(90, 188, sx, 188, { c: '#000', w: 3, head: 14 }); g.text('S', (90 + sx) / 2, 173, { size: 24 }); }
      g.text('作功＝F∥×S', 6, 20, { size: 20, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 4.2, 4.6) });
    }
  };

  /* p9-3 貨物由甲滑下，在水平地面由乙滑到丙停止 */
  F.p09_3 = {
    dur: 6, draw(g, t) {
      g.base();
      const poly = [[47, 21], [91, 46], [77, 73], [32, 46]], pv = [55.5, 56.5], a0 = Math.atan2(150 - 56.5, 205 - 55.5);
      g.erasePoly(poly);
      within(g, poly, () => { g.line(28, 39, 205, 150, { c: '#666', w: 2 }); g.line(20, 44, 200, 154, { c: '#666', w: 2 }); g.line(0, 38, 28, 39, { c: '#666', w: 2 }); });
      let x, y, rot = 0, ke, pe, heat;
      const L1 = Math.hypot(205 - 55.5, 150 - 56.5);
      if (t < 0.4) { x = 55.5; y = 56.5; ke = 0; pe = 1; heat = 0; }
      else if (t < 2.0) { const u = ph(t, 0.4, 2.0), s = u * u; x = lerp(55.5, 205, s); y = lerp(56.5, 150, s); pe = 1 - s; ke = 0.7 * s; heat = 0.3 * s; }
      else if (t < 4.4) { const u = ph(t, 2.0, 4.4), s = 1 - (1 - u) * (1 - u); x = 205 + 135 * s; y = 150; pe = 0; ke = 0.7 * (1 - s); heat = 0.3 + 0.7 * s; rot = -a0 * eph(t, 2.0, 2.25); }
      else { x = 340; y = 150; pe = 0; ke = 0; heat = 1; rot = -a0; }
      if (t >= 2.0) rot = -a0 * eph(t, 2.0, 2.25);
      g.piece(poly, x - pv[0], y - pv[1], { px: pv[0], py: pv[1], rot });
      g.bars(318, 92, [{ v: pe, c: '#1d7fe3', label: '位能' }, { v: ke, c: '#e5322b', label: '動能' }, { v: heat, c: '#f08a00', label: '熱' }], { bw: 18, gap: 14, h: 64, size: 13 });
    }
  };

  /* p9-4 以 90N 沿光滑斜面等速推上 */
  F.p09_4 = {
    dur: 6, draw(g, t) {
      g.base();
      const b0 = [[3, 182], [39, 165], [53, 193], [17, 212]], t0 = [[235, 47], [267, 30], [288, 63], [253, 79]];
      g.erasePoly(b0); g.erasePoly(t0); g.erase(282, 20, 42, 36);
      within(g, b0, () => g.line(25, 207, 280, 62, { c: '#000', w: 6 }));
      within(g, t0, () => { g.line(25, 207, 280, 62, { c: '#000', w: 6 }); g.line(280, 62, 280, 209, { c: '#000', w: 6 }); });
      const dir = [0.864, -0.503], u = eph(t, 0.4, 4.0), d = 268 * u;
      g.piece(b0, dir[0] * d, dir[1] * d);
      const fx = 48 + dir[0] * d, fy = 178 + dir[1] * d;
      g.arrow(fx, fy, fx + dir[0] * 34, fy + dir[1] * 34, { c: '#e5322b', w: 4, head: 12 });
      const k = eph(t, 4.1, 4.5);
      g.text('90 N×5 m＝W×3 m', 4, 16, { size: 19, bold: true, c: '#e5322b', align: 'left', alpha: k });
      g.text('W＝150 N', 4, 44, { size: 19, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 4.5, 4.9) });
    }
  };

  /* p9-5 三種方式升高 3 公尺：作功相同 */
  F.p09_5 = {
    dur: 6, draw(g, t) {
      g.base();
      const u = eph(t, 0.5, 4.0);
      // 甲：直接上提
      g.erase(40, 0, 64, 157);
      g.mv(40, 0, 64, 157, 0, 63 * (1 - u));
      // 乙：4 公尺斜面
      const pb = [[208, 124], [258, 92], [296, 148], [244, 180]], db = [0.864, -0.504];
      g.erasePoly(pb); g.erase(262, 50, 112, 76);
      within(g, pb, () => g.line(190, 206, 355, 110, { c: '#000', w: 3 }));
      const sb = lerp(-50, 62, u);
      g.piece(pb, db[0] * sb, db[1] * sb);
      const ab = [276 + db[0] * sb, 121 + db[1] * sb];
      g.arrow(ab[0], ab[1], ab[0] + db[0] * 68, ab[1] + db[1] * 68, { c: '#000', w: 2.5, head: 14 });
      g.text('Fb', ab[0] + 40, ab[1] - 44, { size: 26, serif: true, it: true });
      // 丙：6 公尺斜面
      const pc = [[548, 109], [606, 85], [632, 143], [572, 170]], dc = [0.917, -0.4];
      g.erasePoly(pc); g.erase(612, 50, 132, 70);
      within(g, pc, () => g.line(470, 210, 695, 112, { c: '#000', w: 3 }));
      const sc = lerp(-95, 62, u);
      g.piece(pc, dc[0] * sc, dc[1] * sc);
      const ac = [616 + dc[0] * sc, 116 + dc[1] * sc];
      g.arrow(ac[0], ac[1], ac[0] + dc[0] * 46, ac[1] + dc[1] * 46, { c: '#000', w: 2.5, head: 14 });
      g.text('Fc', ac[0] + 26, ac[1] - 34, { size: 26, serif: true, it: true });
      // 力的大小與作功
      g.text('Fa＝W', 112, 22, { size: 22, bold: true, c: '#e5322b', align: 'left' });
      g.text('Fb＝¾W', 222, 22, { size: 22, bold: true, c: '#e5322b', align: 'left' });
      g.text('Fc＝½W', 480, 22, { size: 22, bold: true, c: '#e5322b', align: 'left' });
      const k = eph(t, 0.5, 4.0);
      g.text(`三者作功都＝${fmt(3 * k, 1)} W`, 480, 50, { size: 20, bold: true, c: '#8e44ad', align: 'left' });
    }
  };

  /* p10-1 螺旋滑水道：位能轉為動能 */
  F.p10_1 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(176, 0, 70, 71, g.pick(150, 30));
      const N = 3.2, path = s => { // s: 0..1
        if (s < 0.06) { const q = s / 0.06; return [lerp(210, 222, q), lerp(72, 90, q)]; }
        const q = (s - 0.06) / 0.94, ph2 = q * N * Math.PI * 2, cx = 238 + 18 * q;
        return [cx + 42 * Math.sin(ph2 - 0.3) * (q < 0.97 ? 1 : 0.5), 100 + q * 140 - 20 * Math.cos(ph2 - 0.3)];
      };
      let s, kid;
      if (t < 0.6) { g.mv(176, 0, 70, 71, 0, 0); s = 0; kid = false; }
      else { s = clamp(ph(t, 0.6, 4.6) ** 1.3); kid = true; }
      if (kid) { const [x, y] = path(s); g.mv(176, 0, 70, 71, x - 211, y - 50, { s: 0.42, px: 211, py: 62 }); if (s >= 1) g.circ(x, 244, 6 + (t - 4.6) * 14, { stroke: '#7ab7e0', w: 3, alpha: clamp(1 - (t - 4.6)) }); }
      g.bars(330, 180, [{ v: 1 - s, c: '#1d7fe3', label: '位能' }, { v: s, c: '#e5322b', label: '動能' }], { bw: 18, gap: 14, h: 100, size: 14 });
      if (s >= 1) g.text('Ek＝mgh＝5000 J', 300, 22, { size: 18, bold: true, c: '#e5322b' });
    }
  };

  /* p10-2 滑車：重力與位移垂直，不作功 */
  F.p10_2 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(0, 24, 168, 44); g.erase(150, 128, 60, 68); g.erase(175, 68, 12, 62);
      const u = eph(t, 0.5, 3.8), d = 40 * u;
      g.mv(0, 24, 82, 44, d, 0);
      g.line(78 + d, 52, 172, 52, { c: '#000', w: 3 });
      g.line(181, 66, 181, 132 + d, { c: '#000', w: 3 });
      g.mv(150, 128, 60, 68, 0, d);
      g.arrow(40 + d, 48, 40 + d, 88, { c: '#1d7fe3', w: 4, head: 12 });
      g.text('重力', 60 + d, 98, { size: 16, bold: true, c: '#1d7fe3', align: 'left' });
      g.arrow(20, 140, 20 + 60 * u, 140, { c: '#333', w: 3, head: 12 });
      g.text('位移', 48, 160, { size: 16, c: '#333' });
      g.text('重力⊥位移', 6, 196, { size: 18, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 3.9, 4.3) });
      g.text('重力作功＝0', 6, 222, { size: 18, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 3.9, 4.3) });
    }
  };
})();
