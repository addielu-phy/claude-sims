/* 第一節練習題、第二節：p4–p6 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;

  /* p4-1 降落傘：合力向上，速度變慢 */
  F.p04_1 = {
    dur: 6, draw(g, t) {
      const u = ph(t, 0, 6), v = 1 - 0.75 * u;   // 速度逐漸變小
      // 相對氣流（向上移動的線）
      for (let i = 0; i < 6; i++) {
        const y = 186 - ((t * 70 * v + i * 40) % 220) + 20, x = i % 2 ? 10 + i * 2 : 124 + i;
        g.line(x, y, x, y + 22, { c: '#9cc7e8', w: 2 });
      }
      g.tf(69, 0, deg(3) * Math.sin(t * 2.2), () => g.base());
      const a = eph(t, 0.3, 0.9);
      g.arrow(46, 168, 46, 168 - 48 * a, { c: '#e5322b', w: 5 });
      g.arrow(46, 168, 46, 168 + 16 * a, { c: '#1d7fe3', w: 5, head: 12 });
      g.arrow(100, 140, 100, 140 + 40 * v, { c: '#2a9d3c', w: 4, head: 12 });
      g.text('v', 112, 150, { size: 22, it: true, c: '#2a9d3c' });
      g.text('合力↑', 4, 112, { size: 19, bold: true, c: '#e5322b', align: 'left', alpha: a }); g.text('作負功', 4, 136, { size: 17, bold: true, c: '#e5322b', align: 'left', alpha: a });
    }
  };

  /* p4-2 等速推木櫃：合力為零 */
  F.p04_2 = {
    dur: 4, draw(g, t) {
      g.base();
      const bob = Math.abs(Math.sin(t * Math.PI * 2)) * 2;
      g.erase(0, 60, 96, 108); g.mv(0, 60, 96, 108, 0, -bob);
      const s = (t * 40) % 24;
      for (let x = 215 - s; x > -10; x -= 24) g.line(x, 172, x - 5, 178, { c: '#888', w: 2 });
      g.arrow(140, 160, 104, 160, { c: '#1d7fe3', w: 5, head: 13 });
      g.text('f', 117, 145, { size: 20, it: true, c: '#1d7fe3' });
      g.text('等速', 4, 16, { size: 20, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 0.3, 0.8) }); g.text('合力＝0', 4, 42, { size: 20, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 0.3, 0.8) });
    }
  };

  /* p4-3 四球同時落下 */
  F.p04_3 = {
    dur: 4.2, draw(g, t) {
      g.base();
      g.erase(15, 34, 195, 33); g.line(15, 63, 210, 63, { c: '#333', w: 2, dash: [7, 5] });
      const u = ph(t, 0.6, 2.0), dy = 145 * u * u;
      [22, 72, 120, 168].forEach(x => g.mv(x, 35, 30, 28, 0, dy));
      if (u > 0 && u < 1) [37, 87, 135, 183].forEach(x => g.arrow(x, 50 + dy + 16, x, 50 + dy + 16 + 34 * u, { c: '#2a9d3c', w: 4, head: 11 }));
      const k = eph(t, 2.2, 2.6) * (1 - eph(t, 3.9, 4.2));
      g.text('同時落地', 145, 118, { size: 22, bold: true, c: '#e5322b', alpha: k, bg: 'rgba(255,255,255,.85)' });
      g.text('速率相同', 145, 146, { size: 22, bold: true, c: '#e5322b', alpha: k, bg: 'rgba(255,255,255,.85)' });
    }
  };

  /* p4-4 人造衛星：向心力不作功 */
  F.p04_4 = {
    dur: 6, draw(g, t) {
      g.base();
      const cx = 100, cy = 118, R = 96, c = g.c;
      c.save(); c.beginPath(); c.arc(cx, cy, 104, 0, Math.PI * 2); c.arc(cx, cy, 80, 0, Math.PI * 2, true); c.fillStyle = '#fff'; c.fill('evenodd'); c.restore();
      g.erase(80, 14, 44, 36);
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke(); c.restore();
      const u = (t % 6) / 6, a = deg(-90) - u * deg(150), sx = cx + R * Math.cos(a), sy = cy + R * Math.sin(a);
      const al = clamp(u * 10) * clamp((1 - u) * 10);
      g.alpha(al, () => {
        g.tf(sx, sy, a + Math.PI / 2, () => { g.rect(sx - 17, sy - 4, 34, 8, { fill: '#111' }); g.circ(sx, sy, 6, { fill: '#fff', stroke: '#111', w: 2 }); });
        g.arrow(sx, sy, sx + (cx - sx) * 0.27, sy + (cy - sy) * 0.27, { c: '#e5322b', w: 4, head: 11 });
        g.arrow(sx, sy, sx + Math.cos(a - Math.PI / 2) * 30, sy + Math.sin(a - Math.PI / 2) * 30, { c: '#2a9d3c', w: 4, head: 11 });
      });
      g.text('F⊥v', 2, 12, { size: 18, bold: true, c: '#e5322b', align: 'left' }); g.text('不作功', 2, 34, { size: 18, bold: true, c: '#e5322b', align: 'left' });
    }
  };

  /* p4-5 兩力作用，A 到 B 加速 */
  F.p04_5 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(0, 58, 380, 30); g.erase(125, 40, 52, 47); g.erase(100, 4, 90, 36);
      g.rect(388, 42, 47, 46, { stroke: '#333', dash: [9, 6], w: 2.5 });
      const u = ph(t, 0.5, 3.5), dx = 261 * u * u, v = 3 * u;
      g.mv(100, 4, 90, 40, dx, 0); g.mv(127, 42, 44, 46, dx, 0);
      g.arrow(127 + dx, 66, 70 + dx, 66, { c: '#e5322b', w: 4, head: 16 });
      g.arrow(170 + dx, 66, 290 + dx, 66, { c: '#1a2a9c', w: 4, head: 16 });
      g.text(`v＝${fmt(v, 1)} m/s`, 6, 128, { size: 20, bold: true, c: '#2a9d3c', align: 'left' });
      if (t > 3.6) g.text('合力作功 3×3＝9 J', 6, 14, { size: 20, bold: true, c: '#e5322b', align: 'left', alpha: eph(t, 3.6, 4) });
    }
  };

  /* p5-1 等速推行李箱：克服摩擦力作功 */
  F.p05_1 = {
    dur: 8, draw(g, t) {
      g.base();
      g.erase(0, 30, 146, 67); g.erase(228, 36, 80, 62);
      const go = eph(t, 0.4, 3.4), back = eph(t, 4.0, 7.0), dx = 157 * (go - back), dir = t < 3.7 ? 1 : -1;
      const S = 10 * (go + back);
      g.rect(232, 52, 68, 46, { stroke: '#222', dash: [9, 6], w: 3, alpha: 0.35 });
      if (dir > 0) { g.mv(0, 30, 75, 54, dx, 0); }
      else { g.arrow(140 + dx, 26, 84 + dx, 26, { c: '#e5322b', w: 4, head: 14 }); g.text('力', 150 + dx, 26, { size: 22, c: '#e5322b', align: 'left' }); }
      g.mv(73, 31, 73, 67, dx, 0);
      const fx = dir > 0 ? 110 + dx : 112 + dx;
      g.arrow(fx, 94, fx - 38 * dir, 94, { c: '#1d7fe3', w: 4, head: 12 });
      g.text('f＝4N', 8, 120, { size: 20, bold: true, c: '#1d7fe3', align: 'left' });
      g.text(dir > 0 ? 'A → B' : 'B → A', 8, 14, { size: 20, bold: true, c: '#333', align: 'left' });
      g.text(`W＝4×${fmt(S, 1)}`, 8, 148, { size: 20, bold: true, c: '#e5322b', align: 'left' });
      g.text(`＝${fmt(4 * S, 0)} J`, 30, 172, { size: 20, bold: true, c: '#e5322b', align: 'left' });
    }
  };

  /* p5-2 升旗：等速升到頂端 */
  F.p05_2 = {
    dur: 6, draw(g, t) {
      g.base();
      g.erase(59, 14, 50, 52);
      const u = eph(t, 0.4, 4.6), dy = 125 * (1 - u);
      for (let i = 0; i < 12; i++) {
        const x = 59 + i * 4, wv = Math.sin(i * 0.55 - t * 6) * 3 * (i / 12);
        g.mv(x, 14, 4.5, 52, 0, dy + wv);
      }
      g.arrow(38, 120, 38, 120 + 30, { c: '#e5322b', w: 3, head: 10, alpha: u < 1 ? 1 : 0.3 });
      g.text('拉', 30, 165, { size: 16, c: '#e5322b' });
    }
  };

  /* p5-3 消耗能量—走路速率 */
  F.p05_3 = {
    dur: 7, draw(g, t) {
      g.base();
      const X = v => 57 + (v - 0.5) * 85.2, Y = E => 232.5 - E * 27.4, E = v => 0.93 + 1.07 * Math.pow(Math.max(0, v - 0.5), 2.24);
      const v = 0.5 + 2.2 * eph(t, 0.3, 3.0), x = X(v), y = Y(E(v));
      if (t < 3.4) {
        g.line(x, y, x, 232, { c: '#555', w: 1.5, dash: [5, 4] }); g.line(57, y, x, y, { c: '#555', w: 1.5, dash: [5, 4] });
        g.circ(x, y, 6, { fill: '#e5322b' });
      }
      const k = eph(t, 3.4, 3.9);
      [[1.5, '#1d7fe3'], [2.5, '#e5322b']].forEach(([vv, col]) => {
        const xx = X(vv), yy = Y(E(vv));
        g.line(xx, yy, xx, 232, { c: col, w: 2.5, dash: [6, 4], alpha: k }); g.line(57, yy, xx, yy, { c: col, w: 2.5, dash: [6, 4], alpha: k });
        g.circ(xx, yy, 7, { fill: col, alpha: k });
      });
      g.text('1.5 m/s→2 kJ/分', 70, 30, { size: 16, bold: true, c: '#1d7fe3', align: 'left', alpha: k, bg: '#fff', pad: 2 });
      g.text('2.5 m/s→6 kJ/分', 70, 52, { size: 16, bold: true, c: '#e5322b', align: 'left', alpha: k, bg: '#fff', pad: 2 });
      g.text('時間×0.6 → 6×0.6÷2＝1.8倍', 70, 74, { size: 14, bold: true, c: '#333', align: 'left', alpha: eph(t, 4.4, 4.9), bg: '#fff', pad: 2 });
    }
  };

  /* p5-4 四種運動圖，動能增減 */
  F.p05_4 = {
    dur: 6, draw(g, t) {
      g.base();
      const u = ph(t, 0.4, 4.4);
      const G = [
        { ox: 62, span: 128, val: () => 175 - 133 * u, v: () => 1 },
        { ox: 290, span: 128, val: () => 118 - 76 * u, v: () => 0.43 + 0.57 * u },
        { ox: 530, span: 128, val: () => Math.min(175, 92 + 83 * u * 128 / 82), v: () => Math.max(0, 1 - u * 128 / 82) },
        { ox: 755, span: 125, val: () => 93, v: () => u },
      ];
      G.forEach((q, i) => {
        const x = q.ox + q.span * u, y = q.val(), v = q.v();
        g.line(x, 40, x, 175, { c: '#888', w: 1.5, dash: [5, 4] });
        g.circ(x, y, 6, { fill: '#e5322b' });
        const bx = [212, 440, 676, 888][i];
        g.bars(bx, 140, [{ v: v * v, c: '#e5322b', label: 'Ek' }], { bw: 18, h: 80, size: 16, frame: false });
      });
      const k = eph(t, 4.6, 5.0);
      [[352, '動能增加'], [818, '動能增加']].forEach(([x, s]) => g.text(s, x, 20, { size: 20, bold: true, c: '#e5322b', alpha: k, bg: 'rgba(255,255,255,.9)' }));
    }
  };

  /* p6-1 拉長彈簧：作功轉為彈力位能，放手後轉為動能 */
  F.p06_1 = {
    dur: 8, draw(g, t) {
      g.base();
      g.erase(18, 0, 362, 91);
      let dx, showF = false;
      if (t < 3) { dx = 167 * eph(t, 0.3, 3); showF = true; }
      else if (t < 4) { dx = 167; showF = true; }
      else { const s = t - 4; dx = 167 * Math.exp(-0.9 * s) * Math.cos(2 * Math.PI * s / 1.6); }
      g.rect(317, 30, 44, 62, { stroke: '#333', dash: [9, 6], w: 2.5, alpha: t < 4 ? 0.9 : 0.25 });
      g.coil(18, 55, 150 + dx, 55, { n: 10, r: 15, w: 2.5, c: '#222' });
      g.mv(150, 28, 44, 64, dx, 0);
      if (showF) {
        const L = 30 + 70 * dx / 167;
        g.arrow(194 + dx, 58, 194 + dx + L, 58, { c: '#1d7fe3', w: 7, head: 20 });
        g.text('F', 205 + dx, 30, { size: 32, bold: true, c: '#1d7fe3' });
      }
      const lab = t < 4 ? '外力作功 → 彈力位能增加' : '彈力位能 ⇄ 動能';
      g.text(lab, 200, 14, { size: 19, bold: true, c: t < 4 ? '#2a9d3c' : '#e5322b' });
    }
  };
})();
