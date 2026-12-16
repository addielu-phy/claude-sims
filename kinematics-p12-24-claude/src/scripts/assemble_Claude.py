# 組裝 src.html 與 sims.js（Claude 製作）
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(HERE,'..');PARTS=os.path.join(SRC,'parts')
sys.path.insert(0,HERE)
# 版型 CSS 取自 claude-sims/current-13-1-claude/src/13-1_src_Claude.html
exec(open(os.path.join(HERE,'content1_Claude.py')).read())
exec(open(os.path.join(HERE,'content2_Claude.py')).read())
from figs_Claude import FIGS
tpl=open(os.path.join(HERE,'..','..','..','current-13-1-claude','src','13-1_src_Claude.html')).read()
style=tpl[tpl.index('<style>\n/*'):tpl.index('</style>\n</head>')]
style=style.replace('/* 13-1 電動勢與電流：例題詳解（Claude 製作）。版型沿用 12-3。 */','/* 直線等加速度運動及落體運動：例題與補充習題詳解（Claude 製作）。版型沿用 12-3。 */')
style+='''.grp{padding:38px 0 0}
.grp h2{font-size:clamp(24px,3vw,32px)}
.grp p{color:var(--mute);margin:6px 0 0}
.idx .lab{flex:none;font-size:14px;color:var(--mute);font-weight:700}
.idx a.n{padding:6px 10px;min-width:40px;justify-content:center}
.badge{display:inline-block;font-size:13px;font-weight:700;border:1.5px solid var(--k);color:var(--k);border-radius:999px;padding:1px 10px;margin-left:10px;vertical-align:middle}
'''
head='''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>直線等加速度運動及落體運動：例題與補充習題詳解（Claude 製作）</title>
<meta name="claude:search" content="高一探究講義（蔡萍實老師）P.12–24 直線等加速度運動及落體運動的 7 題例題與 53 題補充習題詳解網頁，Claude 版。每題先顯示題目，按「顯示詳解」才展開答案、觀念、計算與可操作的模擬：紙帶打點、x–t 與 v–t 圖、自由落體、鉛直上拋、相遇與追趕、光滑斜面與等時圓。">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600&display=swap" rel="stylesheet">
<style>/*KATEX_CSS*/</style>
'''+style+'''</style>
</head>
<body>
<header class="top">
 <div class="wrap">
  <h1>直線等加速度運動及落體運動<span class="badge">Claude 版</span></h1>
  <p class="lead">高一探究講義 P.12–24：例題 7 題、補充習題(二) 53 題。先自己算，再按「顯示詳解」：每題附觀念、逐步計算與可以操作的模擬。</p>
  <div class="hero">
   <div class="sim" data-sim="hero" style="margin:0">
    <div class="fig" style="height:330px"><canvas aria-label="物體沿直線運動的動畫，下方是速度對時間的圖，陰影面積是位移"></canvas></div>
    <div class="ctl"></div><div class="out"></div>
   </div>
   <div class="keys">
    <h3>本節公式速查</h3>
    <ul>
     <li>\\(v=v_0+at\\)，\\(\\Delta x=v_0t+\\tfrac12at^2\\)，\\(v^2=v_0^2+2a\\Delta x\\)</li>
     <li>平均速度 \\(\\bar v=\\dfrac{v_0+v}{2}\\)＝中間時刻的速度；位移中點的速度 \\(\\sqrt{\\dfrac{v_0^2+v^2}{2}}\\)</li>
     <li>連續相等時間 \\(T\\) 的位移差 \\(\\Delta s=aT^2\\)</li>
     <li>自由落體：\\(H=\\tfrac12gt^2\\)，\\(t=\\sqrt{\\dfrac{2H}{g}}\\)，\\(v=\\sqrt{2gH}\\)；由靜止起每段相等時間位移比 1：3：5…</li>
     <li>鉛直上拋：\\(t_{\\text{頂}}=\\dfrac{v_0}{g}\\)，\\(H=\\dfrac{v_0^2}{2g}\\)，同一高度上下速率相同、時間對稱</li>
     <li>兩物體都只受重力時相對加速度為 0：相遇時間 \\(t=\\dfrac{\\text{相距}}{\\text{相對速度}}\\)</li>
     <li>光滑斜面 \\(a=g\\sin\\theta\\)</li>
    </ul>
    <p class="cap">左圖：調整初速與加速度，播放後看 v–t 圖的陰影面積如何等於位移，讀數區同時用公式驗算。</p>
   </div>
  </div>
 </div>
</header>
'''
idx='<nav class="idx" aria-label="題目索引">\n <div class="wrap">\n  <span class="lab">例題</span>'+''.join(f'<a class="n" href="#ex{i}">{i}</a>' for i in range(1,8))+'<span class="lab">習題</span>'+''.join(f'<a class="n" href="#p{i}">{i}</a>' for i in range(1,54))+'\n  <span class="sp"></span>\n  <button class="sm" id="openAll">全部展開</button><button class="sm" id="closeAll">全部收合</button>\n </div>\n</nav>\n'
def sec(p):
    i=p['id'];fig=FIGS[i]() if p['fig'] else ''
    q=f' <div class="q{"" if fig else " nofig"}">\n  <div>{p["q"]}</div>\n'+(f'  <figure class="qfig">{fig}</figure>\n' if fig else '')+' </div>\n'
    sim=''
    if p['sim']:
        sim=f'  <div class="sim" data-sim="{p["sim"]}"><div class="fig" style="height:{p["h"]}px"><canvas aria-label="{p["tag"]}的運動模擬"></canvas></div><div class="ctl"></div><div class="out"></div></div>\n'
        if p['note']:sim+=f'  <p class="note">{p["note"]}</p>\n'
    ans=p['ans'] if p['ans'].startswith('答案') else '答案：'+p['ans']
    return (f'<!-- ===================== {p["tag"]} ===================== -->\n<section class="ex" id="{i}">\n'
      f' <div class="ex-h"><span class="tag">{p["tag"]}</span><h2>{p["title"]}</h2><span class="src">{p["src"]}</span></div>\n'+q+
      f' <button class="reveal" aria-expanded="false" aria-controls="sol-{i}">顯示詳解</button>\n <div class="sol" id="sol-{i}" hidden>\n  <p class="ans">{ans}</p>\n  {p["body"]}\n'+sim+' </div>\n</section>\n\n')
body='<main class="wrap">\n<div class="grp" id="g-ex"><h2>例題</h2><p>講義 P.13–16，答案與講義相同。</p></div>\n'
for p in P:
    if p['id']=='p1':body+='<div class="grp" id="g-p"><h2>補充習題(二)</h2><p>講義 P.17–24。講義沒有附習題答案，以下答案由 Claude 逐題用 Python 驗算。</p></div>\n'
    body+=sec(p)
body+='''<p class="foot">題目取自《高一探究講義理論部分》（蔡萍實老師）P.12–24「直線等加速度運動及落體運動」的例題 1–7 與補充習題(二) 1–53，題目照講義原文，講義疑似誤植處在詳解中說明。網頁、詳解與模擬由 Claude 製作（Claude 版）；模擬中未給定的數值以文字標示所取的值。</p>
</main>
<script src="sims.js"></script>
</body>
</html>
'''
html=head+idx+body
open(os.path.join(SRC,'src.html'),'w').write(html)
js=''.join(open(os.path.join(PARTS,f)).read() for f in ['head.js','engine.js','configs.js','tail.js'])
open(os.path.join(SRC,'sims.js'),'w').write(js)
ids=[p['id'] for p in P];print(len(P),'problems; sims:',sum(1 for p in P if p['sim']))
miss=[p['sim'] for p in P if p['sim'] and ('SIM.'+p['sim']+'=') not in js];print('missing sims',miss)
