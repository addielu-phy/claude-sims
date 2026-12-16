# 組裝 src.html 與 sims.js（Claude 製作）
import os,sys
H=os.path.dirname(os.path.abspath(__file__));S=os.path.join(H,'..');sys.path.insert(0,H);sys.dont_write_bytecode=True
from content_Claude import P
from figs_Claude import FIGQ
k=open(os.path.join(H,'..','..','..','diffraction-11-3-claude','src','src.html')).read()
style=k[k.index('<style>\n/*'):k.index('</style>\n</head>')].replace('11-3 光的繞射：例題與練習題詳解','第 11 章物理光學：歷屆試題詳解')
TITLE='第 11 章物理光學：歷屆試題詳解（Claude 製作）'
head=f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title>
<meta name="claude:search" content="高中物理第 11 章物理光學講義的歷屆試題 26 題互動詳解網頁，Claude 版：單狹縫繞射、雙狹縫干涉、光碟凹點、閃光攝影、微粒說與波動說。每題先顯示題目，按「顯示詳解」才展開答案、計算、示意圖與模擬。像考古題解題卡。">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,600;1,7..72,600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600&display=swap" rel="stylesheet">
<style>/*KATEX_CSS*/</style>
{style}</style>
</head>
<body>
<header class="top">
 <div class="wrap">
  <h1>物理光學 歷屆試題<span class="badge">Claude 製作</span></h1>
  <p class="lead">第 11 章講義的歷屆試題 26 題（78 聯考～109 指考）。先自己想，再按「顯示詳解」，在題目下方看觀念、計算、示意圖與模擬。</p>
  <div class="hero">
   <div class="sim" data-sim="hero" style="margin:0">
    <div class="fig" style="height:330px"><canvas aria-label="單狹縫與雙狹縫條紋並排比較"></canvas></div>
    <div class="ctl"></div><div class="out"></div>
   </div>
   <div class="keys">
    <h3>單狹縫與雙狹縫對照</h3>
    <ul>
     <li><b>單狹縫</b>（縫寬 \\(b\\)）：暗紋 \\(b\\sin\\theta=n\\lambda\\)，亮帶中線 \\(\\left(n+\\tfrac12\\right)\\lambda\\)</li>
     <li>中央亮帶寬 \\(\\dfrac{{2r\\lambda}}{{b}}\\)，其他亮帶寬 \\(\\dfrac{{r\\lambda}}{{b}}\\)</li>
     <li><b>雙狹縫</b>（縫距 \\(d\\)）：亮紋 \\(d\\sin\\theta=n\\lambda\\)，暗紋 \\(\\left(n-\\tfrac12\\right)\\lambda\\)</li>
     <li>亮紋等寬、等間隔 \\(\\Delta y=\\dfrac{{r\\lambda}}{{d}}\\)</li>
     <li>介質中波長 \\(\\dfrac{{\\lambda}}{{n}}\\)，頻率不變</li>
    </ul>
    <p class="cap">左圖：縫寬 b 與縫距 d 相同時，單縫的中央亮帶是雙縫亮紋的兩倍寬。例題與練習題在 <a href="https://addielu-phy.github.io/claude-sims/diffraction-11-3-claude/">11-3 光的繞射</a>。</p>
   </div>
  </div>
 </div>
</header>
'''
idx='<nav class="idx" aria-label="題目索引">\n <div class="wrap">\n  <span class="lab">歷屆試題</span>'+''.join(f'<a class="n" href="#q{i}">{i}</a>' for i in range(1,27))+'\n  <span class="sp"></span>\n  <button class="sm" id="openAll">全部展開</button><button class="sm" id="closeAll">全部收合</button>\n </div>\n</nav>\n'
def sec(p):
    i=p['id'];fig=FIGQ[i]() if i in FIGQ else ''
    q=f' <div class="q{"" if fig else " nofig"}">\n  <div>{p["q"]}</div>\n'+(f'  <figure class="qfig">{fig}</figure>\n' if fig else '')+' </div>\n'
    return (f'<!-- ===================== {p["tag"]} ===================== -->\n<section class="ex" id="{i}">\n <div class="ex-h"><span class="tag">{p["tag"]}</span><h2>{p["title"]}</h2><span class="src">{p["src"]}</span></div>\n'+q+
     f' <button class="reveal" aria-expanded="false" aria-controls="sol-{i}">顯示詳解</button>\n <div class="sol" id="sol-{i}" hidden>\n  <p class="ans">答案：{p["ans"]}</p>\n  {p["body"]}\n  <h3>動手試試</h3>\n  <div class="sim" data-sim="{i}"><div class="fig" style="height:{p["h"]}px"><canvas aria-label="{p["tag"]}的互動模擬：{p["title"]}"></canvas></div><div class="ctl"></div><div class="out" aria-live="off"></div></div>\n  <p class="note">{p["note"]}</p>\n </div>\n</section>\n\n')
body='<main class="wrap">\n<div class="grp"><h2>歷屆試題</h2><p>講義 P.11-40～11-46，答案經 Claude 逐題驗算，與講義相同。第 5 題的題目敘述有疑義，詳解中說明。</p></div>\n'
for p in P:
    body+=sec(p)
body+='''<p class="foot">題目取自第 11 章物理光學講義的【歷屆試題】，題目照講義原文，有疑義處在詳解中說明。網頁、詳解、示意圖與模擬由 Claude 製作。模擬中條紋的亮度經過增強以便看清側邊亮帶，光的顏色為螢幕近似色；題目沒有給的數值，在讀數區註明所取的值。</p>
</main>
<script src="sims.js"></script>
</body>
</html>
'''
html=head+idx+body;open(os.path.join(S,'src.html'),'w').write(html)
js=''.join(open(os.path.join(S,'parts',f)).read() for f in ['head.js','engine.js','configs.js','tail.js']);open(os.path.join(S,'sims.js'),'w').write(js)
print(len(P),'題；缺模擬：',[p['id'] for p in P if f"SIM.{p['id']}=" not in js])
