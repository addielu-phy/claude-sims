# claude-sims：Claude 版互動物理模擬總庫

由 Claude 製作的高中物理互動教材，集中放在這個 repo。

總目錄：<https://addielu-phy.github.io/claude-sims/>

| 模擬 | 主題 | 線上版 |
|---|---|---|
| [pulley-4-2](pulley-4-2/) | 第 4 章 §4-2 牛頓第二運動定律：講義練習題中全部 9 題滑輪題互動解說（每題一頁：兩斜面交換、阿特午機落地、車上靜止、桌面＋動滑輪、上拉動滑輪、兩桌之間的動滑輪、天平上的滑輪、雙層滑輪、電梯中的阿特午機），附引導提示與詳細解說 | <https://addielu-phy.github.io/claude-sims/pulley-4-2/> |
| [efield-12-2](efield-12-2/) | 第 12 章 §12-2 電場與電力線：例題 1–5 互動解說（每題一頁：兩點電荷疊加、帶電圓環、金屬球與同心球殼、平行板加速＋帶電單擺、感應電荷與靜電屏蔽），附引導提示、詳細解說與類題 | <https://addielu-phy.github.io/claude-sims/efield-12-2/> |
| [box-slide-or-tip](box-slide-or-tip/) | 範例 11：推木箱，先滑動還是先傾倒（摩擦力、力矩、正向力作用點） | <https://addielu-phy.github.io/claude-sims/box-slide-or-tip/> |
| [torque-lever](torque-lever/) | 國中 2-5 力矩與槓桿原理：力臂偵測器、米尺槓桿、三種槓桿分類器＋七個情境例題 | <https://addielu-phy.github.io/claude-sims/torque-lever/> |

## 結構

- 每個模擬一個資料夾，資料夾內是可直接開啟的靜態網頁（`index.html`）與自己的 `README.md`、`VALIDATION.md`、稽核腳本。
- 根目錄 `index.html` 是總目錄頁；新增模擬時同步更新上表與目錄頁。
- GitHub Pages：Settings → Pages → Deploy from a branch → `main` / `(root)`。

## 授權

MIT License。
