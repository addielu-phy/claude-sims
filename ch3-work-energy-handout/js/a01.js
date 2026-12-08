/* 第一節 功與動能：p1–p3 */
(function () {
  const F = window.FIG = window.FIG || {};
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;

  /* S 位移標示：從 x0 長到 x1 */
  function sbar(g, x0, x1, y, o = {}) {
    const top = y - (o.up ?? 12), bot = y + (o.dn ?? 20);
    g.line(x0, top, x0, bot, { w: 2, c: '#333' });
    if (x1 - x0 > 6) { g.arrow(x0, y, x1, y, { w: 2, c: '#333', head: 16, hw: 5, both: o.both }); g.line(x1, top, x1, bot, { w: 2, c: '#333' }); }
    if (x1 - x0 > 50 && o.label !== false) g.text(o.label || 'S', (x0 + x1) / 2, y + (o.ly ?? 22), o.ly === 0 ? { size: o.size || 30, bg: '#fff', pad: 6 } : { size: o.size || 30 });
  }
  F.sbar = sbar;

  /* p1-1 正功、負功、不作功三種情形 */
  F.p01_1 = {
    dur: 7, draw(g, t) {
      g.base();
      const u = eph(t, 0.6, 4.0), D = 196;
      // ① 力與位移同向：由靜止加速
      g.erase(0, 40, 375, 92); g.erase(80, 137, 240, 46);
            const xa = D * clamp(ph(t, 0.6, 4.0)) ** 2;
      g.mv(0, 55, 68, 64, xa, 0); g.mv(66, 72, 64, 61, xa, 0);
      sbar(g, 97, 97 + xa, 148);
      // ② 力與位移反向：滑行減速
      g.erase(395, 40, 350, 85); g.erase(420, 132, 240, 50);
      const ub = ph(t, 0.6, 4.0), xb = D * (1 - (1 - ub) ** 2);
      g.mv(401, 66, 63, 59, xb, 0); g.mv(462, 50, 80, 70, xb, 0);
      const vb = 1 - ub; if (t < 4.0) g.arrow(432 + xb - 25, 55, 432 + xb - 25 + 70 * vb + 1, 55, { c: '#2a9d3c', w: 4, head: 14 });
      if (t < 4.0 && vb > 0.15) g.text('v', 432 + xb - 35, 52, { size: 26, c: '#2a9d3c', it: true });
      sbar(g, 432, 432 + xb, 141);
      // ③ 力與位移垂直：等速移動
      g.erase(785, 0, 296, 129); g.erase(830, 134, 240, 50);
      const xc = D * ph(t, 0.6, 4.0);
      g.mv(812, 72, 64, 58, xc, 0); g.mv(832, 0, 56, 74, xc, 0);
      sbar(g, 844, 844 + xc, 145);
      // 結論
      const k = eph(t, 4.2, 4.8);
      if (k > 0) {
        g.text('W＞0', 190, 30, { size: 34, bold: true, c: '#e5322b', alpha: k });
        g.text('W＜0', 610, 30, { size: 34, bold: true, c: '#1d7fe3', alpha: k });
        g.text('W＝0', 970, 30, { size: 34, bold: true, c: '#555', alpha: k, align: 'right' });
      }
    }
  };

  /* p1-2 W＝F×S 與 W＝F∥×S（力的分解） */
  F.p01_2 = {
    dur: 8, draw(g, t) {
      g.base();
      const D = 275, u = eph(t, 0.8, 4.2);
      // 上圖：水平力
      g.erase(0, 0, 469, 81); g.erase(40, 86, 70, 38); g.erase(110, 86, 230, 30); g.erase(300, 86, 40, 38);
      g.mv(150, 79, 80, 9, -140, 0);
      const xa = D * u;
      g.mv(10, 8, 78, 72, xa, 0); g.mv(88, 14, 100, 42, xa, 0);
      g.rect(285, 10, 72, 70, { stroke: '#d99a2b', dash: [8, 6], w: 3, alpha: 1 - eph(t, 3.6, 4.2) });
      sbar(g, 48, 48 + xa, 103, { up: 12, dn: 12, size: 28, ly: 0 });
      // 下圖：斜向拉力分解
      g.erase(0, 146, 469, 135); g.erase(40, 288, 62, 42); g.erase(102, 288, 200, 32); g.erase(300, 288, 40, 42);
      g.mv(150, 280, 80, 9, -140, 0);
      const xb = D * eph(t, 1.8, 5.2), ox = 48 + xb, oy = 252;
      g.mv(10, 208, 78, 73, xb, 0);
      g.rect(285, 213, 72, 68, { stroke: '#d99a2b', dash: [8, 6], w: 3, alpha: 1 - eph(t, 4.6, 5.2) });
      const kc = eph(t, 0.3, 1.3);           // 分量長出
      const hi = 0.5 + 0.5 * Math.sin(t * 5); // 水平分量閃爍
      g.line(ox + 100, oy - 64, ox + 100, oy, { c: '#333', w: 2, dash: [6, 5], alpha: kc });
      g.line(ox, oy - 64, ox + 100, oy - 64, { c: '#333', w: 2, dash: [6, 5], alpha: kc });
      g.arrow(ox, oy, ox, oy - 64 * kc, { c: '#1d7fe3', w: 6, alpha: t > 1.8 ? 0.35 : 1 });
      g.arrow(ox, oy, ox + 100 * kc, oy, { c: t > 1.8 ? '#e5322b' : '#1d7fe3', w: 6 + (t > 1.8 ? 2 * hi : 0) });
      g.arrow(ox, oy, ox + 100, oy - 64, { c: '#1d7fe3', w: 6 });
      g.text('F', ox + 112, oy - 72, { size: 30 });
      g.text('F', ox - 4, oy - 88, { size: 30, alpha: kc }); g.text('⊥', ox + 14, oy - 80, { size: 18, alpha: kc });
      g.text('F∥', ox + 118, oy + 4, { size: 28, alpha: kc, c: t > 1.8 ? '#e5322b' : '#222' });
      if (xb > 150) g.text('F⊥ 不作功', 12, 178, { size: 24, bold: true, c: '#1d7fe3', alpha: eph(xb, 150, 200), align: 'left' });
      sbar(g, 48, 48 + xb, 304, { up: 12, dn: 12, size: 28, ly: 0 });
    }
  };

  /* p1-3 單位表：W＝F×S，單位相乘 */
  F.p01_3 = {
    dur: 8, draw(g, t) {
      g.base();
      const rows = [[73, 138], [140, 205], [207, 273], [275, 340]], k = Math.floor(t / 2) % 4, a = eph(t % 2, 0, 0.35) * (1 - eph(t % 2, 1.7, 2));
      const [y0, y1] = rows[k];
      g.rect(402, y0 + 2, 655, y1 - y0 - 4, { fill: 'rgba(255,236,80,0.35)', alpha: a });
      g.rect(402, y0 + 2, 655, y1 - y0 - 4, { stroke: '#e5322b', w: 4, alpha: a });
      [[617, '×'], [835, '＝']].forEach(([x, s]) => { g.circ(x, (y0 + y1) / 2, 20, { fill: '#e5322b', alpha: a }); g.text(s, x, (y0 + y1) / 2 + 1, { size: 30, bold: true, c: '#fff', alpha: a }); });
      g.circ(617, 44, 20, { fill: '#e5322b' }); g.text('×', 617, 45, { size: 30, bold: true, c: '#fff' });
      g.circ(835, 44, 20, { fill: '#e5322b' }); g.text('＝', 835, 45, { size: 28, bold: true, c: '#fff' });
    }
  };

  /* p2-1 手提重物靜止不動 */
  F.p02_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const a = eph(t, 0.3, 1.0), p = 1 + 0.06 * Math.sin(t * 6);
      g.arrow(34, 212, 34, 212 - 62 * a * p, { c: '#e5322b', w: 6 });
      g.text('F', 14, 160, { size: 28, bold: true, c: '#e5322b', alpha: a });
      g.arrow(34, 236, 34, 236 + 40 * a, { c: '#1d7fe3', w: 5 });
      g.text('W', 14, 268, { size: 22, bold: true, c: '#1d7fe3', alpha: a });
      const b = eph(t, 1.6, 2.2);
      g.text('S＝0', 200, 205, { size: 28, bold: true, c: '#333', bg: '#fff', alpha: b });
      g.text('功＝F×0＝0', 195, 245, { size: 24, bold: true, c: '#e5322b', bg: '#fff', alpha: eph(t, 2.4, 3.0) });
    }
  };

  /* p2-2 等速率圓周運動：拉力與速度垂直 */
  F.p02_2 = {
    dur: 5, draw(g, t) {
      g.base();
      g.erase(146, 0, 146, 90); g.erase(0, 0, 146, 62); g.erase(0, 62, 100, 60);
      const cx = 143, cy = 65, rx = 140, ry = 38, hx = 128, hy = 73;
      const c = g.c; c.save(); c.setLineDash([10, 7]); c.strokeStyle = '#2f7d4a'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.02, Math.PI * 2.98); c.stroke(); c.restore();
      const th = -t / 5 * Math.PI * 2, bx = cx + rx * Math.cos(th), by = cy + ry * Math.sin(th);
      const back = Math.sin(th) < 0, r = back ? 13 : 17;
      g.line(hx, hy, bx, by, { c: '#5a3b1c', w: 4 });
      g.ball(bx, by, r, '#2c3fd6', { dark: '#0a124d', alpha: back ? 0.75 : 1 });
      // 拉力（指向手）與速度（切線）
      const fx = hx - bx, fy = hy - by, fl = Math.hypot(fx, fy);
      g.arrow(bx, by, bx + fx / fl * 46, by + fy / fl * 46, { c: '#e5322b', w: 5 });
      g.text('F', bx + fx / fl * 46 + 2, by + fy / fl * 46 - 18, { size: 26, bold: true, c: '#e5322b' });
      let vx = rx * Math.sin(th), vy = -ry * Math.cos(th); const vl = Math.hypot(vx, vy); vx /= vl; vy /= vl;
      g.arrow(bx, by, bx + vx * 50, by + vy * 50, { c: '#2a9d3c', w: 5 });
      g.text('v', bx + vx * 60, by + vy * 60, { size: 26, it: true, c: '#2a9d3c' });
      g.text('F ⊥ v', 8, 170, { size: 26, bold: true, c: '#e5322b', align: 'left' }); g.text('W＝0', 8, 205, { size: 26, bold: true, c: '#e5322b', align: 'left' });
    }
  };

  /* p2-3 不同斜面：施力不同、作功相同 */
  F.p02_3 = {
    dur: 9, draw(g, t) {
      g.base();
      const apex = [352, 4], gy = 177, feet = [[63, gy], [179, gy], [252, gy]];
      const blk = [[33, 139], [92, 103], [118, 146], [58, 177]], pv = [85.5, 160.5], a0 = Math.atan2(gy - 4, 352 - 63);
      g.erasePoly(blk); g.erasePoly([[98, 128], [98, 80], [182, 80], [182, 103], [140, 126]]);
      const blue = g.pick(150, 160);
      g.c.save(); g.c.beginPath(); blk.forEach((q, i) => i ? g.c.lineTo(...q) : g.c.moveTo(...q)); g.c.closePath(); g.c.clip();
      g.path([feet[0], apex, [352, gy]], { fill: blue, c: 'none', close: true }); g.line(feet[0][0], gy, apex[0], apex[1], { c: '#13284f', w: 3 });
      g.c.restore();
      g.c.save(); g.c.strokeStyle = '#13284f'; g.c.lineWidth = 2; g.c.beginPath(); g.c.arc(63, gy, 28, -a0, 0); g.c.stroke(); g.c.restore();
      const k = Math.floor(t / 3) % 3, tt = t % 3, u = eph(tt, 0.3, 2.3);
      const [fx, fy] = feet[k], th = Math.atan2(fy - apex[1], apex[0] - fx), L = Math.hypot(apex[0] - fx, apex[1] - fy);
      const d = 28 + (L - 28 - 105) * u, ex = Math.cos(th), ey = -Math.sin(th), nx = -Math.sin(th), ny = -Math.cos(th);
      const px = fx + ex * d, py = fy + ey * d;
      g.line(fx, fy, apex[0], apex[1], { c: '#e5322b', w: 4, alpha: 0.7 });
      g.piece(blk, px - pv[0], py - pv[1], { px: pv[0], py: pv[1], rot: -(th - a0) });
      const Fk = 50 * Math.sin(th), len = 20 + Fk * 1.2, sx = px + ex * 34 + nx * 21, sy = py + ey * 34 + ny * 21;
      g.arrow(sx, sy, sx + ex * len, sy + ey * len, { c: '#e5322b', w: 5 });
      g.text('F', sx + ex * len + nx * 18, sy + ey * len + ny * 18, { size: 26, bold: true, c: '#e5322b' });
      const deg = Math.round(th * 180 / Math.PI / 15) * 15;
      g.text(`θ＝${deg}°　F＝${fmt(50 * Math.sin(deg * Math.PI / 180), 1)} kgw`, 4, 12, { size: 21, bold: true, c: '#c0392b', align: 'left', base: 'top' });
      g.text(`斜面長＝${fmt(1 / Math.sin(deg * Math.PI / 180), 2)} h，作功＝50h`, 4, 42, { size: 19, c: '#333', align: 'left', base: 'top' });
    }
  };

  /* p3-1 功能原理：力作正功，動能增加 */
  F.p03_1 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(0, 0, 532, 89); g.erase(40, 96, 340, 32);
      const u = ph(t, 0.5, 3.5), x = 316 * u * u;
      g.rect(325, 8, 84, 82, { stroke: '#d99a2b', dash: [9, 7], w: 3, alpha: 1 - eph(t, 3.0, 3.5) });
      g.mv(8, 6, 86, 83, x, 0); g.mv(94, 18, 120, 50, x, 0);
      const v = u; if (v > 0.02 && t < 4.5) { g.arrow(51 + x - 30, 2 + 8, 51 + x - 30 + 90 * v, 10, { c: '#2a9d3c', w: 4, head: 14 }); }
      sbar(g, 50, 50 + x, 113, { up: 14, dn: 14, size: 30, ly: 0 });
      g.bars(478, 132, [{ v: u * u, c: '#e5322b', label: 'Ek' }], { bw: 22, h: 34, size: 16 });
    }
  };

  /* p3-2 範例：兩力作功與合力作功 */
  F.p03_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const s = (t * (30 + 45 * ph(t, 0, 4))) % 26;
      for (let x = -26 + (26 - s); x < 336; x += 26) g.line(x, 77, x - 6, 86, { c: '#7aa7c7', w: 2 });
      const a = eph(t, 0.5, 1.2);
      g.arrow(170, 62, 170 + 62 * a, 62, { c: '#8e44ad', w: 5, head: 12 });
      g.text('合力', 236, 63, { size: 18, bold: true, c: '#8e44ad', alpha: a, align: 'left' });
    }
  };
})();
