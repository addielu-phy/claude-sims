// 12-3 電位能、電位與電位差（Claude 版）稽核腳本
// 執行：node audit_Claude.cjs   （在 potential-12-3-claude 資料夾內）
// A. 物理答案獨立驗算（不依賴網頁程式碼）  B. 網頁結構與文字檢查
'use strict';
const fs = require('fs');
const path = require('path');

let checks = 0, fails = 0; let section = '';
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log('FAIL [' + section + '] ' + msg); } };
const close = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const k = 9e9;

/* ---------- A. 物理驗算 ---------- */
section = '例題1';
{ const Q = -2e-6, q = 4e-3, V = r => k * Q / r;
  ok(close(q * (V(15) - V(5)), 9.6), 'A→C 外力作功 = 9.6 J（A）');
  ok(close(q * (V(5) - V(5)), 0), 'A→C→B 外力作功 = 0（E）'); }
section = '例題1類題';
{ const W1 = 1 / 1 - 1 / 2, W2 = 5 - 1; ok(close(W2 / W1, 8), '再作功 = 8W（B）'); }
section = '例題2';
{ const v = Math.sqrt(2 * (1 - 1 / 8)); ok(close(v, 0.5 * Math.sqrt(7)), 'v = (Q/2)√(7k/mr)（C）'); }
section = '例題2類題';
{ const U = (x, s) => s / Math.sqrt(1 + x * x); const KE = U(Math.sqrt(3), -1) - U(0, -1);
  ok(close(Math.sqrt((0 - U(0, -1)) / KE), Math.SQRT2), '(a) 逃逸速率 = √2 V');
  ok(close(U(0, 1) - U(Math.sqrt(3), 1), KE), '(b) B 到 P 速率 = V'); }
section = '例題3';
{ const Q = 0.2, q = -1e-6, m = 3e-8; const K = -q * (k * Q / 3 - k * Q / 4); const v = Math.sqrt(2 * K / m);
  ok(close(K, 150), '進入孔道動能 150 J'); ok(close(v, 1e5), 'v = 1×10⁵ m/s'); ok(close(6 / v, 6e-5), 't = 6×10⁻⁵ s');
  // 數值積分：由 4 m 靜止釋放，量孔道內時間
  let x = -4, vv = 0, t = 0, tin = 0; const a = z => Math.abs(z) > 3 ? -Math.sign(z) * (-q) * k * Q / (m * z * z) : 0; const h = 1e-9;
  while (x < 3 && t < 1e-3) { vv += a(x) * h / 2; x += vv * h; vv += a(x) * h / 2; t += h; if (Math.abs(x) < 3) tin += h; }
  ok(Math.abs(tin - 6e-5) < 2e-7, '數值積分孔道內時間 ≈ 60 μs（得 ' + (tin * 1e6).toFixed(2) + ' μs）'); }
section = '例題4';
{ const v0sq = 1.5, a = v0sq / (2 - v0sq); ok(close(a, 3), 'a = 3b'); ok(close(1 / a, 1 / 3), 'v_A = v0/3');
  // 一般式 L = √(2abmkQ²/(a+b))，單位 kQ²/m = 1、b = 1
  for (const A of [1.5, 2, 3, 5]) { const v0 = Math.sqrt(2 * A / (A + 1)); ok(close(v0 * 1, Math.sqrt(2 * A / (A + 1))), 'L 公式 a=' + A);
    let p = [0, 1], vel = [v0, 0], rmax = 0; const h = 1e-4; for (let i = 0; i < 4e5; i++) { const acc = q => { const r = Math.hypot(q[0], q[1]); return [-q[0] / r ** 3, -q[1] / r ** 3]; }; let ac = acc(p); vel[0] += ac[0] * h / 2; vel[1] += ac[1] * h / 2; p[0] += vel[0] * h; p[1] += vel[1] * h; ac = acc(p); vel[0] += ac[0] * h / 2; vel[1] += ac[1] * h / 2; rmax = Math.max(rmax, Math.hypot(p[0], p[1])); }
    ok(Math.abs(rmax - A) < 2e-3, '數值軌道最遠距離 = ' + A + '（得 ' + rmax.toFixed(4) + '）'); } }
section = '例題4類題1';
{ const K = 0.5, U = -1, E = K + U; ok(close(E, -0.5), '力學能 −ke²/2r'); ok(close(0 - E, 0.5), '游離能 ke²/2r'); }
section = '例題4類題2';
{ const d = 8 / 3, b = d / 2, vP = 0.5; ok(close(0.5, 0.5 * vP * vP + 1 / d), '(D) 最近距離 8kQq/3mv²');
  ok(close(vP * vP * d * d, 16 / 9), '(E) 曲率半徑 16kQq/9mv²'); ok(close(1 + Math.sqrt(1 + b * b), d), 'b = d/2 時 d = 1+√(1+b²)'); }
section = '例題5';
{ const Vpp = 1 / 1 + 1 / 1, Epp = 1 - 1, Vpn = 1 - 1, Epn = 1 + 1; ok(Epp === 0 && Vpp !== 0, '(A) 反例'); ok(Vpn === 0 && Epn !== 0, '(B) 反例、(C) 正確'); }
section = '例題6';
{ const a = 1, b = 2.5; const V0 = 1 / a - 1 / b; ok(close(V0, 0.6), 'W = kQq(1/a − 1/b)'); }
section = '例題6類題2';
{ const V = x => x >= 6 ? -1 / x : x >= 3 ? -1 / 6 : x >= 1 ? 1 / x - 1 / 2 : 1 / 2; ok(close(V(2), 0), 'V(2r) = 0 → 最接近 2r');
  ok(close(V(3 - 1e-12), V(3)), '3r 處電位連續'); ok(close(V(6 - 1e-12), V(6)), '6r 處電位連續'); }
section = '例題7';
{ const Y = (V1, V2, d, L1, L2) => V2 * L1 / (2 * d * V1) * (L1 / 2 + L2); const b = Y(1, 1, 1, 1, 1);
  ok(close(Y(1, 2, 1, 1, 1) / b, 2), 'V2 加倍 → Y 兩倍（B）'); ok(close(Y(2, 1, 1, 1, 1) / b, 0.5), 'V1 加倍 → 減半'); ok(close(Y(1, 1, 2, 1, 1) / b, 0.5), 'd 加倍 → 減半');
  ok(!close(Y(1, 1, 1, 2, 1) / b, 2), 'L1 加倍不是兩倍'); ok(!close(Y(1, 1, 1, 1, 2) / b, 2), 'L2 加倍不是兩倍'); }
section = '例題7類題';
{ ok(close((1 / 1) / (2 / 1), 0.5), '同動能 dp/dα = 1/2（B）'); ok(close((1 / 1) / (2 / 4), 2), '同速率 = 2'); }
section = '例題8';
{ for (const [Q, q] of [[4, 1], [7, 2], [10, 1]]) { const small = (Q - q) / 3; ok(close(small / 1, (Q - q - small) / 2), '電位相等 Q=' + Q); } }
section = '例題8類題1';
{ const R1 = 1, R2 = 3; ok(close((R1 * 1 + R2 * 5) / (R1 + R2), 4), 'R1:R2 = 1:3'); }
section = '例題8類題2';
{ const VB = 1 / 1 + 1.5 / 2, VD = 2.5 / 2; ok(close(VB - VD, 1 * (1 - 1 / 2)), '(C) V_BD = kQ1(1/r1 − 1/r2)'); }

/* ---------- B. 網頁檢查 ---------- */
section = '網頁';
{ const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  ok(/<meta charset="utf-8">/i.test(html), '宣告 UTF-8');
  ok(!html.includes('�'), '沒有 U+FFFD 替代字元');
  ok(html.includes('Claude 版'), '有 Claude 版標示');
  const btn = [...html.matchAll(/<button class="reveal" aria-expanded="false" aria-controls="([^"]+)">顯示詳解<\/button>/g)].map(m => m[1]);
  ok(btn.length === 17, '17 個「顯示詳解」按鈕（得 ' + btn.length + '）');
  for (const id of btn) ok(new RegExp('<div class="sol" id="' + id + '" hidden>').test(html), id + ' 預設隱藏');
  const sims = [...html.matchAll(/data-sim="([^"]+)"/g)].map(m => m[1]);
  ok(sims.length === 16, '16 個模擬（得 ' + sims.length + '）');
  for (const s of new Set(sims)) ok(html.includes('SIM.' + s + '='), '模擬 ' + s + ' 有程式');
  ok((html.match(/class="katex"/g) || []).length >= 370, 'KaTeX 公式已排版');
  ok(!html.includes('style="color:red"'), '沒有排版失敗的公式');
  for (const a of ['答案：(1) (A)　(2) (E)', '答案：(B)', '答案：(C)', '答案：(A)(C)(D)(E)', '答案：(C)(D)(E)', '答案：(A)(C)(D)', 'R_1:R_2=1:3', '6\\times10^{-5}'])
    ok(html.includes(a) || html.includes(a.replace(/\\/g, '')), '答案文字：' + a);
  ok(['例題 1', '例題 2', '例題 3', '例題 4', '例題 5', '例題 6', '例題 7', '例題 8'].every(t => html.includes('<span class="tag">' + t + '</span>')), '8 個例題標籤');
}
console.log((fails ? 'FAIL' : 'PASS') + '：' + checks + ' 項檢查，' + fails + ' 項失敗');
process.exit(fails ? 1 : 0);
