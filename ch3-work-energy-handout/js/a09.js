/* 第六節 斜面、螺旋與練習：p29–p32 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const { stretchV, spin, rot, within } = F;

  /* p29-2 斜面：F 需克服下滑分力 */
  F.p29_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const blk = [[94, 93], [149, 70], [166, 108], [110, 131]], dir = [0.936, -0.351], tri = [[25, 162], [190, 100], [190, 162]];
      const lp = g.pick(80, 152);
      g.erasePoly(blk); g.erasePoly([[146, 92], [150, 78], [224, 56], [228, 72], [160, 98]]);
      within(g, blk, () => { g.path(tri, { fill: lp, c: 'none', close: true }); g.line(25, 162, 190, 100, { c: '#5b2a6e', w: 2 }); });
      g.c.save(); g.c.beginPath(); g.c.rect(124, 104, 14, 58); g.c.clip(); g.path(tri, { fill: lp, c: 'none', close: true }); g.c.restore();
      const d = lerp(-55, 30, eph(pp(t, 5), 0.1, 0.9));
      g.piece(blk, dir[0] * d, dir[1] * d);
      const cx = 130 + dir[0] * d, cy = 102 + dir[1] * d;
      g.arrow(cx, cy, cx, cy + 50, { c: '#1d4fa0', w: 3.5, head: 12 });
      g.arrow(cx + 26, cy - 10, cx + 26 + dir[0] * 70, cy - 10 + dir[1] * 70, { c: '#1d4fa0', w: 3, head: 12 });
    }
  };

  /* p29-3 斜面上的受力：等速推上斜面 */
  F.p29_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const poly = [[165, 25], [330, 4], [330, 38], [300, 48], [300, 60], [270, 190], [200, 190], [160, 150]], dir = [0.876, -0.482];
      g.erasePoly(poly);
      within(g, poly, () => g.line(40, 201, 322, 46, { c: '#000', w: 5 }));
      const d = lerp(-70, 14, eph(pp(t, 5), 0.1, 0.9));
      g.piece(poly, dir[0] * d, dir[1] * d);
      g.text('等速：F＝W sinθ＋摩擦力', 6, 18, { size: 18, bold: true, c: '#e5322b', align: 'left', alpha: eph(t % 5, 0.3, 0.8) });
    }
  };

  /* p30-1 範例4：沿斜坡推手推車 */
  F.p30_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const gray = g.pick(300, 90), dir = [0.974, -0.228];
      g.erase(4, 10, 150, 80);
      g.c.save(); g.c.beginPath(); g.c.rect(4, 10, 150, 80); g.c.clip(); g.path([[55, 107], [440, 17], [440, 107]], { fill: gray, c: '#555', w: 1.5, close: true }); g.c.restore();
      const s = eph(t, 0.4, 4.4), d = 198 * s;
      g.mv(4, 10, 150, 80, dir[0] * d, dir[1] * d);
      g.text(`走 ${fmt(10 * s, 1)} m，位能增加 ${fmt(800 * s, 0)} J`, 6, 14, { size: 18, bold: true, c: '#1d7fe3', align: 'left', alpha: clamp(d / 30), bg: '#fff' });
    }
  };

  /* p30-2 類題：沿斜面拉上 */
  F.p30_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const blk = [[28, 177], [72, 156], [90, 196], [46, 218]], dir = [0.898, -0.44];
      g.erasePoly(blk); g.line(70, 166, 284, 64, { c: '#fff', w: 7 });
      g.line(45, 216, 290, 95, { c: '#000', w: 5 }); within(g, blk, () => g.line(40, 218, 300, 218, { c: '#000', w: 5 }));
      const d = 150 * eph(t, 0.4, 4.4);
      g.piece(blk, dir[0] * d, dir[1] * d);
      g.line(76 + dir[0] * d, 162 + dir[1] * d, 286, 64, { c: '#000', w: 2.5 });
      for (let i = 0; i < 4; i++) { const y = 80 + ((i * 12 + d * 0.6) % 48); g.line(301, y, 311, y, { c: '#e5322b', w: 2 }); }
      g.text(`拉繩作功＝300×${fmt(5 * d / 273, 1)}`, 6, 14, { size: 17, bold: true, c: '#e5322b', align: 'left' });
    }
  };

  /* p31-1 螺旋為斜面之變形 */
  F.p31_1 = {
    dur: 4, draw(g, t) {
      g.base();
      const u = (t % 2) / 2, x = lerp(122, 22, u), y = lerp(208, 160, u);
      g.ball(x, y - 6, 7, '#e5322b', { dark: '#7a0d0d' });
      const off = (t * 28) % 55, c = g.c;
      c.save(); c.beginPath(); c.rect(222, 32, 112, 204); c.clip();
      c.drawImage(g.img, 222, 32, 112, 230, 222, 32 - off, 112, 230);
      c.drawImage(g.img, 222, 32, 112, 230, 222, 32 - off + 220, 112, 230);
      c.restore();
      g.arcArrow(278, 22, 60, 0.3, 2.7, { ry: 10, c: '#e5322b', w: 3 });
    }
  };

  /* p31-2 螺旋起重機：轉一圈上升一個螺距 */
  F.p31_2 = {
    dur: 4, draw(g, t) {
      g.base();
      const a = -(t / 4) * Math.PI * 2, dh = 10 * (t / 4), c = g.c;
      g.erase(0, 0, 327, 200); g.erase(240, 60, 87, 75);
      c.save(); c.beginPath(); c.rect(55, 128, 70, 74); c.clip(); c.drawImage(g.img, 55, 120, 70, 82, 55, 120 - (t * 12) % 26, 70, 82); c.drawImage(g.img, 55, 120, 70, 82, 55, 120 - (t * 12) % 26 + 26, 70, 82); c.restore();
      g.mv(55, 128, 70, 14, 0, -dh);
      g.mv(10, 0, 200, 104, 0, -dh);
      const sx = Math.cos(a);
      g.mv(110, 103, 200, 24, 0, -dh, { s: Math.abs(sx) < 0.05 ? 0.05 : sx, sy: 1, px: 85, py: 115 });
      g.mv(55, 98, 65, 30, 0, -dh);
      g.c.save(); g.c.setLineDash([6, 6]); g.c.strokeStyle = 'rgba(229,50,43,.5)'; g.c.lineWidth = 2; g.c.beginPath(); g.c.ellipse(85, 115 - dh, 205, 22, 0, 0, Math.PI * 2); g.c.stroke(); g.c.restore();
      const ex = 85 + 205 * Math.cos(a), ey = 115 - dh + 22 * Math.sin(a); g.arrowA(ex, ey, Math.atan2(-22 * Math.cos(a), 205 * Math.sin(a)), 26, { c: '#e5322b', w: 3, head: 12 });
      g.text('F', 250, 70, { size: 30, it: true, serif: true });
    }
  };

  /* p32-1 練習4：指甲刀（槓桿） */
  F.p32_1 = {
    dur: 3, draw(g, t) {
      g.base();
      const poly = [[46, 84], [272, 64], [290, 78], [270, 95], [120, 106], [62, 106]], P = [52, 98];
      g.erasePoly(poly);
      const a = deg(4) * eph(pp(t, 3), 0.15, 0.85);
      g.tf(P[0], P[1], a, () => g.piece(poly, 0, 0));
      const E = rot([262, 80], P, a);
      g.arrow(E[0], E[1] - 40, E[0], E[1] - 4, { c: '#e5322b', w: 4, head: 12 });
    }
  };

  /* p32-2 練習5：動滑輪等速上升 */
  F.p32_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 16 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(36, 50, 14, 80); g.erase(101, 22, 12, 108); g.erase(40, 96, 70, 231);
      g.line(43, 128 - d, 43, 62 - 2 * d, { c: '#333', w: 2 }); g.arrow(43, 76 - 2 * d, 43, 52 - 2 * d, { c: '#e5322b', w: 3, head: 12 });
      g.line(107, 22, 107, 128 - d, { c: '#333', w: 2 });
      g.mv(40, 96, 70, 231, 0, -d);
      spin(g, 75, 128 - d, 26, -d / 26, '#fff');
    }
  };

  /* p32-3 練習7：輪軸 */
  F.p32_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const D = 30 * eph(pp(t, 5), 0.1, 0.9);
      // 左：側視
      g.erase(28, 156, 12, 40); g.erase(8, 196, 62, 89); g.erase(90, 122, 10, 70); g.erase(78, 186, 36, 42);
      g.line(33, 156, 33, 196 + D, { c: '#666', w: 2 }); g.mv(8, 196, 62, 89, 0, D);
      g.line(95, 122, 95, 192 - D / 2, { c: '#666', w: 2 }); g.mv(78, 186, 36, 42, 0, -D / 2);
      // 右：正視
      g.erase(211, 84, 10, 106); g.erase(198, 184, 38, 40); g.erase(320, 84, 10, 112); g.erase(296, 192, 58, 93);
      g.line(216, 80, 216, 190 - D / 2, { c: '#666', w: 2 }); g.mv(198, 184, 38, 40, 0, -D / 2);
      g.line(325, 80, 325, 196 + D, { c: '#666', w: 2 }); g.mv(296, 192, 58, 93, 0, D);
      spin(g, 254, 78, 62, D / 70, '#e5322b'); spin(g, 254, 78, 28, D / 70, '#1d7fe3');
    }
  };
})();
