// 光碟彩線模擬：物理核心稽核。直接從 index.html 載入 // MODEL-START … // MODEL-END 之間的程式碼，
// 以及頁面上的 DATA 表，檢查網頁實際執行的計算與頁面文字寫出的數字一致。
// 執行：node audit.cjs
'use strict';
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const mm = html.match(/\/\/ MODEL-START([\s\S]*?)\/\/ MODEL-END/);
if (!mm) throw new Error('MODEL block not found');
const dm = html.match(/const DATA=(\[[\s\S]*?\]\]);/);
if (!dm) throw new Error('DATA table not found');
const M = new Function(mm[1] + '; return {PITCH,RIN,ROUT,D2R,sph,vsum,linePoint,deckLams,corrLams,visibleOrders,buildLut,xyzOfLines,rgbNorm,enc,hueOf};')();
const DATA = new Function('return ' + dm[1])();

let checks = 0, fails = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; if (fails <= 30) console.log('FAIL:', msg); } };
const close = (a, b, tol) => Math.abs(a - b) <= tol;
const { PITCH, D2R } = M;

// ---- 0. 文字與編碼 ----
ok(!html.includes('\uFFFD'), '頁面沒有 U+FFFD 替代字元');
ok(/<meta charset="utf-8">/.test(html), '宣告 UTF-8');
ok((html.match(/Claude 版/g) || []).length >= 3, '標題、徽章、頁尾都標示 Claude 版');

// ---- 1. 對稱幾何下的兩個公式（「兩個公式」區） ----
// 光柵方程式：λm = 2d sinθ cosφ / m；簡報：λM = d sinθ / (M cosα)，sinα = sinθ sinφ（等同 d cosβ / (M cosα)）
for (const disk of ['CD', 'DVD', 'BD']) {
  const d = PITCH[disk];
  for (let th = 5; th <= 89; th += 1) {
    // φ = 0：簡報第 M 階 = 光柵方程式第 2M 階
    const dk = M.deckLams(d, th, 0).list, ck = M.corrLams(d, th, 0);
    for (const [Mo, l] of dk) {
      const twin = ck.find(([m]) => m === 2 * Mo);
      if (twin) ok(close(twin[1], l, 1e-9), `${disk} θ=${th}: 簡報 M=${Mo} 等於光柵 m=${2 * Mo}`);
    }
    // λ_corr = (2d/m)·√(cos²α − sin²β)
    for (let ph = 0; ph <= 80; ph += 5) {
      const al = Math.asin(Math.sin(th * D2R) * Math.sin(ph * D2R)), be = (90 - th) * D2R;
      const a = 2 * d * Math.sin(th * D2R) * Math.cos(ph * D2R);
      const b = 2 * d * Math.sqrt(Math.cos(al) ** 2 - Math.sin(be) ** 2);
      ok(close(a, b, 1e-6 * a), `${disk} θ=${th} φ=${ph}: 2d sinθ cosφ = 2d√(cos²α−sin²β)`);
      // 方向相反：φ 增大，光柵方程式波長變短、簡報公式變長
      if (ph > 0) {
        const s0 = 2 * d * Math.sin(th * D2R) * Math.cos((ph - 5) * D2R);
        const al0 = Math.asin(Math.sin(th * D2R) * Math.sin((ph - 5) * D2R));
        ok(a < s0, `${disk} θ=${th} φ=${ph}: 光柵方程式隨 φ 變短`);
        ok(d * Math.sin(th * D2R) / Math.cos(al) > d * Math.sin(th * D2R) / Math.cos(al0), `${disk} θ=${th} φ=${ph}: 簡報公式隨 φ 變長`);
      }
      // α ≤ 90° − β（參數圖右上角不存在）
      ok(al / D2R <= th + 1e-9, `θ=${th} φ=${ph}: α ≤ 90° − β`);
    }
  }
}

// ---- 2. 三維模擬的遠場極限 = 對稱公式 ----
for (const disk of ['CD', 'DVD']) {
  for (const be of [10, 25, 30, 45, 60]) for (const ph of [0, 20, 40, 60]) {
    const D = 1e9, S = M.sph(D, be, ph), O = M.sph(D, be, -ph);
    const v = M.vsum(0, 0, S, O), vp = Math.hypot(v[0], v[1]);
    ok(close(vp, 2 * Math.sin((90 - be) * D2R) * Math.cos(ph * D2R), 1e-6), `${disk} β=${be} φ=${ph}: 遠場 |v∥| = 2 sinθ cosφ`);
  }
}

// ---- 3. 彩線方向：同仰角時是方位角平分線；仰角不同時偏向仰角低的一方 ----
for (const [aS, aO] of [[20, -20], [50, 10], [-30, 70], [0, 90]]) {
  const S = M.sph(1e9, 30, aS), O = M.sph(1e9, 30, aO);
  const v = M.vsum(0, 0, S, O);
  ok(close(Math.atan2(v[1], v[0]) / D2R, (aS + aO) / 2, 1e-6), `同仰角 ${aS}/${aO}：彩線在角平分線`);
  const O2 = M.sph(1e9, 60, aO), v2 = M.vsum(0, 0, S, O2);
  const dir = Math.atan2(v2[1], v2[0]) / D2R;
  ok(Math.abs(dir - aS) < Math.abs((aS + aO) / 2 - aS), `相機仰角較高時彩線偏向光源 (${aS}/${aO})`);
}

// ---- 4. 雷射回射表（「一支雷射筆就能分辨」區與「建議的下一步」） ----
const littrow = (d, lam, m) => Math.acos(m * lam / (2 * d)) / D2R;
ok(littrow(740, 650, 1).toFixed(1) === '63.9', 'DVD 650 nm m=1 回射仰角 63.9°');
ok(littrow(740, 650, 2).toFixed(1) === '28.6', 'DVD 650 nm m=2 回射仰角 28.6°');
ok((Math.acos(650 / 740) / D2R).toFixed(1) === '28.6', '簡報公式 M=1 也預測 28.6°（Mλ = d cosβ）');
ok(!(650 * 3 / (2 * 740) <= 1), 'DVD 650 nm 沒有 m=3');

// ---- 5. 「φ ≈ 0 時漏掉一半的階」的數字 ----
{
  const ck = M.corrLams(740, 65, 0).map(([m, l]) => [m, Math.round(l)]);
  ok(ck.some(([m, l]) => m === 2 && l === 671) && ck.some(([m, l]) => m === 3 && l === 447), 'DVD β=25°：光柵方程式 671 (m=2) ＋ 447 (m=3)');
  const dk = M.deckLams(740, 65, 0).list.map(([, l]) => Math.round(l));
  ok(dk.length === 1 && dk[0] === 671, 'DVD β=25°：簡報公式只有 671');
  const cc = M.corrLams(1600, 65, 0).map(([, l]) => Math.round(l));
  const cdk = M.deckLams(1600, 65, 0).list.map(([, l]) => Math.round(l));
  ok(cc.includes(580) && cc.includes(414) && !cdk.includes(580) && !cdk.includes(414), 'CD β=25°：簡報漏掉 580、414 nm');
}

// ---- 6. 兩側色差（近場效應）：DVD m=2，光源相機 60 cm、對稱、φ=0，半徑 40 mm ----
{
  const diffs = {};
  for (const be of [10, 30, 45]) {
    const S = M.sph(600, be, 0), O = M.sph(600, be, -0);
    const n = M.linePoint(40, S, O, 1), f = M.linePoint(40, S, O, -1);
    const ln = 740 * Math.abs(n.vr) / 2, lf = 740 * Math.abs(f.vr) / 2;
    diffs[be] = Math.round(Math.abs(ln - lf));
  }
  console.log('兩側色差 (nm)：β=10°', diffs[10], '、β=30°', diffs[30], '、β=45°', diffs[45]);
  ok(diffs[10] === 3 && diffs[30] === 25 && diffs[45] === 49, '近場兩側色差 3 / 25 / 49 nm');
  ok(diffs[10] < diffs[30] && diffs[30] < diffs[45], 'β 越大兩側色差越大');
  // 距離拉遠趨於一致
  const S = M.sph(1e6, 30, 0), O = M.sph(1e6, 30, 0);
  const n = M.linePoint(40, S, O, 1), f = M.linePoint(40, S, O, -1);
  ok(Math.abs(740 * Math.abs(n.vr) / 2 - 740 * Math.abs(f.vr) / 2) < 0.1, '距離 1 km 時兩側差 < 0.1 nm');
}

// ---- 7. 20 組數據的色相比對（與頁面 buildTable 同一套規則） ----
{
  ok(DATA.length === 20, 'DATA 共 20 列');
  const lut = M.buildLut('lamp');
  let sd = 0, sc = 0, n = 0;
  const h = c => c ? M.hueOf(c.map(v => 255 * M.enc(v))).h : NaN;
  const dh = (a, b) => { const x = Math.abs(a - b) % 360; return Math.min(x, 360 - x); };
  for (const [disk, , th, ph, obs] of DATA) {
    const d = PITCH[disk];
    const cd = M.rgbNorm(M.xyzOfLines(M.deckLams(d, th, ph).list, lut)), cc = M.rgbNorm(M.xyzOfLines(M.corrLams(d, th, ph), lut));
    const ho = M.hueOf(obs); const valid = ho.s > 0.35;
    if (valid) { n++; sd += (cd && dh(ho.h, h(cd)) < 45) ? 1 : 0; sc += (cc && dh(ho.h, h(cc)) < 45) ? 1 : 0; }
  }
  console.log(`色相相符：簡報公式 ${sd}/${n}，光柵方程式 ${sc}/${n}`);
  ok(n === 18 && sd === 8 && sc === 7, '簡報公式 8/18、光柵方程式 7/18（與頁面文字一致）');
  ok(JSON.stringify(DATA[1][4]) === JSON.stringify(DATA[8][4]), 'p.34 與 p.39 第一欄 RGB 相同（頁面註記）');
}

console.log(`${fails === 0 ? 'PASS' : 'FAIL'}：${checks} 項檢查，${fails} 項失敗`);
process.exit(fails === 0 ? 0 : 1);
