# 13-1 電動勢與電流：例題互動解說（Claude 版）

高中物理第 13 章電流 §13-1（第一節 電動勢與電流）的 4 個例題，全部放在同一頁。題目先顯示，按「顯示詳解」才在題目下方展開。由 Claude 製作。

線上版：<https://addielu-phy.github.io/claude-sims/current-13-1-claude/>

（本資料夾屬於 [claude-sims](../) 總庫：所有 Claude 版互動模擬集中在這裡。）

| 題目 | 主題 | 答案 | 互動模擬 |
|---|---|---|---|
| 頁首 | 漂移速度 I = neAv_d | — | 導線中電子邊熱運動邊漂移，截面計數與 neAv_d 對照，可調 n、A、v_d |
| 例題 1 | 放電管中電子與質子反向通過截面 | 1.2 A | 實際 1 秒內的計數，即時算 ΔQ/Δt，並列出錯誤相減的 0.08 A |
| 例題 2 | I = (4 + t)/5，0–5 s 的總電量 | 6.5 C | I–t 圖下面積隨 t 累積，可調切割段數的矩形近似 |
| 例題 3 | 氫原子中繞核電子的環形電流 | √(ke⁴/4π²mr³)，基態約 1.05 mA | 慢動作軌道、射線截面計數、I ∝ r^(−3/2) 曲線 |
| 例題 4 | α 射線的電流 | 96 μA（質量為多餘條件） | 粒子束通過截面，標出長 v·Δt 的區段，可調速率與線密度 |

## 檔案

- `index.html`：建置後的單一檔案（KaTeX 公式在建置時排版、字型內嵌，不連網也能顯示）。
- `src/13-1_src_Claude.html`、`src/sims.js`：原始內容與模擬程式。
- `build_Claude.mjs`：`node build_Claude.mjs src/13-1_src_Claude.html index.html`（需 `npm install katex@0.16.11`）。
- `audit_Claude.py`：Playwright 檢查（錯誤數、讀數、截圖）。
- `VALIDATION_Claude.md`：逐題驗算與檢查紀錄。

題目取自講義《chap13 電流電阻與電路》第一節例一～例四（廖寶瑾老師編）。
