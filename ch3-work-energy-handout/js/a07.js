/* 第六節 輪軸、滑輪：p26–p27 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const rot = F.rot;

  /* 垂直拉伸原圖的一條帶狀區域（模擬繩子變長、變短） */
  function stretchV(g, x, y0, y1, w, ny0, ny1) { g.c.drawImage(g.img, x, y0, w, y1 - y0, x, ny0, w, ny1 - ny0); }
  /* 轉動標記：輪緣上的點 */
  function spin(g, cx, cy, r, a, col = '#e5322b', n = 2) { for (let i = 0; i < n; i++) { const q = a + i * 2 * Math.PI / n; g.circ(cx + r * Math.cos(q), cy + r * Math.sin(q), Math.max(3, r * 0.09), { fill: col }); } g.line(cx + r * Math.cos(a), cy + r * Math.sin(a), cx - r * Math.cos(a), cy - r * Math.sin(a), { c: col, w: 1.5, alpha: 0.5 }); }
  F.stretchV = stretchV; F.spin = spin;

  /* 輪軸共用：施力端與抗力端依半徑比例移動 */
  function wheelAxle(g, t, o) {
    g.base();
    const k = eph(pp(t, o.T || 5), 0.1, 0.9), D = o.D * k;
    o.erase.forEach(r => g.erase(...r));
    o.parts.forEach(p => {
      const dy = p.dir * D * p.ratio;
      if (p.str) g.line(p.str[0], p.str[1], p.str[0], p.str[2] + dy, { c: p.sc || '#444', w: p.sw || 2 });
      g.mv(...p.src, 0, dy);
    });
    const a = (o.ccw ? -1 : 1) * D / o.R;
    o.spins.forEach(s => spin(g, s[0], s[1], s[2], a + (s[4] || 0), s[3]));
    return k;
  }

  /* p26-4 輪軸裝置與原理 */
  F.p26_4 = {
    dur: 5, draw(g, t) {
      const k = wheelAxle(g, t, {
        D: 34, R: 70, erase: [[38, 100, 12, 95], [26, 188, 36, 64], [128, 150, 14, 75], [108, 220, 50, 77]],
        parts: [{ src: [26, 188, 36, 64], str: [44, 100, 194], dir: -1, ratio: 0.3 }, { src: [108, 220, 50, 77], str: [134, 150, 222], dir: 1, ratio: 1 }],
        spins: [[311, 65, 64, '#e5322b'], [311, 65, 22, '#1d7fe3']], ccw: true
      });
    }
  };

  /* p26-5 輪軸：施力在輪（省力）、施力在軸（費力） */
  F.p26_5 = {
    dur: 5, draw(g, t) {
      const k = wheelAxle(g, t, {
        D: 34, R: 58, erase: [[62, 104, 10, 90], [54, 188, 30, 44], [144, 104, 10, 98], [122, 196, 50, 87], [270, 104, 10, 98], [248, 196, 48, 87], [350, 104, 10, 100], [338, 198, 32, 44]],
        parts: [
          { src: [54, 188, 30, 44], str: [67, 104, 192], dir: -1, ratio: 0.4 }, { src: [122, 196, 50, 87], str: [149, 104, 200], dir: 1, ratio: 1 },
          { src: [248, 196, 48, 87], str: [275, 104, 200], dir: 1, ratio: 0.4 }, { src: [338, 198, 32, 44], str: [355, 104, 204], dir: -1, ratio: 1 }],
        spins: [[91, 101, 52, '#e5322b'], [91, 101, 20, '#1d7fe3'], [299, 101, 52, '#e5322b'], [299, 101, 20, '#1d7fe3']], ccw: true
      });
      g.text('省力費時', 210, 262, { size: 16, bold: true, c: '#e5322b', alpha: k }); g.text('費力省時', 375, 268, { size: 16, bold: true, c: '#e5322b', alpha: k });
    }
  };
  /* p26-6 省力輪軸：施力在輪 */
  F.p26_6 = {
    dur: 5, draw(g, t) {
      wheelAxle(g, t, {
        D: 30, R: 55, erase: [[58, 108, 9, 96], [50, 196, 30, 40], [138, 108, 10, 82], [120, 182, 42, 105]],
        parts: [{ src: [50, 196, 30, 40], str: [62, 108, 200], dir: -1, ratio: 0.45 }, { src: [120, 182, 42, 105], str: [143, 108, 186], dir: 1, ratio: 1 }],
        spins: [[86, 108, 50, '#e5322b'], [86, 108, 20, '#1d7fe3']], ccw: true
      });
    }
  };
  /* p26-7 省時輪軸：施力在軸 */
  F.p26_7 = {
    dur: 5, draw(g, t) {
      wheelAxle(g, t, {
        D: 30, R: 55, erase: [[64, 112, 10, 78], [46, 184, 44, 94], [144, 112, 10, 108], [134, 214, 30, 40]],
        parts: [{ src: [46, 184, 44, 94], str: [69, 112, 188], dir: 1, ratio: 0.42 }, { src: [134, 214, 30, 40], str: [149, 112, 218], dir: -1, ratio: 1 }],
        spins: [[93, 112, 50, '#e5322b'], [93, 112, 20, '#1d7fe3']], ccw: true
      });
    }
  };

  /* p27-1 動滑輪可視為槓桿：繩端上升 2d，物體上升 d */
  F.p27_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const d = 12 * eph(pp(t, 5), 0.1, 0.9);
      g.erase(0, 28, 165, 221);
      g.line(20, 27, 20, 108 - d, { c: '#000', w: 3 });
      g.mv(10, 52, 128, 128, 0, -d);
      g.line(76, 175 - d, 76, 205 - d, { c: '#000', w: 3 });
      g.mv(48, 198, 117, 48, 0, -d);
      g.line(130, 108 - d, 130, 42 - 2 * d, { c: '#000', w: 3 }); g.arrow(130, 60 - 2 * d, 130, 36 - 2 * d, { c: '#000', w: 3, head: 12 });
      g.text('F', 148, 50 - 2 * d, { size: 28, bold: true, serif: true });
      spin(g, 75, 108 - d, 50, -d / 25);
    }
  };

  /* p27-2 滑輪組：繩端移動多，物體上升少 */
  F.p27_2 = {
    dur: 5, draw(g, t) {
      const d = 10 * eph(pp(t, 5), 0.1, 0.9), c = g.c;
      g.fill('#fff');
      c.drawImage(g.img, 0, 0, 113, 112, 0, 0, 113, 112);
      stretchV(g, 0, 112, 132, 113, 112, 132 - d);
      c.drawImage(g.img, 0, 132, 113, 95, 0, 132 - d, 113, 95);
      g.erase(96, 40, 17, 40); g.arrow(106, 80 - 4 * d * 0 + 2, 106, 52 - 3 * d, { c: '#000', w: 2.5, head: 10 });
      [[55, 40], [55, 90]].forEach(([x, y]) => spin(g, x, y, 20, d / 6));
      [[55, 150], [55, 200]].forEach(([x, y]) => spin(g, x, y - d, 20, -d / 6, '#1d7fe3'));
    }
  };

  /* p27-3 定滑輪、動滑輪、滑輪組 */
  F.p27_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const k = eph(pp(t, 5), 0.1, 0.9), d = 18 * k, c = g.c;
      // 定滑輪：F 端下降 d，物體上升 d
      g.erase(10, 192, 26, 140); stretchV(g, 10, 192, 292, 26, 192, 292 + d); g.mv(10, 292, 26, 34, 0, d); g.mv(8, 334, 30, 30);
      g.erase(114, 192, 18, 100); g.erase(90, 286, 66, 52); stretchV(g, 114, 192, 290, 18, 192, 290 - d); g.mv(90, 286, 66, 50, 0, -d);
      spin(g, 71, 190, 46, d / 46);
      // 槓桿等效圖（等臂）
      const L1 = [[168, 60], [350, 60], [350, 205], [168, 205]];
      g.erasePoly(L1); g.path([[240, 122], [260, 122], [250, 106]], { fill: '#c0392b', c: '#8a1f1f', w: 1, close: true });
      g.tf(250, 104, -deg(5) * k, () => g.piece(L1, 0, 0));
      // 動滑輪：F 端上升 2d，滑輪與物體上升 d
      g.erase(380, 112, 160, 268); g.mv(495, 100, 30, 14);
      g.line(510, 112, 510, 209 - d, { c: '#555', w: 2.2 }); g.line(409, 130 - 2 * d, 409, 209 - d, { c: '#555', w: 2.2 });
      g.mv(380, 150, 160, 230, 0, -d);
      g.arrow(409, 150 - 2 * d, 409, 118 - 2 * d, { c: '#000', w: 3, head: 14 });
      g.text('F', 392, 140 - 2 * d, { size: 28 });
      spin(g, 439, 209 - d, 44, -d / 44);
      const L2 = [[548, 8], [725, 8], [725, 200], [548, 200]];
      g.erasePoly(L2); g.path([[702, 114], [724, 114], [713, 98]], { fill: '#c0392b', c: '#8a1f1f', w: 1, close: true });
      g.tf(712, 98, -deg(9) * k, () => g.piece(L2, 0, 0));
      // 滑輪組：F 端下降 2d，動滑輪與物體上升 d
      g.erase(800, 92, 150, 216);
      g.line(830, 92, 830, 208 - d, { c: '#333', w: 2.2 }); g.line(875, 135, 875, 208 - d, { c: '#333', w: 2.2 });
      g.line(921, 135, 921, 192 + 2 * d, { c: '#333', w: 2.2 }); g.arrow(921, 186 + 2 * d, 921, 206 + 2 * d, { c: '#333', w: 3, head: 12 });
      g.mv(872, 92, 52, 70);
      g.mv(826, 182, 56, 120, 0, -d);
      g.mv(906, 212, 26, 32);
      spin(g, 898, 133, 18, 2 * d / 20, '#fff'); spin(g, 853, 208 - d, 18, d / 20, '#fff');
    }
  };
})();
