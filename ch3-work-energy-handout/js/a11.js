/* 第四節 功率：p16–p18 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const { spin, within } = F;

  /* p16-1 功率表：P＝W÷t */
  F.p16_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const rows = [[68, 130], [132, 195], [197, 258]], k = Math.floor(t / 2) % 3, a = eph(t % 2, 0, 0.35) * (1 - eph(t % 2, 1.7, 2));
      const [y0, y1] = rows[k];
      g.rect(122, y0 + 2, 356, y1 - y0 - 4, { fill: 'rgba(255,236,80,0.35)', alpha: a }); g.rect(122, y0 + 2, 356, y1 - y0 - 4, { stroke: '#e5322b', w: 4, alpha: a });
      [[215, '÷'], [345, '＝']].forEach(([x, s]) => { g.circ(x, (y0 + y1) / 2, 18, { fill: '#e5322b', alpha: a }); g.text(s, x, (y0 + y1) / 2 + 1, { size: 28, bold: true, c: '#fff', alpha: a }); });
      g.circ(215, 40, 18, { fill: '#e5322b' }); g.text('÷', 215, 41, { size: 28, bold: true, c: '#fff' });
      g.circ(345, 40, 18, { fill: '#e5322b' }); g.text('＝', 345, 41, { size: 26, bold: true, c: '#fff' });
    }
  };

  /* p17-1 練習5：沿圓形軌道推一周 */
  F.p17_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const C = [117, 108], c = g.c;
      c.save(); c.beginPath(); c.arc(C[0], C[1], 104, 0, Math.PI * 2); c.arc(C[0], C[1], 73, 0, Math.PI * 2, true); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill('evenodd'); c.restore();
      const a = -Math.PI / 2 + (t / 5) * Math.PI * 2 * (t < 5 ? 1 : 0) + (t >= 5 ? Math.PI * 2 : 0), R = 89;
      const x = C[0] + R * Math.cos(a), y = C[1] + R * Math.sin(a);
      g.mv(100, 14, 36, 26, x - 118, y - 27, { rot: a + Math.PI / 2 });
      g.arrowA(x + Math.cos(a + Math.PI / 2) * 20, y + Math.sin(a + Math.PI / 2) * 20, a + Math.PI / 2, 28, { c: '#e5322b', w: 4, head: 12 });
      g.text(`路程 ${fmt(400 * Math.min(1, t / 5), 0)} m`, C[0], C[1] - 14, { size: 16, bold: true, c: '#333' });
      g.text(t < 5 ? '施力 20 N' : 'P＝8000÷50', C[0], C[1] + 10, { size: 16, bold: true, c: '#e5322b' });
      if (t >= 5) g.text('＝160 W', C[0], C[1] + 32, { size: 16, bold: true, c: '#e5322b' });
    }
  };

  /* p17-2 練習7：F–x 圖下面積＝功 */
  F.p17_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const X = m => 72 + 37.6 * m, Y = n => 164 - 3.05 * n, s = 5 * eph(t, 0.4, 4.4);
      const c = g.c; c.save(); c.fillStyle = 'rgba(29,127,227,.28)';
      c.fillRect(X(0), Y(20), X(Math.min(s, 2)) - X(0), Y(0) - Y(20));
      if (s > 2) c.fillRect(X(2), Y(40), X(s) - X(2), Y(0) - Y(40));
      c.restore();
      g.line(X(s), Y(0), X(s), Y(s < 2 ? 20 : 40), { c: '#1d7fe3', w: 2.5 });
      const W = s <= 2 ? 20 * s : 40 + 40 * (s - 2);
      g.text(`功＝面積＝${fmt(W, 0)} J`, 310, 16, { size: 19, bold: true, c: '#1d7fe3', align: 'right' });
      if (t > 4.5) g.text('P＝160÷5＝32 W', 310, 42, { size: 19, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 4.5, 4.9) });
    }
  };

  /* p18-1 練習13：貨物滑下後在水平地面上被摩擦力停止 */
  F.p18_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const poly = [[52, 26], [86, 47], [74, 69], [40, 48]], pv = [57.5, 57], a0 = Math.atan2(80, 134);
      g.erasePoly(poly);
      within(g, poly, () => { g.line(28, 41, 192, 137, { c: '#333', w: 2 }); g.line(22, 45, 186, 139, { c: '#333', w: 2 }); });
      let x, y, rot = 0;
      if (t < 0.4) { x = pv[0]; y = pv[1]; }
      else if (t < 1.9) { const s = ph(t, 0.4, 1.9) ** 2; x = lerp(pv[0], 192, s); y = lerp(pv[1], 136, s); }
      else { const u = ph(t, 1.9, 4.3), s = 1 - (1 - u) ** 2; x = 192 + 40 * s; y = 136; rot = -a0 * eph(t, 1.9, 2.1); }
      g.piece(poly, x - pv[0], y - pv[1], { px: pv[0], py: pv[1], rot });
      if (t > 1.9 && t < 4.3) g.arrow(x - 10, 132, x - 46, 132, { c: '#1d7fe3', w: 3.5, head: 11 });
      g.text('摩擦力作負功', 274, 16, { size: 15, bold: true, c: '#1d7fe3', align: 'right', alpha: eph(t, 2.0, 2.4), bg: '#fff' });
    }
  };

  /* p18-2 練習14：拖行李箱等速走 10 公尺 */
  F.p18_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const grp = [[16, 4], [192, 4], [192, 36], [172, 36], [172, 84], [132, 84], [132, 136], [16, 136]];
      g.erasePoly(grp); g.erase(222, 70, 92, 66);
      g.alpha(0.25, () => g.mv(222, 70, 92, 66));
      const dx = 206 * eph(t, 0.4, 4.2);
      g.piece(grp, dx, 0);
      g.arrow(102 + dx, 75, 102 + dx + 5 * 15, 75, { c: '#e5322b', w: 3.5, head: 12, alpha: eph(t, 0.4, 0.8) });
      g.text('5 kgw', 134 + dx, 92, { size: 14, bold: true, c: '#e5322b' });
    }
  };

  /* p18-3 練習15：電動機以定滑輪等速拉物上斜面 */
  F.p18_3 = {
    dur: 6, draw(g, t) {
      g.base();
      const blk = [[14, 110], [72, 79], [93, 118], [38, 154]], dir = [0.866, -0.5];
      g.erasePoly(blk); g.line(80, 98, 206, 46, { c: '#fff', w: 5 });
      within(g, blk, () => { g.line(25, 156, 215, 46, { c: '#000', w: 5 }); g.line(20, 158, 120, 158, { c: '#000', w: 5 }); });
      const d = 100 * eph(t, 0.4, 4.4);
      g.piece(blk, dir[0] * d, dir[1] * d);
      g.line(76 + dir[0] * d, 96 + dir[1] * d, 210, 42, { c: '#000', w: 2 });
      spin(g, 250, 124, 10, d / 10, '#e5322b'); spin(g, 226, 36, 14, d / 14, '#e5322b');
      g.text(`v＝50 cm/s`, 6, 20, { size: 16, bold: true, c: '#e5322b', align: 'left' });
    }
  };
})();
