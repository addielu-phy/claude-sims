/* 第六節 滑輪、齒輪：p27–p29 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const { stretchV, spin, rot } = F;

  /* p27-4 定滑輪：施力方向改變，大小不變 */
  F.p27_4 = {
    dur: 6, draw(g, t) {
      g.base();
      const k = Math.floor(t / 2) % 3, u = (t % 2) / 2, a = eph(u, 0, 0.2) * (1 - eph(u, 0.85, 1));
      const ends = [[182, 238], [110, 232], [38, 230]], st = [184, 92];
      const e = ends[k];
      g.arrow(st[0], st[1], e[0], e[1], { c: '#e5322b', w: 5, head: 16, alpha: a });
      const d = 14 * Math.sin(Math.PI * u);
      g.erase(262, 100, 18, 100); g.erase(250, 196, 42, 50);
      g.line(270, 92, 270, 200 - d, { c: '#1d5fa8', w: 2.5 }); g.mv(250, 196, 42, 50, 0, -d);
      spin(g, 225, 90, 40, d / 40);
    }
  };

  /* p27-5 動滑輪：F＝½W，繩端移動 2 倍 */
  F.p27_5 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 16 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(58, 26, 14, 112); g.erase(150, 22, 12, 116); g.erase(62, 92, 100, 178);
      g.line(65, 135 - d, 65, 46 - 2 * d, { c: '#1d5fa8', w: 2.5 }); g.arrow(65, 60 - 2 * d, 65, 32 - 2 * d, { c: '#1d5fa8', w: 3, head: 13 });
      g.line(155, 22, 155, 135 - d, { c: '#1d5fa8', w: 2.5 });
      g.mv(62, 92, 100, 178, 0, -d);
      g.mv(18, 40, 42, 75);
      spin(g, 110, 135 - d, 36, -d / 36, '#e5322b');
    }
  };

  /* p27-6 滑輪組：F＝½W */
  F.p27_6 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 14 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(14, 22, 186, 246);
      g.line(25, 22, 25, 160 - d, { c: '#1d5fa8', w: 2.5 }); g.line(100, 65, 100, 160 - d, { c: '#1d5fa8', w: 2.5 });
      g.line(165, 65, 165, 168 + 2 * d, { c: '#1d5fa8', w: 2.5 }); g.arrow(165, 160 + 2 * d, 165, 182 + 2 * d, { c: '#1d5fa8', w: 3, head: 12 });
      g.mv(100, 22, 74, 80);
      g.mv(26, 126, 80, 142, 0, -d);
      g.mv(118, 148, 100, 38);
      spin(g, 135, 65, 26, 2 * d / 26, '#e5322b'); spin(g, 65, 160 - d, 26, d / 26, '#e5322b');
    }
  };

  /* 依中心旋轉一個圓形區域 */
  function rotDisk(g, cx, cy, r, a, img) { const c = g.c; c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip(); c.fillStyle = '#fff'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); c.translate(cx, cy); c.rotate(a); c.translate(-cx, -cy); c.drawImage(img || g.img, 0, 0); c.restore(); }
  F.rotDisk = rotDisk;
  /* 鏈條上移動的點 */
  function chainDots(g, C1, r1, C2, r2, s, col, n) {
    const d = C2[0] - C1[0], nx = -(r2 - r1) / d, ny = Math.sqrt(1 - nx * nx);
    const T1 = [C1[0] + r1 * nx, C1[1] - r1 * ny], T2 = [C2[0] + r2 * nx, C2[1] - r2 * ny], B1 = [C1[0] + r1 * nx, C1[1] + r1 * ny], B2 = [C2[0] + r2 * nx, C2[1] + r2 * ny];
    const aT = Math.atan2(-ny, nx), aB = Math.atan2(ny, nx);
    const segs = [{ L: Math.hypot(T2[0] - T1[0], T2[1] - T1[1]), f: u => [lerp(T1[0], T2[0], u), lerp(T1[1], T2[1], u)] },
    { L: r2 * (aB - aT), f: u => { const a = aT + (aB - aT) * u; return [C2[0] + r2 * Math.cos(a), C2[1] + r2 * Math.sin(a)]; } },
    { L: Math.hypot(T2[0] - T1[0], T2[1] - T1[1]), f: u => [lerp(B2[0], B1[0], u), lerp(B2[1], B1[1], u)] },
    { L: r1 * (2 * Math.PI - (aB - aT)), f: u => { const a = aB + (2 * Math.PI - (aB - aT)) * u; return [C1[0] + r1 * Math.cos(a), C1[1] + r1 * Math.sin(a)]; } }];
    const tot = segs.reduce((q, z) => q + z.L, 0);
    for (let i = 0; i < n; i++) { let p = ((s + i * tot / n) % tot + tot) % tot; for (const z of segs) { if (p <= z.L) { const [x, y] = z.f(p / z.L); g.circ(x, y, 4, { fill: col }); break; } p -= z.L; } }
  }

  /* p28-1 齒輪與鏈條傳動 */
  F.p28_1 = {
    dur: 6, draw(g, t) {
      g.base();
      const w = t * 1.2;
      rotDisk(g, 306, 236, 44, w * 0.5); rotDisk(g, 48, 236, 20, w);
      chainDots(g, [48, 236], 28, [306, 236], 54, -t * 60, '#e5322b', 14);
      const k = 0.5 + 0.5 * Math.sin(t * 4);
      g.arcArrow(155, 40, 30, 0.3, 2.4, { ry: 14, c: '#e5322b', w: 3, alpha: k });
    }
  };

  /* p28-2 兩齒輪咬合轉向相反、鏈條傳動轉向相同 */
  F.p28_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const w = t * 0.9;
      rotDisk(g, 148, 86, 70, w); rotDisk(g, 48, 87, 35, -2 * w);
      rotDisk(g, 485, 85, 66, w); rotDisk(g, 313, 86, 30, 2 * w);
      chainDots(g, [313, 86], 37, [485, 85], 76, t * 60, '#1d5fa8', 16);
    }
  };

  /* p28-3 範例2：輪軸（施力在輪） */
  F.p28_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const D = 24 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(50, 160, 12, 40); g.erase(162, 158, 12, 30);
      g.line(56, 160, 56, 192 - D / 4, { c: '#000', w: 2.5 }); g.line(168, 158, 168, 152 + D, { c: '#000', w: 2.5 });
      g.erase(46, 190 - D / 4, 22, 14); g.rect(46, 188 - D / 4, 20, 14, { fill: '#555' });
      g.arrow(168, 140 + D, 168, 165 + D, { c: '#e5322b', w: 3, head: 12 });
      spin(g, 90, 88, 66, D / 70); spin(g, 88, 85, 30, D / 70, '#1d7fe3');
      g.text('輪上拉 4 份，重物升 1 份', 92, 225, { size: 16, bold: true, c: '#e5322b' });
    }
  };

  /* p28-4 範例3：定滑輪 */
  F.p28_4 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 20 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(32, 130, 14, 76); stretchV(g, 32, 130, 188, 14, 130, 188 + d); g.mv(30, 188, 16, 14, 0, d); g.mv(20, 204, 34, 38);
      g.erase(107, 130, 14, 70); g.erase(92, 192, 46, 46); stretchV(g, 107, 130, 196, 14, 130, 196 - d); g.mv(92, 194, 46, 44, 0, -d);
      spin(g, 75, 130, 30, -d / 30);
      g.text('P 受力 4＋36＋36＝76 kgw', 218, 22, { size: 15, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 0.4, 0.9), bg: 'rgba(255,255,255,.85)' });
    }
  };

  /* p29-1 類題：動滑輪 */
  F.p29_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 14 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(42, 48, 12, 90); g.erase(112, 62, 12, 76); g.erase(44, 98, 66, 158);
      g.line(48, 135 - d, 48, 66 - 2 * d, { c: '#000', w: 2 }); g.arrow(48, 76 - 2 * d, 48, 54 - 2 * d, { c: '#000', w: 2, head: 11 });
      g.line(117, 62, 117, 135 - d, { c: '#000', w: 2 });
      g.mv(44, 98, 66, 158, 0, -d);
      spin(g, 82, 135 - d, 26, -d / 26, '#e5322b');
    }
  };
})();
