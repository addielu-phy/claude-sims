/* 第六節練習題：p32–p34 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const { stretchV, spin, rot, within, rotDisk } = F;

  /* p32-4 練習8：開瓶器（槓桿） */
  F.p32_4 = {
    dur: 3, draw(g, t) {
      g.base();
      const poly = [[8, 45], [60, 33], [185, 58], [187, 108], [150, 110], [105, 96], [100, 76], [25, 76], [8, 72]], A = [16, 66];
      const cl = g.clean('o', q => { q.inpaint(140, 20, 66, 95, IS.red, 2); q.inpaint(120, 80, 60, 60, IS.blue, 2); });
      g.erasePoly(poly);
      const a = -deg(5) * eph(pp(t, 3), 0.15, 0.85);
      g.src(cl, () => g.tf(A[0], A[1], a, () => g.piece(poly, 0, 0)));
      const C = rot([168, 82], A, a);
      g.arrow(C[0], C[1], C[0] + 30, C[1] - 52, { c: '#e5322b', w: 4, head: 13 });
      g.arrow(C[0] - 10, C[1] + 14, C[0] - 38, C[1] + 48, { c: '#1d3a9a', w: 3, head: 11 });
      g.circ(A[0], A[1], 6, { stroke: '#1d7fe3', w: 3 });
      g.text('支點 A', 4, 22, { size: 16, bold: true, c: '#1d7fe3', align: 'left' });
    }
  };

  /* p32-5 練習9：指甲刀的兩個槓桿 */
  F.p32_5 = {
    dur: 3, draw(g, t) {
      g.base();
      const poly = [[10, 20], [236, 60], [242, 76], [206, 92], [10, 44]], P = [226, 70];
      g.erasePoly(poly);
      const a = -deg(3) * eph(pp(t, 3), 0.15, 0.85);
      g.tf(P[0], P[1], a, () => g.piece(poly, 0, 0));
      const k = 0.5 + 0.5 * Math.sin(t * 4);
      g.circ(226, 68, 9, { stroke: '#e5322b', w: 3, alpha: k }); g.circ(20, 108, 9, { stroke: '#e5322b', w: 3, alpha: k });
      g.text('支點', 262, 46, { size: 16, bold: true, c: '#e5322b', alpha: k }); g.text('支點', 60, 140, { size: 16, bold: true, c: '#e5322b', alpha: k });
    }
  };

  /* p32-6 練習10：哪一種最省力 */
  F.p32_6 = {
    dur: 6, draw(g, t) {
      g.base();
      const L = [['Fa＝W', 160], ['Fb＝W', 380], ['Fc≈0.7W', 700], ['Fd＝½W', 924]];
      L.forEach(([s, x], i) => g.text(s, x, 236, { size: 22, bold: true, c: i === 3 ? '#e5322b' : '#555', align: i === 3 ? 'right' : 'center', alpha: eph(t, 0.4 + i * 0.6, 0.8 + i * 0.6) }));
      const k = eph(t, 3.2, 3.6);
      g.rrect(800, 100, 76, 90, 12, { stroke: '#e5322b', w: 4, alpha: k * (0.6 + 0.4 * Math.sin(t * 5)) });
      g.text('最省力', 902, 128, { size: 20, bold: true, c: '#e5322b', alpha: k });
    }
  };

  /* p32-7 練習11：兩斜面推上同高度 */
  F.p32_7 = {
    dur: 5, draw(g, t) {
      g.base();
      const pl = [[46, 62], [82, 46], [98, 80], [60, 96]], pr = [[262, 40], [298, 64], [280, 92], [246, 68]];
      const dl = [0.9, -0.434], dr = [-0.8, -0.6];
      g.erasePoly(pl); g.erasePoly(pr);
      within(g, pl, () => g.line(55, 93, 192, 27, { c: '#555', w: 3 })); within(g, pr, () => g.line(280, 93, 192, 27, { c: '#555', w: 3 }));
      const u = eph(t, 0.4, 3.6);
      g.piece(pl, dl[0] * 85 * u, dl[1] * 85 * u); g.piece(pr, dr[0] * 52 * u, dr[1] * 52 * u);
      g.text('同高度：甲的斜面較長較省力', 172, 132, { size: 18, bold: true, c: '#e5322b', alpha: eph(t, 3.6, 4.0) });
    }
  };

  /* p33-1 練習12：四種機械的省力程度 */
  F.p33_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const L = [['F＝¼R', 220, true], ['F＝½R', 480, false], ['F＝¼R', 760, true], ['F＝5R', 930, false]];
      L.forEach(([s, x, hi], i) => g.text(s, x, 236, { size: 28, bold: true, c: t > 3.6 && hi ? '#e5322b' : '#555', alpha: eph(t, 0.3 + i * 0.7, 0.7 + i * 0.7), bg: 'rgba(255,255,255,.85)' }));
      spin(g, 418, 135, 20, t * 1.5, '#e5322b'); spin(g, 460, 70, 20, t * 1.5, '#e5322b'); spin(g, 943, 82, 78, t * 0.6, '#e5322b'); spin(g, 943, 82, 40, t * 0.6, '#1d7fe3');
      if (t > 3.6) g.text('甲＝丙', 625, 236, { size: 24, bold: true, c: '#e5322b', alpha: eph(t, 3.6, 4) });
    }
  };

  /* p33-2 練習13：斜面與定滑輪把同重物升到同高度 */
  F.p33_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const poly = [[0, 138], [40, 122], [100, 98], [112, 112], [58, 160], [18, 184], [0, 184]], dir = [0.87, -0.494];
      g.erasePoly(poly);
      within(g, poly, () => { g.line(20, 180, 240, 55, { c: '#222', w: 2.5 }); g.line(20, 180, 240, 180, { c: '#222', w: 2.5 }); });
      const u = eph(pp(t, 5), 0.1, 0.9), d = 100 * u;
      g.piece(poly, dir[0] * d, dir[1] * d);
      g.erase(326, 108, 48, 121); g.line(345, 70, 345, 182 - d / 2, { c: '#222', w: 2.5 }); g.mv(330, 178, 40, 40, 0, -d / 2);
      g.erase(284, 70, 13, 78); g.line(290, 72, 290, 118 + d / 4, { c: '#222', w: 2.5 }); g.arrow(290, 112 + d / 4, 290, 134 + d / 4, { c: '#222', w: 3, head: 12 });
      g.text('甲：½W × 2h', 4, 14, { size: 17, bold: true, c: '#e5322b', align: 'left' });
      g.text('乙：W × h', 4, 38, { size: 17, bold: true, c: '#1d7fe3', align: 'left' });
    }
  };

  /* p33-3 練習14：定滑輪與動滑輪各升高 2 m */
  F.p33_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 18 * eph(pp(t, 5), 0.1, 0.9);
      // 定滑輪
      g.erase(60, 72, 12, 96); g.erase(42, 162, 42, 36); g.erase(119, 72, 14, 70);
      g.line(65, 72, 65, 165 - d, { c: '#333', w: 2 }); g.mv(42, 162, 42, 36, 0, -d);
      g.line(125, 72, 125, 120 + d, { c: '#333', w: 2 }); g.arrow(125, 112 + d, 125, 140 + d, { c: '#333', w: 3, head: 12 });
      spin(g, 95, 72, 24, -d / 24, '#e5322b');
      // 動滑輪
      g.erase(229, 14, 12, 92); g.erase(281, 44, 12, 60); g.erase(230, 70, 62, 128);
      g.line(235, 14, 235, 100 - d, { c: '#333', w: 2 }); g.line(286, 100 - d, 286, 62 - 2 * d, { c: '#333', w: 2 }); g.arrow(286, 72 - 2 * d, 286, 46 - 2 * d, { c: '#333', w: 3, head: 12 });
      g.mv(230, 70, 62, 128, 0, -d);
      spin(g, 260, 100 - d, 20, -d / 20, '#e5322b');
    }
  };

  /* p33-4 練習15：槓桿加滑輪 */
  F.p33_4 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [25, 125], lever = [[20, 85], [165, 85], [165, 132], [20, 132]], k = eph(pp(t, 5), 0.1, 0.9), a = -deg(4) * k;
      g.erasePoly(lever);
      g.path([[16, 140], [34, 140], [25, 125]], { fill: '#000', c: '#000', w: 1, close: true });
      g.tf(P[0], P[1], a, () => g.piece(lever, 0, 0));
      const d = 135 * Math.sin(-a);
      g.erase(140, 58, 52, 70); g.mv(140, 58, 52, 70, 0, -d);
      g.erase(196, 48, 22, 62); g.mv(196, 48, 22, 62, 0, 2 * d);
    }
  };

  /* p33-5 練習18：滑輪組，F 為物重一半 */
  F.p33_5 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 10 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(22, 10, 90, 145);
      g.line(32, 10, 32, 85 - d, { c: '#333', w: 2 }); g.line(70, 30, 70, 85 - d, { c: '#333', w: 2 });
      g.line(97, 30, 97, 86 + 2 * d, { c: '#333', w: 2 }); g.arrow(97, 80 + 2 * d, 97, 96 + 2 * d, { c: '#333', w: 2, head: 9 });
      g.mv(64, 8, 40, 42); g.mv(28, 62, 50, 92, 0, -d); g.mv(88, 96, 24, 26);
      spin(g, 82, 30, 12, 2 * d / 14, '#e5322b'); spin(g, 52, 85 - d, 16, d / 16, '#e5322b');
    }
  };

  /* p33-6 練習19：兩彈簧受力 */
  F.p33_6 = {
    dur: 2, draw(g, t) {
      g.base();
      const dy = 6 * Math.sin(t * Math.PI);
      g.erase(30, 138, 34, 106); stretchV(g, 30, 138, 198, 34, 138, 198 + dy); g.mv(6, 196, 80, 48, 0, dy);
      g.erase(60, 14, 32, 62); stretchV(g, 60, 14, 74, 32, 14, 74 + dy / 2);
      g.erase(14, 74, 70, 66); g.line(20, 14, 20, 100 + dy / 2, { c: '#555', w: 2 }); g.mv(16, 74, 66, 66, 0, dy / 2);
    }
  };

  /* p33-7 練習20：彈簧秤讀數 */
  F.p33_7 = {
    dur: 3, draw(g, t) {
      g.base();
      const k = 0.55 + 0.45 * Math.sin(t * Math.PI * 2 / 3);
      g.rrect(110, 54, 70, 22, 4, { stroke: '#e5322b', w: 3, alpha: k });
      g.text('讀數＝10 kgw', 140, 112, { size: 20, bold: true, c: '#e5322b', bg: 'rgba(255,255,255,.9)' });
      g.arrow(38, 120, 38, 150, { c: '#1d7fe3', w: 3, head: 10, alpha: k }); g.arrow(250, 120, 250, 150, { c: '#1d7fe3', w: 3, head: 10, alpha: k });
    }
  };

  /* p34-1 練習21：乙浸在水中，浮力使兩物平衡 */
  F.p34_1 = {
    dur: 3, draw(g, t) {
      g.base();
      const c = g.c; c.save(); c.strokeStyle = 'rgba(80,160,220,.9)'; c.lineWidth = 2; c.beginPath();
      for (let x = 92; x <= 178; x += 2) { const y = 127 + 2 * Math.sin(x * 0.18 - t * 5); x === 92 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke(); c.restore();
      const k = eph(t, 0.2, 0.6);
      g.arrow(122, 175, 122, 140, { c: '#1d7fe3', w: 3, head: 10, alpha: k });
      g.text('浮力', 152, 150, { size: 14, bold: true, c: '#1d7fe3', alpha: k });
    }
  };

  /* p34-2 練習22：猴子爬繩，鏡子同步上升 */
  F.p34_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const d = 34 * eph(pp(t, 6), 0.1, 0.9);
      g.erase(14, 68, 52, 132); g.erase(86, 68, 46, 142);
      g.line(46, 40, 46, 200 - d, { c: '#333', w: 2 }); g.line(117, 40, 117, 125 - d, { c: '#333', w: 2 });
      g.mv(14, 110, 52, 90, 0, -d); g.mv(86, 120, 46, 90, 0, -d);
      spin(g, 82, 40, 26, d / 26, '#e5322b');
    }
  };

  /* p34-3 練習23：滑輪組 */
  F.p34_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 10 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(10, 60, 30, 60); g.line(46, 38, 18 - d * 0.35, 104 + 2 * d * 0.9, { c: '#333', w: 2 });
      g.arrow(24 - d * 0.35, 92 + 2 * d * 0.9, 18 - d * 0.35, 106 + 2 * d * 0.9, { c: '#333', w: 2, head: 9 });
      g.mv(4, 92, 20, 24);
      g.erase(36, 56, 54, 142); stretchV(g, 36, 40, 66, 54, 40, 66 - d); g.mv(36, 66, 54, 132, 0, -d);
      spin(g, 60, 35, 14, d / 14, '#e5322b'); spin(g, 60, 80 - d, 14, -d / 14, '#e5322b');
    }
  };

  /* p34-4 練習24：雙斜面平衡 */
  F.p34_4 = {
    dur: 4, draw(g, t) {
      g.base();
      const A = [[70, 92], [118, 38], [208, 62], [182, 120], [96, 130]], B = [[208, 96], [236, 40], [292, 70], [272, 132], [222, 128]];
      const s = 5 * Math.sin(t * 3) * Math.exp(-(t % 4) * 0.8), dl = [0.82, -0.57], dr = [0.675, 0.738];
      g.erasePoly(A); g.erasePoly(B);
      within(g, A, () => g.line(10, 165, 178, 48, { c: '#000', w: 4 })); within(g, B, () => g.line(178, 48, 285, 165, { c: '#000', w: 4 }));
      g.piece(A, dl[0] * s, dl[1] * s); g.piece(B, dr[0] * -s, dr[1] * -s);
      rotDisk(g, 400, 105, 31, -s / 10); rotDisk(g, 612, 118, 28, s / 10);
      g.text('720×h/60＝B×h/40', 4, 12, { size: 16, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 0.5, 1) });
      g.text('600×h/100＝480×h/x', 364, 12, { size: 16, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 1, 1.5) });
    }
  };
})();
