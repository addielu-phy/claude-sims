import os,re,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..');sys.path.insert(0,H);sys.dont_write_bytecode=True
from content_Claude import P
def t(s):
    s=re.sub(r'\\[dt]?frac(\d)(\d)',r'\1/\2',s);s=re.sub(r'\\[dt]?frac\{?(\w+)\}?\{?(\w+)\}?',r'\1/\2',s)
    return re.sub(r'\\[()]|[{}]','',s.replace(r'\lambda','λ').replace(r'\times','×').replace('10^{-3}','10⁻³')).replace('|','｜')
rows='\n'.join(f'| {p["tag"]} | {p["title"]} | {p["src"]} | {t(p["ans"])} |' for p in P)
open(os.path.join(R,'README.md'),'w').write(f'''# 第 11 章物理光學：歷屆試題詳解（Claude 製作）

講義 P.11-40～11-46【歷屆試題】26 題，全部放在同一頁。每題先只顯示題目，按「顯示詳解」才展開答案、觀念、計算、示意圖與互動模擬。

線上版：<https://addielu-phy.github.io/claude-sims/wave-optics-exam-11-claude/>

相關：[11-3 光的繞射例題與練習題](../diffraction-11-3-claude/)。本資料夾屬於 [claude-sims](../) 總庫。

| 題號 | 主題 | 出處／題型 | 答案（Claude 驗算） |
|---|---|---|---|
{rows}

## 建置

```bash
python3 src/scripts/assemble_Claude.py
npm install katex@0.16.11
node build_Claude.mjs src/src.html index.html
```

版型 CSS 取自 `../diffraction-11-3-claude/src/src.html`；模擬引擎沿用同一套，另加電風扇閃光、光碟凹點、微粒說折射、薄膜顏色、直邊繞射與雙點波源。
''')
v=subprocess.run([sys.executable,os.path.join(H,'verify_Claude.py')],capture_output=True,text=True).stdout
open(os.path.join(R,'VALIDATION_Claude.md'),'w').write(f'''# 驗算與檢查紀錄（Claude 製作）

範圍：講義 P.11-40～11-48【歷屆試題】1–26。

```
{v}```

## 題目疑義

- 第 5 題（92 預試）：四個選項的波長比都是偶數倍（2 或 4），兩色光的暗紋在 (n − ½)Δy，永遠不會重疊（上面的強度掃描最小值都不為 0）。把題目的「暗紋」改成「亮紋」，圖 17 與答案 (C) 完全吻合。講義 11-2 練習題第 32 題為同型題，用的是「底片」：負片感光處變黑，黑線即亮紋；本題寫成「光屏」，少了這個條件。波長 3 倍時暗紋會重疊，但每兩條粗線之間有 2 條細線，與圖 17 不同，也不在選項中。
- 講義 P.11-46 答案欄第二列開頭「1.BDE」應為「11.BDE」。

## 頁面檢查

Chromium：淺色 1100 px、深色 1100 px、淺色 390 px，全部展開、收合再展開、操作按鈕，主控台錯誤 0、公式錯誤 0，並逐圖檢查截圖。
''')
