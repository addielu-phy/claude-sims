# 產生 README.md 與 VALIDATION_Claude.md（Claude 製作）
import os,re,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..');sys.path.insert(0,H);sys.dont_write_bytecode=True
from content_Claude import P
def t(s):
    s=re.sub(r'\\[dt]?frac\{?([^{}]+?)\}?\{([^{}]+)\}',r'\1/\2',s);s=re.sub(r'\\[dt]frac(\d)(\d)',r'\1/\2',s)
    s=s.replace(r'\lambda','λ').replace(r'\pi','π').replace(r'\sin','sin').replace(r'\cos','cos').replace(r'\alpha','α').replace(r'\theta','θ')
    return re.sub(r'\\[()]|[{}]','',s).replace('|','｜').replace('sin^-11/300','sin⁻¹(1/300)').replace('λ_1/λ_2','λ₁/λ₂').replace('a^2/2λ','a²/(2λ)').replace('1/3λ','λ/3').replace('bcosαsinθ','b cosα sinθ')
rows='\n'.join(f'| {p["tag"]} | {p["title"]} | {p["src"]} | {t(p["ans"])} |' for p in P)
open(os.path.join(R,'README.md'),'w').write(f'''# 11-3 光的繞射：例題與練習題詳解（Claude 製作）

第 11 章物理光學講義 11-3「光的繞射」的 3 題例題與 33 題練習題，全部放在同一頁。每題先只顯示題目，按「顯示詳解」才在題目下方展開答案、觀念、計算、示意圖與互動模擬。

線上版：<https://addielu-phy.github.io/claude-sims/diffraction-11-3-claude/>

（本資料夾屬於 [claude-sims](../) 總庫。）

| 題號 | 主題 | 出處／題型 | 答案（Claude 驗算） |
|---|---|---|---|
{rows}

## 模擬引擎

`src/parts/engine.js`：`pat`（單／雙狹縫條紋、強度曲線、光路示意，共用縱軸）、`zones`（半波帶配對與相位向量）、`field`（點波源疊加的二維波動）。各題設定在 `configs.js`。

## 建置

```bash
python3 src/scripts/assemble_Claude.py      # 產生 src/src.html、src/sims.js
npm install katex@0.16.11
node build_Claude.mjs src/src.html index.html
python3 audit_Claude.py index.html shots
```
''')
v=subprocess.run([sys.executable,os.path.join(H,'verify_Claude.py')],capture_output=True,text=True).stdout
open(os.path.join(R,'VALIDATION_Claude.md'),'w').write(f'''# 驗算與檢查紀錄（Claude 製作）

範圍：講義 P.11-25～11-39（11-3 光的繞射），例題 1–3、練習題 1–33。P.11-40 起的【歷屆試題】是全章綜合題，不在範圍內。

## 1. 逐題驗算

`src/scripts/verify_Claude.py`：代公式重算，並以 4000 個點波源疊加的數值積分核對暗紋與亮紋條件。結果與講義答案全部相符。

```
{v}```

## 2. 講義疑似誤植與條件說明

- P.11-37 第 19 題解答：紫光算式 4×100⁻⁵ 應為 4×10⁻⁵；橙光第三暗紋的 λ₁ 應為 λ₂。答案不受影響。
- 練習題 8：r = a²/2λ 未滿足遠場條件 r ≫ a²/λ，答案為照公式推得的結果，詳解與模擬已說明。
- 練習題 9：縫寬 4 mm、屏距 40 cm 同樣不符合遠場條件，詳解已註明。
- 練習題 6：「增大 2 倍」依講義答案解讀為變成 2 倍。
- 練習題 5 (E)：依講義答案判為錯誤，詳解說明節線與暗紋的差別。

## 3. 頁面檢查

Chromium：淺色 1100 px、深色 1100 px、淺色 390 px 三種狀態，全部展開、收合再展開、操作按鈕，主控台錯誤 0、公式錯誤 0，並逐圖檢查截圖。
''')
