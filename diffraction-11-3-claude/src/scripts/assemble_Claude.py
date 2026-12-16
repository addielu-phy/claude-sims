# 組裝 src.html 與 sims.js（Claude 製作）
import os,sys
H=os.path.dirname(os.path.abspath(__file__));S=os.path.join(H,'..');sys.path.insert(0,H);sys.dont_write_bytecode=True
from content_Claude import P
from figs_Claude import FIGQ
k=open(os.path.join(H,'..','..','..','kinematics-p12-24-claude','src','src.html')).read()
style=k[k.index('<style>\n/*'):k.index('</style>\n</head>')].replace('直線等加速度運動及落體運動：例題與補充習題詳解','11-3 光的繞射：例題與練習題詳解')
style+='.sol ol{margin:.4em 0;padding-left:1.4em}\nsvg text{paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round}\n.idx button{flex:none;white-space:nowrap;order:-1}.idx .sp{display:none}\n.ctl label b{white-space:nowrap}\n.ctl button:not(.on):hover{background:var(--line);color:var(--ink)}\n@media(max-width:760px){.ctl label{width:100%}.ctl input[type=range]{flex:1 1 90px;width:90px}.svgd svg text{font-size:16.5px}.svgd svg text.s{font-size:14.5px}}\n'
TITLE='11-3 光的繞射：例題與練習題詳解（Claude 製作）'
head=f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title>
<meta name="claude:search" content="高中物理講義第 11 章物理光學 11-3 光的繞射，3 題例題與 33 題練習題的互動詳解網頁，Claude 版。每題先顯示題目，按「顯示詳解」才展開答案、觀念、計算、示意圖與可操作的單狹縫、雙狹縫模擬。像互動講義或解題卡。">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,600;1,7..72,600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600&display=swap" rel="stylesheet">
<style>/*KATEX_CSS*/</style>
{style}</style>
</head>
<body>
<header class="top">
 <div class="wrap">
  <h1>11-3 光的繞射<span class="badge">Claude 製作</span></h1>
  <p class="lead">第 11 章物理光學：例題 3 題、練習題 33 題。先自己想，再按「顯示詳解」，在題目下方看觀念、計算、示意圖與模擬。</p>
  <div class="hero">
   <div class="sim" data-sim="hero" style="margin:0">
    <div class="fig" style="height:330px"><canvas aria-label="平行波通過狹縫後散開的動畫，紅色虛線是第一暗紋方向"></canvas></div>
    <div class="ctl"></div><div class="out"></div>
   </div>
   <div class="keys">
    <h3>本節公式速查</h3>
    <ul>
     <li>兩邊緣光程差 \\(b\\sin\\theta\\approx b\\dfrac yr\\)</li>
     <li>暗紋：\\(b\\sin\\theta=n\\lambda\\)，\\(y=n\\dfrac{{r\\lambda}}{{b}}\\)（\\(n=1,2,3,\\dots\\)）</li>
     <li>亮帶中線：\\(b\\sin\\theta=\\left(n+\\tfrac12\\right)\\lambda\\)（\\(n=1,2,3,\\dots\\)）</li>
     <li>中央亮帶寬 \\(2\\Delta y=\\dfrac{{2r\\lambda}}{{b}}\\)，其他亮帶寬 \\(\\Delta y=\\dfrac{{r\\lambda}}{{b}}\\)</li>
     <li>在折射率 \\(n\\) 的介質中：\\(\\lambda\\to\\dfrac{{\\lambda}}{{n}}\\)</li>
     <li>入射光與法線夾 \\(\\alpha\\)：\\(b\\to b\\cos\\alpha\\)</li>
    </ul>
    <p class="cap">拖動縫寬：縫越窄，波散得越開。講義各題的縫寬有 b、a、w、d 幾種寫法，詳解沿用各題的符號。</p>
   </div>
  </div>
 </div>
</header>
'''
idx='<nav class="idx" aria-label="題目索引">\n <div class="wrap">\n  <span class="lab">例題</span>'+''.join(f'<a class="n" href="#ex{i}">{i}</a>' for i in range(1,4))+'<span class="lab">練習題</span>'+''.join(f'<a class="n" href="#p{i}">{i}</a>' for i in range(1,34))+'\n  <span class="sp"></span>\n  <button class="sm" id="openAll">全部展開</button><button class="sm" id="closeAll">全部收合</button>\n </div>\n</nav>\n'
def sec(p):
    i=p['id'];fig=FIGQ[i]() if i in FIGQ else ''
    q=f' <div class="q{"" if fig else " nofig"}">\n  <div>{p["q"]}</div>\n'+(f'  <figure class="qfig">{fig}</figure>\n' if fig else '')+' </div>\n'
    return (f'<!-- ===================== {p["tag"]} ===================== -->\n<section class="ex" id="{i}">\n <div class="ex-h"><span class="tag">{p["tag"]}</span><h2>{p["title"]}</h2><span class="src">{p["src"]}</span></div>\n'+q+
     f' <button class="reveal" aria-expanded="false" aria-controls="sol-{i}">顯示詳解</button>\n <div class="sol" id="sol-{i}" hidden>\n  <p class="ans">答案：{p["ans"]}</p>\n  {p["body"]}\n  <h3>動手試試</h3>\n  <div class="sim" data-sim="{i}"><div class="fig" style="height:{p["h"]}px"><canvas aria-label="{p["tag"]}的互動模擬：{p["title"]}"></canvas></div><div class="ctl"></div><div class="out" aria-live="off"></div></div>\n  <p class="note">{p["note"]}</p>\n </div>\n</section>\n\n')
body='<main class="wrap">\n<div class="grp" id="g-ex"><h2>例題</h2><p>講義 P.11-28～11-29。</p></div>\n'
for p in P:
    if p['id']=='p1':body+='<div class="grp" id="g-p"><h2>練習題</h2><p>講義 P.11-29～11-34，答案經 Claude 逐題驗算，與講義相同。</p></div>\n'
    body+=sec(p)
body+='''<p class="foot">題目取自第 11 章物理光學講義 11-3「光的繞射」，題目照講義原文，疑似誤植處在詳解中說明。網頁、詳解、示意圖與模擬由 Claude 製作。模擬中條紋的亮度經過增強以便看清側邊亮帶，光的顏色為螢幕近似色；題目沒有給的數值，在讀數區註明所取的值。</p>
</main>
<script src="sims.js"></script>
</body>
</html>
'''
html=head+idx+body;open(os.path.join(S,'src.html'),'w').write(html)
js=''.join(open(os.path.join(S,'parts',f)).read() for f in ['head.js','engine.js','configs.js','tail.js']);open(os.path.join(S,'sims.js'),'w').write(js)
print(len(P),'題；缺模擬：',[p['id'] for p in P if f"SIM.{p['id']}=" not in js])
