# 13-4 克希何夫定律：例題互動解說（Claude 版）

講義《chap13 電流電阻與電路》（廖寶瑾老師編）。題目先顯示，按「顯示詳解」才在題目下方展開。由 Claude 製作。

線上版：<https://addielu-phy.github.io/claude-sims/kirchhoff-13-4-claude/>（屬於 [claude-sims](../) 總庫）

頁首：單一迴路沿路電位圖（電池為跳躍、電阻為斜線）。

| 題目 | 主題 | 答案 | 互動模擬 |
|---|---|---|---|
| 例題 13 | 三個「電池＋電阻」支路並聯 | V_AB = 3.84 V | 電路模擬顯示支路電流方向；電動勢長條與 V_AB 線，判斷放電或充電 |

電路模擬使用共用引擎 [`_shared/circuit_engine_Claude.js`](../_shared/circuit_engine_Claude.js)（節點分析、電位著色、電流流動點，支援電池、電阻、導線、安培計、伏特計、馬達）。
