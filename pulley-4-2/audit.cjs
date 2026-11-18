// 物理核心稽核：直接從各頁 index.html 載入 <script id="physics-core">，
// 用「獨立的牛頓定律＋繩長拘束方程式」與數值積分檢查頁面公式、講義答案與選項。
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
const ok = (cond, msg) => { checks++; tally[section] = (tally[section] || 0) + 1; if (!cond) { fails++; if (fails <= 60) console.log('FAIL [' + section + ']', msg); } };
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const g = 10;
// 簡單的亂數（可重現）
let seed = 12345;
const rnd = (a, b) => { seed = (seed * 1103515245 + 12345) % 2147483648; return a + (b - a) * seed / 2147483648; };
const grid = (a, b, st) => { const r = []; for (let x = a; x <= b + 1e-9; x += st) r.push(Math.round(x * 1000) / 1000); return r; };

/* ================= 練習 1：兩斜面交換 ================= */
section = 'p1';
{
  const P = load('p1');
  ok(P.g === 10, 'g = 10');
  ok(close(P.ratio(), 3 / 4), '平衡：m1/m2 = sin37/sin53 = 3/4');
  ok(Math.abs(P.solve(3, 4).a) < 1e-12, '原位置 3 : 4 → a = 0（平衡）');
  ok(close(P.answer(), 1 / 5), '交換後 |a| = g/5');
  ok(close(P.answer(), P.choices.C) && ['A', 'B', 'D', 'E'].every(k => !close(P.choices[k], P.answer(), 1e-6)), '只有選項 (C) 符合');
  ok(P.solve(4, 3).a < 0, '交換後 a < 0：左邊（53°）的 m2 下滑、右邊的 m1 上滑');
  ok(close(Math.abs(P.solve(4, 3).a) / g, P.S53 - P.S37), '一般化：a = (sin53 − sin37)g');
  for (const k of [0.5, 1, 2.5, 7]) {
    const m1 = 3 * k, m2 = 4 * k;
    ok(Math.abs(P.solve(m1, m2).a) < 1e-9, '任意 k 原位置平衡 k=' + k);
    ok(close(Math.abs(P.solve(m2, m1).a), g / 5, 1e-12), '任意 k 交換後 g/5 k=' + k);
    ok(close(P.solve(m1, m2).T, P.solve(m2, m1).T, 1e-12), '交換前後張力相同 k=' + k);
    ok(close(P.solve(m2, m1).T, 2.4 * k * g, 1e-12), 'T = 2.4kg k=' + k);
  }
  // 獨立檢查：隔離法兩條方程式
  for (let i = 0; i < 400; i++) {
    const mL = rnd(0.5, 8), mR = rnd(0.5, 8), s = P.solve(mL, mR);
    ok(close(s.T - mL * g * P.S53, mL * s.a, 1e-9), '左物：T − mL g sin53 = mL a');
    ok(close(mR * g * P.S37 - s.T, mR * s.a, 1e-9), '右物：mR g sin37 − T = mR a');
    ok(close(s.NL, mL * g * P.C53) && close(s.NR, mR * g * P.C37), '正向力 = mg cosθ');
  }
}

/* ================= 練習 2：阿特午機 2m 落地 ================= */
section = 'p2';
{
  const P = load('p2');
  for (const h of grid(0.6, 1.5, 0.05)) {
    const o = P.options(h);
    ok(close(o.A, 1 / 3), '(A) a = g/3, h=' + h);
    ok(close(o.B, 4 / 3) && !close(o.B, 1 / 3), '(B) T = 4mg/3 ≠ mg/3, h=' + h);
    ok(close(o.C, o.Cformula, 1e-12), '(C) 同高時間 = √(3h/g), h=' + h);
    ok(close(o.D, o.Dformula, 1e-12), '(D) 最大高度 = 4h/3, h=' + h);
    ok(o.Eafter === -g, '(E) 錯：落地後 a = −g, h=' + h);
    const s = P.solve(2, h);
    // 數值積分（半隱式歐拉，含落地後的上拋）
    let y = 0, v = 0, t = 0, Y = h, best = 0, tBest = 0, tCross = null; const dt = 1e-5;
    while (t < s.tBack + 0.01) {
      const landed = Y <= 0;
      const a = landed ? -g : s.a;
      v += a * dt; y += v * dt; if (!landed) { Y = h - y; if (Y < 0) Y = 0; }
      t += dt;
      if (tCross == null && y >= Y) tCross = t;
      if (y > best) { best = y; tBest = t; }
    }
    ok(Math.abs(best - 4 * h / 3) < 2e-3 * h, '數值積分最大高度 ≈ 4h/3, h=' + h);
    ok(Math.abs(tCross - Math.sqrt(3 * h / g)) < 2e-4, '數值積分同高時間, h=' + h);
    ok(Math.abs(tBest - s.tTop) < 2e-4, '數值積分最高點時刻, h=' + h);
    // state 連續性
    const a1 = P.state(s, s.tLand - 1e-9), a2 = P.state(s, s.tLand + 1e-9);
    ok(Math.abs(a1.ym - a2.ym) < 1e-6 && Math.abs(a1.vm - a2.vm) < 1e-6, '落地瞬間位置、速度連續, h=' + h);
    ok(close(P.state(s, s.tBack).ym, h, 1e-9), '繩子再次拉緊時 m 回到高度 h, h=' + h);
  }
  // 一般化：Hmax = 2k h/(k+1)
  for (const k of grid(1.2, 5, 0.1)) {
    const s = P.solve(k, 1);
    ok(close(s.yMax, 2 * k / (k + 1), 1e-12), '一般化 Hmax = 2k h/(k+1), k=' + k);
    ok(s.T > g && s.T < k * g, 'mg < T < Mg, k=' + k);
    ok(close(k * g - s.T, k * s.a, 1e-12) && close(s.T - g, s.a, 1e-12), '隔離法兩式, k=' + k);
  }
}

/* ================= 練習 3：車上靜止 ================= */
section = 'p3';
{
  const P = load('p3');
  for (let i = 0; i < 600; i++) {
    const m1 = rnd(0.5, 4), m2 = rnd(0.5, 4), aN = P.aNeeded(m1, m2);
    ok(Math.abs(P.rel(m1, m2, aN)) < 1e-12, 'a = m1g/m2 時相對加速度 0');
    ok(close(P.tension(m1, m2, aN), m1 * g, 1e-12), '此時 T = m1 g');
    ok(close(P.tension(m1, m2, aN), m2 * aN, 1e-12), '此時 T = m2 a');
    ok(close(P.choices.a1(m1, m2), aN, 1e-12), '選項 a1 = 答案');
    if (Math.abs(m1 - m2) > 0.05) ok(['a2', 'a3', 'a4', 'a5'].every(k => !close(P.choices[k](m1, m2), aN, 1e-6)), '其他選項不符');
    ok(P.rel(m1, m2, aN * 0.6) > 0 && P.rel(m1, m2, aN * 1.4) < 0, 'a 太小 → m2 滑向滑輪；a 太大 → 往後');
    // 一般 a：地面座標獨立方程式
    const a = rnd(0, 16), r = P.rel(m1, m2, a), T = P.tension(m1, m2, a);
    ok(close(T, m2 * (a + r), 1e-9), 'm2 水平：T = m2(a + a相對)');
    ok(close(m1 * g - T, m1 * r, 1e-9), 'm1 鉛直：m1 g − T = m1 a相對');
    ok(close(P.wallN(m1, a), m1 * a, 1e-12), '車壁正向力 = m1 a');
  }
  // 延伸：m1 懸空時 tanθ = a/g，T = m1√(g²+a²) = m2 a
  for (let i = 0; i < 200; i++) {
    const m1 = rnd(0.5, 3), m2 = m1 + rnd(0.2, 3), a = P.aNeededFree(m1, m2);
    ok(close(m1 * Math.hypot(g, a), m2 * a, 1e-9), '延伸：懸空時 m1√(g²+a²) = m2 a');
  }
}

/* ================= 練習 4：桌面＋動滑輪 ================= */
section = 'p4';
{
  const P = load('p4');
  const s = P.solve(1, 2);
  ok(close(s.aA, 2 * g / 3) && close(s.aB, g / 3), '題目：aA = 2g/3、aB = g/3');
  ok(close(s.T1, 2 * g / 3) && close(s.T2, 4 * g / 3), '題目：T1 = 2mg/3、T2 = 4mg/3');
  ok(!close(s.T1, g / 3) && close(s.T2, 4 / 3 * g) && !close(s.aA, g / 3) && close(s.aB, g / 3), '(A)錯 (B)對 (C)錯 (D)對');
  ok(P.solve(2, 1).aA > 0 && close(P.solve(2, 1).aA, 2 * g / 9), '(E) 錯：A = 2B 時 aA = 2g/9 ≠ 0');
  for (let i = 0; i < 600; i++) {
    const mA = rnd(0.3, 6), mB = rnd(0.3, 6), r = P.solve(mA, mB);
    ok(close(r.T1, mA * r.aA, 1e-12), 'A：T1 = mA aA');
    ok(close(mB * g - r.T2, mB * r.aB, 1e-9), 'B：mB g − T2 = mB aB');
    ok(close(r.T2, 2 * r.T1, 1e-12) && close(r.aB, r.aA / 2, 1e-12), 'T2 = 2T1、aB = aA/2');
    ok(close(r.T1 * r.aA, r.T2 * r.aB, 1e-9), '繩子功率和為 0：T1 vA = T2 vB');
    ok(r.aA > 0, '任何質量比都會加速');
  }
}

/* ================= 練習 5：上拉動滑輪 ================= */
section = 'p5';
{
  const P = load('p5');
  ok(close(P.liftOffForce(2), 4 * g), '(A)(B)：恰離地 F = 4mg');
  const s4 = P.solve(40, 2);
  ok(s4.onGround && Math.abs(s4.N) < 1e-12 && s4.aM === 0 && close(s4.am, g), 'F = 4mg：N = 0、M 不動、m 以 g 上升');
  const s6 = P.solve(60, 2);
  ok(close(s6.T, 3 * g), 'F = 6mg：T = 3mg');
  ok(close(s6.aM, g / 2) && !close(s6.aM, 2 * g), '(C) 錯：M 的加速度 g/2，不是 2g');
  ok(close(s6.am, 2 * g) && !close(s6.am, g / 2), '(D) 錯：m 的加速度 2g，不是 g/2');
  ok(close(s6.rel, 1.5 * g), '(E) 對：相對加速度 3g/2');
  ok(close(s6.aP, 1.25 * g), '滑輪加速度 5g/4');
  for (let i = 0; i < 600; i++) {
    const k = rnd(1, 4), F = rnd(0, 80), r = P.solve(F, k);
    ok(close(F, 2 * r.T, 1e-12), 'F = 2T');
    ok(close(r.T - g, r.am, 1e-9), 'm：T − mg = m am');
    if (r.onGround) ok(r.aM === 0 && close(r.N + r.T, k * g, 1e-9) && r.N >= -1e-12, 'M 在地：N + T = Mg、N ≥ 0');
    else ok(close(r.T - k * g, k * r.aM, 1e-9) && r.N === 0, 'M 離地：T − Mg = M aM');
    ok(close(r.aP, (r.aM + r.am) / 2, 1e-12), '滑輪 = 兩端平均（繩長不變）');
  }
}

/* ================= 練習 6：兩桌之間 ================= */
section = 'p6';
{
  const P = load('p6');
  const s = P.solve(3, 2, 1);
  ok(close(s.aA, 9 * g / 17) && close(s.aB, 6 * g / 17) && close(s.aC, 12 * g / 17), '題目：9/17、6/17、12/17 g');
  ok(close(s.T, 12 * g / 17), 'T = 12g/17 N');
  for (let i = 0; i < 600; i++) {
    const mA = rnd(0.3, 6), mB = rnd(0.3, 6), mC = rnd(0.3, 6), r = P.solve(mA, mB, mC);
    ok(close(r.T, mB * r.aB, 1e-12) && close(r.T, mC * r.aC, 1e-12), 'B、C：T = m a');
    ok(close(mA * g - 2 * r.T, mA * r.aA, 1e-9), 'A：mA g − 2T = mA aA');
    ok(close(r.aA, (r.aB + r.aC) / 2, 1e-12), '繩長：aA = (aB + aC)/2');
    ok(r.aA < g, 'aA < g（繩子拉住 A）');
  }
}

/* ================= 練習 7：天平 ================= */
section = 'p7';
{
  const P = load('p7');
  const s = P.solve(3, 1, false), h = P.solve(3, 1, true);
  ok(close(s.a, g / 2) && close(s.T, 1.5 * g), 'a = g/2、T = 3mg/2');
  ok(close(s.F, 3 * g) && close(s.Mbal, 3), '放手：吊繩拉力 3mg → M = 3m（C）');
  ok(close(h.F, 4 * g) && close(h.Mbal, 4), '鎖住：4mg → 4m（選項 D 的陷阱）');
  for (let i = 0; i < 600; i++) {
    const mA = rnd(0.5, 6), mB = rnd(0.5, 6), r = P.solve(mA, mB, false);
    ok(close(mA * g - r.T, mA * r.a, 1e-9) && close(r.T - mB * g, mB * r.a, 1e-9), '阿特午機兩式');
    ok(r.F <= (mA + mB) * g + 1e-9, '2T ≤ 總重');
    // 質心法：(mA+mB)g − F = mA a − mB a
    ok(close((mA + mB) * g - r.F, (mA - mB) * r.a, 1e-9), '質心法：總重 − F = (mA − mB)a');
  }
  ok(close(P.solve(2, 2, false).F, 4 * g), '等質量時 2T = 總重');
}

/* ================= 視重練習 6：複式阿特午機 ================= */
section = 'v6';
{
  const P = load('v6');
  const s = P.solve(3, 2, 1, false);
  ok(close(s.aA, g / 17), 'aA = g/17 向下');
  ok(close(s.aB, 5 * g / 17), 'aB = 5g/17 向下');
  ok(close(s.aC, 7 * g / 17), 'aC = 7g/17 向上');
  ok(close(s.rel, 6 * g / 17), "a′ = 6g/17");
  ok(close(s.T2, 24 * g / 17) && close(s.T1, 48 * g / 17), 'T2 = 24g/17、T1 = 48g/17');
  ok(close(s.mEff, 8 / 3), '等效質量 8/3 kg');
  ok(Math.abs(P.solve(3, 2, 1, true).aA) < 1e-12, '鎖住動滑輪：3 kg 對 3 kg 平衡');
  for (let i = 0; i < 800; i++) {
    const mA = rnd(0.3, 6), mB = rnd(0.3, 6), mC = rnd(0.3, 6), r = P.solve(mA, mB, mC, false);
    // 獨立方程式（地面座標）：A 向下 aA；動滑輪向上 aA；B 向下 aB；C 向上 aC
    ok(close(mA * g - r.T1, mA * r.aA, 1e-9), 'A：mA g − T1 = mA aA');
    ok(close(mB * g - r.T2, mB * r.aB, 1e-9), 'B：mB g − T2 = mB aB');
    ok(close(r.T2 - mC * g, mC * r.aC, 1e-9), 'C：T2 − mC g = mC aC');
    ok(close(r.T1, 2 * r.T2, 1e-12), 'T1 = 2T2');
    // 繩 2 長度不變：B、C 相對動滑輪一上一下 → (−aB − aA) + (aC − aA) = 0（向上為正）
    ok(Math.abs((-r.aB - r.aA) + (r.aC - r.aA)) < 1e-9, '繩 2 拘束：B、C 相對動滑輪等量反向');
  }
}

/* ================= 視重練習 9：電梯 ================= */
section = 'v9';
{
  const P = load('v9');
  for (const M of grid(1.5, 6, 0.5)) for (const m of grid(0.5, 4, 0.5)) for (const h of [0.4, 0.7, 1, 1.4]) {
    if (M <= m) continue;
    const s = P.solve(M, m, g / 4, h);
    ok(close(s.gp, 1.25 * g), "g′ = 5g/4");
    ok(close(s.tSame, P.answer(M, m, h), 1e-12), '同高時間 = 講義公式 M=' + M + ' m=' + m + ' h=' + h);
    ok(close(P.choices.t1(M, m, h), s.tSame, 1e-12) && ['t2', 't3', 't4', 't5'].every(k => !close(P.choices[k](M, m, h), s.tSame, 1e-6)), '只有選項 t1 正確');
    // 地面座標獨立方程式
    ok(close(s.T - M * g, M * s.aMground, 1e-9) && close(s.T - m * g, m * s.amground, 1e-9), '地面座標兩式');
    ok(close(0.5 * s.a * s.tSame * s.tSame, h / 2, 1e-12), '同高時各走 h/2');
    const s0 = P.solve(M, m, 0, h);
    ok(close(s.tSame / s0.tSame, Math.sqrt(4 / 5), 1e-12), '與靜止電梯相比 t = t₀√(4/5)');
  }
  ok(P.solve(3, 1, -g, 1).a === 0, '自由落下的電梯：g′ = 0、a = 0');
}

console.log('\n各頁檢查數：');
Object.keys(tally).forEach(k => console.log('  ' + k.padEnd(4) + tally[k]));
console.log('\n' + (fails ? 'FAIL' : 'PASS') + '：' + checks + ' 項檢查，' + fails + ' 項失敗');
process.exit(fails ? 1 : 0);
