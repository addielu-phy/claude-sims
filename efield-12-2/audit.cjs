// 物理核心稽核：直接從各頁 index.html 載入 <script id="physics-core">，檢查題目答案、解說數字與一般性質。
// 執行：node audit.cjs
'use strict';
const fs = require('fs');
const path = require('path');

function load(dir) {
  const html = fs.readFileSync(path.join(__dirname, dir, 'index.html'), 'utf8');
  const m = html.match(/<script id="physics-core">([\s\S]*?)<\/script>/);
  if (!m) throw new Error(dir + ': physics-core not found');
  const mod = { exports: {} };
  new Function('module', m[1])(mod);
  return mod.exports;
}

let checks = 0, fails = 0;
const tally = {};
let section = '';
const ok = (cond, msg) => { checks++; tally[section] = (tally[section] || 0) + 1; if (!cond) { fails++; if (fails <= 40) console.log('FAIL [' + section + ']', msg); } };
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const SQ3 = Math.sqrt(3);

/* ================= 例題 1 ================= */
section = 'ex1';
{
  const P = load('ex1');
  const same = [{ x: -1, y: 0, q: 1 }, { x: 1, y: 0, q: 1 }], opp = [{ x: -1, y: 0, q: 1 }, { x: 1, y: 0, q: -1 }];
  for (let i = -300; i <= 300; i++) {
    const x = i / 100;
    const es = P.field(same, 0, x), eo = P.field(opp, 0, x);
    ok(Math.abs(es[0]) < 1e-12, '同號：中垂線上水平分量為 0, x=' + x);
    ok(close(es[1], P.bisectorSame(x), 1e-12), '同號：Ey = 2x/(x²+1)^1.5, x=' + x);
    ok(close(es[1], P.choices.E(x), 1e-12), '同號 = 選項 (E), x=' + x);
    ok(Math.abs(eo[1]) < 1e-12, '異號：中垂線上鉛直分量為 0, x=' + x);
    ok(close(eo[0], P.bisectorOpp(x), 1e-12) && eo[0] > 0, '異號：Ex = 2/(x²+1)^1.5，由 +q 指向 −q, x=' + x);
    ok(close(eo[0], P.choices.D(x), 1e-12), '異號 = 選項 (D), x=' + x);
    // 分解：E = 2 E1 cosθ
    const r = Math.hypot(x, 1);
    ok(close(es[1], 2 * (1 / (r * r)) * (x / r), 1e-12), '2E1cosθ, x=' + x);
    ok(close(eo[0], 2 * (1 / (r * r)) * (1 / r), 1e-12), '2E1sinθ, x=' + x);
  }
  // 其他選項在一般位置不等於答案
  [0.5, 1.5, 2.5].forEach(x => {
    ['A', 'B', 'C', 'D'].forEach(k => ok(!close(P.choices[k](x), P.bisectorSame(x), 1e-6), '(1) 選項 ' + k + ' 不對 x=' + x));
    ['A', 'B', 'C', 'E'].forEach(k => ok(!close(P.choices[k](x), P.bisectorOpp(x), 1e-6), '(2) 選項 ' + k + ' 不對 x=' + x));
  });
  ok(close(P.choices.D(1), P.choices.E(1), 1e-12), '注意：x = L 時 (D)(E) 數值相同（解說已提醒）');
  // 極端檢查（解說表格）
  ok(P.bisectorSame(0) === 0 && close(P.bisectorOpp(0), 2), 'x=0：0 與 2kq/L²');
  ok(['A', 'E'].every(k => P.choices[k](0) === 0) && ['B', 'C', 'D'].every(k => P.choices[k](0) !== 0), 'x=0 時只有 (A)(E) 為 0');
  ok(close(P.choices.D(0), 2) && !close(P.choices.B(0), 2) && !close(P.choices.C(0), 2), 'x=0 時只有 (D) = 2kq/L²');
  ok(Math.abs(P.bisectorSame(1000) / (2 / 1e6) - 1) < 1e-5, '遠處 ≈ 2kq/x²');
  ok(Math.abs(P.bisectorOpp(1000) / (2 / 1e9) - 1) < 1e-5, '遠處 ≈ 2kqL/x³');
  // 最大值
  ok(close(P.xMax, 1 / Math.SQRT2) && close(P.Emax, 4 / (3 * SQ3)) && close(P.bisectorSame(P.xMax), P.Emax, 1e-12), '最大值 x=L/√2, E=4kq/3√3L²');
  ok(Math.abs(P.Emax - 0.770) < 5e-4, 'E_max ≈ 0.770');
  let best = 0, bx = 0; for (let i = 1; i <= 300000; i++) { const x = i / 100000, v = P.bisectorSame(x); if (v > best) { best = v; bx = x; } }
  ok(Math.abs(bx - P.xMax) < 2e-5, '掃描找到的最大值位置');
  // 類題 1
  ok(Math.abs(P.axisR1(P.r1Zero)) < 1e-12, '類題1：x = 6 Å（距 B 4 Å）電場為 0');
  for (let i = 1; i < 2000; i++) { const x = i / 1000; ok(P.axisR1(x) > 0, 'A、B 之間電場同向（向右）x=' + x); }
  for (let i = 1; i <= 2000; i++) { const x = -i / 1000; ok(P.axisR1(x) < 0, 'A 外側不為 0 x=' + x); }
  let roots = []; for (let i = 2001; i < 20000; i++) { const a = P.axisR1(i / 1000), b = P.axisR1((i + 1) / 1000); if (a === 0 || a * b < 0) roots.push(i / 1000); }
  ok(roots.length === 1 && Math.abs(roots[0] - 6) < 2e-3, 'B 外側唯一零點在 6 Å：' + roots);
  [[2 - 2 / 3, '(A)'], [2 - 0.6, '(B)'], [3, '(C)'], [4, '(D)']].forEach(([x, k]) => ok(Math.abs(P.axisR1(x)) > 0.05, '類題1 ' + k + ' 不是零點'));
  ok(close(9 / 36, 4 / 16), '9/6² = 4/4²');
  // 類題 2
  const ec = P.field(P.TRI, P.centroid[0], P.centroid[1]);
  ok(Math.abs(ec[0]) < 1e-12 && close(ec[1] * P.triUnit, 9, 1e-12), '類題2：重心電場 9kQ/L²，指向 −2Q');
  const three = [{ x: -1, y: 0, q: 1 }, { x: 1, y: 0, q: 1 }, { x: 0, y: SQ3, q: 1 }];
  const e3 = P.field(three, P.centroid[0], P.centroid[1]);
  ok(Math.hypot(e3[0], e3[1]) < 1e-12, '三個 +Q 在重心電場為 0（拆電荷妙招）');
  ok(close(P.field([{ x: 0, y: SQ3, q: -3 }], P.centroid[0], P.centroid[1])[1] * 4, 9, 1e-12), '剩下 −3Q 給 9kQ/L²');
  ok(close(1 / Math.pow(2 / SQ3, 2) * 4, 3), 'kQ/r² = 3kQ/L²（r = L/√3）');
}

/* ================= 例題 2 ================= */
section = 'ex2';
{
  const P = load('ex2');
  for (const N of [2, 4, 8, 16, 32, 64]) {
    for (let i = 0; i <= 400; i++) {
      const x = i / 100, e = P.ringNumeric(N, [x, 0, 0]);
      ok(close(e[0], P.ringE(x), 1e-12), 'N=' + N + ' 軸向分量 = 公式, x=' + x);
      ok(Math.hypot(e[1], e[2]) < 1e-12, 'N=' + N + ' 垂直分量抵消, x=' + x);
    }
  }
  ok(Math.hypot(...P.ringNumeric(1, [1, 0, 0]).slice(1)) > 0.1, 'N=1 時垂直分量不抵消（對照）');
  ok(close(P.ringE(SQ3), SQ3 / 8, 1e-14), 'x=√3R：E = √3kQ/8R²');
  ok(Math.abs(P.ringE(SQ3) - 0.2165) < 1e-4, '≈ 0.217');
  ok(close(P.ringE(SQ3), (1 / 4) * (SQ3 / 2), 1e-14), 'E = (kQ/r²)cosθ，r = 2R、cosθ = √3/2');
  ok(close(P.choices.A, P.ringE(SQ3)) && close(P.choices.E, P.choices.A), '(A) 正確；(E) 與 (A) 相同（原講義誤植）');
  ['B', 'C', 'D'].forEach(k => ok(!close(P.choices[k], P.ringE(SQ3), 1e-6), '選項 ' + k + ' 不對'));
  ok(close(1 / 4, 0.25) && !close(1 / 4, P.ringE(SQ3), 1e-3), '大小直接相加 kQ/r² = 0.25 ≠ 答案');
  ok(P.ringE(0) === 0, '環心電場 0');
  ok(close(P.xMax, 1 / Math.SQRT2) && close(P.ringE(P.xMax), P.Emax, 1e-14) && Math.abs(P.Emax - 0.385) < 5e-4, '最大值 x=R/√2, 0.385');
  let best = 0, bx = 0; for (let i = 1; i <= 400000; i++) { const x = i / 100000, v = P.ringE(x); if (v > best) { best = v; bx = x; } }
  ok(Math.abs(bx - P.xMax) < 2e-5, '掃描找到的最大值位置');
  ok(Math.abs(P.ringE(100) * 1e4 - 1) < 2e-4, '遠處 ≈ kQ/x²');
  // 類題：一般 R、Q 的公式 krQ/(R²+r²)^(3/2)（獨立數值積分）
  for (const [R, Q, r] of [[2, 3, 1.5], [0.5, 1, 2], [1.3, -2, 0.7]]) {
    let s = 0; const n = 2000;
    for (let i = 0; i < n; i++) { const ph = 2 * Math.PI * (i + 0.5) / n, ex = r, ey = -R * Math.cos(ph), ez = -R * Math.sin(ph), d2 = ex * ex + ey * ey + ez * ez; s += Q / n * ex / Math.pow(d2, 1.5); }
    ok(close(s, r * Q / Math.pow(R * R + r * r, 1.5), 1e-10), '類題 (b) 公式 R=' + R + ' Q=' + Q + ' r=' + r);
  }
}

/* ================= 例題 3 ================= */
section = 'ex3';
{
  const P = load('ex3');
  // 均勻帶電球面定理（數值積分）
  for (const Rs of [0.7, 1, 2.3]) for (const Q of [1, -2.5]) {
    for (let i = 1; i <= 60; i++) {
      const r = i / 15; if (Math.abs(r - Rs) < 0.1) continue;
      const num = P.shellNumeric(Q, Rs, r, 6000), th = r > Rs ? Q / (r * r) : 0;
      ok(Math.abs(num - th) < 2e-5 * Math.max(1, Math.abs(Q) / (r * r)), '球面定理 Rs=' + Rs + ' Q=' + Q + ' r=' + r + ' num=' + num);
    }
  }
  // 題目答案
  const p = { q1: 2, q2: 1, a: 1, b: 2, c: 2.6, ground: false };
  const sf = P.surfaces(p);
  ok(sf[0].q === 2 && sf[1].q === -2 && sf[2].q === 3, '表面電量 +q1、−q1、q1+q2');
  for (let i = 1; i <= 400; i++) {
    const r = i / 100; if ([1, 2, 2.6].some(s => Math.abs(r - s) < 1e-9)) continue;
    const E = P.E(p, r), reg = P.region(p, r);
    const exp = reg === 1 ? 0 : reg === 2 ? p.q1 / (r * r) : reg === 3 ? 0 : (p.q1 + p.q2) / (r * r);
    ok(close(E, exp, 1e-12), '區域 ' + reg + ' 電場, r=' + r);
    // 與三個球面的數值積分疊加一致
    if (i % 5 === 0 && [1, 2, 2.6].every(s => Math.abs(r - s) > 0.1)) {
      const num = sf.reduce((s, f) => s + P.shellNumeric(f.q, f.r, r, 6000), 0);
      ok(Math.abs(num - E) < 1e-4, '疊加數值積分 r=' + r);
    }
  }
  // 屏蔽與接地
  for (const q2 of [-4, -1, 0, 1, 3]) ok(close(P.E(Object.assign({}, p, { q2 }), 1.5), p.q1 / 2.25, 1e-12), '空隙電場與 q2 無關, q2=' + q2);
  ok(P.E(Object.assign({}, p, { q2: -2 }), 3) === 0, 'q2 = −q1 時外面 E = 0');
  ok(P.E(Object.assign({}, p, { ground: true }), 3) === 0, '外殼接地時外面 E = 0');
  ok(close(P.E(Object.assign({}, p, { ground: true }), 1.5), 2 / 2.25, 1e-12), '接地不影響空隙');
  // 隨機參數：金屬內部永遠為 0
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < 3000; t++) {
    const a = 0.4 + rnd(), b = a + 0.15 + rnd() * 1.5, c = b + rnd() * 1.2, q1 = (rnd() - 0.5) * 6, q2 = (rnd() - 0.5) * 8;
    const pp = { q1, q2, a, b, c, ground: rnd() < 0.3 };
    ok(P.E(pp, a * rnd()) === 0, '金屬球內 0');
    if (c - b > 1e-6) ok(Math.abs(P.E(pp, b + (c - b) * (0.01 + 0.98 * rnd()))) < 1e-12, '球殼金屬內 0');
  }
  // 類題（薄球殼：b = c）
  const t = { q1: 2, q2: 1, a: 1.2, b: 2.6, c: 2.6, ground: false };
  ok(P.E(t, 1) === 0 && close(P.E(t, 2), 2 / 4, 1e-12) && close(P.E(t, 3), 3 / 9, 1e-12), '類題：(c) 0、(b) kq/d²、(a) k(Q+q)/d²');
}

/* ================= 例題 4 ================= */
section = 'ex4';
{
  const P = load('ex4');
  for (const k of Object.keys(P.PARTS)) for (const E of [100, 1000, 2500, 5000]) for (const dcm of [0.5, 1, 2.7, 5]) {
    const pt = P.PARTS[k], d = dcm / 100, v = P.vFinal(pt.q, pt.m, E, d), t = P.tFinal(pt.q, pt.m, E, d), s = P.simulate(pt.q, pt.m, E, d, 20000);
    ok(Math.abs(s.v / v - 1) < 1e-9 && Math.abs(s.t / t - 1) < 1e-9, '數值積分 = 公式 ' + k + ' E=' + E + ' d=' + dcm);
    ok(close(t, 2 * d / v, 1e-12), 't = 2d/v');
    ok(close(0.5 * pt.m * v * v, Math.abs(pt.q) * E * d, 1e-12), '功能定理 qEd = ½mv²');
    const st = P.state(pt.q, pt.m, E, d, t);
    ok(close(st.x, d, 1e-12) && close(st.v, v, 1e-12), 'state(t末)');
    // 頻閃：等時間間隔的位移比 1:3:5:7
    const xs = [0, 1, 2, 3, 4].map(j => P.state(pt.q, pt.m, E, d, t * j / 8).x), dx = [1, 2, 3, 4].map(j => xs[j] - xs[j - 1]);
    ok(close(dx[1] / dx[0], 3, 1e-9) && close(dx[2] / dx[0], 5, 1e-9) && close(dx[3] / dx[0], 7, 1e-9), '頻閃間隔 1:3:5:7');
  }
  const e = P.PARTS.e, a = P.accel(e.q, e.m, 1000), v = P.vFinal(e.q, e.m, 1000, 0.01), t = P.tFinal(e.q, e.m, 1000, 0.01);
  ok(Math.abs(a / 1.76e14 - 1) < 0.005 && Math.abs(a / P.g / 1.8e13 - 1) < 0.01, '解說表：a ≈ 1.76×10¹⁴、約 g 的 1.8×10¹³ 倍');
  ok(Math.abs(v / 1.88e6 - 1) < 0.005, '解說表：v ≈ 1.88×10⁶ m/s (' + v + ')');
  ok(Math.abs(t / 1.07e-8 - 1) < 0.005, '解說表：t ≈ 1.07×10⁻⁸ s (' + t + ')');
  // 類題：帶電單擺
  ok(close(P.gEff(2e-6, 5e4, 0.01), 19.8, 1e-12), '預設 g′ = 19.8');
  ok(Math.abs(P.period(0.8, 19.8) - 1.2627) < 1e-3 && Math.abs(P.period(0.8, 9.8) - 1.7951) < 1e-3, '預設 T = 1.263 s、T0 = 1.795 s');
  for (const [L, m, q, E] of [[0.8, 0.01, 2e-6, 5e4], [0.3, 0.005, 1e-6, 1e5], [1.2, 0.05, -3e-6, 4e4], [0.5, 0.02, 0, 5e4]]) {
    const ge = P.gEff(q, E, m);
    ok(close(P.choices.C(L, m, q, E), P.period(L, ge), 1e-12), '選項 (C) = 2π√(L/g′)');
    const Ts = P.measurePeriod(L, ge, 1 * Math.PI / 180, 1e-4);
    ok(Math.abs(Ts / P.period(L, ge) - 1) < 1e-4, '小振幅數值週期 = 公式 L=' + L + ' q=' + q);
    const amp = 12 * Math.PI / 180, T12 = P.measurePeriod(L, ge, amp, 1e-4);
    ok(Math.abs(T12 / (P.period(L, ge) * (1 + amp * amp / 16)) - 1) < 2e-4, '振幅 12° 長約 0.3%');
  }
  ok(!close(P.choices.A(0.8, 0.01, 2e-6, 5e4), P.choices.C(0.8, 0.01, 2e-6, 5e4), 1e-3), '(A) 忽略電力，不對');
  ok(P.gEff(-2e-6, 3e4, 0.01) < 9.8 && P.gEff(-5e-6, 1e5, 0.01) < 0, '負電：g′ 變小；qE > mg 時 g′ < 0');
}

/* ================= 例題 5 ================= */
section = 'ex5';
{
  const P = load('ex5');
  const q = -1;
  for (const d of [1.3, 2.2, 3.5]) {
    // 影像電荷法：球面上電場垂直表面（切向分量 0）
    for (let i = 0; i < 360; i++) {
      const g = (i + 0.5) / 360 * 2 * Math.PI, x = 1.000001 * Math.cos(g), y = 1.000001 * Math.sin(g);
      const E = P.Etot(q, -d, 0, x, y), tan = -E[0] * Math.sin(g) + E[1] * Math.cos(g);
      ok(Math.abs(tan) < 1e-4 * Math.max(1, Math.hypot(E[0], E[1])), '電力線垂直球面 d=' + d + ' g=' + i);
    }
    // σ 的數值積分：總電量 0、球內 E感 = −E外
    const n = 260;
    const pts = [[0, 0, 0], [-0.5, 0, 0], [0.5, 0, 0], [0.2, 0.3, -0.1], [-0.3, -0.4, 0.2], [0.1, 0, 0.55]];
    pts.forEach(p => {
      const r = P.inducedNumeric(q, d, p, n);
      const rx = p[0] + d, r3 = Math.pow(rx * rx + p[1] * p[1] + p[2] * p[2], 1.5), ex = [q * rx / r3, q * p[1] / r3], ez = q * p[2] / r3;
      if (p[2] === 0) { const e2 = P.Eext(q, -d, 0, p[0], p[1]); ok(close(e2[0], ex[0], 1e-12) && close(e2[1], ex[1], 1e-12), '頁面 Eext 與 3D 計算一致'); }
      ok(Math.abs(r.Q) < 2e-4 * (1 / d), '感應總電量 ≈ 0（數值積分）d=' + d + ' (' + r.Q + ')');
      const tol = 2e-3 * Math.hypot(ex[0], ex[1], ez);
      ok(Math.abs(r.E[0] + ex[0]) < tol && Math.abs(r.E[1] + ex[1]) < tol && Math.abs(r.E[2] + ez) < tol, '球內 E感 = −E外 d=' + d + ' p=' + p + ' got ' + r.E.map(v => v.toFixed(5)) + ' vs ' + [-ex[0], -ex[1], -ez].map(v => v.toFixed(5)));
    });
    // 球外：σ 的電場 = 影像電荷的電場
    [[1.5, 0.3], [-0.2, 1.6], [2.5, -1]].forEach(p => {
      const r = P.inducedNumeric(q, d, [p[0], p[1], 0], n), im = P.fieldOf(P.images(q, -d, 0), p[0], p[1]);
      ok(Math.abs(r.E[0] - im[0]) < 2e-3 * Math.hypot(im[0], im[1]) + 1e-6 && Math.abs(r.E[1] - im[1]) < 2e-3 * Math.hypot(im[0], im[1]) + 1e-6, '球外 σ 的電場 = 影像電荷 d=' + d + ' p=' + p);
    });
    // 例題答案與類題 1
    const eO = P.Eind(q, -d, 0, 0, 0);
    ok(close(eO[0], 1 / (d * d), 1e-12) && eO[1] === 0 || Math.abs(eO[1]) < 1e-15, '(C) E感(O) = kQ/d² 向右 d=' + d);
    ok(!close(Math.abs(eO[0]), 1, 1e-3) || d === 1, '不是 kQ/R²');
    const eA = Math.hypot(...P.Eind(q, -d, 0, -0.5, 0)), eB = Math.hypot(...P.Eind(q, -d, 0, 0.5, 0)), eo = Math.hypot(...eO);
    ok(eA > eo && eo > eB, '類題1：E_A > E_O > E_B d=' + d);
    ok(close(eA, 1 / Math.pow(d - 0.5, 2), 1e-12) && close(eB, 1 / Math.pow(d + 0.5, 2), 1e-12), 'E感 = kQ/(到 −Q 距離)²');
    // 近側正、遠側負
    ok(P.sigma(q, d, 1) > 0 && P.sigma(q, d, -1) < 0, '近側感應正電、遠側負電 d=' + d);
    let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 200; i++) { const x = (rr() * 2 - 1) * 0.95, y = (rr() * 2 - 1) * 0.95; if (Math.hypot(x, y) < 1) { const e = P.Etot(q, -d, 0, x, y); ok(e[0] === 0 && e[1] === 0, '球內合電場 0'); } }
  }
  ok(P.choices.C[1] === 'd' && P.choices.C[2] === 'right', '答案 (C)');
}

console.log('');
Object.keys(tally).forEach(k => console.log(k.padEnd(5), String(tally[k]).padStart(8), '項'));
console.log(fails === 0 ? `PASS，${checks.toLocaleString()} 項檢查，0 項失敗` : `FAIL：${fails} / ${checks} 項失敗`);
process.exit(fails ? 1 : 0);
