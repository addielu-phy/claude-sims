/* 第五節練習、第六節 簡易機械（槓桿）：p23–p26 */
(function () {
  const F = window.FIG;
  const { eph, ph, lerp, clamp, pp, deg, fmt } = U;
  const rot = F.rot;

  /* p23-1 練習13：衣架平衡與交換襪子 */
  F.p23_1 = {
    dur: 8, draw(g, t) {
      g.base();
      // 圖二：由水平擺到傾斜
      const grp = [[355, 42], [560, 42], [560, 172], [355, 172]], P = [442, 30];
      const cleanB = g.clean('b', q => q.erase(438, 40, 9, 180));
      g.erasePoly(grp);
      let a2 = 0;
      if (t > 0.5) { const s = t - 0.5; a2 = deg(12) * (1 - Math.exp(-s * 2.2) * Math.cos(s * 6)); }
      g.src(cleanB, () => g.tf(P[0], P[1], deg(12) - a2, () => g.piece(grp, 0, 0)));
      g.line(442, 42, 442, 232, { c: '#d22', w: 2.5, dash: [8, 5] });
      g.mv(355, 173, 210, 30);
      // 圖三：紅、黃襪子交換後恢復水平
      const yel = [632, 100, 46, 72], red = [760, 100, 46, 72], P3 = [722, 30], grp3 = [[628, 42], [845, 42], [845, 172], [628, 172]];
      const clean3 = g.clean('c', q => { q.erase(...yel); q.erase(...red); q.erase(718, 40, 9, 180); });
      g.erasePoly(grp3);
      const u = eph(t, 4.0, 5.6), arc = -40 * Math.sin(Math.PI * u), a3 = -deg(12) * (1 - eph(t, 5.2, 6.2)) * (t > 0.5 ? 1 - Math.exp(-(t - 0.5) * 2.2) * Math.cos((t - 0.5) * 6) : 0);
      g.src(clean3, () => g.tf(P3[0], P3[1], a3, () => g.piece(grp3, 0, 0)));
      g.tf(P3[0], P3[1], a3, () => { g.mv(...yel, lerp(128, 0, u), arc); g.mv(...red, lerp(-128, 0, u), arc); });
      g.line(722, 42, 722, 232, { c: '#d22', w: 2.5, dash: [8, 5] });
      g.mv(628, 173, 220, 30);
      if (t > 3.6 && t < 6) g.arcArrow(720, 120, 70, Math.PI + 0.3, -0.3, { ry: 40, c: '#1d7fe3', w: 3, alpha: eph(t, 3.6, 4) * (1 - eph(t, 5.6, 6)) });
    }
  };

  /* p23-2 練習14：推圓柱越過台階，最小推力 */
  F.p23_2 = {
    dur: 6, draw(g, t) {
      g.base();
      const O = [255, 92], R = 89, P = [188, 152];
      const c = g.c; c.save(); c.beginPath(); c.arc(O[0], O[1], R + 1, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.restore();
      g.mv(165, 140, 23, 40); g.erase(189, 178, 166, 27, g.pick(330, 196)); g.line(188, 178, 355, 178, { c: '#111', w: 3 });
      const cl = g.clean('cy', q => { q.circ(188, 152, 9, { fill: g.pick(230, 60) }); q.erase(190, 104, 32, 44, g.pick(230, 60)); });
      const a = -deg(48) * eph(pp(t, 6), 0.2, 0.75);
      c.save(); c.translate(P[0], P[1]); c.rotate(a); c.translate(-P[0], -P[1]); c.beginPath(); c.arc(O[0], O[1], R, 0, Math.PI * 2); c.clip(); c.drawImage(cl, 0, 0); c.restore();
      g.circ(P[0], P[1], 6, { fill: '#000' }); g.text('P', 196, 125, { size: 28, bold: true });
      const Q = rot([322, 32], P, a), d = rot([P[0] + (32 - 152), P[1] - (322 - 188)], P, a), dl = Math.hypot(d[0] - P[0], d[1] - P[1]);
      const dir = [(d[0] - P[0]) / dl, (d[1] - P[1]) / dl];
      g.arrow(Q[0], Q[1], Q[0] + dir[0] * 62, Q[1] + dir[1] * 62, { c: '#e5322b', w: 5, head: 16 });
      g.text('F', Q[0] + dir[0] * 70 + 10, Q[1] + dir[1] * 70, { size: 26, bold: true, c: '#e5322b' });
      const k = eph(t % 6, 0.2, 0.75);
      g.line(P[0], P[1], Q[0], Q[1], { c: '#1d7fe3', w: 2.5, dash: [7, 5], alpha: 1 - k * 0.6 });
      g.text('力臂最大＝直徑', 4, 14, { size: 18, bold: true, c: '#1d7fe3', align: 'left' });
    }
  };

  /* p23-3 練習15：多層吊飾的平衡 */
  F.p23_3 = {
    dur: 6, draw(g, t) {
      g.base();
      const poly = [[0, 21], [393, 21], [393, 223], [0, 223]];
      g.erasePoly(poly);
      const a = deg(1.5) * Math.sin(t * 2);
      g.tf(198, 18, a, () => g.piece(poly, 0, 0));
      const boxes = [[45, 190], [140, 190], [250, 150], [367, 108]], lab = ['1', '1', '1', '1'];
      boxes.forEach((b, i) => { const k = eph(t, 0.5 + i * 0.8, 0.9 + i * 0.8); const p = rot(b, [198, 18], a); g.circ(p[0] - 22, p[1] - 26, 12, { fill: '#e5322b', alpha: k }); g.text(lab[i], p[0] - 22, p[1] - 25, { size: 18, bold: true, c: '#fff', alpha: k }); });
      g.text('甲＝乙＝丙＝丁', 390, 212, { size: 20, bold: true, c: '#e5322b', align: 'right', alpha: eph(t, 3.8, 4.2) });
    }
  };

  /* p24-1 槓桿三種目的：省力、省時、改變施力方向 */
  F.p24_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const k = eph(pp(t, 5), 0.1, 0.9);
      const L = [
        { P: [42, 100], rod: [36, 91, 345, 15], eff: [375, 98, -1], load: [140, 104, 58, 80], hang: [165, 104], a: -deg(6), er: [368, 44, 16, 58] },
        { P: [425, 92], rod: [420, 85, 356, 16], eff: [560, 90, -1], load: [738, 100, 64, 98], hang: [770, 100], a: -deg(8), er: [552, 44, 18, 46] },
        { P: [1000, 87], rod: [826, 78, 350, 15], eff: [830, 92, 1], load: [1138, 93, 64, 100], hang: [1170, 93], a: -deg(7), er: [822, 92, 18, 62] },
      ];
      L.forEach(q => {
        g.erase(...q.rod); g.erase(...q.load); g.erase(...q.er);
        g.alpha(0.22, () => { g.mv(...q.rod); g.mv(...q.load); });
        const a = q.a * k;
        g.tf(q.P[0], q.P[1], a, () => g.mv(...q.rod));
        const h = rot(q.hang, q.P, a); g.mv(...q.load, h[0] - q.hang[0], h[1] - q.hang[1]);
        const e = rot([q.eff[0], q.eff[1]], q.P, a);
        if (q.eff[2] < 0) g.arrow(e[0], e[1], e[0], e[1] - 52, { c: '#e5322b', w: 3, head: 12 }); else g.arrow(e[0], e[1], e[0], e[1] + 56, { c: '#e5322b', w: 3, head: 12 });
      });
      g.text('施力點移動多、重物上升少', 210, 196, { size: 26, bold: true, c: '#2a9d3c', alpha: k });
      g.text('施力點移動少、重物上升多', 600, 196, { size: 26, bold: true, c: '#2a9d3c', alpha: k });
    }
  };

  /* p24-3 範例1：省力費時的槓桿（油壓） */
  F.p24_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [80, 95], k = eph(pp(t, 5), 0.1, 0.9), a = -deg(6) * k;
      g.erase(24, 84, 300, 22); g.erase(294, 38, 22, 47); g.erase(10, 100, 50, 36);
      g.tf(P[0], P[1], a, () => g.mv(24, 84, 300, 22));
      const A = rot([305, 95], P, a), B = rot([35, 95], P, a);
      g.arrow(A[0], A[1] - 6, A[0], A[1] - 50, { c: '#e5322b', w: 4, head: 13 });
      g.mv(10, 100, 50, 36, 0, B[1] - 95);
      g.circ(80, 95, 5, { fill: '#000' });
      g.text(`A 上升 ${fmt(4 * k, 1)} cm`, 160, 150, { size: 18, bold: true, c: '#e5322b', align: 'left' });
      g.text(`B 下降 ${fmt(0.8 * k, 2)} cm`, 160, 176, { size: 18, bold: true, c: '#1d7fe3', align: 'left' });
    }
  };

  /* p25-1 類題：機械 M 省力費距離 */
  F.p25_1 = {
    dur: 5, draw(g, t) {
      g.base();
      const k = eph(t, 0.3, 4.0), pull = 120 * k;
      for (let i = 0; i < 6; i++) { const x = 160 + ((i * 22 + pull) % 66); if (x < 225) g.line(x, 40, x, 50, { c: '#333', w: 2 }); }
      g.erase(18, 120, 58, 68); g.erase(42, 86, 8, 36);
      g.line(46, 86, 46, 126 - pull / 5, { c: '#000', w: 3 });
      g.mv(18, 122, 58, 66, 0, -pull / 5);
      g.text(`繩拉 ${fmt(250 * k, 0)} cm`, 190, 120, { size: 18, bold: true, c: '#e5322b', align: 'left' });
      g.text(`物升 ${fmt(50 * k, 0)} cm`, 190, 182, { size: 18, bold: true, c: '#1d7fe3', align: 'left' });
    }
  };

  /* p26-1 鉗子：第一種槓桿，省力費時 */
  F.p26_1 = {
    dur: 4, draw(g, t) {
      g.base();
      const P = [100, 127], k = eph(pp(t, 4), 0.15, 0.85), a = deg(3) * k;
      const L = [[0, 0], [100, 0], [100, 125], [0, 125]], L2 = [[100, 127], [356, 127], [356, 237], [100, 237]];
      const ST = [[30, 10, 92, 58], [262, 26, 94, 58], [62, 186, 82, 51], [14, 4, 34, 84], [14, 166, 34, 71], [242, 0, 32, 88], [242, 163, 32, 48]];
      const cl = g.clean('p', q => { [[30, 10, 92, 58], [262, 26, 94, 58], [62, 186, 82, 51], [14, 4, 34, 84], [14, 166, 34, 71], [242, 0, 32, 88], [242, 163, 32, 48]].forEach(r => q.erase(...r)); q.inpaint(10, 80, 45, 90, IS.blue, 2); q.inpaint(236, 80, 44, 90, IS.red, 2); });
      g.fill('#fff');
      g.src(cl, () => {
        g.tf(P[0], P[1], -a, () => { g.piece(L, 0, 0); g.piece(L2, 0, 0); });
        g.tf(P[0], P[1], a, () => g.piece([[100, 0], [356, 0], [356, 127], [100, 127]], 0, 0));
        g.tf(P[0], P[1], a, () => g.piece([[0, 125], [100, 125], [100, 237], [0, 237]], 0, 0));
      });
      ST.forEach(r => g.mv(...r));
      g.text('省力費時', 300, 222, { size: 20, bold: true, c: '#e5322b' });
    }
  };

  /* p26-2 獨輪手推車：第二種槓桿，省力費時 */
  F.p26_2 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [40, 160], k = eph(pp(t, 5), 0.1, 0.9), a = -deg(8) * k;
      const cl = g.clean('w', q => { q.inpaint(98, 90, 40, 130, IS.blue, 2); q.inpaint(232, 80, 44, 70, IS.red, 2); q.inpaint(108, 95, 16, 50, IS.dark, 1); q.erase(108, 40, 16, 56); q.erase(246, 30, 18, 56); });
      const body = [[0, 52], [298, 52], [298, 198], [192, 198], [192, 183], [120, 183], [120, 198], [0, 198]];
      g.erasePoly(body); g.erase(108, 196, 20, 20);
      g.src(cl, () => g.tf(P[0], P[1], a, () => g.piece(body, 0, 0)));
      const c = g.c; c.save(); c.beginPath(); c.arc(P[0], P[1], 36, 0, Math.PI * 2); c.clip(); c.translate(P[0], P[1]); c.rotate(a * 0); c.translate(-P[0], -P[1]); c.drawImage(g.img, 0, 0); c.restore();
      const Lp = rot([116, 140], P, a), Ep = rot([252, 140], P, a);
      g.arrow(Lp[0], Lp[1], Lp[0], Lp[1] + 62, { c: '#1d7fe3', w: 6, head: 18 });
      g.arrow(Ep[0], Ep[1], Ep[0], Ep[1] - 48, { c: '#e5322b', w: 6, head: 18 });
      g.line(Ep[0], Ep[1] - 50, Ep[0], 40, { c: '#333', w: 2, dash: [5, 4] }); g.line(Lp[0], Lp[1], Lp[0], 50, { c: '#333', w: 2, dash: [5, 4] });
      g.mv(230, 0, 68, 48); g.mv(120, 183, 75, 40); g.mv(0, 196, 80, 50);
    }
  };

  /* p26-3 釣魚竿：第三種槓桿，費力省時 */
  F.p26_3 = {
    dur: 5, draw(g, t) {
      g.base();
      const P = [25, 158], k = eph(pp(t, 5), 0.1, 0.9), a = -deg(5) * k;
      const cl = g.clean('r', q => { q.erase(86, 25, 30, 80); q.inpaint(80, 100, 44, 22, IS.red, 2); q.erase(322, 22, 32, 58); q.erase(338, 22, 16, 98); q.erase(10, 60, 75, 45); q.erase(285, 70, 58, 45); });
      const fish = [322, 22, 55, 211];
      g.erase(0, 0, 377, 233);
      g.src(cl, () => g.tf(P[0], P[1], a, () => g.piece([[10, 0], [377, 0], [377, 118], [320, 118], [320, 170], [10, 170]], 0, 0)));
      g.mv(10, 170, 80, 63); g.mv(10, 60, 75, 45); g.mv(285, 70, 58, 45);
      const tip = rot([347, 22], P, a); g.line(tip[0], tip[1], tip[0] + 1, tip[1] + 98, { c: '#555', w: 1.5 }); g.mv(322, 118, 55, 115, tip[0] - 347, tip[1] - 22);
      const E = rot([100, 112], P, a);
      g.arrow(E[0], E[1], E[0], E[1] - 80, { c: '#e5322b', w: 7, head: 20 });
      g.arrow(tip[0] - 12, tip[1] + 8, tip[0] - 12, tip[1] + 58, { c: '#1d7fe3', w: 6, head: 16 });
      g.text('費力省時', 190, 210, { size: 20, bold: true, c: '#e5322b' });
    }
  };
})();
